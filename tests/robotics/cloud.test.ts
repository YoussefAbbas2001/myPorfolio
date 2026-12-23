import assert from 'node:assert/strict';
import { test } from 'node:test';
import { buildRobot, project } from '../../src/lib/robotics/cloud.ts';
import { robotParts } from '../../src/lib/robotics/outline.ts';

test('the robot is the same on every visit, and every coloured part has points', () => {
  const a = buildRobot(0.3);
  assert.deepEqual(a.position, buildRobot(0.3).position);
  assert.equal(a.position.length, a.count * 3);
  assert.equal(a.normal.length, a.count * 3);
  // The network is drawn as lines between the parts, not as points.
  const used = new Set(a.part);
  for (const [i, name] of robotParts.entries()) if (name !== 'network') assert.ok(used.has(i), `${name} has no points`);
  for (const name of robotParts) assert.ok(a.centre[name].every(Number.isFinite), name);
});

test('up is up on the screen, and nearer points look bigger', () => {
  const view = { yaw: 0, pitch: 0, scale: 100, cx: 0, cy: 0 };
  assert.ok(project([0, 0, 1], view)[1] < project([0, 0, 0], view)[1]);
  assert.ok(project([-1, 0, 0.5], view)[2] > project([1, 0, 0.5], view)[2]);
});
