import gsap from "gsap";
import type Experience from "./Experience";

/**
 * Slide navigation + transitions (SCENE_SPEC §8). Holds the current slide index
 * (0..scenes-1) and drives the 3 s camera glide on every change. Also exposes
 * focus/menu entry points.
 *
 * Keyboard (only when constructed with keyboard = true, i.e. /present — spec §7.6):
 * ArrowRight / PageDown = next, ArrowLeft / PageUp = prev, F = toggle fullscreen,
 * Esc = experience.onEscape while the detail panel or the menu is open.
 */
export default class Navigation {
  currentIndex = 0;
  private experience: Experience;
  private keyboard: boolean;
  private focused = false;
  private menuOpen = false;

  private handleKeyDown = (e: KeyboardEvent) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const target = e.target as HTMLElement | null;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
    const blocked = this.focused || this.menuOpen;
    switch (e.key) {
      case "ArrowRight":
      case "PageDown":
        if (!blocked) {
          e.preventDefault();
          this.next();
        }
        break;
      case "ArrowLeft":
      case "PageUp":
        if (!blocked) {
          e.preventDefault();
          this.prev();
        }
        break;
      case "f":
      case "F":
        if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
        else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(() => {});
        break;
      case "Escape":
        if (blocked) this.experience.onEscape?.();
        break;
    }
  };

  constructor(experience: Experience, keyboard: boolean) {
    this.experience = experience;
    this.keyboard = keyboard;
    if (keyboard) window.addEventListener("keydown", this.handleKeyDown);
  }

  next(): void {
    // Don't advance the slide while the inspect focus or the menu overlay is open.
    if (this.focused || this.menuOpen) return;
    this.goTo(this.currentIndex + 1);
  }

  prev(): void {
    // Same guard as next().
    if (this.focused || this.menuOpen) return;
    this.goTo(this.currentIndex - 1);
  }

  goTo(index: number): void {
    const clamped = Math.max(0, Math.min(this.experience.options.scenes.length - 1, index));
    if (clamped === this.currentIndex) return;

    this.currentIndex = clamped;
    this.focused = false;
    const { camera, world } = this.experience;

    // 3 s camera glide to the new slide's overview (Unfocus) state.
    camera.setSceneIndex(clamped);
    camera.setState(clamped, "unfocus", 3);

    // Reveal the new scene, dim the others. A slide that hasn't been fetched yet
    // loads now and reveals model-by-model as each asset lands.
    world.setActiveScene(clamped);
    world.loadScene(clamped);

    this.experience.onChange?.(clamped);
  }

  /** Enter a slide's hero model (camera -> Focus state). */
  enterFocus(): void {
    if (this.focused) return;
    this.focused = true;
    this.experience.camera.setState(this.currentIndex, "focus", 3, "power2.inOut");
  }

  /** Leave focus (camera -> Unfocus state). */
  exitFocus(): void {
    if (!this.focused) return;
    this.focused = false;
    this.experience.camera.setState(this.currentIndex, "unfocus", 3, "power2.inOut");
  }

  /** Menu open: gentle camera pull-back. */
  openMenu(): void {
    if (this.menuOpen) return;
    this.menuOpen = true;
    const { camera } = this.experience;
    gsap.to(camera.angles.position, {
      z: camera.angles.position.z - 6,
      duration: 1,
      ease: "power2.inOut",
      overwrite: true,
    });
  }

  closeMenu(): void {
    if (!this.menuOpen) return;
    this.menuOpen = false;
    this.experience.camera.setState(this.currentIndex, "unfocus", 1, "power2.inOut");
  }

  destroy(): void {
    if (this.keyboard) window.removeEventListener("keydown", this.handleKeyDown);
  }
}
