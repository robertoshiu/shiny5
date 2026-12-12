import * as THREE from "three";
import gsap from "gsap";
import { color } from "@/theme";
import { WORLD, focalFor, type SceneConfig, type ModelConfig, type Vec3 } from "../../config";
import { createRevealLineMaterial } from "../../materials/revealLineMaterial";
import { isSharedGeometry, loadObjLines } from "../../resources/objLines";
import { loadGlbEdges } from "../../resources/glbEdges";
import type LoadTracker from "../../resources/LoadTracker";
import { asset } from "@/lib/asset";
import Terrain from "../Terrain";

/**
 * Rough download costs (bytes) used only to bias the loading bar so the big GLB
 * dominates it. The GLB estimate is replaced by the real byte total as soon as
 * the loader reports a computable length.
 */
const WEIGHT = { topographyObj: 80_000, equipmentGlb: 2_700_000 } as const;

/** Largest distance from `origin` to any vertex — the model's reveal radius. */
export function maxRevealRadius(geometry: THREE.BufferGeometry, origin: THREE.Vector3): number {
  const position = geometry.getAttribute("position") as THREE.BufferAttribute;
  const v = new THREE.Vector3();
  let max = 0;
  for (let i = 0; i < position.count; i++) {
    v.fromBufferAttribute(position, i);
    const d = v.distanceTo(origin);
    if (d > max) max = d;
  }
  return max;
}

interface ModelEntry {
  material: THREE.ShaderMaterial;
  radius: number;
}

/**
 * Shared slide-scene base (SCENE_SPEC §4). Lays out one experience:
 *   group (row offset, +row*60 on Z) -> container (scene transform) -> models.
 * Every model is LineSegments with a reveal material; the active scene "draws on"
 * its models (uRevealDistance -> 0), inactive scenes stay hidden. Each scene owns
 * its own flowing terrain at the same row offset.
 *
 * Construction is cheap (transforms + terrain only). The fetched content — the
 * topography lines and the equipment GLB — is deferred to ensureLoaded(), which
 * World calls for slide 0 at boot and for the rest on navigation / idle prefetch.
 * Late-arriving models take the same visual path as boot-time ones: addModel /
 * addGeometry call applyReveal(), which plays the reveal tween when the scene is
 * already active.
 *
 * Subclasses override build() for scene-specific content (validate AR screen,
 * investigate topography + drone rig). They must NOT use initialised class fields
 * (build() runs from this constructor before subclass field initialisers); declare
 * with `!` and assign inside build().
 */
export default class BaseScene {
  config: SceneConfig;
  group: THREE.Group; // outer, anchored at the row offset along +Z
  container: THREE.Group; // inner, holds the slide's own transform
  terrain: Terrain;

  protected scene: THREE.Scene;
  protected materials: THREE.ShaderMaterial[] = [];
  protected entries: ModelEntry[] = [];
  protected spinning: { object: THREE.Object3D; axis: "x" | "y" | "z"; speed: number }[] = [];
  protected active = false;
  /** Set by destroy(); async loads that land afterwards must drop their result. */
  protected destroyed = false;

  private loading: Promise<void> | null = null;

  constructor(scene: THREE.Scene, config: SceneConfig, row: number) {
    this.scene = scene;
    this.config = config;

    const zOffset = row * WORLD.distanceBetween;

    this.group = new THREE.Group();
    this.group.position.z = zOffset;
    scene.add(this.group);

    this.container = new THREE.Group();
    const { position, rotation, scale } = config.container;
    this.container.position.set(position[0], position[1], position[2]);
    this.container.rotation.set(rotation[0], rotation[1], rotation[2]);
    this.container.scale.setScalar(scale);
    this.group.add(this.container);

    this.terrain = new Terrain(scene, { zOffset, focusPosition: focalFor(row) });
  }

  /**
   * Fetch + build this slide's content. Idempotent: the first call starts the
   * work, later calls return the same promise. Never rejects — a failed asset is
   * logged and skipped. `tracker` is supplied only for the slide-0 critical set
   * that drives the hero landing progress bar; prefetched slides load silently.
   *
   * Called by World AFTER construction so that subclass field initialisers (which
   * run after super() under useDefineForClassFields) have completed and won't
   * clobber fields assigned in build().
   */
  ensureLoaded(tracker?: LoadTracker): Promise<void> {
    if (!this.loading) this.loading = this.build(tracker);
    return this.loading;
  }

  /** Build the slide: topography construction-line ground (`line`) + the equipment (`gold`). */
  protected build(tracker?: LoadTracker): Promise<void> {
    const jobs: Promise<void>[] = [];

    // Topography contour layers — the shared construction-line ground field.
    for (let i = 1; i <= 4; i++) {
      const task = tracker?.add(WEIGHT.topographyObj);
      jobs.push(
        this.addModel({ file: `topography-${i}`, color: color.line, role: "env" }, this.container)
          .catch((err: unknown) => console.error("[topography] load failed:", err))
          .then(() => {
            if (tracker && task !== undefined) tracker.complete(task);
          }),
      );
    }

    // The slide's semiconductor tool, as wireframe EDGE lines (gold highlight, uOpacity-dimmed).
    const eq = this.config.equipment;
    const glbTask = tracker?.add(WEIGHT.equipmentGlb);
    jobs.push(
      loadGlbEdges(asset(`/assets/models/equipment/${eq.file}.glb`), {
        thresholdAngle: eq.thresholdAngle,
        targetSize: eq.targetSize ?? 14,
        onProgress:
          tracker && glbTask !== undefined
            ? (loaded, total) => {
                // Hold the last 10% back for Draco decode + edge extraction,
                // which happen after the last byte lands.
                const bytes = total > 0 ? Math.min(1, loaded / total) : 0;
                tracker.set(glbTask, 0.9 * bytes, total);
              }
            : undefined,
      })
        .then((geo) => {
          if (this.destroyed) {
            geo.dispose();
            return;
          }
          const lines = this.addGeometry(geo, color.gold, [0, 0, 0], this.container, eq.opacity ?? 1);
          if (eq.rotationY) lines.rotation.y = eq.rotationY;
        })
        .catch((err: unknown) => console.error("[equipment] load failed:", err))
        .then(() => {
          if (tracker && glbTask !== undefined) tracker.complete(glbTask);
        }),
    );

    return Promise.all(jobs).then(() => undefined);
  }

  /** Load one OBJ as LineSegments with a reveal material; wire reveal + spin. */
  protected addModel(model: ModelConfig, parent?: THREE.Object3D): Promise<void> {
    const reveal = model.reveal ?? [0, 0, 0];
    const material = createRevealLineMaterial(model.color, reveal);

    return loadObjLines(asset(`/assets/models/${model.file}.obj`), material).then((lines) => {
      if (this.destroyed) {
        // Landed after teardown: the geometry is the shared module-level one,
        // so only this scene's own material needs releasing.
        material.dispose();
        return;
      }
      this.materials.push(material);
      (parent ?? this.container).add(lines);

      const origin = new THREE.Vector3(reveal[0], reveal[1], reveal[2]);
      const radius = maxRevealRadius(lines.geometry as THREE.BufferGeometry, origin);
      const entry: ModelEntry = { material, radius };
      this.entries.push(entry);
      this.applyReveal(entry, this.entries.length - 1);

      if (model.spin) {
        this.spinning.push({ object: lines, axis: model.spin.axis, speed: model.spin.speed });
      }
    });
  }

  /** Add a procedural BufferGeometry as LineSegments with a reveal material (in-memory; no OBJ fetch). */
  protected addGeometry(
    geometry: THREE.BufferGeometry,
    lineColor: string,
    reveal: Vec3 = [0, 0, 0],
    parent?: THREE.Object3D,
    opacity = 1,
  ): THREE.LineSegments {
    const material = createRevealLineMaterial(lineColor, reveal, opacity);
    this.materials.push(material);
    const lines = new THREE.LineSegments(geometry, material);
    (parent ?? this.container).add(lines);
    const origin = new THREE.Vector3(reveal[0], reveal[1], reveal[2]);
    const radius = maxRevealRadius(geometry, origin);
    const entry: ModelEntry = { material, radius };
    this.entries.push(entry);
    this.applyReveal(entry, this.entries.length - 1);
    return lines;
  }

  /** Reveal the model on when active, hide it when inactive. */
  private applyReveal(entry: ModelEntry, index: number): void {
    gsap.killTweensOf(entry.material.uniforms.uRevealDistance);
    if (this.active) {
      gsap.fromTo(
        entry.material.uniforms.uRevealDistance,
        { value: entry.radius },
        { value: 0, duration: 1.8, ease: "power2.out", delay: 0.12 * index },
      );
    } else {
      entry.material.uniforms.uRevealDistance.value = entry.radius;
    }
  }

  /** World tells the scene whether it is the focused slide. */
  setActive(active: boolean): void {
    this.active = active;
    this.entries.forEach((entry, i) => this.applyReveal(entry, i));
    this.terrain.setActive(active);
  }

  update(elapsed: number): void {
    for (const material of this.materials) material.uniforms.uTime.value = elapsed;
    for (const s of this.spinning) s.object.rotation[s.axis] = s.speed * elapsed;
    this.terrain.update(elapsed);
  }

  destroy(): void {
    this.destroyed = true;
    this.group.traverse((child) => {
      if (child instanceof THREE.LineSegments || child instanceof THREE.Mesh) {
        if (!isSharedGeometry(child.geometry)) child.geometry.dispose();
      }
    });
    for (const material of this.materials) material.dispose();
    this.terrain.destroy();
  }
}
