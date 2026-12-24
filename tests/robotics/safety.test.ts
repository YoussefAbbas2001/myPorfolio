/** The rules behind the figures of /learn/robotics/working-safely. The text of that page promises these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as s from '../../src/lib/robotics/safety.ts';

test('of 18 ways to switch the robot on, exactly one survives all four mistakes', () => {
  assert.equal(s.starts.length, 18);
  const good = s.starts.filter((x) => s.survives(x).length === s.surprises.length);
  assert.deepEqual(good, [{ place: 'box', before: 'check', hand: 'switch' }]);
});

test('each of the three habits saves something that the others do not', () => {
  const best: s.Start = { place: 'box', before: 'check', hand: 'switch' };
  assert.deepEqual(s.survives({ ...best, place: 'floor' }), ['swapped', 'hot']);
  assert.deepEqual(s.survives({ ...best, before: 'straight' }), ['program', 'motor', 'hot']);
  assert.deepEqual(s.survives({ ...best, hand: 'phone' }), ['program', 'motor', 'swapped']);
});

test('without power, twice the speed rolls four times as far', () => {
  assert.ok(Math.abs(s.stopDistance(1, 0) * 4 - s.stopDistance(2, 0)) < 1e-9);
});

test('the drawing stops where the formula says', () => {
  for (const speed of [0.2, 0.8, 2]) assert.ok(Math.abs(s.wildAt(speed, 60, 0.4) - s.stopDistance(speed, 0.4)) < 1e-9);
});

test('a normal reaction saves a slow robot and not a fast one, and no reaction saves none', () => {
  assert.ok(s.stopDistance(0.8, 0.4) < s.runway);
  assert.ok(s.stopDistance(2, 0.4) > s.runway);
  assert.ok(s.wildAt(0.2, 60) > s.runway);
});

test('the four numbers of a lithium cell', () => {
  const states = [2.95, 3, 3.5, 3.8, 4.2, 4.25].map(s.cellState);
  assert.deepEqual(states, ['harmed', 'low', 'fine', 'store', 'full', 'over']);
});

test('every answer at the battery desk is needed, and no story breaks the numbers', () => {
  assert.deepEqual(new Set(s.packs.map((p) => p.verdict)), new Set(s.verdicts));
  for (const p of s.packs) {
    if (p.look || s.cellState(p.volts) === 'harmed') assert.ok(p.verdict === 'retire' || p.verdict === 'leave', p.id);
    else assert.ok(p.verdict !== 'retire' && p.verdict !== 'leave', p.id);
  }
});
