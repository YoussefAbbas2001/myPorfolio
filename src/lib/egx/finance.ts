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
