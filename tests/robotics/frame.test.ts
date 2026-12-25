/** The plates and the robot behind /learn/robotics/frame-and-materials. The text and the video of that lesson promise these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as f from '../../src/lib/robotics/frame.ts';

const near = (a: number, b: number, by: number) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const { alu, carbon, ply, pla, hdpe } = f.materials;
const bend = (m: f.Material, thickness: number) => f.sag(m, f.flat(f.plate.width, thickness));
const better = (m: f.Material) => bend(alu, 3) / bend(m, f.sameWeight(m, 3));

test('at 3 mm, aluminium bends the least and HDPE about fifty times as much', () => {
  near(bend(alu, 3), 0.7, 0.05);
  near(bend(carbon, 3), 1.1, 0.05);
  near(bend(ply, 3), 4.9, 0.1);
  near(bend(pla, 3), 22, 0.5);
  near(bend(hdpe, 3), 35.6, 0.5);
  near(bend(hdpe, 3) / bend(alu, 3), 50, 1);
});

test('at the same weight, plywood wins, then carbon', () => {
  near(f.plateWeight(alu, 3), 243, 1);
  near(f.sameWeight(ply, 3), 11.6, 0.1);
  near(better(ply), 8.3, 0.1);
  near(better(carbon), 3.7, 0.1);
  assert.ok(better(hdpe) < 0.5 && better(pla) < 0.5);
  // Even across its grain (6.4 GPa at 12 mm) plywood stays in front of carbon.
  assert.ok(better({ ...ply, stiff: 6.4 }) > better(carbon));
});

test('twice as thick is eight times as stiff, and twice as long bends eight times as much', () => {
  near(bend(alu, 3) / bend(alu, 6), 8, 1e-9);
  near(f.sag(alu, 225, { length: 600, load: 2 }) / f.sag(alu, 225, { length: 300, load: 2 }), 8, 1e-9);
});

test('four shapes of the same metal, and very different bars', () => {
  const flat = f.inertia(f.shapes.flat.boxes);
  assert.equal(flat, 225);
  for (const s of Object.values(f.shapes)) near(f.area(s.boxes), 300, 4);
  near(f.inertia(f.shapes.edge.boxes) / flat, 1111, 1);
  near(f.inertia(f.shapes.tube.boxes) / flat, 326, 1);
  near(f.inertia(f.shapes.channel.boxes) / flat, 76, 1);
});

test('a printed hook of 5 mm holds almost twice as much along its layers', () => {
  near(f.hookBreaks(f.layers.along, 5), 4.3, 0.05);
  near(f.hookBreaks(f.layers.apart, 5), 2.3, 0.05);
  near(f.hookBreaks(f.layers.apart, 10) / f.hookBreaks(f.layers.apart, 5), 4, 1e-9);
});

test('on a level floor the robot tips when its battery is more than 88 mm in front', () => {
  assert.equal(f.falls(f.withBattery(87, 85), f.feet), undefined);
  assert.equal(f.falls(f.withBattery(89, 85), f.feet), 'forward');
  // The height doesn't matter on a level floor.
  assert.equal(f.falls(f.withBattery(87, 300), f.feet), undefined);
});

test('with the battery low it survives a ramp of 37 degrees, with the battery high only 18', () => {
  const [low, high] = [f.withBattery(-40, 85), f.withBattery(-40, 300)];
  assert.equal(low.x, 0);
  near(low.y, 104, 1);
  near(high.y, 239, 1);
  near(f.steepest(low, f.feet).down, 37.5, 0.5);
  near(f.steepest(high, f.feet).down, 18.5, 0.5);
  assert.equal(f.falls(high, f.feet, -20), 'forward');
  assert.equal(f.falls(high, f.feet, 20), 'back');
  assert.equal(f.falls(low, f.feet, -20), undefined);
});

test('braking tips the tall robot and not the low one', () => {
  const [low, high] = [f.withBattery(-40, 85), f.withBattery(-40, 300)];
  near(f.hardestBrake(low, f.feet), 7.5, 0.1);
  near(f.hardestBrake(high, f.feet), 3.3, 0.1);
  assert.equal(f.brakeRun(high, 1.5, 3).end, 'stands');
  assert.equal(f.brakeRun(high, 0.6, 6).end, 'lifts');
  assert.equal(f.brakeRun(high, 1.5, 6).end, 'falls');
  assert.equal(f.brakeRun(low, 1.5, 6).end, 'stands');
  // It stops where the formula says.
  near(f.brakeRun(low, 1.5, 6).moments.at(-1)!.x, 1.5 ** 2 / 12, 0.002);
});

test('the example of the Python code', () => {
  const c = f.centre([{ mass: 0.9, x: 0, y: 5 }, { mass: 0.6, x: -4, y: 6 }, { mass: 0.3, x: 2, y: 25 }, { mass: 0.2, x: 9, y: 15 }]);
  near(c.x, 0, 1e-9);
  near(c.y, 9.3, 1e-9);
  near(f.steepest(c, { back: -8, front: 8 }).down, 40.7, 0.1);
});
