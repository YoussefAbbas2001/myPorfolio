/**
 * Builds src/data/egx-advanced-market.json, the real numbers behind the figures of "EGX, in depth" (/learn/egx/advanced).
 *
 *   node scripts/egx-advanced-data.mjs ../stocker
 *
 * It reads the market history saved with Stocker's tests and keeps only what the figures need: series rebased to 100,
 * rounded returns, and shares of a total. It never copies a price list.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const from = process.argv[2];
if (!from) throw new Error('Say where Stocker is: node scripts/egx-advanced-data.mjs ../stocker');
const read = (name) => JSON.parse(readFileSync(join(from, 'tests/fixtures', name), 'utf8'));
const bars = read('tradingview_bars.json');
const indices = read('tradingview_index_bars.json');
const macro = read('economy.json').tradingview;
const universe = read('tradingview_universe.json');

// Sessions are stamped at the exchange's midnight, so half a day is added before reading the date.
const day = (t) => new Date((t + 43200) * 1000).toISOString().slice(0, 10);
const closes = (list) => new Map(list.map((b) => [day(b[0]), b[4]]));
const round = (x, d = 1) => Number(x.toFixed(d));

const egx30 = closes(bars.EGX30);
const egx70 = closes(indices.EGX70EWI);
const comi = closes(bars.COMI);
const swdy = closes(bars.SWDY);
// The currency series starts in December 2021. The rate was held close to 15.7 before that.
const usd = closes(bars.USDEGP);
const cpi = new Map(macro['ECONOMICS:EGCPI'].map(([t, v]) => [day(t).slice(0, 7), v]));
const yoy = new Map(macro['ECONOMICS:EGIRYY'].map(([t, v]) => [day(t).slice(0, 7), v]));
const policy = macro['ECONOMICS:EGINTR'].map(([t, v]) => [day(t), v]);

/** The last value on or before a date. */
const last = (map, date) => {
  let out;
  for (const [d, v] of map) if (d <= date) out = v;
  else break;
  return out;
};
const months = [];
for (let y = 2021, m = 9; y < 2026 || m <= 11; m === 12 ? (y++, (m = 1)) : m++) months.push(`${y}-${String(m).padStart(2, '0')}`);
const ends = months.map((m) => `${m}-31`);
const rebased = (values, d = 1) => values.map((v) => round((v / values[0]) * 100, d));
let lastCpi = 0;
const monthly = {
  first: months[0],
  last: months.at(-1),
  egx30: rebased(ends.map((e) => last(egx30, e))),
  egx70: rebased(ends.map((e) => last(egx70, e))),
  usd: ends.map((e) => round(last(usd, e) ?? 15.7, 2)),
  cpi: rebased(months.map((m) => (lastCpi = cpi.get(m) ?? lastCpi))),
  policy: ends.map((e) => policy.findLast(([d]) => d <= e)[1]),
  inflation: months.map((m) => yoy.get(m) ?? null),
};

const dates = [...egx30.keys()];
const logs = (map, list) => list.slice(1).map((d, i) => Math.log(map.get(d) / map.get(list[i])));
const daily = logs(egx30, dates);
const byDay = dates.slice(1).map((d, i) => [d, daily[i]]).sort((a, b) => a[1] - b[1]);

// Weekly returns: the last session of each week, where all four series traded.
const week = (d) => Math.floor((Date.parse(d) / 86400000 + 4) / 7);
const common = dates.filter((d) => comi.has(d) && swdy.has(d) && last(egx70, d));
const weekEnds = common.filter((d, i) => i === common.length - 1 || week(d) !== week(common[i + 1]));
const weekly = Object.fromEntries(
  Object.entries({ egx30, egx70: new Map(common.map((d) => [d, last(egx70, d)])), comi, swdy }).map(([k, map]) => [k, logs(map, weekEnds).map((r) => round(r * 100))]),
);

/** The index and the dollar around a date, both 100 on the session before it. */
const around = (date, before = 10, after = 20) => {
  const at = dates.findIndex((d) => d >= date);
  const slice = dates.slice(at - before, at + after + 1);
  const base = dates[at - 1];
  return { date: dates[at], before, egx30: slice.map((d) => round((egx30.get(d) / egx30.get(base)) * 100)), usd: slice.map((d) => round((last(usd, d) / last(usd, base)) * 100)) };
};
const decisions = policy.filter(([d, v], i) => i && d >= '2021-10' && d <= '2026-12-01' && v !== policy[i - 1][1]).map(([d, v]) => ({ d, v, before: policy[policy.findIndex((p) => p[0] === d) - 1][1] }));

const shares = universe.filter((u) => u.market_cap_basic > 0 && u.type === 'stock');
const total = shares.reduce((s, u) => s + u.market_cap_basic, 0);
const largest = [...shares].sort((a, b) => b.market_cap_basic - a.market_cap_basic);
const sectors = {};
for (const u of shares) sectors[u.sector ?? 'Other'] = (sectors[u.sector ?? 'Other'] ?? 0) + u.market_cap_basic;

const out = {
  note: 'Built by scripts/egx-advanced-data.mjs from the history saved with Stocker. Series are rebased and returns are rounded; index levels are price only, without dividends.',
  source: 'TradingView and CAPMAS, through Stocker',
  asOf: dates.at(-1),
  monthly,
  daily: { from: dates[0], to: dates.at(-1), returns: daily.map((r) => round(r * 100)), worst: byDay.slice(0, 5).map(([d, r]) => [d, round(r * 100)]), best: byDay.slice(-5).reverse().map(([d, r]) => [d, round(r * 100)]) },
  weekly,
  events: { mar2022: around('2022-03-21'), oct2022: around('2022-10-27'), mar2024: around('2024-03-06') },
  decisions: decisions.map(({ d, v, before }) => {
    const at = dates.findIndex((x) => x > d);
    return { date: d, change: round(v - before, 2), next: at > 0 ? round(Math.log(egx30.get(dates[at]) / egx30.get(dates[at - 1])) * 100) : null };
  }),
  market: {
    companies: shares.length,
    top: largest.slice(0, 10).map((u) => [u.ticker.replace('EGX:', ''), round((u.market_cap_basic / total) * 100, 1)]),
    sectors: Object.entries(sectors).sort((a, b) => b[1] - a[1]).map(([k, v]) => [k, round((v / total) * 100, 1)]),
    /** One pair per share: a day's traded value in thousands of pounds, and its one-year daily beta. */
    beta: shares.filter((u) => u.beta_1_year != null && u.volume > 0).map((u) => [Math.max(1, Math.round((u.volume * u.close) / 1000)), round(u.beta_1_year, 2)]).sort((a, b) => a[0] - b[0]),
  },
};
writeFileSync('src/data/egx-advanced-market.json', JSON.stringify(out).replace(/"(\w+)":(?=[{[])/g, '\n"$1":') + '\n');
console.log(`Saved ${months.length} months and ${daily.length} days`);
