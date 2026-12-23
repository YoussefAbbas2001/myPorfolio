/**
 * Browser helpers shared by the guide's interactive figures.
 *
 * Pages use Astro's ClientRouter, so module scripts run once per visit: figures must
 * (re)initialise on `astro:page-load` and stop their timers on `astro:before-swap`.
 */
import { formatUnit, isLang, type Lang, type Unit } from '@/i18n/egx';
import { emit } from '@/lib/learning/contract';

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
  emit('learn:done', { course: 'egx', topic: slug });
}

/** A shuffled copy of a list. */
export function shuffle<T>(list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}

const scoreKey = (slug: string) => `egx:answers:${slug}`;

/** The reader's first answer to each question inside a chapter's text: id -> right or wrong. */
export function chapterAnswers(slug: string): Record<string, boolean> {
  return store.get<Record<string, boolean>>(scoreKey(slug), {});
}

/**
 * Remember a first answer and tell the score panel. Later tries don't change it.
 * Also reports it to learning analytics (only the reader's first try counts there too).
 */
export function recordAnswer(slug: string, id: string, right: boolean, kind: 'check' | 'game' = 'check'): void {
  const answers = chapterAnswers(slug);
  const first = !(id in answers);
  if (first) store.set(scoreKey(slug), { ...answers, [id]: right });
  emit('learn:answer', { course: 'egx', topic: slug, kind, id, right, first });
  document.dispatchEvent(new CustomEvent('egx:answer'));
}

/** Run `start` the first time a figure scrolls into view, so its animation isn't missed. */
export function whenVisible(el: Element, start: () => void): void {
  const seen = new IntersectionObserver(
    (entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      seen.disconnect();
      start();
    },
    { threshold: 0.35 },
  );
  seen.observe(el);
  onLeave(() => seen.disconnect());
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

/**
 * Wire up the <Slider> controls inside a figure: they show their value, and `onChange` gets all values by name.
 * Returns a function that reads the current values.
 */
export function sliders(root: HTMLElement, onChange: (values: Record<string, number>) => void): () => Record<string, number> {
  const inputs = [...root.querySelectorAll<HTMLInputElement>('input[data-slider]')];
  const read = () => Object.fromEntries(inputs.map((i) => [i.dataset.slider!, Number(i.value)]));
  const paint = (i: HTMLInputElement) => {
    paintSlider(i);
    const text = formatUnit(pageLang(), Number(i.value), i.dataset.unit as Unit);
    i.setAttribute('aria-valuetext', text);
    i.closest('[data-slider-box]')!.querySelector('output')!.textContent = text;
  };
  inputs.forEach((i) => {
    paint(i);
    i.addEventListener('input', () => {
      paint(i);
      onChange(read());
    });
  });
  onChange(read());
  return read;
}

/** One choice from a row of buttons (.m-chip or .m-seg) that share a data attribute. Calls `onPick` with its value. */
export function choices(root: HTMLElement, attr: string, onPick: (value: string) => void): void {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>(`[data-${attr}]`)];
  buttons.forEach((b) =>
    b.addEventListener('click', () => {
      buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      onPick(b.getAttribute(`data-${attr}`)!);
    }),
  );
}

/** Replace {name} in a sentence. */
export function fillText(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? ''));
}

/** A timer that stops by itself when the reader leaves the page. Returns a function that stops it. */
export function every(ms: number, tick: () => void): () => void {
  const id = window.setInterval(tick, ms);
  const stop = () => window.clearInterval(id);
  onLeave(stop);
  return stop;
}
