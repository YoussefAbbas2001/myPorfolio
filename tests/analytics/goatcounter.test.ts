import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goatcounter, toBreakdown, toDaily, toPages } from '../../src/lib/analytics/goatcounter.ts';
import { lastDays, previousRange, dayCount, daysIn } from '../../src/lib/analytics/range.ts';
import { bucket, bySection, change, sectionOf, toCsv, weekHourGrid } from '../../src/lib/analytics/summary.ts';
import type { FetchLike } from '../../src/lib/analytics/types.ts';

const now = new Date('2026-12-21T09:30:00Z');

test('ranges cover whole UTC days, today included', () => {
  const r = lastDays(7, now);
  assert.equal(r.start.toISOString(), '2026-12-15T00:00:00.000Z');
  assert.equal(r.end.toISOString(), '2026-12-21T23:59:59.000Z');
  assert.equal(dayCount(r), 7);
  const p = previousRange(r);
  assert.equal(p.start.toISOString(), '2026-12-08T00:00:00.000Z');
  assert.equal(p.end.toISOString(), '2026-12-14T23:59:59.000Z');
  assert.equal(daysIn(r).length, 7);
});

test('days without visits are filled with zeros', () => {
  const r = lastDays(3, now);
  const daily = toDaily({ total: 5, stats: [{ day: '2026-12-20', daily: 5, hourly: Array.from({ length: 24 }, (_, h) => (h === 9 ? 5 : 0)) }] }, r);
  assert.deepEqual(daily.map((d) => d.visitors), [0, 5, 0]);
  assert.equal(daily[0]!.hourly.length, 24);
});

test('pages and events are split, and blank names get a label', () => {
  const { pages, events } = toPages({ hits: [{ path: '/books', title: 'Books', count: 4 }, { path: 'download-cv', count: 2, event: true }] });
  assert.equal(pages.length, 1);
  assert.equal(events[0]!.path, 'download-cv');
  assert.deepEqual(toBreakdown({ stats: [{ name: '', count: 3 }] }), [{ name: '(unknown)', count: 3 }]);
});

test('summaries: change, sections, buckets, busiest hours, CSV', () => {
  assert.equal(change(150, 100), 50);
  assert.equal(change(10, 0), null);
  assert.equal(sectionOf('/myPorfolio/books/x', '/myPorfolio/'), 'books');
  assert.equal(sectionOf('/myPorfolio/', '/myPorfolio/'), 'home');
  assert.equal(sectionOf('/learn/egx/en/a'), 'guides');
  assert.deepEqual(bySection([{ path: '/books/a', title: '', count: 2, event: false }, { path: '/books/b', title: '', count: 3, event: false }, { path: '/', title: '', count: 1, event: false }]), [
    { name: 'books', count: 5 },
    { name: 'home', count: 1 },
  ]);
  const days = daysIn(lastDays(90, now)).map((day) => ({ day, visitors: 1, hourly: Array.from({ length: 24 }, () => 0) }));
  assert.equal(bucket(days).length, 13); // weeks
  assert.equal(bucket(days.slice(0, 30)).length, 30); // days
  const grid = weekHourGrid([{ day: '2026-12-21', visitors: 2, hourly: Array.from({ length: 24 }, (_, h) => (h === 9 ? 2 : 0)) }]);
  assert.equal(grid[0]![9], 2); // 2026-12-21 is a Monday
});

test('the client sends the key, spaces requests and builds a report', async () => {
  const calls: string[] = [];
  const fake: FetchLike = async (input, init) => {
    calls.push(input);
    assert.equal(init?.headers?.Authorization, 'Bearer k');
    const path = new URL(input).pathname;
    const body =
      path.endsWith('/stats/total') ? { total: 12, total_events: 2, stats: [] } : path.endsWith('/stats/hits') ? { hits: [{ path: '/', title: 'Home', count: 10 }], more: false } : { stats: [{ name: 'Egypt', count: 7 }] };
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => body };
  };
  const report = await goatcounter.report(lastDays(7, now), { endpoint: 'https://x.goatcounter.com/', token: 'k', fetch: fake, spacing: 0 });
  assert.equal(report.visitors, 10);
  assert.equal(report.previousVisitors, 10);
  assert.equal(report.eventVisitors, 2);
  assert.equal(report.locations[0]!.name, 'Egypt');
  assert.ok(calls[0]!.startsWith('https://x.goatcounter.com/api/v0/stats/total?start=2026-12-15T00%3A00%3A00Z'));
  assert.equal(calls.length, 10);
  assert.match(toCsv(report), /^section,name,detail,visitors/);
});

test('a rejected key gives a clear message', async () => {
  const fake: FetchLike = async () => ({ ok: false, status: 401, headers: { get: () => null }, json: async () => ({}) });
  await assert.rejects(goatcounter.check({ endpoint: 'https://x.goatcounter.com', token: 'bad', fetch: fake, spacing: 0 }), /rejected the API key/);
});

test('pathCounts pages through every path and counts only the matching ones', async () => {
  const calls: string[] = [];
  const fake: FetchLike = async (input) => {
    calls.push(input);
    const url = new URL(input);
    if (url.pathname.endsWith('/paths')) {
      const after = Number(url.searchParams.get('after') ?? 0);
      const all = Array.from({ length: 450 }, (_, i) => ({ id: i + 1, path: i % 3 === 0 ? `learn/egx/u/quiz/q${i}/right` : `/page-${i}` }));
      const page = all.filter((p) => p.id > after).slice(0, 200);
      return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ paths: page, more: page.at(-1)!.id < 450 }) };
    }
    const ids = url.searchParams.get('include_paths')!.split(',');
    return { ok: true, status: 200, headers: { get: () => null }, json: async () => ({ hits: ids.map((id) => ({ path: `p${id}`, count: 1 })) }) };
  };
  const out = await goatcounter.pathCounts(lastDays(7, now), { endpoint: 'https://x.goatcounter.com', token: 'k', fetch: fake, spacing: 0 }, (p) => p.startsWith('learn/'));
  assert.equal(out.length, 150);
  assert.equal(calls.filter((c) => c.includes('/paths')).length, 3);
  assert.equal(calls.filter((c) => c.includes('/stats/hits')).length, 2); // 100 + 50
});
