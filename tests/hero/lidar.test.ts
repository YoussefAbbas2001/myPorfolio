import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildRoom, cast, hitDisc, hitWall, patrol } from '../../src/lib/hero/lidar.ts';

const o = { x: 0, y: 0 };

test('a ray stops at a wall in front of it and ignores one behind', () => {
  const wall = { a: { x: 10, y: -5 }, b: { x: 10, y: 5 } };
  assert.equal(hitWall(o, 1, 0, wall), 10);
  assert.equal(hitWall(o, -1, 0, wall), null);
  assert.equal(hitWall(o, 0, 1, wall), null);
});

test('a ray stops at the near side of a disc', () => {
  assert.equal(hitDisc(o, 1, 0, { x: 10, y: 0, r: 2 }), 8);
  assert.equal(hitDisc(o, 1, 0, { x: 10, y: 3, r: 2 }), null);
  assert.equal(hitDisc(o, 1, 0, { x: 0, y: 0, r: 2 }), null);
});

test('cast returns the closest hit', () => {
  const hit = cast(o, 0, { walls: [{ a: { x: 10, y: -5 }, b: { x: 10, y: 5 } }], discs: [{ x: 6, y: 0, r: 1 }] });
  assert.deepEqual(hit, { x: 5, y: 0 });
});

test('scan points stay inside the hero at every screen size', () => {
  for (const [w, h] of [[390, 760], [1366, 820], [1920, 860], [2560, 900]] as const) {
    const room = buildRoom(w, h);
    let hits = 0;
    for (let i = 0; i < 360; i++) {
      const p = cast({ x: w / 2, y: 200 }, (i * Math.PI) / 180, room);
      if (!p) continue;
      hits++;
      assert.ok(p.x >= 0 && p.x <= w && p.y >= 0 && p.y <= h, `${w}×${h}: ${p.x},${p.y}`);
    }
    assert.ok(hits > 150, `${w}×${h}: only ${hits} hits`);
  }
});

test('the patrolling robot keeps clear of the middle, where the text is', () => {
  for (let t = 0; t < 26; t++) assert.ok(patrol(t, 1920, 860).x > 1920 * 0.76);
});
