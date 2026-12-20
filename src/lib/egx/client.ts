/**
 * Browser helpers shared by the guide's interactive figures.
 *
 * Pages use Astro's ClientRouter, so module scripts run once per visit: figures must
 * (re)initialise on `astro:page-load` and stop their timers on `astro:before-swap`.
 */
import { isLang, type Lang } from '@/i18n/egx';

export function onPageLoad(init: () => void): void {
  document.addEventListener('astro:page-load', init);
}

/** Run `cleanup` once, when the reader navigates away from the current page. */
export function onLeave(cleanup: () => void): void {
  document.addEventListener('astro:before-swap', cleanup, { once: true });
}

export function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function pageLang(): Lang {
  const lang = document.documentElement.dataset.lang;
  return isLang(lang) ? lang : 'en';
}

/** Parse the JSON a component serialised into a data attribute (its translated strings). */
export function readData<T>(el: HTMLElement, attr = 'copy'): T {
  return JSON.parse(el.dataset[attr] ?? '{}') as T;
}

/** Show the filled part of an M3 slider (.m-slider uses --fill). */
export function paintSlider(input: HTMLInputElement): void {
  const min = Number(input.min || 0);
  const max = Number(input.max || 100);
  const pct = ((Number(input.value) - min) / (max - min || 1)) * 100;
  input.style.setProperty('--fill', `${pct}%`);
}

/** localStorage that never throws (private mode, blocked storage). */
export const store = {
  get<T>(key: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(key);
      return raw === null ? fallback : (JSON.parse(raw) as T);
    } catch {
      return fallback;
    }
  },
  set(key: string, value: unknown): void {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      /* storage unavailable: progress just isn't remembered */
    }
  },
};

const DONE_KEY = 'egx:done';

export function doneChapters(): string[] {
  return store.get<string[]>(DONE_KEY, []);
}

export function markChapterDone(slug: string): void {
  const done = new Set(doneChapters());
  done.add(slug);
  store.set(DONE_KEY, [...done]);
}

/** Animate a number shown in an element from its current value to `to`. */
export function tweenNumber(from: number, to: number, ms: number, onFrame: (value: number) => void): () => void {
  if (reducedMotion() || ms <= 0) {
    onFrame(to);
    return () => {};
  }
  let raf = 0;
  const start = performance.now();
  const step = (now: number) => {
    const t = Math.min(1, (now - start) / ms);
    const eased = 1 - (1 - t) ** 3;
    onFrame(from + (to - from) * eased);
    if (t < 1) raf = requestAnimationFrame(step);
  };
  raf = requestAnimationFrame(step);
  return () => cancelAnimationFrame(raf);
}
