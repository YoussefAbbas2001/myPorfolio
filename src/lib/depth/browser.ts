/** Browser helpers for the pages of "EGX, in depth". Pages change without a reload, so scripts start on every page load and stop on leaving. */
export const onPageLoad = (init: () => void): void => document.addEventListener('astro:page-load', init);
export const onLeave = (cleanup: () => void): void => document.addEventListener('astro:before-swap', cleanup, { once: true });
export const reducedMotion = (): boolean => matchMedia('(prefers-reduced-motion: reduce)').matches;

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
const DONE = 'egx-advanced:done';
export const doneChapters = (): string[] => store.get<string[]>(DONE, []);
export function markDone(chapter: string): void {
  store.set(DONE, [...new Set([...doneChapters(), chapter])]);
  emit('done');
}

type Moment = 'start' | 'answer' | 'quiz' | 'done' | 'figure';
/** Tells the statistics what happened, as described in src/lib/learning/contract.ts. Nothing here knows who counts. */
export function emit(name: Moment, detail: object = {}): void {
  const { course, topic } = document.documentElement.dataset;
  document.dispatchEvent(new CustomEvent(`learn:${name}`, { detail: { course, topic, ...detail } }));
}
export function answered(kind: 'check' | 'quiz', id: string, choice: number, right: boolean): void {
  const key = `egx-advanced:answers:${document.documentElement.dataset.topic}`;
  const answers = store.get<Record<string, boolean>>(key, {});
  const first = !(id in answers);
  if (first) store.set(key, { ...answers, [id]: right });
  emit('answer', { kind, id, choice, right, first });
}
export function shuffle<T>(list: readonly T[]): T[] {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j]!, out[i]!];
  }
  return out;
}
