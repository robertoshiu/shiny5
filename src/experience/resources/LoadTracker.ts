/**
 * Weighted progress aggregator for a fixed set of load tasks.
 *
 * Used for the slide-0 critical asset set that gates the hero landing CTA:
 * every task registers up-front with an approximate byte weight, then reports a
 * 0..1 fraction as it streams. Overall progress is the weight-average, so the
 * 2.7 MB equipment GLB dominates the bar while the small OBJ/texture units are
 * only worth a few percent each.
 *
 * All tasks MUST be registered synchronously before the first report, otherwise
 * a late `add()` would rebalance a bar that is already moving.
 *
 * Failures still call `complete()` — a broken asset must never wedge the CTA.
 */
export default class LoadTracker {
  /** Fired whenever the aggregate progress moves forward. Monotonic, 0..1. */
  onProgress: ((progress: number) => void) | null = null;
  /** Fired exactly once, when every registered task has settled. */
  onDone: (() => void) | null = null;

  private weights: number[] = [];
  private fractions: number[] = [];
  private current = 0;
  private finished = false;

  /** Latest aggregate progress (0..1). */
  get progress(): number {
    return this.current;
  }

  /** True once every registered task has settled (loaded or failed). */
  get done(): boolean {
    return this.finished;
  }

  /** Register a task with an approximate byte cost; returns its id. */
  add(weight: number): number {
    this.weights.push(Math.max(1, weight));
    this.fractions.push(0);
    return this.weights.length - 1;
  }

  /**
   * Report a task's 0..1 completion. `total`, when the loader knows it, replaces
   * the estimated weight with the real byte count.
   */
  set(id: number, fraction: number, total?: number): void {
    if (this.finished) return;
    if (total && total > 0) this.weights[id] = total;
    this.fractions[id] = Math.min(1, Math.max(this.fractions[id], fraction));
    this.emit();
  }

  /** Mark a task settled. Also the error path — a failed asset still counts. */
  complete(id: number): void {
    if (this.finished) return;
    this.fractions[id] = 1;
    this.emit();
  }

  private emit(): void {
    let total = 0;
    let loaded = 0;
    for (let i = 0; i < this.weights.length; i++) {
      total += this.weights[i];
      loaded += this.weights[i] * this.fractions[i];
    }
    const all = this.fractions.every((f) => f >= 1);
    // Hold just short of 1 until every task has settled, so "100%" always means
    // the world is actually ready (GLB bytes land before Draco decode finishes).
    const next = all ? 1 : total > 0 ? Math.min(0.999, loaded / total) : 0;
    if (!all && next <= this.current) return;

    this.current = next;
    this.onProgress?.(next);
    if (all) {
      this.finished = true;
      this.onDone?.();
    }
  }
}
