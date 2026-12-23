/**
 * GoatCounter (https://www.goatcounter.com), a free, open-source and privacy-friendly analytics service.
 * Its API allows browser requests (CORS) with a read-only key, so the static site's dashboard can call it directly.
 * API reference: https://www.goatcounter.com/api
 */
import { daysIn, isoSeconds, previousRange } from './range.ts';
import { AnalyticsError, type AnalyticsProvider, type Breakdown, type DateRange, type FetchLike, type PageStat, type ProviderOptions, type Report } from './types.ts';

// ------------------------------------------------------------------ API shapes (only the fields we use)

interface GcDay {
  day: string;
  daily: number;
  hourly?: number[];
}
export interface GcTotal {
  total: number;
  total_events?: number;
  stats?: GcDay[];
}
export interface GcHits {
  hits: { path: string; title?: string; count: number; event?: boolean }[];
  total?: number;
  more?: boolean;
}
export interface GcPaths {
  paths: { id: number; path: string; title?: string; event?: boolean }[];
  more?: boolean;
}
export interface GcStats {
  stats: { id?: string; name: string; count: number }[];
  more?: boolean;
}

// ------------------------------------------------------------------ Pure mapping, tested in tests/analytics

export function toDaily(total: GcTotal, range: DateRange) {
  const byDay = new Map((total.stats ?? []).map((d) => [d.day.slice(0, 10), d]));
  return daysIn(range).map((day) => {
    const d = byDay.get(day);
    const hourly = d?.hourly?.length === 24 ? d.hourly : Array.from({ length: 24 }, () => 0);
    return { day, visitors: d?.daily ?? 0, hourly };
  });
}

export function toPages(hits: GcHits): { pages: PageStat[]; events: PageStat[] } {
  const all = hits.hits.map((h) => ({ path: h.path, title: h.title ?? '', count: h.count, event: !!h.event }));
  return { pages: all.filter((h) => !h.event), events: all.filter((h) => h.event) };
}

/** GoatCounter returns "" for unknown values; name them so the table doesn't show blank rows. */
export function toBreakdown(stats: GcStats, unknown = '(unknown)'): Breakdown[] {
  return stats.stats.map((s) => ({ name: s.name?.trim() || unknown, count: s.count, ...(s.id && { id: s.id }) }));
}

// ------------------------------------------------------------------ Client

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

function client({ endpoint, token, fetch: f = globalThis.fetch as unknown as FetchLike, spacing = 260 }: ProviderOptions) {
  const base = `${endpoint.replace(/\/$/, '')}/api/v0`;
  let last = 0;
  return async function get<T>(path: string, params: Record<string, string | number>): Promise<T> {
    const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
    for (let attempt = 0; attempt < 3; attempt++) {
      const wait = last + spacing - Date.now();
      if (wait > 0) await sleep(wait);
      last = Date.now();
      let res: Awaited<ReturnType<FetchLike>>;
      try {
        res = await f(`${base}${path}?${qs}`, { headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' } });
      } catch {
        throw new AnalyticsError(`Couldn't reach ${endpoint}. Check your connection and the site code in src/data/analytics.json.`);
      }
      if (res.status === 429) {
        await sleep(Math.min(5, Number(res.headers.get('X-Rate-Limit-Reset') ?? 1)) * 1000);
        continue;
      }
      if (res.status === 401) throw new AnalyticsError('GoatCounter rejected the API key. Create a new one and paste it again.', 401);
      if (res.status === 403) throw new AnalyticsError('This API key can\'t read statistics. Give it the "Read statistics" permission.', 403);
      if (!res.ok) throw new AnalyticsError(`GoatCounter answered ${res.status} for ${path}.`, res.status);
      return (await res.json()) as T;
    }
    throw new AnalyticsError('GoatCounter is rate limiting requests. Wait a few seconds and refresh.', 429);
  };
}

export const goatcounter: AnalyticsProvider = {
  id: 'goatcounter',
  label: 'GoatCounter',
  dashboardUrl: (endpoint) => endpoint,
  keyHelpUrl: (endpoint) => `${endpoint.replace(/\/$/, '')}/user/api`,

  async check(options) {
    const today = new Date();
    await client(options)<GcTotal>('/stats/total', { start: isoSeconds(new Date(today.getTime() - 3_600_000)), end: isoSeconds(today) });
  },

  async pathCounts(range, options, match) {
    const get = client(options);
    // 1. Every path the site has (GoatCounter lists them 200 at a time, sorted by id), keeping the ones we want.
    const wanted: GcPaths['paths'] = [];
    let after = 0;
    for (let page = 0; page < 100; page++) {
      const res = await get<GcPaths>('/paths', { limit: 200, ...(after && { after }) });
      wanted.push(...res.paths.filter((p) => match(p.path)));
      if (!res.more || !res.paths.length) break;
      after = res.paths[res.paths.length - 1]!.id;
    }
    // 2. Their visitor counts in the range, 100 paths per request.
    const span = { start: isoSeconds(range.start), end: isoSeconds(range.end) };
    const out: { path: string; count: number }[] = [];
    for (let i = 0; i < wanted.length; i += 100) {
      const chunk = wanted.slice(i, i + 100);
      const res = await get<GcHits>('/stats/hits', { ...span, limit: 100, include_paths: chunk.map((p) => p.id).join(',') });
      out.push(...res.hits.map((h) => ({ path: h.path, count: h.count })));
    }
    return out;
  },

  async report(range, options, withPrevious = true) {
    const get = client(options);
    const span = { start: isoSeconds(range.start), end: isoSeconds(range.end) };
    const list = { ...span, limit: 50 };
    const breakdown = (page: string) => get<GcStats>(`/stats/${page}`, list).then((s) => toBreakdown(s));

    // One request at a time keeps under the rate limit; the dashboard shows a loading state meanwhile.
    const total = await get<GcTotal>('/stats/total', span);
    const hits = await get<GcHits>('/stats/hits', { ...span, limit: 100 });
    const referrers = await breakdown('toprefs');
    const locations = await breakdown('locations');
    const browsers = await breakdown('browsers');
    const systems = await breakdown('systems');
    const sizes = await breakdown('sizes');
    const languages = await breakdown('languages');
    const campaigns = await breakdown('campaigns');
    let previousVisitors: number | null = null;
    if (withPrevious) {
      const prev = previousRange(range);
      const p = await get<GcTotal>('/stats/total', { start: isoSeconds(prev.start), end: isoSeconds(prev.end) });
      previousVisitors = p.total - (p.total_events ?? 0);
    }

    const { pages, events } = toPages(hits);
    const report: Report = {
      range,
      visitors: total.total - (total.total_events ?? 0),
      previousVisitors,
      eventVisitors: total.total_events ?? 0,
      daily: toDaily(total, range),
      pages,
      events,
      morePages: !!hits.more,
      referrers,
      campaigns,
      browsers,
      systems,
      sizes,
      locations,
      languages,
      fetchedAt: new Date().toISOString(),
    };
    return report;
  },
};
