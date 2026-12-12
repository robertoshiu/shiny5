import type Experience from "../Experience";
import LoadTracker from "../resources/LoadTracker";
import Particles from "./Particles";
import { terrainTextureReady } from "./Terrain";
import BaseScene from "./scenes/BaseScene";

/** Rough download cost (bytes) of the shared terrain texture, for the load bar. */
const TERRAIN_TEXTURE_WEIGHT = 240_000;

/** Idle gap before the neighbours of the current slide are warmed in the background. */
const PREFETCH_DELAY_MS = 1500;

/**
 * Owns the world contents: one scene per options.scenes row, laid out in a row (each
 * owns its own terrain, offset by row*60 along Z) plus the global floating particles.
 * The hero passes a single scene = a single terrain (spec §8-7).
 * Only the active scene reveals its models / brightens its terrain.
 * Drives per-tick uniforms (uTime) off Time.elapsed (ms).
 *
 * Loading is staged: construction only builds transforms + the procedural
 * terrains (which bleed across row boundaries and so must all exist up-front),
 * and just slide 0's models are fetched at boot. `tracker` measures exactly that
 * critical set. The other six slides are fetched on navigation (loadScene) or by
 * the idle neighbour prefetch, each costing one equipment GLB — the topography
 * geometry and the terrain texture are shared module-level singletons.
 */
export default class World {
  scenes: BaseScene[];
  /** Progress over the slide-0 critical set only — what the hero landing shows. */
  tracker = new LoadTracker();

  private particles: Particles;
  private destroyed = false;
  private prefetchTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(experience: Experience) {
    const { scene } = experience;
    // One generic scene per row; ensureLoaded() runs build() after construction.
    this.scenes = experience.options.scenes.map((cfg, row) => new BaseScene(scene, cfg, row));
    this.particles = new Particles(scene);

    // Register the whole critical set synchronously, before anything can report:
    // the shared terrain texture + slide 0's topography and equipment.
    const textureTask = this.tracker.add(TERRAIN_TEXTURE_WEIGHT);
    void terrainTextureReady().then(() => this.tracker.complete(textureTask));
    void this.scenes[0].ensureLoaded(this.tracker);

    this.setActiveScene(0);
  }

  setActiveScene(index: number): void {
    this.scenes.forEach((slideScene, i) => slideScene.setActive(i === index));
  }

  /** Navigation target: fetch it right now, then warm its neighbours when idle. */
  loadScene(index: number): void {
    this.ensureScene(index);
    this.schedulePrefetch(index);
  }

  /** Queue an idle-time fetch of the slides on either side of `index`. */
  schedulePrefetch(index: number): void {
    this.cancelPrefetch();
    if (this.destroyed) return;
    this.prefetchTimer = setTimeout(() => {
      this.prefetchTimer = null;
      this.ensureScene(index - 1);
      this.ensureScene(index + 1);
    }, PREFETCH_DELAY_MS);
  }

  update(elapsed: number): void {
    for (const slideScene of this.scenes) slideScene.update(elapsed);
    this.particles.update(elapsed);
  }

  destroy(): void {
    this.destroyed = true;
    this.cancelPrefetch();
    for (const slideScene of this.scenes) slideScene.destroy();
    this.particles.destroy();
  }

  /** Idempotent per-slide load; out-of-range indices are ignored. */
  private ensureScene(index: number): void {
    if (this.destroyed) return;
    const slideScene = this.scenes[index];
    if (slideScene) void slideScene.ensureLoaded();
  }

  private cancelPrefetch(): void {
    if (this.prefetchTimer !== null) {
      clearTimeout(this.prefetchTimer);
      this.prefetchTimer = null;
    }
  }
}
