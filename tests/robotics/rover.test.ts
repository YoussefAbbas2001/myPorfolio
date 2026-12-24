/** The small robot behind the figures of /learn/robotics/what-is-a-robot. The text of that page promises these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as r from '../../src/lib/robotics/rover.ts';

const room = (h: number, ...boxes: r.Box[]): r.Room => ({ w: 3.8, h, boxes });
const from = (h: number) => ({ x: 0.35, y: h / 2, a: 0 });
const trip = (h: number, box: r.Box | undefined, loop: Partial<r.Loop> = {}) =>
  r.wholeTrip(from(h), room(h, ...(box ? [box] : [])), { x: 3.44, y: h / 2 }, { ...r.goodLoop, ...loop }).end;

test('a ray stops at a box, at a wall, and at the end of its sight', () => {
  const one = room(2, { x: 2, y: 1, size: 0.4 });
  assert.ok(Math.abs(r.cast(one, { x: 1, y: 1 }, 0, 9) - 0.8) < 1e-9);
  assert.ok(Math.abs(r.cast(one, { x: 1, y: 1 }, Math.PI, 9) - 1) < 1e-9);
  assert.equal(r.cast(one, { x: 1, y: 1 }, 0, 0.5), 0.5);
});

test('with the whole loop it reaches the dock, wherever the reader puts the box', () => {
  for (const h of [1.5, 1.9]) {
    for (let x = 0.95; x <= 2.95; x += 0.2) for (let y = 0.2; y <= h - 0.2; y += 0.1) assert.equal(trip(h, { x, y, size: 0.36 }), 'dock', `box at ${x.toFixed(2)}, ${y.toFixed(2)}`);
  }
});

test('without one part of the loop it fails, but only because of the box', () => {
  const box = { x: 1.75, y: 1.02, size: 0.4 };
  assert.equal(trip(1.9, box, { sense: false }), 'crash');
  assert.equal(trip(1.9, box, { think: false }), 'crash');
  assert.equal(trip(1.9, box, { act: false }), undefined);
  assert.equal(trip(1.9, undefined, { sense: false }), 'dock');
});

test('a loop that is too slow crashes, and driving slower saves it', () => {
  const box = { x: 1.9, y: 0.95, size: 0.36 };
  assert.equal(trip(1.9, box, { rate: 0.5, speed: 1.2 }), 'crash');
  assert.equal(trip(1.9, box, { rate: 0.5, speed: 0.2 }), 'dock');
  assert.equal(trip(1.9, box, { rate: 10, speed: 1.2 }), 'dock');
});

test('the first rule: too close bumps, too careful sees little, and 20 or 25 cm does the challenge', () => {
  const place = room(1.9, { x: 1.35, y: 0.55, size: 0.36 }, { x: 2.5, y: 1.3, size: 0.36 });
  const minute = (near: number, seed = 5) => {
    const walk = r.startWalk({ x: 0.4, y: 1.4, a: -0.35 }, seed);
    while (!walk.bumped && walk.time < 60) r.follow(walk, place, { near, then: 'turn', other: 'drive' }, 1 / 60);
    return { bumped: walk.bumped, floor: r.covered(walk, place) };
  };
  // 5 is the seed of the first run on the page. 10 cm is where its slider starts, 20 cm is the number in the video.
  for (const near of [0.05, 0.1]) assert.ok(minute(near).bumped);
  for (const near of [0.2, 0.25]) assert.ok(!minute(near).bumped && minute(near).floor >= 1 / 3);
  assert.ok(minute(0.7).floor < 1 / 3);
});
