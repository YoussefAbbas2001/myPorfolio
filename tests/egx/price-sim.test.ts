import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRng, eventLength, eventPressure, gaussian, labEvents, nextPrice, roundToTick } from '../../src/lib/egx/price-sim.ts';

function run(seed: number, pressure: number, ticks: number, start = 12): number {
  const rng = createRng(seed);
  let price = start;
  for (let i = 0; i < ticks; i++) price = nextPrice(price, pressure, gaussian(rng));
  return price;
}

test('the same seed gives the same path', () => {
  assert.equal(run(42, 0, 200), run(42, 0, 200));
  assert.notEqual(run(42, 0, 200), run(43, 0, 200));
});

test('more buyers push the price up, more sellers push it down', () => {
  let ups = 0;
  for (let seed = 1; seed <= 50; seed++) {
    if (run(seed, 1, 100) > 12) ups++;
    assert.ok(run(seed, 1, 100) > run(seed, -1, 100));
  }
  assert.ok(ups >= 45, `expected buyers to win almost always, won ${ups}/50`);
});

test('prices stay positive and on the price grid', () => {
  const rng = createRng(7);
  let price = 0.05;
  for (let i = 0; i < 2000; i++) {
    price = nextPrice(price, -1, gaussian(rng));
    assert.ok(price >= 0.01);
    assert.equal(price, roundToTick(price, 0.01));
  }
});

test('rounding to the tick has no float noise', () => {
  assert.equal(roundToTick(12.300000000000001, 0.01), 12.3);
  assert.equal(roundToTick(12.345, 0.05), 12.35);
});

test('events fade out and end', () => {
  for (const e of labEvents) {
    assert.notEqual(eventPressure(e, 0), 0, `${e.id} should start with a push`);
    assert.equal(eventPressure(e, eventLength(e)), 0, `${e.id} should end`);
  }
  const rumor = labEvents.find((e) => e.id === 'rumor')!;
  assert.ok(eventPressure(rumor, 0) > 0, 'a rumor pumps first');
  assert.ok(eventPressure(rumor, 10) < 0, 'then dumps');
});
