import EventEmitter from "./utils/EventEmitter";
import { WORLD } from "./config";

/**
 * Render size + pixel ratio (capped at 2). Emits 'resize'.
 * `target` null = the viewport (window resize event); an element = that element's
 * client box, watched with a ResizeObserver (hero, spec §8-1).
 */
export default class Sizes extends EventEmitter {
  width = 0;
  height = 0;
  pixelRatio = 1;

  private target: HTMLElement | null;
  private observer: ResizeObserver | null = null;

  private handleResize = () => {
    this.measure();
    this.emit("resize");
  };

  constructor(target: HTMLElement | null) {
    super();
    this.target = target;
    this.measure();
    if (target) {
      this.observer = new ResizeObserver(this.handleResize);
      this.observer.observe(target);
    } else {
      window.addEventListener("resize", this.handleResize);
    }
  }

  private measure(): void {
    this.width = this.target ? this.target.clientWidth : window.innerWidth;
    this.height = this.target ? this.target.clientHeight : window.innerHeight;
    this.pixelRatio = Math.min(window.devicePixelRatio, WORLD.pixelRatioCap);
  }

  destroy(): void {
    if (this.observer) this.observer.disconnect();
    else window.removeEventListener("resize", this.handleResize);
    this.removeAll();
  }
}
