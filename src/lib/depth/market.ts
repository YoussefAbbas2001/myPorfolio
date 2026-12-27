/** The real Egyptian series behind the figures, built by scripts/egx-advanced-data.mjs. */
import data from '../../data/egx-advanced-market.json' with { type: 'json' };

export const market = data;
/** The months of the monthly series: ['2021-09', …] */
export const months: string[] = data.monthly.egx30.map((_, i) => {
  const [y, m] = data.monthly.first.split('-').map(Number) as [number, number];
  const at = y * 12 + m - 1 + i;
  return `${Math.floor(at / 12)}-${String((at % 12) + 1).padStart(2, '0')}`;
});
const names = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** 2026-11 becomes Nov 2026 */
export const monthName = (key: string): string => `${names[Number(key.slice(5, 7)) - 1]} ${key.slice(0, 4)}`;
/** Positions of each January, for the axis of a monthly chart, with the year as label. */
export const januaries: number[] = months.flatMap((m, i) => (m.endsWith('-01') ? [i] : []));
export const yearAt = (i: number): string => months[Math.round(i)]?.slice(0, 4) ?? '';
/** The index as seen by three people, each 100 at the first month: in pounds, in dollars and in what it buys. */
export const lenses = {
  egp: data.monthly.egx30,
  usd: data.monthly.egx30.map((v, i) => (v / data.monthly.usd[i]!) * data.monthly.usd[0]!),
  real: data.monthly.egx30.map((v, i) => (v / data.monthly.cpi[i]!) * 100),
};
