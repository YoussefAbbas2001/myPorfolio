import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ownershipPercent, percentChange, purchasingPower, sharePrice, sharesAffordable, splitProfit } from '../../src/lib/egx/finance.ts';

const close = (actual: number, expected: number, eps = 1e-9) =>
  assert.ok(Math.abs(actual - expected) <= eps, `expected ${expected}, got ${actual}`);

test('share price is company value divided by the number of shares', () => {
  assert.equal(sharePrice(10_000_000, 1_000_000), 10);
  assert.equal(sharePrice(10_000_000, 100), 100_000);
  assert.throws(() => sharePrice(10, 0), RangeError);
  assert.throws(() => sharePrice(10, 1.5), RangeError);
  assert.throws(() => sharePrice(-1, 10), RangeError);
});

test('the same money buys the same slice however the company is split', () => {
  const value = 10_000_000;
  const money = 100_000;
  for (const total of [100, 1_000, 10_000, 1_000_000]) {
    const owned = sharesAffordable(money, sharePrice(value, total));
    close(ownershipPercent(owned, total), 1);
  }
});

test('you cannot buy part of a share', () => {
  assert.equal(sharesAffordable(250, 100), 2);
  assert.equal(sharesAffordable(99, 100), 0);
  assert.equal(sharesAffordable(0, 100), 0);
  assert.equal(sharesAffordable(100, 0.1), 1000);
  assert.throws(() => sharesAffordable(100, 0), RangeError);
});

test('ownership is bounded by the shares that exist', () => {
  assert.equal(ownershipPercent(0, 100), 0);
  assert.equal(ownershipPercent(100, 100), 100);
  assert.throws(() => ownershipPercent(101, 100), RangeError);
  assert.throws(() => ownershipPercent(-1, 100), RangeError);
});

test('profit is split between dividends and reinvestment', () => {
  const s = splitProfit(2_000_000, 0.4, 1_000_000, 10_000);
  close(s.distributed, 800_000);
  close(s.retained, 1_200_000);
  close(s.dividendPerShare, 0.8);
  close(s.yourDividend, 8_000);
  close(s.distributed + s.retained, 2_000_000);
});

test('a loss pays no dividend', () => {
  const s = splitProfit(-500_000, 0.5, 1_000, 10);
  assert.equal(s.distributed, 0);
  assert.equal(s.yourDividend, 0);
  assert.equal(s.retained, -500_000);
  assert.throws(() => splitProfit(1, 1.2, 10, 1), RangeError);
});

test('inflation shrinks what money can buy', () => {
  close(purchasingPower(10_000, 0, 5), 10_000);
  close(purchasingPower(10_000, 0.2, 1), 10_000 / 1.2);
  // 20% a year for 5 years: 10,000 / 1.2^5 = 4,018.78
  close(purchasingPower(10_000, 0.2, 5), 4018.775720164609, 1e-6);
  assert.throws(() => purchasingPower(10_000, -1, 1), RangeError);
  assert.throws(() => purchasingPower(10_000, 0.1, -1), RangeError);
});

test('percent change', () => {
  close(percentChange(10, 12), 20);
  close(percentChange(10, 8), -20);
  assert.throws(() => percentChange(0, 1), RangeError);
});
