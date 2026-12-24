/** The filters behind the figures of /learn/robotics/digital-filters. filterha.json holds results of the Python library. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import * as f from '../../src/lib/robotics/filters.ts';

const ref = JSON.parse(readFileSync(new URL('filterha.json', import.meta.url), 'utf8'));
const same = (got: number[], want: number[], eps = 1e-6) => {
  assert.equal(got.length, want.length);
  got.forEach((v, i) => assert.ok(Math.abs(v - want[i]!) < eps, `sample ${i}: ${v} instead of ${want[i]}`));
};
const near = (got: number, want: number, eps: number) => assert.ok(Math.abs(got - want) <= eps, `${got} is not close to ${want}`);
const gaps: number[] = ref.gaps.map((v: number | null) => v ?? NaN);

test('every filter gives the same numbers as Filterha', () => {
  same(f.movingAverage(ref.z, 7), ref.movingAverage);
  // Until its window is full, Filterha repeats the first sample and this one uses fewer.
  same(f.median(ref.z, 5).slice(4), ref.median.slice(4));
  same(f.ema(ref.z, 0.2), ref.ema);
  same(f.oneEuro(ref.z, ref.dt, 0.5, 0.3), ref.oneEuro);
  same(f.runSections(f.lowPass1(1, 10), ref.z), ref.lowPass1);
  same(f.runSections(f.butterworth(1, 10, 2), ref.z), ref.butter2);
  same(f.runSections(f.butterworth(2, 10, 4), ref.z), ref.butter4);
  same(f.ghFilter(ref.z, ref.dt, 0.3, 0.05), ref.gh);
});

test('the Kalman filter matches Filterha, also through missing samples', () => {
  const full = f.kalman(ref.z, ref.dt, 0.5, 0.04);
  same(full.x, ref.kalman.x);
  same(full.sd, ref.kalman.sd);
  same(full.nis, ref.kalman.nis);
  const holes = f.kalman(gaps, ref.dt, 0.5, 0.04);
  same(holes.x, ref.kalmanGaps.x);
  same(holes.sd, ref.kalmanGaps.sd);
  assert.ok(holes.sd[25]! > holes.sd[19]! * 2, 'uncertainty grows while nothing is measured');
});

test('both tilt filters match Filterha', () => {
  const { gyro, accel, dt, complementary, kalman, bias } = ref.tilt;
  same(f.complementary(gyro, accel, dt, 0.5), complementary);
  const k = f.tiltKalman(gyro, accel, dt, 9);
  same(k.x, kalman);
  same(k.bias, bias);
});

test('frequency response: cutoff, notch, delay and folding', () => {
  near(f.response(f.butterworth(2, 10, 4), 1.5, 10).gain, ref.butter4Gain, 1e-9);
  near(f.response(f.butterworth(20, 500, 2), 20, 500).gain, Math.SQRT1_2, 1e-9);
  near(f.response(f.notch(80, 500), 80, 500).gain, 0, 1e-9);
  // An EMA delays slow signals by (1 − alpha) / alpha samples.
  const alpha = f.alphaFromCutoff(5, 0.01);
  near(f.response(f.lowPass1(5, 100), 0.01, 100).delay, (0.01 * (1 - alpha)) / alpha, 1e-5);
  assert.equal(f.alias(80, 500), 80);
  assert.equal(f.alias(90, 100), 10);
  assert.equal(f.alias(210, 100), 10);
});

test('joined beliefs are more certain than either one', () => {
  const j = f.joinBeliefs({ mean: 10, sd: 1 }, { mean: 12, sd: 1 });
  near(j.mean, 11, 1e-12);
  near(j.sd, Math.SQRT1_2, 1e-12);
  assert.ok(f.joinBeliefs({ mean: 0, sd: 0.2 }, { mean: 5, sd: 2 }).gain < 0.01, 'a sure prediction ignores a poor sensor');
});

test('the corridor: a belief always adds up to 1, seeing sharpens it and driving blurs it', () => {
  const map = [false, true, true, false, false];
  const start = Array.from({ length: 5 }, () => 0.2);
  const seen = f.bayesSense(start, map, true, 0.9);
  near(seen.reduce((a, b) => a + b), 1, 1e-12);
  near(seen[1]!, 0.9 / 2.1, 1e-12);
  const moved = f.bayesMove([0, 1, 0, 0, 0], 0.8);
  same(moved, [0, 0.1, 0.8, 0.1, 0]);
});

test('braking for a wall: no filter is jumpy, too much filter crashes', () => {
  const runs = (window: number) => Array.from({ length: 200 }, (_, i) => f.brakeRun({ speed: 1, noise: 0.08, window }, i));
  const left = (r: f.BrakeRun[]) => r.map((x) => x.left);
  assert.ok(f.spread(left(runs(1))) > f.spread(left(runs(8))) * 1.3, 'a little smoothing makes it repeatable');
  assert.equal(runs(5).filter((r) => r.crashed).length, 0);
  assert.ok(runs(24).filter((r) => r.crashed).length > 190);
});
