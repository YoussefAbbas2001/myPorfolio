/** Statistics used by the figures and checked by the tests. Plain arrays in, plain numbers out. */
export const sum = (x: readonly number[]): number => x.reduce((a, b) => a + b, 0);
export const mean = (x: readonly number[]): number => sum(x) / x.length;
/** Sample variance (divides by n − 1). */
export function variance(x: readonly number[]): number {
  const m = mean(x);
  return sum(x.map((v) => (v - m) ** 2)) / (x.length - 1);
}
export const sd = (x: readonly number[]): number => Math.sqrt(variance(x));
export function covariance(x: readonly number[], y: readonly number[]): number {
  const [mx, my] = [mean(x), mean(y)];
  return sum(x.map((v, i) => (v - mx) * (y[i]! - my))) / (x.length - 1);
}
export const correlation = (x: readonly number[], y: readonly number[]): number => covariance(x, y) / (sd(x) * sd(y));
export function quantile(x: readonly number[], p: number): number {
  const s = [...x].sort((a, b) => a - b);
  const at = (s.length - 1) * p;
  const low = Math.floor(at);
  return s[low]! + (s[Math.min(s.length - 1, low + 1)]! - s[low]!) * (at - low);
}
/** Mean, standard deviation, skewness and kurtosis (3 for a bell curve). */
export function moments(x: readonly number[]) {
  const m = mean(x);
  const s = Math.sqrt(mean(x.map((v) => (v - m) ** 2)));
  return { mean: m, sd: s, skew: mean(x.map((v) => ((v - m) / s) ** 3)), kurtosis: mean(x.map((v) => ((v - m) / s) ** 4)) };
}

export interface Fit {
  alpha: number;
  beta: number;
  /** Share of the variance that the line explains. */
  r2: number;
  /** Standard error of beta. */
  se: number;
  /** Standard deviation of what the line leaves unexplained. */
  residual: number;
}
/** The least-squares line y = alpha + beta·x. */
export function regress(y: readonly number[], x: readonly number[]): Fit {
  const [mx, my] = [mean(x), mean(y)];
  const sxx = sum(x.map((v) => (v - mx) ** 2));
  const beta = sum(x.map((v, i) => (v - mx) * (y[i]! - my))) / sxx;
  const alpha = my - beta * mx;
  const rss = sum(x.map((v, i) => (y[i]! - alpha - beta * v) ** 2));
  const s2 = rss / (x.length - 2);
  return { alpha, beta, r2: 1 - rss / sum(y.map((v) => (v - my) ** 2)), se: Math.sqrt(s2 / sxx), residual: Math.sqrt(s2) };
}

/** Solves a·x = b by elimination with pivoting. Small systems only. */
export function solve(a: readonly (readonly number[])[], b: readonly number[]): number[] {
  const n = b.length;
  const m = a.map((row, i) => [...row, b[i]!]);
  for (let i = 0; i < n; i++) {
    let p = i;
    for (let r = i + 1; r < n; r++) if (Math.abs(m[r]![i]!) > Math.abs(m[p]![i]!)) p = r;
    [m[i], m[p]] = [m[p]!, m[i]!];
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const k = m[r]![i]! / m[i]![i]!;
      for (let c = i; c <= n; c++) m[r]![c]! -= k * m[i]![c]!;
    }
  }
  return m.map((row, i) => row[n]! / row[i]!);
}
/** Dimson's beta: regress on today's market return and `lags` earlier ones, then add the slopes. */
export function dimson(share: readonly number[], market: readonly number[], lags: number): number {
  const rows = share.slice(lags).map((_, t) => [1, ...Array.from({ length: lags + 1 }, (_, k) => market[t + lags - k]!)]);
  const y = share.slice(lags);
  const k = lags + 2;
  const xtx = Array.from({ length: k }, (_, i) => Array.from({ length: k }, (_, j) => sum(rows.map((r) => r[i]! * r[j]!))));
  const xty = Array.from({ length: k }, (_, i) => sum(rows.map((r, t) => r[i]! * y[t]!)));
  return sum(solve(xtx, xty).slice(1));
}

/** Area under the bell curve to the left of z (Abramowitz and Stegun 7.1.26, error below 0.0000002). */
export function normalCdf(z: number): number {
  const t = 1 / (1 + (0.3275911 * Math.abs(z)) / Math.SQRT2);
  const poly = t * (0.254829592 + t * (-0.284496736 + t * (1.421413741 + t * (-1.453152027 + t * 1.061405429))));
  const tail = 0.5 * poly * Math.exp((-z * z) / 2);
  return z > 0 ? 1 - tail : tail;
}
export const normalPdf = (z: number): number => Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI);
/** Two-sided p-value of a z statistic. */
export const pValue = (z: number): number => 2 * (1 - normalCdf(Math.abs(z)));

/** Lanczos approximation of ln Γ(x). */
export function lnGamma(x: number): number {
  const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.001208650973866179, -0.000005395239384953];
  const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  return -t + Math.log((2.5066282746310005 * g.reduce((s, c, i) => s + c / (x + 1 + i), 1.000000000190015)) / x);
}
/** Density of a Student-t rescaled to standard deviation 1. */
export function studentPdf(z: number, df: number): number {
  const k = Math.sqrt(df / (df - 2));
  const u = z * k;
  return k * Math.exp(lnGamma((df + 1) / 2) - lnGamma(df / 2)) * (1 + (u * u) / df) ** (-(df + 1) / 2) / Math.sqrt(df * Math.PI);
}
/** Chance that a value lands more than z standard deviations from the mean, either side, by adding up the density. */
export function tailChance(pdf: (z: number) => number, z: number): number {
  let area = 0;
  const step = 0.002;
  for (let u = step / 2; u < z; u += step) area += pdf(u) * step;
  return Math.max(0, 1 - 2 * area);
}
export interface Histogram {
  from: number;
  width: number;
  counts: number[];
}
export function histogram(x: readonly number[], from: number, to: number, bins: number): Histogram {
  const width = (to - from) / bins;
  const counts = Array.from({ length: bins }, () => 0);
  for (const v of x) counts[Math.min(bins - 1, Math.max(0, Math.floor((v - from) / width)))]!++;
  return { from, width, counts };
}
