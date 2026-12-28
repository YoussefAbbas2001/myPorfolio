import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as fr from '../../src/lib/robotics/frames.ts';
import { cases, treeParts } from '../../src/lib/robotics/frames-cases.ts';

const near = (a: readonly number[], b: readonly number[], eps = 1e-9) => a.forEach((v, i) => assert.ok(Math.abs(v - b[i]!) < eps, `${i}: ${v} is not ${b[i]}`));
const one3 = [1, 0, 0, 0, 1, 0, 0, 0, 1];
const one4 = fr.turn4(0, 0, 0);
/** Always the same "random" numbers. */
const dice = (seed = 1) => () => (seed = (seed * 16807) % 2147483647) / 2147483647;

test('the example of the lesson: 2 ahead and 1 left of a rover at (3, 1.5) that looks up the room', () => {
  const t = fr.pose3({ x: 3, y: 1.5, a: fr.rad(90) });
  const p = fr.apply3(t, { x: 2, y: 1 });
  near([p.x, p.y], [2, 3.5]);
  const own = fr.apply3(fr.inverse3(t), p);
  near([own.x, own.y], [2, 1]);
});

test('there and back again changes nothing, on the floor and in space', () => {
  const r = dice();
  for (let i = 0; i < 200; i++) {
    const n = () => r() * 8 - 4;
    const flat = fr.pose3({ x: n(), y: n(), a: n() });
    near(fr.mul3(fr.inverse3(flat), flat), one3);
    const t = fr.turn4(n(), n(), n(), [n(), n(), n()]);
    near(fr.mul4(fr.inverse4(t), t), one4);
    near(fr.mul4(t, fr.inverse4(t)), one4);
  }
});

test('the order matters', () => {
  const [turn, step] = [fr.pose3({ x: 0, y: 0, a: fr.rad(90) }), fr.pose3({ x: 2, y: 0, a: 0 })];
  const [a, b] = [fr.poseOf(fr.mul3(turn, step)), fr.poseOf(fr.mul3(step, turn))];
  near([a.x, a.y, b.x, b.y], [0, 2, 2, 0]);
});

test('roll, pitch and yaw come out as they went in, and the quaternion says the same', () => {
  const r = dice(7);
  for (let i = 0; i < 200; i++) {
    const [roll, pitch, yaw] = [r() * 6 - 3, r() * 3 - 1.5, r() * 6 - 3];
    const t = fr.turn4(roll, pitch, yaw);
    const back = fr.anglesOf(t);
    near([back.roll, back.pitch, back.yaw], [roll, pitch, yaw], 1e-6);
    const q = fr.quatFrom(roll, pitch, yaw);
    near(fr.quatTurn(q), t);
    near(fr.quatTurn([-q[0], -q[1], -q[2], -q[3]]), t);
  }
});

test('plus pitch is nose down, and at 90 degrees roll and yaw are the same turn', () => {
  assert.ok(fr.direct4(fr.turn4(0, fr.rad(20), 0), [1, 0, 0])[2] < 0);
  near(fr.turn4(fr.rad(40), fr.rad(90), 0), fr.turn4(0, fr.rad(90), fr.rad(-40)));
  assert.equal(fr.anglesOf(fr.turn4(1, fr.rad(90), 0)).locked, true);
});

test('places move, directions only turn', () => {
  const t = fr.turn4(0, 0, fr.rad(90), [5, 6, 7]);
  near(fr.apply4(t, [1, 0, 0]), [5, 7, 7]);
  near(fr.direct4(t, [1, 0, 0]), [0, 1, 0]);
});

test('the habits: numbers and arrows agree, and nobody lives in a mirror', () => {
  const p: fr.V3 = [1.5, 0.8, 0.6];
  for (const h of Object.values(fr.habits)) {
    const [x, y, z] = h.from(...p);
    // Going along the drawn arrows by these numbers must lead to the same place.
    near([0, 1, 2].map((i) => h.axes[0][i]! * x + h.axes[1][i]! * y + h.axes[2][i]! * z), p);
    const [a, b, c] = h.axes;
    assert.equal(a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0]), 1);
  }
  near(fr.enuNed(fr.enuNed([1, 2, 3])), [1, 2, 3]);
});

test('move a frame, and every child follows', () => {
  const tree = (x: number): fr.Link[] => [
    { name: 'room', t: fr.pose3({ x: 0, y: 0, a: 0 }) },
    { name: 'rover', parent: 'room', t: fr.pose3({ x, y: 1, a: 0.4 }) },
    { name: 'camera', parent: 'rover', t: fr.pose3({ x: 0.1, y: 0.2, a: -0.3 }) },
    { name: 'arm', parent: 'rover', t: fr.pose3({ x: 0.2, y: 0, a: 1 }) },
    { name: 'hand', parent: 'arm', t: fr.pose3({ x: 0.7, y: 0, a: 0 }) },
  ];
  assert.deepEqual(fr.below(tree(1), 'rover'), ['camera', 'arm', 'hand']);
  assert.deepEqual(fr.below(tree(1), 'camera'), []);
  assert.ok(Math.abs(fr.poseOf(fr.inRoot(tree(3), 'hand')).x - fr.poseOf(fr.inRoot(tree(1), 'hand')).x - 2) < 1e-9);
  near(fr.between(tree(1), 'camera', 'hand'), fr.between(tree(3), 'camera', 'hand'));
  near(fr.between(tree(1), 'room', 'camera'), fr.inRoot(tree(1), 'camera'));
});

test('the tree puzzle finds circles and missing parents, and its own answer is right', () => {
  const names = treeParts.map((p) => p.name);
  const right = Object.fromEntries(treeParts.slice(1).map((p) => [p.name, p.parent!]));
  assert.equal(fr.treeTrouble(right, names), '');
  assert.match(fr.treeTrouble({ ...right, arm: 'hand' }, names), /circle/);
  assert.match(fr.treeTrouble({ ...right, arm: '' }, names), /no parent/);
});

test('small mistakes and seams', () => {
  assert.ok(Math.abs(fr.missBy(1, 1) - 0.01745) < 1e-4);
  assert.ok(Math.abs(fr.missBy(12, 3) - 0.627) < 1e-3);
  assert.ok(Math.abs(fr.middleOf([fr.rad(350), fr.rad(10)])) < 1e-9);
});

test('the laser puzzle can be solved, and only with the true mount', () => {
  const gap = (mount: fr.Pose) =>
    fr.wallGap(fr.laserStops.flatMap((s) => {
      const m = fr.mul3(fr.pose3(s), fr.pose3(mount));
      return fr.laserScan(s).map((p) => fr.apply3(m, p));
    }));
  assert.ok(gap(fr.laserTrue) < 1e-9);
  assert.ok(gap({ x: 0, y: 0, a: 0 }) > 0.1);
  assert.ok(gap({ ...fr.laserTrue, a: fr.laserTrue.a + fr.rad(3) }) > 0.02);
});

test('the practice bench: the answers are right, and the last step says the answer', () => {
  const r = dice(3);
  for (const kind of ['shift', 'turn', 'both', 'back', 'chain'] as const) {
    for (let i = 0; i < 100; i++) {
      const e = fr.exercise(kind, r);
      const m = e.camera ? fr.mul3(fr.pose3(e.robot), fr.pose3(e.camera)) : fr.pose3(e.robot);
      const p = kind === 'back' ? fr.apply3(fr.inverse3(m), e.given) : fr.apply3(m, e.given);
      near([p.x, p.y], [e.answer.x, e.answer.y]);
      assert.ok(e.steps.at(-1)!.includes(`(${e.answer.x}, ${e.answer.y})`.replaceAll('-', '−')), e.steps.join(' '));
    }
  }
});

test('the frame doctor has one right cause for each robot', () => {
  for (const k of cases) assert.ok(k.causes[k.right] && new Set(k.causes).size === 4 && k.clues.length === 3, k.name);
});
