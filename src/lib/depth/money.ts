/** Returns, compounding, inflation, currency and discounting. Rates are fractions: 0.2 is 20%. */
export const futureValue = (pv: number, r: number, n: number): number => pv * (1 + r) ** n;
export const presentValue = (fv: number, r: number, n: number): number => fv / (1 + r) ** n;
export const cagr = (start: number, end: number, years: number): number => (end / start) ** (1 / years) - 1;
export const realReturn = (nominal: number, inflation: number): number => (1 + nominal) / (1 + inflation) - 1;
/** What a return in pounds is in dollars, when the price of a dollar moves from `from` to `to`. */
export const inDollars = (pounds: number, from: number, to: number): number => ((1 + pounds) * from) / to - 1;
/** The gain needed to get back to the start after a loss: 0.5 needs 1. */
export const recovery = (loss: number): number => 1 / (1 - loss) - 1;
/** Compound growth of a wealth path from yearly returns. */
export const wealth = (returns: readonly number[], start = 1): number[] => returns.reduce((w, r) => [...w, w.at(-1)! * (1 + r)], [start]);
/** Approximate and exact compound growth for returns that alternate between mean + sd and mean − sd. */
export function drag(mean: number, sd: number) {
  return { approx: mean - (sd * sd) / 2, exact: Math.sqrt(Math.max(0, (1 + mean + sd) * (1 + mean - sd))) - 1 };
}
/** Total return of one period: price change and dividend over the starting price. */
export const totalReturn = (p0: number, p1: number, dividend: number): number => (p1 + dividend) / p0 - 1;

/** Price per 100 of a Treasury bill quoted at a simple yearly yield. */
export const billPrice = (yearly: number, days: number, base = 365): number => 100 / (1 + (yearly * days) / base);
/** The yield left after a tax on the interest. */
export const afterTax = (yearly: number, tax: number): number => yearly * (1 - tax);
export const perpetuity = (cash: number, k: number, g = 0): number => (k > g ? cash / (k - g) : Infinity);
/** The growth a price already assumes: solves P = D₁ / (k − g) for g, when the yield uses the coming dividend. */
export const impliedGrowth = (k: number, dividendYield: number): number => k - dividendYield;
/** The same when the yield uses the dividend already paid: D₀(1 + g) / (k − g). */
export const impliedGrowthTrailing = (k: number, trailingYield: number): number => (k - trailingYield) / (1 + trailingYield);
/** Equal payment that repays `loan` over `n` periods. */
export const annuityPayment = (loan: number, r: number, n: number): number => (r === 0 ? loan / n : (loan * r) / (1 - (1 + r) ** -n));
export const annuityValue = (payment: number, r: number, n: number): number => (r === 0 ? payment * n : (payment * (1 - (1 + r) ** -n)) / r);

/** Exchange rate in one year at which pounds and dollars earn the same. */
export const breakEven = (spot: number, pounds: number, dollars: number): number => (spot * (1 + pounds)) / (1 + dollars);

/**
 * Theoretical price after a rights issue: `held` old shares each worth `price`, `bought` new ones at `offer`.
 * `worth` is what the market gives for each pound paid in. 1 means that the money is worth itself.
 */
export const exRights = (price: number, offer: number, held: number, bought: number, worth = 1): number => (price * held + offer * bought * worth) / (held + bought);

export type Action = 'dividend' | 'bonus' | 'take' | 'sell' | 'outsiders' | 'buyback';
export interface PerShare {
  price: number;
  /** Part of the company held by an owner who started with one share, compared with before. */
  part: number;
  profit: number;
  book: number;
  /** Shares, rights and cash of that owner, less anything they paid in. */
  wealth: number;
}
/**
 * What one old share becomes. `size` is the dividend as a part of the price, or new shares for each old one (shares bought back, for a buyback).
 * `at` is the price of those shares as a part of the market price. Profit stays what it was, because new money has not earned yet.
 */
export function corporateAction(kind: Action, size: number, at: number, { price, profit, book }: Pick<PerShare, 'price' | 'profit' | 'book'>): PerShare {
  if (kind === 'dividend') return { price: price * (1 - size), part: 1, profit, book: book - price * size, wealth: price };
  const q = kind === 'buyback' ? -size : size;
  const paid = kind === 'bonus' ? 0 : price * at;
  const after = exRights(price, paid, 1, q);
  const held = kind === 'bonus' || kind === 'take' ? 1 + q : 1;
  const cash = kind === 'take' ? -q * paid : kind === 'sell' ? q * Math.max(0, after - paid) : 0;
  return { price: after, part: held / (1 + q), profit: profit / (1 + q), book: (book + q * paid) / (1 + q), wealth: held * after + cash };
}
