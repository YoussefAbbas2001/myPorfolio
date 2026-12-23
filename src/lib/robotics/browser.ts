/**
 * Browser helpers for the robotics pages.
 *
 * Pages use Astro's ClientRouter, so module scripts run once per visit: components must
 * (re)initialise on `astro:page-load` and stop on `astro:before-swap`.
 */
export function onPageLoad(init: () => void): void {
  document.addEventListener('astro:page-load', init);
}
export function onLeave(cleanup: () => void): void {
  document.addEventListener('astro:before-swap', cleanup, { once: true });
}
export const reducedMotion = (): boolean => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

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

const DONE = 'robotics:done';
export const doneTopics = (): string[] => store.get<string[]>(DONE, []);
export function markDone(topic: string): void {
  store.set(DONE, [...new Set([...doneTopics(), topic])]);
  emit('done', {});
}

/** What the pages tell the analytics. It listens on `document`; nothing here knows who counts. */
export interface LearnEvents {
  start: object;
  answer: { kind: 'check' | 'quiz'; id: string; choice: number; right: boolean; first: boolean };
  quiz: { score: number; total: number; first: boolean };
  done: object;
  figure: { id: string };
}
export function emit<K extends keyof LearnEvents>(name: K, detail: LearnEvents[K]): void {
  const { course, topic } = document.documentElement.dataset;
  document.dispatchEvent(new CustomEvent(`learn:${name}`, { detail: { course, topic, ...detail } }));
}

/** Report an answer, and whether it is the reader's first try at this question. */
export function answered(kind: 'check' | 'quiz', id: string, choice: number, right: boolean): void {
  const key = `robotics:answers:${document.documentElement.dataset.topic}`;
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
