/**
 * Reading progress for a book, measured in chapters (or any other unit: items, patterns, lessons).
 *
 * Pure functions with no Astro imports, so they run in the schema, the pages, the browser and the tests.
 *
 * A book can describe what was read in three ways:
 *   chaptersRead: 10              -> ten chapters read, which ones doesn't matter (a plain bar)
 *   chaptersRead: "1-10"          -> exactly chapters 1 to 10 (the chapter map highlights them)
 *   chaptersRead: [1-3, 7, 9-11]  -> a mix, e.g. a reference book read out of order
 *   chaptersReadCount: 10         -> same as the first form; it's the number field in the /admin editor
 * With no chapter data, the percent `progress` field is used, and finished books count as 100%.
 */

export type ChapterSpec = number | string | (number | string)[];

export interface ProgressInput {
  status: string;
  /** Total number of chapters (or units). Defaults to the length of chapterTitles. */
  chapters?: number;
  chapterTitles?: string[];
  chaptersRead?: ChapterSpec;
  /** How many were read, when it doesn't matter which (the admin editor's number field). Same as a numeric chaptersRead. */
  chaptersReadCount?: number;
  /** Percent, used when there is no chapter data. */
  progress?: number;
  /** Singular name of what is counted: "chapter", "item", "pattern"… */
  unit?: string;
}

export interface ReadingProgress {
  /** 0 to 100, rounded. */
  percent: number;
  /** How many units are read. */
  read: number;
  /** Total units, when known. */
  total?: number;
  /** Which units are read (1-based), when the book says so. Null for a plain count. */
  positions: number[] | null;
  unit: string;
  unitPlural: string;
  /** "10 of 13 chapters", "16 of 23 patterns", or "" when progress is only a percent. */
  label: string;
  /** Where the number came from. */
  source: 'chapters' | 'percent' | 'status' | 'none';
}

export function pluralize(unit: string): string {
  if (/(s|x|ch|sh)$/.test(unit)) return `${unit}es`;
  if (/[^aeiou]y$/.test(unit)) return `${unit.slice(0, -1)}ies`;
  return `${unit}s`;
}

/**
 * Turn a chapter spec into sorted, unique chapter numbers.
 * Returns null for a plain count (a single number), and throws on anything it can't read.
 */
export function parseChapterSpec(spec: ChapterSpec, total?: number): number[] | null {
  if (typeof spec === 'number') {
    if (!Number.isInteger(spec) || spec < 0) throw new Error(`"${spec}" is not a whole number of chapters`);
    if (total !== undefined && spec > total) throw new Error(`${spec} chapters read, but the book has ${total}`);
    return null;
  }
  const parts = (Array.isArray(spec) ? spec : String(spec).split(','))
    .map((p) => String(p).trim())
    .filter(Boolean);
  const out = new Set<number>();
  for (const part of parts) {
    const m = /^(\d+)(?:\s*[-–]\s*(\d+))?$/.exec(part);
    if (!m) throw new Error(`"${part}" is not a chapter or a range like 3-7`);
    const from = Number(m[1]);
    const to = m[2] ? Number(m[2]) : from;
    if (from < 1 || to < from) throw new Error(`"${part}" is not a valid range`);
    if (total !== undefined && to > total) throw new Error(`Chapter ${to} is past the last chapter (${total})`);
    for (let c = from; c <= to; c++) out.add(c);
  }
  return [...out].sort((a, b) => a - b);
}

/** Collapse [1,2,3,7,9,10] into "1–3, 7, 9–10". */
export function formatChapterList(chapters: number[]): string {
  const runs: string[] = [];
  for (let i = 0; i < chapters.length; ) {
    let j = i;
    while (j + 1 < chapters.length && chapters[j + 1] === chapters[j]! + 1) j++;
    runs.push(i === j ? `${chapters[i]}` : `${chapters[i]}–${chapters[j]}`);
    i = j + 1;
  }
  return runs.join(', ');
}

/** chaptersRead wins; an empty string (left blank in the editor) counts as not set. */
function readSpec(book: ProgressInput): ChapterSpec | undefined {
  const r = book.chaptersRead;
  if (r !== undefined && !(typeof r === 'string' && !r.trim()) && !(Array.isArray(r) && !r.length)) return r;
  return book.chaptersReadCount;
}

export function readingProgress(book: ProgressInput): ReadingProgress {
  const unit = book.unit?.trim() || 'chapter';
  const unitPlural = pluralize(unit);
  const total = book.chapters ?? (book.chapterTitles?.length ? book.chapterTitles.length : undefined);
  const base = { unit, unitPlural, total };

  const spec = readSpec(book);
  if (spec !== undefined && total) {
    const positions = parseChapterSpec(spec, total);
    const read = positions ? positions.length : (spec as number);
    return {
      ...base,
      read,
      positions,
      percent: Math.round((read / total) * 100),
      label: `${read} of ${total} ${total === 1 ? unit : unitPlural}`,
      source: 'chapters',
    };
  }
  if (book.status === 'finished') {
    return { ...base, read: total ?? 0, positions: null, percent: 100, label: total ? `All ${total} ${unitPlural}` : '', source: 'status' };
  }
  if (book.progress !== undefined) {
    const read = total ? Math.round((book.progress / 100) * total) : 0;
    return { ...base, read, positions: null, percent: Math.round(book.progress), label: '', source: 'percent' };
  }
  return { ...base, read: 0, positions: null, percent: 0, label: '', source: 'none' };
}

/** Check a book's chapter fields; returns a message for the first problem, or null. Used by the content schema. */
export function chapterProblem(book: ProgressInput): string | null {
  const spec = readSpec(book);
  if (spec === undefined) return null;
  const total = book.chapters ?? book.chapterTitles?.length;
  if (!total) return 'Set "chapters" (how many there are) or "chapterTitles" to use "chaptersRead"';
  if (book.chapters && book.chapterTitles?.length && book.chapterTitles.length !== book.chapters) {
    return `"chapters" is ${book.chapters} but "chapterTitles" lists ${book.chapterTitles.length}`;
  }
  try {
    parseChapterSpec(spec, total);
    return null;
  } catch (e) {
    return (e as Error).message;
  }
}
