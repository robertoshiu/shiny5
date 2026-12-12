import * as THREE from "three";
import Sizes from "./Sizes";
import Time from "./Time";
import Camera from "./Camera";
import Renderer from "./Renderer";
import World from "./world/World";
import Navigation from "./Navigation";
import type { ExperienceOptions } from "./config";
import { isSharedGeometry } from "./resources/objLines";

/**
 * Vanilla Three.js orchestrator (imperative, not react-three-fiber).
 * Owns Sizes, Time, Scene, Camera, Renderer, World, Navigation and wires the
 * resize / tick loop. Construct with a canvas and an options object (spec §8-1):
 * /present = all deck scenes, keyboard, post-fx, viewport sizing; the hero = one
 * scene, no keyboard, no post-fx, element sizing. Call destroy() to tear down.
 *
 * The React chrome drives + observes slide state through `goTo`/`next`/`prev`,
 * the `currentIndex` getter, and the `onChange` callback. enterFocus/exitFocus
 * and openMenu/closeMenu expose the focus + menu transitions. pause()/resume()
 * stop and restart the requestAnimationFrame loop itself.
 */
export default class Experience {
  canvas: HTMLCanvasElement;
  options: ExperienceOptions;
  sizes: Sizes;
  time: Time;
  scene: THREE.Scene;
  camera: Camera;
  renderer: Renderer;
  world: World;
  navigation: Navigation;

  /** Fired with the new slide index whenever the active slide changes. */
  onChange: ((index: number) => void) | null = null;

  /** Real load progress (0..1) of the slide-0 critical assets. Monotonic. */
  onProgress: ((progress: number) => void) | null = null;

  /** Fired once when those critical assets have settled (loaded or failed). */
  onLoaded: (() => void) | null = null;

  /** Fired on Esc while the detail panel or the index overlay is open (/present wires it to close them). */
  onEscape: (() => void) | null = null;

  /** While true, tick still advances camera/world state but skips the GPU draw.
      Used while the opaque hero landing fully covers the canvas. */
  renderPaused = false;

  private offResize: () => void;
  private offTick: () => void;

  constructor(canvas: HTMLCanvasElement, options: ExperienceOptions) {
    // Disable color management so authored hex colors map 1:1 (matches r95 build).
    THREE.ColorManagement.enabled = false;

    this.canvas = canvas;
    this.options = options;
    this.sizes = new Sizes(options.sizing === "element" ? canvas.parentElement : null);
    this.time = new Time();
    this.scene = new THREE.Scene();
    this.camera = new Camera(this);
    this.renderer = new Renderer(this);
    this.world = new World(this);
    this.navigation = new Navigation(this, options.keyboard);

    // Callers assign onProgress/onLoaded right after construction; loads are all
    // async, so nothing can have been reported before this point.
    this.world.tracker.onProgress = (p) => this.onProgress?.(p);
    this.world.tracker.onDone = () => this.onLoaded?.();

    this.offResize = this.sizes.on("resize", () => this.resize());
    this.offTick = this.time.on("tick", () => this.update());
  }

  /** Active slide index (0..scenes-1). */
  get currentIndex(): number {
    return this.navigation.currentIndex;
  }

  /** Latest slide-0 critical-asset progress (0..1) — for readers that hook up late. */
  get progress(): number {
    return this.world.tracker.progress;
  }

  /** True once the slide-0 critical assets have settled. */
  get loaded(): boolean {
    return this.world.tracker.done;
  }

  /** Called when the hero landing is dismissed: warm the neighbouring slides. */
  startIdlePrefetch(): void {
    this.world.schedulePrefetch(this.navigation.currentIndex);
  }

  goTo(index: number): void {
    this.navigation.goTo(index);
  }

  next(): void {
    this.navigation.next();
  }

  prev(): void {
    this.navigation.prev();
  }

  enterFocus(): void {
    this.navigation.enterFocus();
  }

  exitFocus(): void {
    this.navigation.exitFocus();
  }

  openMenu(): void {
    this.navigation.openMenu();
  }

  closeMenu(): void {
    this.navigation.closeMenu();
  }

  /** Stop the requestAnimationFrame loop entirely (hero off-screen, spec §8-7). */
  pause(): void {
    this.time.stop();
  }

  resume(): void {
    this.time.start();
  }

  get running(): boolean {
    return this.time.running;
  }

  private resize(): void {
    this.camera.resize();
    this.renderer.resize();
  }

  private update(): void {
    this.camera.update();
    this.world.update(this.time.elapsed);
    if (this.renderPaused) return;
    this.renderer.update();
  }

  destroy(): void {
    this.offResize();
    this.offTick();

    this.navigation.destroy();
    this.world.destroy();
    this.camera.destroy();
    this.renderer.destroy();
    this.time.destroy();
    this.sizes.destroy();

    // Drop any remaining GPU resources reachable from the scene. Module-level
    // shared geometry (the topography layers) outlives the Experience.
    this.scene.traverse((child) => {
      const mesh = child as THREE.Mesh;
      if (mesh.geometry && !isSharedGeometry(mesh.geometry)) mesh.geometry.dispose();
      const material = (mesh as { material?: THREE.Material | THREE.Material[] }).material;
      if (Array.isArray(material)) material.forEach((m) => m.dispose());
      else if (material) material.dispose();
    });
  }
}
