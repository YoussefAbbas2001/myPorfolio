/**
 * Learning events: what readers do inside a course (EGX guide, robotics reference…), named as short paths
 * so any analytics service that counts paths can store them, and the admin dashboard can read them back.
 *
 *   learn/<course>/<unit>/read/50                 scrolled through half of the unit
 *   learn/<course>/<unit>/check/<id>/right        first answer to a one-question check in the text
 *   learn/<course>/<unit>/game/<id>/wrong         first result of a sorting or ordering game
 *   learn/<course>/<unit>/start                   started the unit's quiz
 *   learn/<course>/<unit>/quiz/<question>/right   answer to a quiz question (first attempt on the page)
 *   learn/<course>/<unit>/score/4-of-5            finished the quiz with that score (first attempt)
 *   learn/<course>/<unit>/retry                   took the quiz again
 *   learn/<course>/<unit>/done                    marked the unit as done
 *   learn/<course>/<unit>/figure/<name>           first touch of an interactive figure
 *
 * Pure: no DOM, no Astro. Tested in tests/learning.
 */

export type LearnKind = 'read' | 'check' | 'game' | 'start' | 'quiz' | 'score' | 'retry' | 'done' | 'figure';
export type Outcome = 'right' | 'wrong';

export type LearnEvent =
  | { course: string; unit: string; kind: 'read'; percent: 25 | 50 | 75 | 100 }
  | { course: string; unit: string; kind: 'check' | 'game' | 'quiz'; item: string; outcome: Outcome }
  | { course: string; unit: string; kind: 'score'; score: number; total: number }
  | { course: string; unit: string; kind: 'start' | 'retry' | 'done' }
  | { course: string; unit: string; kind: 'figure'; item: string };

export const PREFIX = 'learn';

/** Lowercase letters, digits, dots and dashes only, so ids are safe in a path. */
export function slugPart(value: string): string {
  return String(value)
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9.-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
}

export function eventPath(e: LearnEvent): string {
  const base = [PREFIX, slugPart(e.course), slugPart(e.unit), e.kind];
  switch (e.kind) {
    case 'read':
      return [...base, String(e.percent)].join('/');
    case 'check':
    case 'game':
    case 'quiz':
      return [...base, slugPart(e.item), e.outcome].join('/');
    case 'score':
      return [...base, `${Math.max(0, Math.round(e.score))}-of-${Math.max(1, Math.round(e.total))}`].join('/');
    case 'figure':
      return [...base, slugPart(e.item)].join('/');
    default:
      return base.join('/');
  }
}

/** Read a path back into an event, or null if it isn't one. */
export function parseEventPath(path: string): LearnEvent | null {
  const parts = path.replace(/^\//, '').split('/');
  if (parts[0] !== PREFIX || parts.length < 4) return null;
  const [, course, unit, kind, a, b] = parts as [string, string, string, string, string?, string?];
  switch (kind) {
    case 'read': {
      const percent = Number(a);
      return [25, 50, 75, 100].includes(percent) && parts.length === 5 ? { course, unit, kind, percent: percent as 25 | 50 | 75 | 100 } : null;
    }
    case 'check':
    case 'game':
    case 'quiz':
      return a && (b === 'right' || b === 'wrong') && parts.length === 6 ? { course, unit, kind, item: a, outcome: b } : null;
    case 'score': {
      const m = /^(\d+)-of-(\d+)$/.exec(a ?? '');
      return m && parts.length === 5 ? { course, unit, kind, score: Number(m[1]), total: Number(m[2]) } : null;
    }
    case 'figure':
      return a && parts.length === 5 ? { course, unit, kind, item: a } : null;
    case 'start':
    case 'retry':
    case 'done':
      return parts.length === 4 ? { course, unit, kind } : null;
    default:
      return null;
  }
}
