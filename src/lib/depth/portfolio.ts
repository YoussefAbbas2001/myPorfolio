/** Portfolio risk, the frontier and the capital asset pricing model. */
import { solve, sum } from './stats.ts';

export type Matrix = readonly (readonly number[])[];
export const dot = (a: readonly number[], b: readonly number[]): number => sum(a.map((v, i) => v * b[i]!));
export const times = (m: Matrix, v: readonly number[]): number[] => m.map((row) => dot(row, v));
/** wᵀΣw */
export const portfolioVariance = (w: readonly number[], cov: Matrix): number => dot(w, times(cov, w));
export const covarianceOf = (sds: readonly number[], corr: Matrix): number[][] => corr.map((row, i) => row.map((c, j) => c * sds[i]! * sds[j]!));
/** Risk of `n` equal positions with the same volatility and the same correlation to each other. */
export const equalRisk = (n: number, vol: number, rho: number): number => vol * Math.sqrt(1 / n + (1 - 1 / n) * rho);
/** Weights with the least risk, allowing negative ones. */
export function minVariance(cov: Matrix): number[] {
  const x = solve(cov, cov.map(() => 1));
  const total = sum(x);
  return x.map((v) => v / total);
}
/** Weights with the best reward per unit of risk above the safe rate, allowing negative ones. */
export function tangency(cov: Matrix, mean: readonly number[], rf: number): number[] {
  const x = solve(cov, mean.map((m) => m - rf));
  const total = sum(x);
  return x.map((v) => v / total);
}
/** Least risk for each target return, from the closed-form solution with two constraints. */
export function frontier(cov: Matrix, mean: readonly number[], targets: readonly number[]): { target: number; risk: number; weights: number[] }[] {
  const ones = mean.map(() => 1);
  const [u, v] = [solve(cov, ones), solve(cov, mean)];
  const [a, b, c] = [dot(ones, u), dot(ones, v), dot(mean, v)];
  const d = a * c - b * b;
  return targets.map((target) => {
    const weights = u.map((ui, i) => (ui * (c - b * target) + v[i]! * (a * target - b)) / d);
    return { target, risk: Math.sqrt(portfolioVariance(weights, cov)), weights };
  });
}
export const capm = (rf: number, beta: number, premium: number): number => rf + beta * premium;
/** Two assets: risk of a share `w` in the first. */
export const pairRisk = (w: number, s1: number, s2: number, rho: number): number => Math.sqrt(w * w * s1 * s1 + (1 - w) ** 2 * s2 * s2 + 2 * w * (1 - w) * rho * s1 * s2);
