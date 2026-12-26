/** The encoders behind /learn/robotics/encoders. The text and the video of that lesson promise these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as e from '../../src/lib/robotics/encoder.ts';

const near = (a: number, b: number, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const mm = e.mmPerCount(e.countsPerTurn(e.motor.windows, e.motor.gear), e.motor.radius);

test('the motor of the lesson: 1320 counts a turn, a quarter of a millimetre each, 4202 for a metre', () => {
  assert.equal(e.countsPerTurn(11, 30), 1320);
  near(mm, 0.238, 1e-3);
  assert.equal(Math.round(1000 / mm), 4202);
  // Pololu's 37D motor: 16 pulses, 64 counts, gear 30.
  assert.equal(e.countsPerTurn(16, 30), 1920);
});

test('forward, A changes first and the pictures go round the ring', () => {
  assert.deepEqual([0, 1, 2, 3, 4].map((p) => e.eyes(p)), [[1, 0], [1, 1], [0, 1], [0, 0], [1, 0]]);
  for (let p = -9; p < 9; p++) {
    assert.equal(e.step(e.eyes(p), e.eyes(p + 1)), 1);
    assert.equal(e.step(e.eyes(p + 1), e.eyes(p)), -1);
    assert.equal(e.step(e.eyes(p), e.eyes(p)), 0);
    assert.ok(Number.isNaN(e.step(e.eyes(p), e.eyes(p + 2))));
  }
});

test('the two-line code of the lesson agrees with the ring whenever A changes', () => {
  for (let p = 0; p < 8; p++)
    for (const by of [1, -1]) {
      const [before, [a, b]] = [e.eyes(p), e.eyes(p + by)];
      if (a !== before[0]) assert.equal(a !== b ? 1 : -1, by);
    }
});

const roll = (how: 'one' | 'two', gap: number) => {
  const me = e.counter(how, gap, 0.5);
  for (let p = 0.5; p < 40.5; p += 0.25) me.see(e.eyes(p, gap));
  for (let p = 40.5; p > 0.5; p -= 0.25) me.see(e.eyes(p, gap));
  me.see(e.eyes(0.5, gap));
  return me.count;
};
test('there and back: two eyes return to 0, one eye goes on counting', () => {
  assert.equal(roll('two', 0.25), 0);
  assert.equal(roll('one', 0.25), 40);
});

test('looking too rarely loses counts, and looking often enough loses none', () => {
  const good = e.polled(400, 1);
  assert.equal(good.counted, good.real);
  assert.ok(e.polled(1000, 5).counted < 1000 * 0.5);
  // Three changes between two looks look like one step back.
  assert.ok(e.polled(300, 10).counted < 0);
});

test('a crawling wheel gives 0 or 1 count in 20 ms, and the stopwatch still finds its speed', () => {
  const times = e.countTimes(e.drives.crawl, mm, 1);
  const counted = e.speedByCounting(times, mm, 0.02, 1);
  assert.deepEqual([...new Set(counted.map((v) => Math.round(v * 10) / 10))].sort((a, b) => a - b), [0, 11.9]);
  for (const v of e.speedByTiming(times, mm, 1, 0.005).slice(12)) near(v, 10, 0.1);
});

test('at half a metre a second, 42 counts come in 20 ms', () => {
  const counted = e.speedByCounting(e.countTimes(e.drives.walk, mm, 0.4, 1e-6), mm, 0.02, 0.4);
  for (const v of counted) near(v / (mm / 0.02), 42, 1);
});

test('when the wheel stops, only a patient stopwatch goes down to zero', () => {
  const times = e.countTimes(e.drives.stop, mm, 1.5);
  const end = (patience: boolean) => e.speedByTiming(times, mm, 1.5, 0.005, { patience }).at(-1)!;
  near(end(false), 60, 1);
  assert.ok(end(true) < 0.3);
});

test('a rattling contact fools the simple counter, not the ring', () => {
  assert.deepEqual([e.knobClick(0).simple, e.knobClick(0).ring], [1, 1]);
  assert.deepEqual([e.knobClick(3).simple, e.knobClick(3).ring], [7, 1]);
});

test('from one place to the next, Gray changes one ring, and binary up to all of them', () => {
  const changed = (a: number, b: number) => (a ^ b).toString(2).replaceAll('0', '').length;
  for (let n = 0; n < 16; n++) {
    assert.equal(changed(e.gray(n), e.gray((n + 1) % 16)), 1);
    assert.equal(e.fromGray(e.gray(n)), n);
    assert.equal(e.readDisc(n + 0.5, 4, 'binary'), n);
    // Even at the border, Gray is never more than one place wrong.
    const g = e.readDisc(n + 1, 4, 'gray');
    assert.ok(g === n || g === (n + 1) % 16);
  }
  assert.ok(![7, 8].includes(e.readDisc(8, 4, 'binary')));
});

test('a timed drive depends on the battery and the floor, a counted one does not', () => {
  near(e.rideEnd('time', 0.75, 'smooth'), 100);
  near(e.rideEnd('time', 1, 'smooth'), 111.1, 0.1);
  near(e.rideEnd('time', 0, 'carpet'), 48, 0.1);
  near(e.rideEnd('counts', 0, 'carpet'), 100);
});

test('two tests are enough to tell all five patients of the doctor apart', () => {
  const seen = Object.keys(e.faults).map((f) => `${e.byHand(f as e.Fault, 24).count} ${Math.round(e.drivenMetre(f as e.Fault).cm)}`);
  assert.deepEqual(seen, ['-24 Infinity', '0 Infinity', '24 167', '24 82', '24 100']);
  // A loose B really makes the ring go up and down.
  const me = e.counter('two', 0.25, 0);
  me.see([1, 1]);
  const at = me.count;
  for (let p = 0; p < 40; p++) me.see(e.byHand('loose', p).eyes);
  assert.ok(Math.abs(me.count - at) <= 1);
});

test('one click of a mouse wheel is one click, whatever number the browser gives it', () => {
  for (const step of [120, 92.3, 150, 180]) {
    const clicks = e.wheelClicks();
    assert.equal([step, step, -step, step].map(clicks).join(), '1,1,-1,1');
    assert.equal(clicks(2 * step), 2);
  }
  const smooth = e.wheelClicks();
  assert.equal(Array.from({ length: 24 }, () => smooth(10)).reduce((a, b) => a + b, 0), 2);
});
