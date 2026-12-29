/** For figures that run live instead of replaying: a steady clock, buttons, and a curve of the last seconds. */
import { reducedMotion } from './browser';
import type { Handle } from './lab';

/** Calls `go` once for every `step` seconds that have passed. Without motion, every touch moves the time on a bit. */
export function clock(step = 0.005): (t: number, go: (dt: number) => void) => void {
  let last: number | undefined;
  let rest = 0;
  const calm = reducedMotion();
  return (t, go) => {
    rest += calm ? 0.35 : last === undefined ? 0 : Math.max(0, Math.min(0.05, t - last));
    last = t;
    while (rest >= step) {
      go(step);
      rest -= step;
    }
  };
}
/** Connects a <Do> button. It counts as using the figure. */
export function press({ root, redraw, used }: Handle, name: string, act: () => void): void {
  root.querySelectorAll<HTMLButtonElement>(`[data-do="${name}"]`).forEach((b) =>
    b.addEventListener('click', () => {
      used();
      act();
      redraw();
    }),
  );
}
/** A button that counts while it is held down, with a finger, the mouse or the space bar. */
export function hold({ root, redraw, used }: Handle, name: string, change: (on: boolean) => void): void {
  root.querySelectorAll<HTMLButtonElement>(`[data-do="${name}"]`).forEach((b) => {
    const set = (on: boolean) => {
      b.toggleAttribute('data-held', on);
      if (on) used();
      change(on);
      redraw();
    };
    b.addEventListener('pointerdown', (e) => {
      b.setPointerCapture(e.pointerId);
      set(true);
    });
    for (const n of ['pointerup', 'pointercancel', 'blur'] as const) b.addEventListener(n, () => b.hasAttribute('data-held') && set(false));
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('keydown', (e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && set(true));
    b.addEventListener('keyup', () => b.hasAttribute('data-held') && set(false));
  });
}
/** The last seconds of some values, one point every `every` seconds. */
export class Trace<K extends string> {
  values: Record<K, number[]>;
  private wait = 0;
  readonly every: number;
  private readonly length: number;
  constructor(names: readonly K[], seconds = 8, every = 0.03) {
    this.every = every;
    this.length = Math.round(seconds / every);
    this.values = Object.fromEntries(names.map((n) => [n, [] as number[]])) as Record<K, number[]>;
  }
  add(dt: number, now: () => Record<K, number>): void {
    this.wait -= dt;
    if (this.wait > 0) return;
    this.wait += this.every;
    const v = now();
    for (const k in this.values) {
      this.values[k].push(v[k]);
      if (this.values[k].length > this.length) this.values[k].shift();
    }
  }
  clear(): void {
    for (const k in this.values) this.values[k].length = 0;
    this.wait = 0;
  }
  /** Filled up with gaps, so that the newest value is always at the right edge. */
  full(k: K): number[] {
    const v = this.values[k];
    return [...new Array<number>(this.length - v.length).fill(NaN), ...v];
  }
}
