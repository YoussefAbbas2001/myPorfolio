/** Numbers derived from a Report for the dashboard: trends, sections, busiest hours. Pure and tested. */
import type { DayPoint, PageStat, Report } from './types.ts';

/** Percent change, or null when there is nothing to compare with. */
export function change(current: number, previous: number | null): number | null {
  if (previous === null || previous === 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

/** Group long ranges into weeks or months so the chart stays readable. */
export function bucket(daily: DayPoint[]): { label: string; start: string; visitors: number }[] {
  const size = daily.length > 120 ? 'month' : daily.length > 45 ? 'week' : 'day';
  const groups = new Map<string, { label: string; start: string; visitors: number }>();
  daily.forEach((d, i) => {
    const key = size === 'month' ? d.day.slice(0, 7) : size === 'week' ? String(Math.floor(i / 7)) : d.day;
    const g = groups.get(key) ?? { label: size, start: d.day, visitors: 0 };
    g.visitors += d.visitors;
    groups.set(key, g);
  });
  return [...groups.values()];
}

/** Visitors by weekday (0 = Monday) and hour, summed over the range. */
export function weekHourGrid(daily: DayPoint[]): number[][] {
  const grid = Array.from({ length: 7 }, () => Array.from({ length: 24 }, () => 0));
  for (const d of daily) {
    const weekday = (new Date(`${d.day}T00:00:00Z`).getUTCDay() + 6) % 7;
    d.hourly.forEach((v, h) => (grid[weekday]![h]! += v));
  }
  return grid;
}

/** Which part of the site a path belongs to: /books/x -> "books". The home page is "home". */
export function sectionOf(path: string, base = '/'): string {
  const rest = path.startsWith(base) ? path.slice(base.length) : path.replace(/^\//, '');
  const first = rest.replace(/^\//, '').split(/[/?#]/)[0];
  if (!first) return 'home';
  if (first === 'learn') return 'guides';
  return first;
}

/** Visitors per section, largest first. A visitor who saw two pages counts on both. */
export function bySection(pages: PageStat[], base = '/'): { name: string; count: number }[] {
  const m = new Map<string, number>();
  for (const p of pages) m.set(sectionOf(p.path, base), (m.get(sectionOf(p.path, base)) ?? 0) + p.count);
  return [...m].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
}

export function peakDay(daily: DayPoint[]): DayPoint | null {
  return daily.reduce<DayPoint | null>((best, d) => (!best || d.visitors > best.visitors ? d : best), null);
}

/** A CSV of every list in the report, for spreadsheets. */
export function toCsv(report: Report): string {
  const esc = (v: string | number) => (/[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
  const rows: (string | number)[][] = [['section', 'name', 'detail', 'visitors']];
  report.daily.forEach((d) => rows.push(['day', d.day, '', d.visitors]));
  report.pages.forEach((p) => rows.push(['page', p.path, p.title, p.count]));
  report.events.forEach((p) => rows.push(['event', p.path, p.title, p.count]));
  const lists = { referrer: report.referrers, campaign: report.campaigns, country: report.locations, language: report.languages, browser: report.browsers, system: report.systems, screen: report.sizes };
  for (const [section, list] of Object.entries(lists)) list.forEach((b) => rows.push([section, b.name, '', b.count]));
  return rows.map((r) => r.map(esc).join(',')).join('\n');
}
