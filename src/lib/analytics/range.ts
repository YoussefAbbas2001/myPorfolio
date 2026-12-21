import type { DateRange } from './types.ts';

export const presets = {
  '7d': { label: 'Last 7 days', days: 7 },
  '30d': { label: 'Last 30 days', days: 30 },
  '90d': { label: 'Last 90 days', days: 90 },
  '365d': { label: 'Last 12 months', days: 365 },
} as const;

export type PresetKey = keyof typeof presets;

const DAY = 86_400_000;
const utcMidnight = (d: Date) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));

/** The last `days` days, today included. */
export function lastDays(days: number, now = new Date()): DateRange {
  const today = utcMidnight(now);
  return { start: new Date(today.getTime() - (days - 1) * DAY), end: new Date(today.getTime() + DAY - 1000) };
}

/** The range of the same length that ends right before this one, for "vs previous period". */
export function previousRange(range: DateRange): DateRange {
  const length = range.end.getTime() - range.start.getTime() + 1000;
  return { start: new Date(range.start.getTime() - length), end: new Date(range.start.getTime() - 1000) };
}

export const dayCount = (range: DateRange) => Math.round((range.end.getTime() + 1000 - range.start.getTime()) / DAY);

/** RFC 3339 without milliseconds: 2026-12-14T00:00:00Z */
export const isoSeconds = (d: Date) => d.toISOString().replace(/\.\d{3}Z$/, 'Z');

/** Every YYYY-MM-DD in the range, so days without visits still show as zero. */
export function daysIn(range: DateRange): string[] {
  const out: string[] = [];
  for (let t = utcMidnight(range.start).getTime(); t <= range.end.getTime(); t += DAY) out.push(new Date(t).toISOString().slice(0, 10));
  return out;
}
