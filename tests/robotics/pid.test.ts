/** The machines behind the figures of /learn/robotics/pid-control. The text of that page promises these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clamp, Pid, plants, relay, rules, run, score, simc, wrap } from '../../src/lib/robotics/pid.ts';
import { adrcBrain, carriage, fuzzy, fuzzyBrain, goodRules, loaded, lqr, lqrBrain, mpcBrain, rail, slidingBrain } from '../../src/lib/robotics/pid-others.ts';
import { DroneBrain, flyDrone, newBalancer, newDrone, stepBalancer } from '../../src/lib/robotics/pid-robots.ts';

const rover = (kp: number, kd: number) => score(run(plants.rover, { kp, ki: 0, kd }, { time: 10, target: 3 })).over * 3;

test('P alone shoots over the line, and D brakes in time', () => {
  assert.ok(rover(0.2, 0) < 0.01);
  assert.ok(rover(0.6, 0) > 0.2 && rover(0.6, 0) < 0.3);
  assert.ok(rover(3, 1.5) < 0.03);
  assert.ok(rover(6, 3) < 0.01);
});

test('P leaves an error under a constant pull, and I removes it', () => {
  const left = (ki: number) => 3 - run(plants.diver, { kp: 1.5, ki, kd: 1 }, { time: 60, target: 3, world: 0.15 }).y.at(-1)!;
  assert.ok(left(0) > 0.05);
  assert.ok(Math.abs(left(0.3)) < 0.02);
});

test('the memory waits while the motor is at its limit', () => {
  const [guarded, open] = [new Pid({ kp: 1, ki: 1, kd: 0 }), new Pid({ kp: 1, ki: 1, kd: 0 }, { windup: true })];
  for (let k = 0; k < 500; k++) for (const p of [guarded, open]) p.step(5, 0, 0.01);
  assert.ok(guarded.sum < 0.1);
  assert.ok(open.sum > 20);
});

test('an angle goes the short way over the seam', () => {
  const deg = Math.PI / 180;
  assert.ok(Math.abs(wrap(-340 * deg) - 20 * deg) < 1e-9);
  assert.ok(Math.abs(wrap(350 * deg) + 10 * deg) < 1e-9);
});

test('old news makes a good loop swing', () => {
  const swings = (delay: number) => score(run(plants.arm, { kp: 4, ki: 3, kd: 0.4 }, { time: 4, target: 0.6, delay, start: [0, 0, 0.31] })).swings;
  assert.equal(swings(0), false);
  assert.equal(swings(0.08), true);
});

test('the switch finds the edge of a machine, and the recipes start from there', () => {
  const s = relay(plants.heater, { target: 210, step: 0.5, middle: 0.5, time: 280, delay: 3 });
  assert.ok(s.ku > 0 && s.tu > 10 && s.tu < 60);
  const zn = rules.zn.of(2, 4);
  assert.ok(Math.abs(zn.kp - 1.2) < 0.05);
});

test('SIMC gets softer when more time is allowed', () => {
  const m = { k: 470, l: 8, t: 90 };
  assert.ok(Math.abs(simc(m, 8).kp - 0.012) < 0.001);
  assert.ok(simc(m, 30).kp < simc(m, 8).kp);
});

const wide = { error: 0.5, speed: 1.7 };
test('fuzzy rules push, ease off and brake', () => {
  assert.ok(fuzzy(1, 0, goodRules, wide).u > 0.99);
  assert.ok(Math.abs(fuzzy(0, 0, goodRules, wide).u) < 1e-9);
  assert.ok(fuzzy(0, 1.7, goodRules, wide).u < -0.9);
});

test('LQR gives the gains that the page prints', () => {
  const dt = 0.01;
  const [p, d] = lqr([[1, dt], [0, 1 - dt]], [[3 * dt * dt], [6 * dt]], [12 * dt, 0.6 * dt], dt);
  assert.ok(Math.abs(p! - 3.464) < 0.15, String(p));
  assert.ok(Math.abs(d! - 1.168) < 0.05, String(d));
});

test('the race: a push beats everyone without a memory, and a load does not disturb sliding mode', () => {
  const go = (brain: Parameters<typeof run>[1], heavy = 1, world = 0) => score(run(heavy > 1 ? loaded(heavy) : rail, brain, { time: 5, target: 1, world, filter: 0.015 }), { band: 0.03 });
  assert.ok(go(fuzzyBrain(), 1, 0.3).left > 0.1);
  assert.ok(go(lqrBrain(carriage, { place: 12, speed: 0.6, power: 1 }), 1, 0.3).left > 0.05);
  assert.ok(Math.abs(go({ kp: 3.2, ki: 1.2, kd: 1 }, 1, 0.3).left) < 0.01);
  assert.ok(Math.abs(go(adrcBrain(carriage, 5, 20), 1, 0.3).left) < 0.01);
  assert.ok(go(slidingBrain(3, 0.05), 3).over < 0.01);
});

test('MPC respects a wall that it knows', () => {
  const r = run({ ...rail, min: -0.6, max: 0.6 }, mpcBrain(carriage, { n: 24, top: 0.6, wall: 1.03 }), { time: 2.6, target: 1 });
  assert.ok(Math.max(...r.y) < 1.03);
});

test('without D the balancing robot falls, with D it stands', () => {
  const stands = (kd: number) => {
    const b = newBalancer(0.05);
    let pull = 0;
    for (let k = 0; k < 10000; k++) {
      pull += (clamp(40 * b.a + kd * b.w, -14, 14) - pull) * (0.002 / 0.015);
      stepBalancer(b, pull, 0, 0.002);
    }
    return Math.abs(b.a) < 0.01;
  };
  assert.equal(stands(5), true);
  assert.equal(stands(0), false);
});

test('a drone with a weak innermost loop tumbles, with a good one it arrives', () => {
  const end = (kp: number) => {
    const [d, brain, m] = [newDrone(), new DroneBrain({ kp, ki: kp, kd: 0 }), { l: 0.5, r: 0.5 }];
    for (let k = 0; k < 4000; k++) {
      brain.step(d, { x: 1.5, z: 1.5 }, 0.002);
      flyDrone(d, 0.002, {}, m);
    }
    return Math.abs(d.x - 1.5);
  };
  assert.ok(end(0.05) < 0.1);
  assert.ok(end(0.004) > 2);
});
