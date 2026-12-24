import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as C from '../../src/lib/robotics/compression.ts';

const near = (a: number, b: number, by: number, what = '') => assert.ok(Math.abs(a - b) <= by, `${what} ${a} is not within ${by} of ${b}`);
/** Blurry noise that can be shifted, so a search has something to find. */
const texture = (w: number, h: number, dx = 0, dy = 0): C.Plane => {
  const p = C.plane(w, h);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) p.d[y * w + x] = 128 + 50 * Math.sin((x - dx) / 5.3 + Math.sin((y - dy) / 7)) + 40 * Math.cos((y - dy) / 4.1 + (x - dx) / 11);
  return p;
};
const picture = (y: C.Plane): C.Picture => ({ y, cb: C.shrink(y, 2, 2), cr: C.plane(y.w / 2, y.h / 2, 128) });

test('raw video: the numbers in the text', () => {
  near(C.rawMbps(1920, 1080, 24, 30), 1492.99, 0.01);
  near(C.rawMbps(1280, 720, 12, 30), 331.8, 0.1);
  near(C.gbPerHour(C.rawMbps(1920, 1080, 24, 30)), 671.8, 0.1);
  near(C.gbPerHour(5), 2.25, 1e-9);
  assert.deepEqual((['4:4:4', '4:2:2', '4:2:0'] as const).map((c) => C.bitsPerPixel(c)), [24, 16, 12]);
  assert.equal(C.bitsPerPixel('4:2:0', 10), 15);
});

test('colour: there and back changes nothing you can see', () => {
  const px = Uint8ClampedArray.from([255, 0, 0, 255, 12, 200, 99, 255, 0, 0, 255, 255, 255, 255, 255, 255]);
  const out = new Uint8ClampedArray(16);
  C.toRgba(C.toYcc(px, 2, 2), out);
  px.forEach((v, i) => near(out[i]!, v, 1));
});

test('the transform keeps everything, and a flat block has one number', () => {
  const block = Array.from({ length: 64 }, (_, i) => (i * 37) % 256);
  C.idct(C.dct(block)).forEach((v, i) => near(v, block[i]!, 1e-9));
  const f = C.dct(new Array(64).fill(100));
  near(f[0]!, 800, 1e-9);
  assert.ok(f.slice(1).every((v) => Math.abs(v) < 1e-9));
});

test('the steps are those of H.264, and 6 more QP doubles them', () => {
  near(C.stepOf(4), 1, 0.01);
  near(C.stepOf(28), 16, 0.2);
  near(C.stepOf(51), 224, 4);
  near(C.stepOf(30) / C.stepOf(24), 2, 1e-9);
  assert.equal(C.quantize(-7.9, 4, 1 / 6), -2);
  assert.equal(C.quantize(3.3, 4, 1 / 6), 0);
});

test('zigzag starts like the standard, and visits every place once', () => {
  assert.deepEqual(C.zigzag.slice(0, 10), [0, 1, 8, 16, 9, 2, 3, 10, 17, 24]);
  assert.equal(new Set(C.zigzag).size, 64);
});

test('packing: known codes, and the counted bits are the real ones', () => {
  assert.deepEqual([0, 1, 2, 3, 7].map(C.golomb), ['1', '010', '011', '00100', '0001000']);
  assert.deepEqual([0, 1, -1, 2, -2].map(C.signed), [0, 1, 2, 3, 4]);
  const block = new Array(64).fill(0);
  Object.assign(block, { 0: 12, 1: -3, 8: 2, 17: 1 });
  const pairs = C.pack(block);
  assert.deepEqual(pairs.map((p) => [p.run, p.value]), [[0, 12], [0, -3], [0, 2], [5, 1]]);
  assert.equal(C.packedBits(block), pairs.reduce((s, p) => s + p.code.length, 0) + C.golomb(4).length);
});

test('Huffman: codes are never the start of another, and stay within one bit of the limit', () => {
  const counts = [60, 20, 10, 6, 4];
  const codes = C.huffman(counts);
  codes.forEach((a, i) => codes.forEach((b, j) => i !== j && assert.ok(!b.startsWith(a))));
  const mean = codes.reduce((s, c, i) => s + (c.length * counts[i]!) / 100, 0);
  assert.ok(mean >= C.entropy(counts) && mean < C.entropy(counts) + 1);
  assert.equal(C.entropy([1, 1, 1, 1]), 2);
});

test('intra: the nine guesses of H.264', () => {
  const up = [10, 20, 30, 40, 50, 60, 70, 80];
  const left = [11, 21, 31, 41];
  assert.deepEqual(C.guess4(0, up, left, 5).slice(12), [10, 20, 30, 40]);
  assert.deepEqual(C.guess4(1, up, left, 5).filter((_, i) => i % 4 === 3), left);
  near(C.guess4(2, up, left, 5)[7]!, 25.5, 1e-9);
  // Down-left: the first is (A + 2B + C) / 4, the last is (G + 3H) / 4.
  const dl = C.guess4(3, up, left, 5);
  near(dl[0]!, 20, 1e-9);
  near(dl[15]!, 77.5, 1e-9);
  // Down-right: the diagonal is (A + 2M + I) / 4.
  const dr = C.guess4(4, up, left, 5);
  for (const i of [0, 5, 10, 15]) near(dr[i]!, (10 + 2 * 5 + 11) / 4, 1e-9);
  // Vertical-right: (0,0) is (M + A) / 2, (0,1) is (I + 2M + A) / 4, (0,2) is (M + 2I + J) / 4, (0,3) is (I + 2J + K) / 4.
  const vr = C.guess4(5, up, left, 5);
  [[0, 7.5], [4, 7.75], [8, 12], [12, 21], [1, 15], [5, 11.25]].forEach(([i, v]) => near(vr[i!]!, v!, 1e-9, `vr ${i}`));
  // Horizontal-down is its mirror image.
  const hd = C.guess4(6, [...left, 0, 0, 0, 0], up.slice(0, 4), 5);
  C.guess4(5, up, left, 5).forEach((v, i) => near(hd[(i % 4) * 4 + (i >> 2)]!, v, 1e-9, `hd ${i}`));
  // Vertical-left: (0,0) is (A + B) / 2 and (0,1) is (A + 2B + C) / 4.
  const vl = C.guess4(7, up, left, 5);
  near(vl[0]!, 15, 1e-9);
  near(vl[4]!, 20, 1e-9);
  near(vl[8]!, 25, 1e-9);
  // Horizontal-up: (0,0) is (I + J) / 2, (1,0) is (I + 2J + K) / 4, and the end is L.
  const hu = C.guess4(8, up, left, 5);
  [[0, 16], [1, 21], [2, 26], [3, 31], [13, 41], [15, 41]].forEach(([i, v]) => near(hu[i!]!, v!, 1e-9, `hu ${i}`));
  // A flat area is guessed perfectly by all nine.
  for (let m = 0; m < 9; m++) C.guess4(m, new Array(8).fill(77), new Array(4).fill(77), 77).forEach((v) => near(v, 77, 1e-9));
});

test('motion: both searches find a block that moved, and the diamond compares far fewer places', () => {
  const [last, now] = [texture(96, 96), texture(96, 96, 5, -3)];
  const all = C.searchAll(now, last, 32, 32, 16, 12);
  assert.deepEqual([all.dx, all.dy, all.tried], [-5, 3, 625]);
  const quick = C.searchDiamond(now, last, 32, 32, 16, 12);
  assert.deepEqual([quick.dx, quick.dy], [-5, 3]);
  assert.ok(quick.tried < 60);
});

test('the small encoder: each idea saves bits, and rounding harder saves bits and costs quality', () => {
  const [a, b] = [picture(texture(96, 96)), picture(texture(96, 96, 4, 2))];
  const all: C.Tools = { qp: 26, inter: true, motion: true, intra: true, deblock: true };
  const first = C.encodeFrame(a, undefined, all);
  assert.equal(first.type, 'I');
  assert.ok(C.psnr(a.y, first.decoded.y) > 33);
  const p = C.encodeFrame(b, first.decoded, all);
  assert.equal(p.type, 'P');
  assert.ok(p.bits * 2 < first.bits, `P ${p.bits} I ${first.bits}`);
  assert.ok(C.encodeFrame(b, first.decoded, { ...all, motion: false }).bits > p.bits);
  assert.ok(C.encodeFrame(a, undefined, { ...all, intra: false }).bits > first.bits);
  const rough = C.encodeFrame(a, undefined, { ...all, qp: 38 });
  assert.ok(rough.bits < first.bits && C.psnr(a.y, rough.decoded.y) < C.psnr(a.y, first.decoded.y));
  // Standing still costs almost nothing.
  assert.ok(C.encodeFrame(a, first.decoded, all).bits < first.bits / 8);
});

test('quality: identical is perfect, and SSIM forgives brightness but not blur', () => {
  const a = texture(64, 64);
  assert.equal(C.psnr(a, C.copy(a)), Infinity);
  near(C.ssim(a, C.copy(a)), 1, 1e-6);
  const brighter = { ...a, d: a.d.map((v) => v + 10) };
  near(C.psnr(a, brighter), 28.13, 0.01);
  const small = C.shrink(a, 4, 4);
  const blurred = { ...a, d: a.d.map((_, i) => small.d[((i >> 6) >> 2) * 16 + ((i & 63) >> 2)]!) };
  assert.ok(C.ssim(a, brighter) > 0.97);
  assert.ok(C.ssim(a, blurred) < C.ssim(a, brighter) - 0.05);
});

test('GOP: who needs whom, the order in the file, and what a lost frame breaks', () => {
  const live = C.gopFrames(12, 6, 0);
  assert.equal(live.map((f) => f.type).join(''), 'IPPPPPIPPPPP');
  assert.deepEqual([...C.damaged(live, 2)].sort((a, b) => a - b), [2, 3, 4, 5]);
  const film = C.gopFrames(7, 12, 2);
  assert.equal(film.map((f) => f.type).join(''), 'IBBPBBP');
  assert.deepEqual(film.map((f) => f.order), [0, 2, 3, 1, 5, 6, 4]);
  assert.deepEqual(film[1]!.needs, [0, 3]);
  assert.deepEqual([...C.damaged(film, 1)], [1]);
});

test('a link that is too small makes a queue, and it drains again', () => {
  const d = C.queueDelay([100e3, 300e3, 100e3, 0, 0], 3, 30);
  assert.equal(d[0], 0);
  near(d[1]!, 0.0667, 0.001);
  assert.equal(d.at(-1), 0);
});

test('curves: reading between the points, and the BD-rate of half the bits is −50%', () => {
  const a: C.Point[] = [[1, 0.9], [2, 0.95], [4, 0.98]];
  const b = a.map(([r, q]) => [r / 2, q] as const);
  near(C.bitrateFor(a, 0.95), 2, 1e-9);
  near(C.qualityAt(a, 2), 0.95, 1e-9);
  assert.ok(Number.isNaN(C.bitrateFor(a, 0.99)));
  near(C.bdRate(a, b), -50, 1e-6);
});

test('H.264 levels, and the string a browser wants', () => {
  assert.equal(C.levelFor(1920, 1080, 30, 8), '4');
  assert.equal(C.levelFor(1920, 1080, 60, 8), '4.2');
  assert.equal(C.levelFor(1280, 720, 30, 3), '3.1');
  assert.equal(C.levelFor(3840, 2160, 30, 20), '5.1');
  assert.equal(C.levelFor(640, 480, 30, 1), '3');
  assert.equal(C.levelFor(1920, 1080, 30, 40), '4.1');
  assert.equal(C.avcString('high', '4'), 'avc1.640028');
  assert.equal(C.avcString('baseline', '3.1'), 'avc1.42E01F');
});

test('corners sit on the corners of a square', () => {
  const p = C.plane(64, 64, 30);
  for (let y = 20; y < 44; y++) for (let x = 20; x < 44; x++) p.d[y * 64 + x] = 220;
  const found = C.corners(p);
  assert.equal(found.length, 4);
  found.forEach(([x, y]) => assert.ok([20, 43].some((v) => Math.abs(v - x) < 3) && [20, 43].some((v) => Math.abs(v - y) < 3)));
  assert.deepEqual(C.survivors([[1, 1], [9, 9]], [[1.5, 1]]), [true, false]);
});
