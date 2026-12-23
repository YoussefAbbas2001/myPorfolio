/**
 * A toy model for the ManyFutures figure: how much luck is left when you own more companies.
 * Each company's year = the market's year (shared by all) + its own luck. Numbers are invented for teaching.
 */
import { gaussian } from './price-sim.ts';

export const MODEL = { average: 0.12, market: 0.18, own: 0.42 };

/** One possible year for a basket of `companies` equal parts, as a fraction (0.1 = +10%). Never below -100%. */
export function basketYear(companies: number, rng: () => number): number {
  const market = MODEL.market * gaussian(rng);
  let sum = 0;
  for (let i = 0; i < companies; i++) sum += Math.max(-1, MODEL.average + market + MODEL.own * gaussian(rng));
  return sum / companies;
}

/** Many possible years, from worst to best. */
export function possibleYears(companies: number, runs: number, rng: () => number): number[] {
  return Array.from({ length: runs }, () => basketYear(companies, rng)).sort((a, b) => a - b);
}
