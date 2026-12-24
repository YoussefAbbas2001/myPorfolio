/** The robot behind the figures of /learn/robotics/from-requirements-to-parts. The text of that page promises these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as m from '../../src/lib/robotics/mission.ts';

const near = (a: number, b: number, by: number) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const best: m.Parts = { motor: 'small', battery: 'cells', eye: 'sound' };
const name = ({ parts }: { parts: m.Parts }) => `${parts.motor} ${parts.battery}`;
const passing = (mission: m.Mission, eye: m.EyeKey = 'sound') => m.survivors(mission, eye).filter((r) => !r.result.broken.length).map(name);

test('the tea needs 88 turns a minute and 0.3 kg·cm at each wheel', () => {
  const r = m.check(m.tea, best);
  assert.equal(Math.round(r.rpm), 88);
  near(r.load, 0.3, 0.005);
  near(r.mass, 1.4, 0.01);
  assert.equal(r.price, 132);
  assert.ok(m.speedAt(m.motors.small, r.load) > 180);
});

test('twice as quick is twice the turns, and bigger wheels trade turns for force', () => {
  near(m.turns(0.6), 176, 1);
  assert.equal(m.turns(0.3, 0.13), m.turns(0.3, 0.065) / 2);
  near(m.force(1.4, 0.1, 0.13), 2 * m.force(1.4, 0.1, 0.065), 1e-9);
});

test('of the 27 robots in the shop, exactly two keep every promise', () => {
  const all = (Object.keys(m.eyes) as m.EyeKey[]).flatMap((eye) => passing(m.tea, eye).map((n) => `${n} ${eye}`));
  assert.deepEqual(all, ['small cells sound', 'small lead sound']);
});

test('the best of the shop is too slow, and too expensive with its laser scanner', () => {
  const r = m.check(m.tea, { motor: 'big', battery: 'lead', eye: 'laser' });
  assert.deepEqual(r.broken, ['time', 'budget']);
  assert.ok(r.time > 23 && r.time < 24.5);
});

test('the cheapest motor is quick enough, but too weak for the ramp', () => {
  const r = m.check(m.tea, { ...best, motor: 'yellow' });
  assert.ok(r.kept.time);
  assert.ok(!r.kept.ramp);
});

test('every motor wins one of the missions', () => {
  assert.deepEqual(passing({ ...m.tea, time: 26, load: 3, slope: m.rampOf(8), hours: 2, budget: 200 }), ['big cells', 'big lead']);
  assert.deepEqual(passing({ ...m.tea, time: 11, load: 0.05, slope: 0, hours: 1, budget: 120 }), ['yellow cells', 'yellow lead']);
  assert.deepEqual(passing({ ...m.tea, time: 40, slope: 0.25, hours: 1, budget: 160 }), ['big cells', 'big lead']);
});

test('three hours need about 1.7 Ah, and the two batteries differ by 700 g and $5', () => {
  const r = m.check(m.tea, best);
  const amps = (m.batteries.cells.capacity * m.usable) / r.hours;
  assert.ok(amps < 0.5);
  near((3 * amps) / m.usable, 1.7, 0.05);
  near(m.batteries.lead.mass - m.batteries.cells.mass, 0.7, 0.01);
  assert.equal(m.batteries.cells.price - m.batteries.lead.price, 5);
});

test('at 20 Ah the cells have eaten a quarter of the hours, and the motors no longer fit', () => {
  const [small, large] = [m.withBattery(2), m.withBattery(20)];
  assert.ok(small.fine && small.hours / small.weightless > 0.95);
  assert.ok(!large.fine && large.hours / large.weightless < 0.75);
  assert.ok(m.withBattery(19).fine);
});
