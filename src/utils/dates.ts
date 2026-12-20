/**
 * Dates that may be only a year, a month or a full day ("2022", "2022-05", "2022-05-14").
 * Used for when I started and finished a book, since I rarely remember the exact day.
 * No imports, so the content schema and the tests (tests/books) can both use it.
 */

const PARTIAL = /^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/;

export interface PartialDate {
  year: number;
  month?: number;
  day?: number;
}

/** Turn a YAML value (number, Date or text) into "YYYY", "YYYY-MM" or "YYYY-MM-DD", or null if it isn't one. */
export function normalizePartialDate(value: unknown): string | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return value.toISOString().slice(0, 10);
  }
  if (typeof value === 'number') value = String(value);
  if (typeof value !== 'string') return null;
  const text = value.trim();
  const parsed = parsePartialDate(text);
  return parsed ? text : null;
}

export function parsePartialDate(text: string): PartialDate | null {
  const m = PARTIAL.exec(text);
  if (!m) return null;
  const year = Number(m[1]);
  const month = m[2] ? Number(m[2]) : undefined;
  const day = m[3] ? Number(m[3]) : undefined;
  if (month !== undefined && (month < 1 || month > 12)) return null;
  if (day !== undefined) {
    const last = new Date(Date.UTC(year, month!, 0)).getUTCDate();
    if (day < 1 || day > last) return null;
  }
  return { year, month, day };
}

/** The first moment of the period, for sorting ("2022" sorts as 1 January 2022). */
export function partialDateStart(text: string): Date {
  const p = parsePartialDate(text);
  if (!p) throw new RangeError(`Not a partial date: ${text}`);
  return new Date(Date.UTC(p.year, (p.month ?? 1) - 1, p.day ?? 1));
}

/** "2022", "May 2022" or "May 14, 2022". */
export function formatPartialDate(text: string, locale = 'en-US'): string {
  const p = parsePartialDate(text);
  if (!p) return text;
  if (p.month === undefined) return String(p.year);
  const date = partialDateStart(text);
  return date.toLocaleDateString(locale, {
    year: 'numeric',
    month: 'long',
    ...(p.day !== undefined ? { day: 'numeric' } : {}),
    timeZone: 'UTC',
  });
}

/** Days from start to finish, counting both days. Only when both are full dates. */
export function daysBetween(start: string, end: string): number | null {
  const a = parsePartialDate(start);
  const b = parsePartialDate(end);
  if (!a?.day || !b?.day) return null;
  const ms = partialDateStart(end).getTime() - partialDateStart(start).getTime();
  if (ms < 0) return null;
  return Math.round(ms / 86_400_000) + 1;
}
