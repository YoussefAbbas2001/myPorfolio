import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as cam from '../../src/lib/robotics/camera.ts';
import { mulberry } from '../../src/lib/robotics/cloud.ts';

const near = (a: number, b: number, eps = 1e-6) => assert.ok(Math.abs(a - b) <= eps, `${a} is not close to ${b}`);
const flat = (w: number, h: number, c: [number, number, number]): cam.Light => ({ w, h, rgb: Float32Array.from({ length: w * h * 3 }, (_, i) => c[i % 3]!) });
const spread = (list: ArrayLike<number>) => {
  const a = Array.from(list), mean = a.reduce((s, v) => s + v, 0) / a.length;
  return { mean, sd: Math.sqrt(a.reduce((s, v) => s + (v - mean) ** 2, 0) / a.length) };
};

test('screen numbers and light go there and back, and half the light is 188', () => {
  for (let v = 0; v < 256; v++) near(cam.toScreen(cam.toLight(v)), v, 0.01);
  assert.equal(Math.round(cam.toScreen(0.5)), 188);
  near(cam.toLight(128), 0.216, 0.001);
});

test('a hole has a best size: smaller or larger holes make a wider spot', () => {
  const best = cam.bestHole(100);
  near(best, 0.366, 0.001);
  const at = (d: number) => cam.holeSpot(d, 100).total;
  assert.ok(at(best) < at(best * 0.7) && at(best) < at(best * 1.4));
});

test('the lens: focused things are sharp, and two times the f-number gives half the spot', () => {
  near(cam.sharpAt(50, 100), 100);
  near(cam.lensSpot(6, 2, 1000, 1000), 0);
  near(cam.lensSpot(6, 2, 1000, 3000) / cam.lensSpot(6, 4, 1000, 3000), 2);
  // The two sides of the lens agree: the cone of light, cut by the sensor.
  const [f, n, focus, z] = [6, 2, 1000, 400];
  const [sensor, sharp] = [cam.sharpAt(f, focus), cam.sharpAt(f, z)];
  near(cam.lensSpot(f, n, focus, z), ((f / n) * Math.abs(sharp - sensor)) / sharp, 1e-9);
});

test('a blur moves light around and loses none of it', () => {
  const light = flat(31, 31, [0, 0, 0]);
  light.rgb.fill(1, (15 * 31 + 15) * 3, (15 * 31 + 15) * 3 + 3);
  near(cam.discBlur(light, 9).rgb.reduce((s, v) => s + v, 0), 3, 1e-4);
  near(cam.discBlur(flat(20, 10, [0.3, 0.4, 0.5]), 7).rgb[31]!, 0.4, 1e-5);
});

test('a point twice as far is half as far from the middle', () => {
  const eye = { f: 1000, cx: 640, cy: 360 };
  assert.deepEqual(cam.pixelOf(eye, 0.5, 0, 2), { u: 890, v: 360 });
  assert.deepEqual(cam.pixelOf(eye, 0.5, 0, 4), { u: 765, v: 360 });
  assert.equal(cam.pixelOf(eye, 0, 0, -1), undefined);
});

test('the noise of light is the square root of its count, for few drops and for many', () => {
  const random = mulberry(4);
  for (const mean of [4, 30, 400, 9000]) {
    const { mean: m, sd } = spread(Array.from({ length: 20000 }, () => cam.rain(mean, random)));
    near(m / mean, 1, 0.03);
    near(sd / Math.sqrt(mean), 1, 0.03);
  }
});

test('half of the filters are green, and a colour is filled in from pixels that have it', () => {
  const count = [0, 0, 0];
  for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) {
    count[cam.filterAt(x, y)]!++;
    for (const k of [0, 1, 2] as const) if (x && y && x < 7 && y < 7) for (const [a, b] of cam.helpers(x, y, k)) assert.equal(cam.filterAt(a, b), k);
  }
  assert.deepEqual(count, [16, 32, 16]);
});

test('a grey card comes out grey again, and an unlit one black', () => {
  const card = cam.develop(cam.expose(flat(12, 8, [0.18, 0.18, 0.18]), { light: 8000, bits: 12, black: 1 / 16 }));
  card.rgb.forEach((v) => near(v, 0.18, 0.002));
  cam.develop(cam.expose(flat(12, 8, [0, 0, 0]), { light: 8000, bits: 12 })).rgb.forEach((v) => near(v, 0, 0.001));
});

test('the automatic finds the colour of the lamp on a grey wall', () => {
  const raw = cam.expose(flat(12, 8, [0.4, 0.4, 0.4]), { light: 6000, bits: 12, lamp: [1, 0.7, 0.35] });
  const light = cam.develop(raw, { white: cam.greyWorld(raw) });
  near(light.rgb[0]!, light.rgb[1]!, 0.003);
  near(light.rgb[2]!, light.rgb[1]!, 0.003);
});

test('a full pixel stays full', () => {
  const raw = cam.expose(flat(4, 4, [9, 9, 9]), { light: 8000, bits: 10 });
  raw.n.forEach((v) => assert.equal(v, 1023));
});

test('stripes finer than two pixels come back as wide ones', () => {
  near(cam.seenStripes(0.25), 0.25);
  near(cam.seenStripes(0.95), 0.05);
  near(cam.dynamicRange(8180, 3).stops, 11.4, 0.05);
});

test('every job can be done with some camera, but not with any setting', () => {
  for (const job of Object.keys(cam.jobs) as cam.Job[]) {
    let [good, all] = [0, 0];
    for (const c of cam.cameras) for (let f = 2; f <= 25; f += 0.5) for (let ms = 0.1; ms <= 40; ms *= 1.2) {
      all++;
      if (Object.values(cam.tryCamera(c, job, f, ms / 1000).good).every(Boolean)) good++;
    }
    assert.ok(good > 0 && good < all / 2, `${job}: ${good} of ${all}`);
  }
});

test('a smear keeps the light, and a near layer hides a far one', () => {
  near(cam.smear(flat(20, 4, [0.2, 0.5, 0.7]), 6).rgb[1]!, 0.5, 1e-6);
  const far = { light: flat(2, 2, [1, 1, 1]), cover: flat(2, 2, [1, 1, 1]) };
  near(cam.stacked([far, { light: flat(2, 2, [0.1, 0.1, 0.1]), cover: flat(2, 2, [0.5, 0.5, 0.5]) }]).rgb[0]!, 0.6);
});
