import assert from 'node:assert/strict';
import { test } from 'node:test';
import { complementary, rmse } from '../../src/lib/robotics/filters.ts';
import { deg, rad, turn4, type V3 } from '../../src/lib/robotics/frames.ts';
import { allan, allanCurve, cities, cleaned, corridor, crooked, feel, fieldOf, fitRing, fooledBy, Fusion, g, grades, headingOff, ironed, leak, length, levelHeading, flatHeading, record, rides, robotTurn, runLine, sixth, stillAngle, tiltFrom, toBody, upDown, wayOff, wobble } from '../../src/lib/robotics/imu.ts';

const near = (a: number, b: number, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test('a table pushes up with 9.81, and a fall feels like nothing', () => {
  assert.deepEqual(feel(turn4(0, 0, 0)).map((v) => Math.round(v * 100) / 100), [0, 0, 9.81]);
  near(length(feel(turn4(0.3, 0.2, 1), [0, 0, -g])), 0);
});
test('gravity gives roll and pitch back, and says nothing about the heading', () => {
  for (const yaw of [0, 1, -2]) {
    const { roll, pitch } = tiltFrom(feel(turn4(rad(25), rad(-40), yaw)));
    near(deg(roll), 25, 1e-9);
    near(deg(pitch), -40, 1e-9);
  }
});
test('speeding up looks like a slope', () => {
  near(deg(fooledBy(2)), 11.5, 0.05);
  const { pitch } = tiltFrom(feel(turn4(0, 0, 0), [2, 0, 0]));
  near(Math.abs(pitch), fooledBy(2));
});
test('the compass needs gravity as soon as the robot leans', () => {
  for (const city of Object.values(cities)) {
    near(length(fieldOf(city)), city.field, 1e-9);
    const m = robotTurn(rad(70), rad(20), rad(-10));
    const field = toBody(m, fieldOf({ ...city, off: 0 }));
    near(deg(levelHeading(field, feel(m))), 70, 1e-6);
    near(deg(flatHeading(toBody(robotTurn(rad(70)), fieldOf({ ...city, off: 0 })))), 70, 1e-6);
  }
});
test('every ride has a recording, and its turning adds up to its turn', () => {
  for (const ride of rides) {
    const { gyro, dt } = record(ride);
    const end = ride.at(6);
    near(gyro[2]!.reduce((s, v) => s + v * dt, 0), deg(end.yaw), 3);
    near(gyro[0]!.reduce((s, v) => s + v * dt, 0), deg(end.roll), 3);
  }
  // The lift and the car stand still again at the end.
  for (const id of ['lift']) near(Array.from({ length: 6001 }, (_, i) => rides.find((r) => r.id === id)!.at(i / 1000).a[2]).reduce((s, v) => s + v / 1000, 0), 0, 1e-3);
});
test('a bias grows with time, and noise only with its root', () => {
  near(stillAngle({ bias: 0.5, noise: 0 }, 60, 0.1, 1).at(-1)!, 30, 1e-9);
  const ends = (s: number) => Math.sqrt(Array.from({ length: 400 }, (_, i) => stillAngle({ bias: 0, noise: 0.1 }, s, 1, i + 1).at(-1)! ** 2).reduce((a, b) => a + b) / 400);
  near(ends(100) / ends(25), 2, 0.25);
});
test('one degree of tilt becomes 309 m in a minute', () => {
  near(leak(1), 0.171, 0.001);
  near(wayOff(leak(1), 10), 8.56, 0.01);
  near(wayOff(leak(1), 60), 308, 1);
});
test('the Allan deviation of pure noise falls with the root of time', () => {
  let x = 1;
  const rate = Array.from({ length: 40000 }, () => ((x = (x * 16807) % 2147483647) / 2147483647 - 0.5));
  near(allan(rate, 1) / allan(rate, 100), 10, 1.5);
  for (const gr of grades) assert.ok(allanCurve(gr, 1) > allanCurve(gr, gr.turn / 2));
});
test('one turn finds the magnet and the steel', () => {
  const iron = { hard: [18, -9] as const, soft: 0.25 };
  const points = Array.from({ length: 360 }, (_, i) => ironed(rad(i), 30, iron));
  const fit = fitRing(points);
  const worst = (f: (p: [number, number]) => [number, number]) => Math.max(...points.map((p, i) => Math.abs(deg(headingOff(f(p), rad(i))))));
  assert.ok(worst((p) => p) > 30);
  assert.ok(worst((p) => cleaned(p, fitRing(points, false))) > 8);
  assert.ok(worst((p) => cleaned(p, fit)) < 0.5);
  // A ring that was round already keeps its size.
  const round = points.map((_, i) => ironed(rad(i), 30, { hard: [18, -9], soft: 0 }));
  for (const p of round) near(Math.hypot(...cleaned(p, fitRing(round))), 30, 0.01);
});
test('in a fall, the fusion goes on with the gyro alone', () => {
  const f = new Fusion(1.2, 0);
  f.step([0, 0, 0], [0, 0, 0], 0.01);
  assert.equal(f.q, undefined);
  f.step([0, 0, 0], [0, 0, g], 0.01);
  for (let i = 0; i < 50; i++) f.step([rad(90), 0, 0], [0.1, 0, 0.1], 0.01);
  near(deg(Math.acos(f.turn[10]!)), 45, 0.1);
});
test('two sides give the zero and the scale of an axis', () => {
  for (const k of [0, 1, 2]) {
    const { zero, scale } = upDown(crooked(k, g), crooked(k, -g));
    near(zero, sixth.zero[k]!);
    near(scale, sixth.scale[k]!);
  }
});
test('the fusion finds the turn and the zero of the gyro', () => {
  const m = robotTurn(rad(120), rad(15), rad(30));
  const field = toBody(m, fieldOf({ ...cities.alex, off: 0 }));
  const f = new Fusion(1, 0.3);
  const bias: V3 = [0.02, -0.01, 0.03];
  f.step(bias, feel(robotTurn(0)), 0.01, toBody(robotTurn(0), fieldOf({ ...cities.alex, off: 0 })));
  for (let i = 0; i < 20000; i++) f.step(bias, feel(m), 0.01, field);
  for (let i = 0; i < 11; i++) near(f.turn[i]!, m[i]!, 0.01);
  f.bias.forEach((b, i) => near(b, bias[i]!, 0.002));
});
test('in the corridor, the mix beats both', () => {
  const c = corridor();
  let sum = 0;
  const gyro = c.gyro.map((w) => (sum += w * c.dt));
  const mix = complementary(c.gyro, c.compass, c.dt, 15);
  assert.ok(rmse(mix, c.truth) < Math.min(rmse(gyro, c.truth), rmse(c.compass, c.truth)) * 0.75, `${rmse(mix, c.truth)} ${rmse(gyro, c.truth)} ${rmse(c.compass, c.truth)}`);
});
test('the line of the lesson holds the balancing robot', () => {
  const d = wobble();
  const score = (f: (v: Record<string, number>) => number) => rmse(runLine(f, d), d.truth);
  const both = score((v) => 0.98 * (v.angle! + v.gyro! * v.dt!) + 0.02 * v.accel!);
  assert.ok(both < 1.3, String(both));
  assert.ok(score((v) => v.angle! + v.gyro! * v.dt!) > 8);
  assert.ok(score((v) => v.accel!) > 4);
});
