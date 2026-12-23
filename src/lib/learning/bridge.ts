/**
 * Listens for the course events in contract.ts and turns them into analytics events (events.ts paths).
 * The paths are handed to components/Analytics.astro through a `portfolio:track` DOM event, so this file
 * doesn't know which service stores them. Loaded on every page by components/LearningTracker.astro.
 */
import type { LearnEventMap } from './contract';
import { eventPath, type LearnEvent } from './events';

export const TRACK_EVENT = 'portfolio:track';
const sent = new Set<string>();

/** Record one event. The same path is sent at most once per page view. */
export function record(event: LearnEvent, title?: string): void {
  const path = eventPath(event);
  if (sent.has(path)) return;
  sent.add(path);
  document.dispatchEvent(new CustomEvent(TRACK_EVENT, { detail: { path, title: (title ?? path).slice(0, 200) } }));
}

function on<K extends keyof LearnEventMap>(name: K, handler: (d: LearnEventMap[K]) => void) {
  document.addEventListener(name, (e) => {
    const d = (e as CustomEvent<LearnEventMap[K]>).detail;
    if (d?.course && d.topic) handler(d);
  });
}

/** Send read/25…100 as the reader scrolls through the page's <article> (or body). */
function watchReading(course: string, unit: string) {
  const el = document.querySelector('article') ?? document.body;
  const marks = [25, 50, 75, 100] as const;
  let next = 0;
  let frame = 0;
  const check = () => {
    const box = el.getBoundingClientRect();
    const seen = Math.min(1, Math.max(0, (window.innerHeight - box.top) / Math.max(box.height, 1))) * 100;
    while (next < marks.length && seen >= marks[next]! - 0.5) record({ course, unit, kind: 'read', percent: marks[next++]! });
    if (next >= marks.length) stop();
  };
  const onScroll = () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(check);
  };
  const stop = () => window.removeEventListener('scroll', onScroll);
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('astro:before-swap', stop, { once: true });
  setTimeout(check, 1500);
}

export function startBridge(): void {
  const w = window as unknown as { __learnBridge?: boolean };
  if (w.__learnBridge) return;
  w.__learnBridge = true;

  on('learn:answer', (d) => {
    if (d.first === false) return;
    record({ course: d.course, unit: d.topic, kind: d.kind, item: d.id, outcome: d.right ? 'right' : 'wrong' }, d.text);
  });
  on('learn:start', (d) => record({ course: d.course, unit: d.topic, kind: 'start' }));
  on('learn:quiz', (d) => {
    if (d.first === false) record({ course: d.course, unit: d.topic, kind: 'retry' });
    else record({ course: d.course, unit: d.topic, kind: 'score', score: d.score, total: d.total });
  });
  on('learn:done', (d) => record({ course: d.course, unit: d.topic, kind: 'done' }));
  on('learn:figure', (d) => record({ course: d.course, unit: d.topic, kind: 'figure', item: d.id }, d.title));

  // Runs for the first page and after every client-side navigation; the URL check avoids doing it twice
  // when this module loads after the first astro:page-load has already fired.
  let current = '';
  const page = () => {
    if (current === location.href) return;
    current = location.href;
    sent.clear();
    const { course, topic } = document.documentElement.dataset;
    if (course && topic) watchReading(course, topic);
  };
  document.addEventListener('astro:page-load', page);
  if (document.readyState !== 'loading') page();
  else document.addEventListener('DOMContentLoaded', page, { once: true });
}
