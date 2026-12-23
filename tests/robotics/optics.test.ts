import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as o from '../../src/lib/robotics/optics.ts';

const near = (a: number, b: number, tolerance = 0.01) => assert.ok(Math.abs(a - b) <= tolerance, `${a} is not close to ${b}`);

test('the lens and the scene agree with each other', () => {
  near(o.fieldOfView(5, 2.5), 90);
  const f = o.focalFor(5, 0.6, 0.7);
  near(f, 5.83);
  near(o.sceneWidth(5, f, 0.7), 0.6, 1e-9);
  near(o.focalPixels(6, 3.45), 1739.13);
});

test('blur and rolling shutter grow with speed and time', () => {
  near(o.blurPixels(0.5, 0.01, 1000, 1), 5);
  near(o.rollingSkew(10, 0.016, 1000, 10), 16);
});

test('focusing at the hyperfocal distance keeps everything beyond half of it sharp', () => {
  const h = o.hyperfocal(6, 2, 5);
  const { near: close, far } = o.depthOfField(6, 2, 5, h);
  assert.equal(far, Infinity);
  near(close, h / 2, 0.01);
  const d = o.depthOfField(6, 2, 5, 1);
  assert.ok(d.near < 1 && d.far > 1);
});

test('data rate of uncompressed 1080p', () => near(o.dataRate(1920, 1080, 30, 16), 124.4, 0.1));

test('stereo error grows with the square of the distance', () => {
  near(o.disparity(700, 0.12, 3), 28);
  near(o.depthError(700, 0.12, 6, 0.25) / o.depthError(700, 0.12, 3, 0.25), 4, 1e-9);
});

test('negative k1 pulls points inwards, and the middle never moves', () => {
  assert.ok(o.distort(0.5, 0, -0.28, 0)[0] < 0.5);
  assert.deepEqual(o.distort(0, 0, -0.28, 0.1), [0, 0]);
});

test('water takes red first', () => {
  near(o.lightLeft(0.34, 4), 0.257);
  assert.equal(o.lightLeft(0.34, 0), 1);
});

test('overlap of boxes', () => {
  const box = { x: 0, y: 0, w: 2, h: 1 };
  assert.equal(o.iou(box, box), 1);
  assert.equal(o.iou(box, { ...box, x: 5 }), 0);
  near(o.iou(box, { ...box, x: 1 }), 1 / 3, 1e-9);
});

test('precision and recall, also when nothing is kept', () => {
  const all = [{ score: 0.9, real: true }, { score: 0.8, real: false }, { score: 0.3, real: true }];
  const r = o.precisionRecall(all, 0.5);
  assert.deepEqual([r.tp, r.fp, r.fn, r.precision, r.recall], [1, 1, 1, 0.5, 0.5]);
  assert.equal(o.precisionRecall(all, 1).recall, 0);
});

test('turning a point keeps its distance', () => {
  const p = o.rotate([1, 2, 3], 40, -25);
  near(Math.hypot(...p), Math.hypot(1, 2, 3), 1e-9);
  const [x, , z] = o.rotate([0, 0, 1], 90, 0);
  near(x, 1, 1e-9);
  near(z, 0, 1e-9);
});
