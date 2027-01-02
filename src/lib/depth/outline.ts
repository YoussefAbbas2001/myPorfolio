/** The order of the chapters and what each one needs. Pure, so the build and the tests check the same rules. */
export const levels = { E: 'Essential', I: 'Intermediate', A: 'Advanced' } as const;
export type Level = keyof typeof levels;
export interface ChapterInfo {
  slug: string;
  number: number;
  module: string;
  title: string;
  needs: string[];
}
/** The label a reader sees: 1.4 */
export const label = (n: number, part = 1): string => `${part}.${n}`;

export function outlineProblems(chapters: readonly ChapterInfo[], modules: readonly string[]): string[] {
  const out: string[] = [];
  const at = new Map(chapters.map((c) => [c.slug, c]));
  const numbers = chapters.map((c) => c.number).sort((a, b) => a - b);
  numbers.forEach((n, i) => n !== i + 1 && out.push(`chapter numbers should run from 1 without gaps, but number ${i + 1} is ${n}`));
  for (const c of chapters) {
    if (!modules.includes(c.module)) out.push(`${c.slug}: the module "${c.module}" is not in egx-advanced.json`);
    for (const need of c.needs) {
      const other = at.get(need);
      if (!other) out.push(`${c.slug}: needs "${need}", which doesn't exist`);
      else if (other.number >= c.number) out.push(`${c.slug}: needs "${need}", which comes later`);
    }
  }
  return out;
}
/** Every earlier chapter that `slug` stands on, directly or through another one. */
export function standsOn(slug: string, chapters: readonly Pick<ChapterInfo, 'slug' | 'needs'>[]): string[] {
  const found = new Set<string>();
  const visit = (s: string) => chapters.find((c) => c.slug === s)?.needs.forEach((n) => !found.has(n) && (found.add(n), visit(n)));
  visit(slug);
  return chapters.map((c) => c.slug).filter((s) => found.has(s));
}
/** The links worth drawing: a need that is already reached through another need is left out. */
export const directNeeds = (c: Pick<ChapterInfo, 'slug' | 'needs'>, chapters: readonly Pick<ChapterInfo, 'slug' | 'needs'>[]): string[] =>
  c.needs.filter((n) => !c.needs.some((other) => other !== n && standsOn(other, chapters).includes(n)));
/** How many chapters have to be read one after the other before this one. Gives the column of a chapter on the map. */
export const stepOf = (slug: string, chapters: readonly Pick<ChapterInfo, 'slug' | 'needs'>[]): number =>
  Math.max(-1, ...(chapters.find((c) => c.slug === slug)?.needs ?? []).map((n) => stepOf(n, chapters))) + 1;

/** How long some reading takes, in words: a few minutes stay minutes, and the rest is rounded to hours. */
export function readingTime(minutes: number): string {
  if (minutes < 50) return `about ${minutes} minutes`;
  const hours = Math.max(1, Math.round(minutes / 60));
  return hours === 1 ? 'about an hour' : `about ${hours} hours`;
}
/** Whether a guess counts as close. The last digits of a subtraction are noise, so a guess on the edge is inside. */
export const isClose = (guess: number, answer: number, close: number): boolean => Math.abs(guess - answer) <= close + 1e-9;

export interface Question {
  id: string;
  q: string;
  options: string[];
  /** Counting from 1. */
  correct: number;
  why: string;
  /** The chapter to read again, for a question that repeats an earlier one. */
  from?: string;
}
export interface Practice {
  checks: Question[];
  quiz: Question[];
}
export function practiceProblems(p: Practice, chapters: readonly string[]): string[] {
  const all = [...p.checks, ...p.quiz];
  const ids = all.map((q) => q.id);
  return [
    ...all.filter((q) => q.from && !chapters.includes(q.from)).map((q) => `"${q.id}": "from" is "${q.from}", which is not a chapter`),
    ...all.filter((q) => q.correct < 1 || q.correct > q.options.length).map((q) => `"${q.id}": "correct" is ${q.correct}, but there are ${q.options.length} options`),
    ...[...new Set(ids.filter((x, i) => ids.indexOf(x) !== i))].map((id) => `the id "${id}" is used twice`),
  ];
}
