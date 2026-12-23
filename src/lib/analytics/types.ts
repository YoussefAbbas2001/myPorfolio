/**
 * The analytics dashboard speaks this provider-neutral shape. A provider (GoatCounter today) turns its own
 * API into a Report, so the dashboard never knows which service counted the visits.
 * To add a provider, write a module that implements AnalyticsProvider and register it in index.ts.
 */

export interface DateRange {
  /** Inclusive, UTC midnight of the first day. */
  start: Date;
  /** Inclusive, the last moment of the last day. */
  end: Date;
}

/** One row of a ranked list: a browser, a country, a referrer… */
export interface Breakdown {
  name: string;
  count: number;
  /** Provider id, for drilling down later. */
  id?: string;
}

export interface PageStat {
  path: string;
  title: string;
  /** Unique visitors in the range. */
  count: number;
  /** True for events (clicks), false for page views. */
  event: boolean;
}

export interface DayPoint {
  /** YYYY-MM-DD */
  day: string;
  visitors: number;
  /** 24 values, visitors per hour of that day (in the provider's time zone). */
  hourly: number[];
}

export interface Report {
  range: DateRange;
  /** Unique visitors in the range (page views only). */
  visitors: number;
  /** Same measure for the period of the same length just before, when it was fetched. */
  previousVisitors: number | null;
  /** Visitors that triggered at least one event (CV download, email, outbound link…). */
  eventVisitors: number;
  daily: DayPoint[];
  pages: PageStat[];
  events: PageStat[];
  /** True when there are more pages than were fetched. */
  morePages: boolean;
  referrers: Breakdown[];
  campaigns: Breakdown[];
  browsers: Breakdown[];
  systems: Breakdown[];
  sizes: Breakdown[];
  locations: Breakdown[];
  languages: Breakdown[];
  fetchedAt: string;
}

export type FetchLike = (input: string, init?: { headers?: Record<string, string> }) => Promise<{
  ok: boolean;
  status: number;
  headers: { get(name: string): string | null };
  json(): Promise<unknown>;
}>;

export interface ProviderOptions {
  /** Base address of the service, e.g. https://abc.goatcounter.com */
  endpoint: string;
  /** Read-only API key. */
  token: string;
  fetch?: FetchLike;
  /** Wait between requests, in ms (GoatCounter allows 4 per second). */
  spacing?: number;
}

export interface AnalyticsProvider {
  id: string;
  label: string;
  /** Link to the provider's own dashboard. */
  dashboardUrl(endpoint: string): string;
  /** Where to create a read-only API key. */
  keyHelpUrl(endpoint: string): string;
  /** Throws an AnalyticsError with a clear message when the key or endpoint doesn't work. */
  check(options: ProviderOptions): Promise<void>;
  report(range: DateRange, options: ProviderOptions, withPrevious?: boolean): Promise<Report>;
  /**
   * Unique visitors in the range for every path (page or event) that `match` accepts, however many there are.
   * Used by the learning dashboard, which needs hundreds of quiz event paths, not just the top 100.
   */
  pathCounts(range: DateRange, options: ProviderOptions, match: (path: string) => boolean): Promise<{ path: string; count: number }[]>;
}

export class AnalyticsError extends Error {
  readonly status?: number;
  constructor(message: string, status?: number) {
    super(message);
    this.name = 'AnalyticsError';
    this.status = status;
  }
}
