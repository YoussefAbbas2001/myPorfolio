import assert from 'node:assert/strict';
import { test } from 'node:test';
import { possibleYears } from '../../src/lib/egx/basket-sim.ts';
import { fact } from '../../src/lib/egx/facts.ts';
import { fillBuy, growMonthly, lumpVsMonthly, orderFees, priceAfterNewShares, realReturn, recoveryGain, yearsToEarnBack } from '../../src/lib/egx/finance.ts';
import { createRng } from '../../src/lib/egx/price-sim.ts';

const close = (actual: number, expected: number, eps = 1e-6) => assert.ok(Math.abs(actual - expected) <= eps, `expected ${expected}, got ${actual}`);

test('20% growth with 14% inflation is about 5% in real life, as chapter 3 says', () => {
  close(realReturn(0.2, 0.14), 0.0526, 1e-4);
});

test('monthly saving: no growth gives back what went in, and growth compounds', () => {
  assert.deepEqual(growMonthly(100, 0, 2).map((y) => y.value), [1200, 2400]);
  assert.ok(growMonthly(500, 0.15, 20).at(-1)!.value > 5 * 500 * 12 * 20);
});

test('order fees: the fixed part weighs more on small orders', () => {
  const rates = { fixed: 2, broker: 0.001, market: 0.0003, stamp: 0.0005 };
  close(orderFees(5000, rates).total, 11);
  assert.ok(orderFees(100, rates).total / 100 > orderFees(10000, rates).total / 10000);
});

test('buying climbs from the cheapest seller and never passes the limit', () => {
  const asks = [{ price: 12.1, qty: 200 }, { price: 12.05, qty: 100 }];
  assert.deepEqual(fillBuy(asks, 150).fills, [{ price: 12.05, qty: 100 }, { price: 12.1, qty: 50 }]);
  assert.equal(fillBuy(asks, 150, 12.05).filled, 100);
  assert.equal(fillBuy(asks, 150, 12).filled, 0);
});

test('new shares: bonus shares keep the total value, cheap ones pull the price down', () => {
  close(priceAfterNewShares(30, 2, 1) * 3, 60);
  close(priceAfterNewShares(30, 2, 1, 15), 25);
});

test('losing half needs a double, and losing 20% needs 25%', () => {
  close(recoveryGain(0.5), 1);
  close(recoveryGain(0.2), 0.25);
  assert.throws(() => recoveryGain(1), RangeError);
});

test('years to earn the price back equal the P/E without growth, fewer with growth, never if profit vanishes', () => {
  close(yearsToEarnBack(40, 4), 10);
  assert.ok(yearsToEarnBack(40, 4, 0.1) < 10);
  assert.equal(yearsToEarnBack(40, 4, -0.2), Infinity);
});

test('lump sum and monthly end equal in a flat market; monthly wins after a dip', () => {
  const flat = lumpVsMonthly([10, 10, 10], 100);
  close(flat.lump.at(-1)!, flat.steps.at(-1)!);
  const dip = lumpVsMonthly([10, 5, 10], 100);
  assert.ok(dip.steps.at(-1)! > dip.lump.at(-1)!);
});

test('thirty companies spread less than one, but some risk stays', () => {
  const spread = (n: number) => {
    const y = possibleYears(n, 2000, createRng(7));
    return y[1900]! - y[100]!;
  };
  assert.ok(spread(30) < spread(1) * 0.6);
  assert.ok(spread(30) > 0.3);
});

test('a fact that does not exist fails loudly', () => {
  assert.ok(fact('inflation').value > 0);
  assert.throws(() => fact('nope'), /egx-facts/);
});
