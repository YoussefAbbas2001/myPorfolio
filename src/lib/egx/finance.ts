/**
 * The small amount of arithmetic behind the guide's interactive figures.
 * Pure functions only, so they are easy to test (tests/egx/finance.test.ts) and reuse in the browser.
 */

function assertFinite(name: string, value: number): void {
  if (!Number.isFinite(value)) throw new RangeError(`${name} must be a finite number, got ${value}`);
}

/**
 * Price of one share when a company worth `companyValue` is split into `totalShares` equal shares.
 * price = value / shares
 */
export function sharePrice(companyValue: number, totalShares: number): number {
  assertFinite('companyValue', companyValue);
  if (!Number.isInteger(totalShares) || totalShares <= 0) throw new RangeError('totalShares must be a positive integer');
  if (companyValue < 0) throw new RangeError('companyValue cannot be negative');
  return companyValue / totalShares;
}

/** Whole shares that `money` can buy at `price` (you can't buy part of a share on the EGX). */
export function sharesAffordable(money: number, price: number): number {
  assertFinite('money', money);
  if (!(price > 0)) throw new RangeError('price must be positive');
  if (money <= 0) return 0;
  // Small epsilon so 100 / 0.1 (= 999.999…) still buys 1,000 shares.
  return Math.floor(money / price + 1e-9);
}

/** Percentage of the company you own, from 0 to 100. */
export function ownershipPercent(ownedShares: number, totalShares: number): number {
  if (!(totalShares > 0)) throw new RangeError('totalShares must be positive');
  if (ownedShares < 0 || ownedShares > totalShares) throw new RangeError('ownedShares must be between 0 and totalShares');
  return (ownedShares / totalShares) * 100;
}

export interface ProfitSplit {
  /** Cash paid out to all shareholders. */
  distributed: number;
  /** Profit the company keeps to grow (retained earnings). */
  retained: number;
  /** Cash dividend for one share. */
  dividendPerShare: number;
  /** Cash dividend for the shares you own. */
  yourDividend: number;
}

/**
 * Split a year's profit between dividends and reinvestment.
 * distributed = profit × payout; dividend per share = distributed / shares.
 * A loss pays no dividend in this simple model.
 */
export function splitProfit(profit: number, payoutRatio: number, totalShares: number, ownedShares: number): ProfitSplit {
  assertFinite('profit', profit);
  if (payoutRatio < 0 || payoutRatio > 1) throw new RangeError('payoutRatio must be between 0 and 1');
  ownershipPercent(ownedShares, totalShares); // validates the share counts
  const distributable = Math.max(0, profit);
  const distributed = distributable * payoutRatio;
  const dividendPerShare = distributed / totalShares;
  return {
    distributed,
    retained: profit - distributed,
    dividendPerShare,
    yourDividend: dividendPerShare * ownedShares,
  };
}

/**
 * What `amount` pounds will be worth, in today's pounds, after `years` of constant yearly inflation.
 * real value = amount / (1 + inflation)^years
 */
export function purchasingPower(amount: number, annualInflation: number, years: number): number {
  assertFinite('amount', amount);
  assertFinite('annualInflation', annualInflation);
  if (annualInflation <= -1) throw new RangeError('annualInflation must be greater than -100%');
  if (years < 0) throw new RangeError('years cannot be negative');
  return amount / (1 + annualInflation) ** years;
}

/** Percentage change from `from` to `to`. */
export function percentChange(from: number, to: number): number {
  if (from === 0) throw new RangeError('cannot compute a change from zero');
  return ((to - from) / Math.abs(from)) * 100;
}

/** What a return is really worth after prices rose: (1 + return) / (1 + inflation) − 1. */
export function realReturn(nominal: number, inflation: number): number {
  assertFinite('nominal', nominal);
  if (inflation <= -1) throw new RangeError('inflation must be greater than -100%');
  return (1 + nominal) / (1 + inflation) - 1;
}

/** Put in the same amount at the start of every month. One row per year: what you paid in, and what it grew to. */
export function growMonthly(monthly: number, yearlyRate: number, years: number): { paidIn: number; value: number }[] {
  const rate = (1 + yearlyRate) ** (1 / 12) - 1;
  const rows: { paidIn: number; value: number }[] = [];
  let value = 0;
  for (let month = 1; month <= years * 12; month++) {
    value = (value + monthly) * (1 + rate);
    if (month % 12 === 0) rows.push({ paidIn: monthly * month, value });
  }
  return rows;
}

/** Rates as fractions (0.001 = 0.1%), except the fixed fee in pounds. */
export interface FeeRates {
  fixed: number;
  broker: number;
  market: number;
  stamp: number;
}
export function orderFees(value: number, rates: FeeRates): { broker: number; market: number; stamp: number; total: number } {
  const broker = rates.fixed + value * rates.broker;
  const market = value * rates.market;
  const stamp = value * rates.stamp;
  return { broker, market, stamp, total: broker + market + stamp };
}

export interface BookLevel {
  price: number;
  qty: number;
}
/** Buy from the cheapest seller up, never above `limit`. */
export function fillBuy(asks: BookLevel[], qty: number, limit = Infinity): { fills: BookLevel[]; filled: number; cost: number } {
  const fills: BookLevel[] = [];
  let left = qty;
  for (const level of [...asks].sort((a, b) => a.price - b.price)) {
    if (left <= 0 || level.price > limit) break;
    const take = Math.min(left, level.qty);
    fills.push({ price: level.price, qty: take });
    left -= take;
  }
  return { fills, filled: qty - left, cost: fills.reduce((s, f) => s + f.price * f.qty, 0) };
}

/** Price after `fresh` new shares at `offer` join every `old` shares at `price` (offer 0 = free bonus shares). */
export function priceAfterNewShares(price: number, old: number, fresh: number, offer = 0): number {
  return (price * old + offer * fresh) / (old + fresh);
}

/** Gain needed to get back to where you were after losing `loss` (0.5 -> 1, that is 100%). */
export function recoveryGain(loss: number): number {
  if (loss < 0 || loss >= 1) throw new RangeError('loss must be from 0 to below 1');
  return 1 / (1 - loss) - 1;
}

/** Years of profit that add up to the price of one share. Infinity when that takes more than 100 years. */
export function yearsToEarnBack(price: number, profitPerShare: number, growth = 0): number {
  let sum = 0;
  let profit = profitPerShare;
  for (let year = 1; year <= 100; year++) {
    if (sum + profit >= price) return year - 1 + (price - sum) / profit;
    sum += profit;
    profit *= 1 + growth;
  }
  return Infinity;
}

/** Follow a list of monthly prices: all the money on day one, or the same money split over the months. */
export function lumpVsMonthly(prices: number[], monthly: number): { lump: number[]; steps: number[]; paidIn: number[] } {
  const total = monthly * prices.length;
  let units = 0;
  const steps: number[] = [];
  const paidIn: number[] = [];
  prices.forEach((p, i) => {
    units += monthly / p;
    steps.push(units * p);
    paidIn.push(monthly * (i + 1));
  });
  return { lump: prices.map((p) => (total / prices[0]!) * p), steps, paidIn };
}
