import EventEmitter from "./utils/EventEmitter";

/**
 * requestAnimationFrame loop. `elapsed` is milliseconds since start (matches the
 * original bundle's uTime convention); `delta` is ms since the last frame.
 * Emits 'tick'. stop() cancels the pending frame, so no rAF runs until start()
 * (hero off-screen, spec §8-7).
 */
export default class Time extends EventEmitter {
  startedAt: number;
  current: number;
  elapsed: number;
  delta: number;
  running = false;

  private rafId = 0;

  constructor() {
    super();
    this.startedAt = Date.now();
    this.current = this.startedAt;
    this.elapsed = 0;
    this.delta = 16;
    // kick off on next frame so listeners can attach first
    this.start();
  }

  start(): void {
    if (this.running) return;
    this.running = true;
    this.current = Date.now();
    this.rafId = window.requestAnimationFrame(() => this.tick());
  }

  stop(): void {
    this.running = false;
    window.cancelAnimationFrame(this.rafId);
  }

  private tick(): void {
    if (!this.running) return;
    const currentTime = Date.now();
    this.delta = currentTime - this.current;
    this.current = currentTime;
    this.elapsed = this.current - this.startedAt;

    this.emit("tick");

    this.rafId = window.requestAnimationFrame(() => this.tick());
  }

  destroy(): void {
    this.stop();
    this.removeAll();
  }
}
