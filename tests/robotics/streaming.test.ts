import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as s from '../../src/lib/robotics/streaming.ts';
import { decode, type Clip } from '../../src/lib/robotics/streaming-codec.ts';
import { guide } from '../../src/lib/robotics/streaming-guide.ts';
import { cases } from '../../src/lib/robotics/streaming-cases.ts';

const near = (a: number, b: number, by: number) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b} ± ${by}`);

test('median, 95th percentile and the photo pairs', () => {
  assert.equal(s.median([3, 1, 2]), 2);
  assert.equal(s.median([4, 1, 2, 3]), 2.5);
  assert.equal(s.percentile(Array.from({ length: 100 }, (_, i) => i + 1), 0.95), 95);
  assert.deepEqual(s.readPairs('567 441\n 1:03.100 1:02.980\n\nnonsense\n12 910'), [126, 120, 102]);
});

test('one full packet costs about 5% extra, and a too big one is cut', () => {
  const one = s.packetize(1460, 1460);
  assert.deepEqual([one.count, one.pieces, one.wire], [1, 1, 1538]);
  near(1538 / 1460, 1.053, 0.001);
  assert.equal(s.packetize(45_000, 1200).count, 38);
  const big = s.packetize(9000, 9000);
  assert.equal(big.count, 1);
  assert.equal(big.pieces, 7);
  near(s.hurtChance(0.01, 38), 0.317, 0.002);
});

test('eight cameras fit on average, and their keyframes still make a queue', () => {
  const { delta, key } = s.frameBits(2.5, 30, 30);
  near(key + 29 * delta, 2.5e6, 1);
  const together = s.oneSecond(8, 2.5, 100, false);
  const apart = s.oneSecond(8, 2.5, 100, true);
  near(together.offered.reduce((a, b) => a + b), 20, 1e-6);
  near(apart.offered.reduce((a, b) => a + b), 20, 1e-6);
  near(Math.max(...together.wait), 27, 1);
  assert.ok(Math.max(...apart.wait) < 10);
});

test('losses: UDP shows damage, a repair needs time in the buffer, TCP makes everything behind it wait', () => {
  const set = { loss: 0.02, rtt: 40, buffer: 60 };
  const udp = s.deliver({ mode: 'udp', ...set });
  const nack = s.deliver({ mode: 'nack', ...set });
  const fec = s.deliver({ mode: 'fec', ...set });
  const tcp = s.deliver({ mode: 'tcp', ...set });
  const hurt = (a: s.Arrival[]) => a.filter((x) => x.state === 'hurt').length;
  assert.ok(hurt(udp) > 10);
  assert.ok(hurt(nack) < hurt(udp) / 4 && hurt(fec) < hurt(udp) / 4);
  assert.equal(hurt(tcp), 0);
  assert.ok(Math.max(...tcp.map((x) => x.delay)) > 80);
  tcp.forEach((x, i) => i && assert.ok(x.delay + 1000 / 30 >= tcp[i - 1]!.delay - 1e-6, 'in order'));
  assert.equal(hurt(s.deliver({ mode: 'nack', loss: 0.02, rtt: 80, buffer: 60 })), hurt(udp), 'too late to help');
});

test('a deeper jitter buffer has fewer late pictures', () => {
  const extra = s.travel(12, 4000);
  const at = [0, 20, 40, 80].map((b) => s.lateShare(extra, b));
  assert.deepEqual([...at].sort((a, b) => b - a), at);
  near(at[2]!, Math.exp(-40 / 12), 0.01);
});

test('glass to glass: good settings stay under 150 ms, defaults pass two seconds', () => {
  const good = s.total(s.glassToGlass({ fps: 30, encoder: 'fast', path: 'cable', buffer: 50, screen: 'monitor' }));
  near(good, 128, 1);
  const bad = s.total(s.glassToGlass({ fps: 30, encoder: 'default', path: 'cable', buffer: 1000, screen: 'monitor' }));
  assert.ok(bad > 2400 && bad < 2500);
});

test('30 pictures in and 29.7 out add 10 ms every second', () => {
  near(s.drift(60, 30, 29.7, false, 0), 606, 1);
  assert.ok(s.drift(600, 30, 29.7, true) < 200);
});

test('a sender that follows the link keeps the queue short', () => {
  const max = (a: s.Moment[]) => Math.max(...a.map((m) => m.delay));
  const late = (a: s.Moment[]) => a.filter((m) => m.delay > 100).length;
  const stubborn = s.followLink({ follow: false, worst: 2 });
  const smart = s.followLink({ follow: true, worst: 2 });
  near(max(stubborn), 1000, 1);
  assert.ok(late(stubborn) > 130 && late(smart) < 15);
  assert.ok(stubborn.some((m) => m.dropped > 0));
  near(smart.at(-1)!.rate, 6, 1.6);
});

test('the important camera is served first, and nothing is given twice', () => {
  const cams: s.Cam[] = [{ name: 'side', priority: 3, min: 0.15, max: 1 }, { name: 'drive', priority: 1, min: 1.5, max: 8 }, { name: 'arm', priority: 2, min: 0.8, max: 5 }];
  for (const link of [100, 20, 6, 3, 1]) {
    const budget = s.videoBudget(link);
    const got = s.share(cams, budget);
    assert.ok(got.reduce((a, c) => a + c.mbps, 0) <= budget + 1e-9);
  }
  assert.deepEqual(s.share(cams, 1.6).map((c) => c.state), ['paused', 'reduced', 'paused']);
});

test('heat: a closed case with a busy processor slows down, a case that leads heat outside does not', () => {
  const closed = s.warmUp({ watts: 7, resistance: 7, outside: 25 });
  const plate = s.warmUp({ watts: 7, resistance: 3, outside: 25 });
  assert.ok(closed.at(-1)!.fps < 28 && closed[4]!.fps === 30);
  assert.ok(plate.every((m) => m.fps === 30 && m.temperature < 70));
});

test('every combination of codec, way and player has an answer', () => {
  for (const codec of ['h264', 'h265', 'av1', 'mjpeg'] as const)
    for (const way of ['rtsp', 'webrtc', 'srt', 'hls', 'http'] as const) for (const player of ['browser', 'app'] as const) assert.ok(s.fit(codec, way, player).text);
  assert.equal(s.fit('h264', 'webrtc', 'browser').verdict, 'good');
  assert.equal(s.fit('h264', 'rtsp', 'browser').verdict, 'no');
});

test('the tiny codec: nothing lost is perfect, a loss stays and moves, a whole picture heals it', () => {
  const clip: Clip = { w: 64, h: 32, block: 8 };
  // A pattern without repeats that slides 1 pixel to the left in every picture.
  const frame = (n: number) => {
    const p = new Uint8ClampedArray(clip.w * clip.h * 4);
    for (let y = 0; y < clip.h; y++)
      for (let x = 0; x < clip.w; x++) {
        const v = 128 + 100 * Math.sin((x + n) * 0.37 + y * 0.6) * Math.cos((x + n) * 0.11 - y * 0.2);
        p.set([v, 255 - v, v / 2, 255], (y * clip.w + x) * 4);
      }
    return p;
  };
  const none = () => false;
  let shown = frame(0);
  for (let n = 1; n < 6; n++) {
    const r = decode(frame(n), frame(n - 1), shown, clip, { lost: none, whole: none }, [1, 0]);
    assert.equal(r.hurt, 0);
    assert.deepEqual(r.picture, frame(n));
    shown = r.picture;
  }
  // Lost for three pictures in a row, so the old piece is clearly wrong.
  let r = { picture: shown, hurt: 0 };
  for (let n = 6; n < 9; n++) r = decode(frame(n), frame(n - 1), r.picture, clip, { lost: (row) => row === 1, whole: none }, [1, 0]);
  assert.ok(r.hurt > 0);
  const after = decode(frame(9), frame(8), r.picture, clip, { lost: none, whole: none }, [1, 0]);
  assert.ok(after.hurt > 0, 'the damage stays without a new loss');
  assert.deepEqual(decode(frame(10), frame(9), after.picture, clip, { lost: none, whole: () => true }, [1, 0]).picture, frame(10));
});

test('the field guide and the cases are complete', () => {
  assert.equal(new Set(guide.map((g) => g.id)).size, guide.length);
  assert.equal(guide.length, 40);
  for (const g of guide) for (const k of ['see', 'why', 'check', 'fix'] as const) assert.ok(g[k].length > 10, `${g.id}: ${k}`);
  for (const c of cases) assert.ok(c.why.length > 20 && c.fix.length > 10);
});
