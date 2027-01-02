/** The formulas behind the figures of "EGX, in depth", against results that can be worked out by hand or found in a textbook. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { bondPrice, bondYield, estimate, sensitivity, shareChange } from '../../src/lib/depth/bonds.ts';
import { formulas } from '../../src/components/depth/katex.ts';
import { auction, averagePrice, submit, type Book } from '../../src/lib/depth/book.ts';
import { petals, point, turns } from '../../src/lib/depth/guilloche.ts';
import { annuityPayment, annuityValue, billPrice, breakEven, cagr, corporateAction, drag, exRights, impliedGrowthTrailing, inDollars, perpetuity, realReturn, recovery } from '../../src/lib/depth/money.ts';
import { dot, equalRisk, frontier, minVariance, pairRisk, portfolioVariance, tangency } from '../../src/lib/depth/portfolio.ts';
import { normal, seeded } from '../../src/lib/depth/random.ts';
import { dimson, mean, moments, normalCdf, regress, sd, studentPdf, tailChance } from '../../src/lib/depth/stats.ts';

const near = (a: number, b: number, tolerance = 1e-6) => assert.ok(Math.abs(a - b) <= tolerance, `${a} is not ${b}`);

test('returns, inflation and currencies', () => {
  near(cagr(100, 400, 2), 1);
  near(recovery(0.5), 1);
  near(realReturn(0.2, 0.3), -1 / 13);
  near(inDollars(0.5, 30, 45), 0);
  near(drag(0, 0.5).exact, Math.sqrt(0.75) - 1);
  near(drag(0, 0.5).approx, -0.125);
});

test('discounting: bills, instalments and growing dividends', () => {
  near(billPrice(0.25, 365), 80);
  near(annuityValue(annuityPayment(200_000, 0.02, 24), 0.02, 24), 200_000, 1e-6);
  assert.equal(perpetuity(10, 0.2, 0.25), Infinity);
  // A price built with a growth rate gives the same growth rate back.
  const price = perpetuity(1.12, 0.2, 0.12);
  near(impliedGrowthTrailing(0.2, 1 / price), 0.12);
  near(breakEven(50, 0.25, 0.05), 59.5238, 1e-4);
  near(exRights(10, 4, 100, 50), 8);
});

test('rights: the exchange priced a real one with the same formula', () => {
  // Electro Cable Egypt, 29 December 2026: 0.98 new shares for each old one at 0.20, last price 1.56. The exchange opened the right at 0.687.
  const ex = exRights(1.56, 0.2, 1, 0.98);
  near(ex - 0.2, 0.687, 5e-4);
  near(0.98 * (ex - 0.2), 1.56 - ex);
  assert.ok(exRights(1.56, 0.2, 1, 0.98, 0.5) < ex, 'money that the market doubts lowers the price further');
});

test('corporate actions: who pays for them', () => {
  const share = { price: 60, profit: 6, book: 40 };
  for (const kind of ['dividend', 'bonus', 'take', 'sell'] as const) near(corporateAction(kind, 0.25, 0.7, share).wealth, 60);
  const outsiders = corporateAction('outsiders', 0.25, 0.7, share);
  near(outsiders.price, 56.4);
  near(outsiders.part, 0.8);
  assert.ok(outsiders.wealth < 60);
  const buyback = corporateAction('buyback', 0.1, 1.3, share);
  near(buyback.price, 58);
  assert.ok(buyback.profit > 6 && buyback.wealth < 60, 'profit per share rises while the owner who stays loses');
  for (const kind of ['outsiders', 'buyback'] as const) near(corporateAction(kind, 0.25, 1, share).wealth, 60);
});

test('leverage: the formula of the text gives the returns of its figure', () => {
  const [v, due] = [100, 60];
  const debt = due / 1.25;
  const equity = v - debt;
  for (const end of [130, 110, 75]) {
    const assets = end / v - 1;
    near((end - due) / equity - 1, assets + (debt / equity) * (assets - 0.25));
  }
});

test('bonds: price and yield undo each other, and the curve estimate beats the line', () => {
  near(bondPrice(0.2, 0.2, 5), 100, 1e-9);
  near(bondYield(0.15, bondPrice(0.15, 0.23, 7), 7), 0.23, 1e-6);
  const s = sensitivity(0.15, 0.2, 10);
  const truth = bondPrice(0.15, 0.23, 10) / bondPrice(0.15, 0.2, 10) - 1;
  const e = estimate(s, 0.03);
  assert.ok(Math.abs(e.curve - truth) < Math.abs(e.line - truth) / 3);
  near(shareChange(0.3, 0.2, 0.1), -0.5);
});

test('portfolios: risk, the least risky mix and the best mix', () => {
  const cov = [
    [0.09, 0.03],
    [0.03, 0.04],
  ];
  near(portfolioVariance([0.6, 0.4], cov), 0.0532);
  near(pairRisk(0.6, 0.3, 0.2, 0.5), Math.sqrt(0.0532));
  const least = minVariance(cov);
  near(dot(least, [1, 1]), 1);
  for (const w of [0, 0.3, 0.7, 1]) assert.ok(portfolioVariance(least, cov) <= portfolioVariance([w, 1 - w], cov) + 1e-12);
  const mu = [0.35, 0.28];
  const best = tangency(cov, mu, 0.2);
  const sharpe = (w: number[]) => (dot(w, mu) - 0.2) / Math.sqrt(portfolioVariance(w, cov));
  for (const w of [0.1, 0.5, 0.9]) assert.ok(sharpe(best) >= sharpe([w, 1 - w]) - 1e-12);
  near(dot(frontier(cov, mu, [0.3])[0]!.weights, mu), 0.3);
  near(equalRisk(1e9, 0.4, 0.25), 0.2, 1e-6);
});

test('statistics: distributions and regression', () => {
  near(normalCdf(1.96), 0.975, 1e-4);
  near(tailChance((z) => studentPdf(z, 4), 0), 1, 1e-6);
  assert.ok(tailChance((z) => studentPdf(z, 4), 5) > 100 * 2 * (1 - normalCdf(5)));
  const rnd = seeded(3);
  const market = Array.from({ length: 4000 }, () => normal(rnd));
  near(mean(market), 0, 0.05);
  near(sd(market), 1, 0.05);
  near(moments(market).kurtosis, 3, 0.3);
  const share = market.map((m) => 0.1 + 1.3 * m + 0.5 * normal(rnd));
  const fit = regress(share, market);
  near(fit.beta, 1.3, 4 * fit.se);
  // A share that reacts half today and half tomorrow looks calmer than it is, until yesterday is counted.
  const late = market.map((m, i) => 0.5 * m + 0.5 * (market[i - 1] ?? 0));
  near(regress(late, market).beta, 0.5, 0.06);
  near(dimson(late, market, 1), 1, 0.06);
});

test('order book: price first, then time, and the auction trades the most', () => {
  let book: Book = { bids: [], asks: [] };
  for (const o of [
    { id: 1, side: 'sell', price: 1010, size: 100 },
    { id: 2, side: 'sell', price: 1005, size: 50 },
    { id: 3, side: 'buy', price: 1000, size: 80 },
  ] as const)
    book = submit(book, o).book;
  const r = submit(book, { id: 4, side: 'buy', size: 120 });
  assert.deepEqual(r.fills.map((f) => [f.price, f.size]), [
    [1005, 50],
    [1010, 70],
  ]);
  near(averagePrice(r.fills), (1005 * 50 + 1010 * 70) / 120);
  assert.equal(r.unfilled, 0);
  assert.equal(auction(book), undefined);
});

test('the engraved lines close where they began', () => {
  for (const w of [
    { ring: 24, wheel: 7, pen: 0.9 },
    { ring: 48, wheel: 18, pen: 0.6 },
  ]) {
    const [a, b] = [point(w, 0), point(w, turns(w) * 2 * Math.PI)];
    near(a[0], b[0], 1e-9);
    near(a[1], b[1], 1e-9);
  }
  assert.equal(petals({ ring: 48, wheel: 18, pen: 1 }), 8);
});

test('formulas on one line part only outside braces', () => {
  assert.deepEqual(formulas('a = b \\qquad c = d'), ['a = b', 'c = d']);
  assert.deepEqual(formulas('a \\;\\Rightarrow\\; \\boxed{b}'), ['a', '\\Rightarrow\\quad \\boxed{b}']);
  assert.deepEqual(formulas('\\begin{pmatrix} a \\qquad b \\end{pmatrix}'), ['\\begin{pmatrix} a \\qquad b \\end{pmatrix}']);
  assert.deepEqual(formulas('\\left(\\text{x \\qquad y}\\right)'), ['\\left(\\text{x \\qquad y}\\right)']);
});
