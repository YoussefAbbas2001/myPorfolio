import assert from 'node:assert/strict';
import { test } from 'node:test';
import { convolve, hueBetween, kernels, rgbToHsv } from '../../src/lib/robotics/imaging.ts';

test("colours use OpenCV's ranges", () => {
  assert.deepEqual(rgbToHsv(255, 0, 0), [0, 255, 255]);
  assert.deepEqual(rgbToHsv(0, 255, 0), [60, 255, 255]);
  assert.deepEqual(rgbToHsv(0, 0, 255), [120, 255, 255]);
  assert.deepEqual(rgbToHsv(128, 128, 128), [0, 0, 128]);
});

test('a hue range may pass through zero', () => {
  assert.ok(hueBetween(175, 170, 10) && hueBetween(5, 170, 10));
  assert.ok(!hueBetween(60, 170, 10));
  assert.ok(hueBetween(60, 50, 70));
});

test('kernels keep a flat picture flat, and find a vertical edge', () => {
  const flat = new Float32Array(25).fill(100);
  for (const name of ['identity', 'blur', 'sharpen'] as const) {
    for (const v of convolve(flat, 5, 5, [...kernels[name].k])) assert.ok(Math.abs(v - 100) < 1e-3, name);
  }
  for (const name of ['sobelX', 'sobelY', 'laplacian'] as const) {
    for (const v of convolve(flat, 5, 5, [...kernels[name].k])) assert.ok(Math.abs(v) < 1e-3, name);
  }
  const edge = Float32Array.from({ length: 25 }, (_, i) => (i % 5 < 2 ? 0 : 100));
  assert.equal(convolve(edge, 5, 5, [...kernels.sobelX.k])[11], 400);
  assert.equal(convolve(edge, 5, 5, [...kernels.sobelY.k])[11], 0);
});
