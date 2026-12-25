/** The bases behind the figures of /learn/robotics/choosing-how-it-moves. The text of that page promises these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as b from '../../src/lib/robotics/bases.ts';

const near = (a: number, c: number, by: number) => assert.ok(Math.abs(a - c) <= by, `${a} is not ${c}`);

test('every base ends each path where it should', () => {
  for (const kind of b.driven) {
    for (const path of b.paths) {
      const end = b.trip(kind, path).poses.at(-1)!;
      near(end.x, 0, 0.01);
      near(end.y, path === 'gap' ? b.route.aside : 0, 0.01);
      if (path === 'gap') near(end.a, 0, 0.01);
    }
  }
});

test('the square: the car is the quickest but cuts the corners, and mecanum never turns', () => {
  const [two, car, mecanum] = (['two', 'car', 'mecanum'] as const).map((k) => b.trip(k, 'square')) as [b.Trip, b.Trip, b.Trip];
  assert.ok(car.seconds < Math.min(...b.driven.filter((k) => k !== 'car').map((k) => b.trip(k, 'square').seconds)));
  assert.ok(car.missed > 0.2 && two.missed < 0.01 && mecanum.missed < 0.01);
  assert.equal(mecanum.turned, 0);
  near(two.turned, 360, 0.5);
});

test('the gap: 50 cm for two wheels, more than a metre for the car, the length of the robot for mecanum', () => {
  near(b.trip('two', 'gap').gap, 0.5, 0.005);
  assert.ok(b.trip('car', 'gap').gap > 1);
  near(b.trip('mecanum', 'gap').gap, b.body.length, 1e-6);
});

test('only bases that go sideways can look at the statue all the way', () => {
  for (const kind of b.driven) {
    const { watched } = b.trip(kind, 'statue');
    assert.ok(b.sideways(kind) ? watched > 0.9 : watched < 0.05, kind);
  }
});

test('dragging depends on the length, rolling on the width, and two wheels drag nothing', () => {
  assert.equal(b.fullTurn('two', 0.3, 0.3).dragged, 0);
  near(b.fullTurn('four', 0.6, 0.3).dragged, 2 * b.fullTurn('four', 0.3, 0.3).dragged, 1e-9);
  assert.equal(b.fullTurn('four', 0.6, 0.3).rolled, b.fullTurn('four', 0.3, 0.3).rolled);
  near(b.fullTurn('four', 0.3, 0.3).dragged, b.fullTurn('four', 0.3, 0.3).rolled, 1e-9);
});

test('a car can only bend while it rolls', () => {
  assert.equal(b.obey('car', { ahead: 0, left: 0, turn: 1 }).turn, 0);
  assert.ok(b.obey('car', { ahead: -1, left: 0, turn: 1 }).turn < 0);
  assert.equal(b.obey('two', { ahead: 0, left: 1, turn: 0 }).left, 0);
});

test('parking: the start and the way in are free, and the shelves are solid', () => {
  const free = (p: b.Pose) => !b.parking.shelves.some((r) => b.touches(p, r));
  const { gap, room } = b.parking;
  assert.ok(free({ x: 0.95, y: 0.42, a: 0 }));
  const inside = { x: gap.x, y: room.h - gap.deep / 2, a: 0 };
  assert.ok(free(inside) && b.inGap(inside));
  assert.ok(!b.inGap({ ...inside, a: Math.PI }));
  assert.ok(!free({ ...inside, x: gap.x - 0.3 }));
});

test('four mecanum pushes add up to each movement', () => {
  assert.equal(b.inWords(b.together([1, 1, 1, 1])), 'Drives ahead');
  assert.equal(b.inWords(b.together([1, -1, -1, 1])), 'Slides to the right');
  assert.equal(b.inWords(b.together([-1, 1, 1, -1])), 'Slides to the left');
  assert.equal(b.inWords(b.together([-1, 1, -1, 1])), 'Turns left on the spot');
  assert.equal(b.inWords(b.together([1, 0, 0, 1])), 'Goes ahead and to the right');
  assert.equal(b.inWords(b.together([0, 0, 0, 0])), 'Stands still');
  // One wheel in the air: the rest turns the robot.
  assert.match(b.inWords(b.together([1, -1, -1, 0])), /and turns/);
});

test('10 kg press with 41 kPa on thin wheels and 3.3 on tracks', () => {
  near(b.pressure(10, 'thin'), 41, 0.5);
  near(b.pressure(10, 'tracks'), 3.3, 0.05);
  // The rule on the page: kg × 100 ÷ cm².
  near((10 * 100) / b.contact.thin, b.pressure(10, 'thin'), 1);
  assert.equal(b.sinks(10, 17), 0);
  assert.ok(b.sinks(60, 17) > b.sinks(20, 17));
});

test('steps: a wheel that only gets pushed stops at 1.2 cm, a driven one climbs to its axle', () => {
  near(b.highest('back', 0.04) * 100, 1.2, 0.05);
  near(b.highest('all', 0.04) * 100, 4, 1e-6);
  assert.ok(b.wheelClimbs(0.039, 0.04, true) && !b.wheelClimbs(0.039, 0.04, false));
  assert.ok(b.highest('all', 0.03) < 0.03);
});

test('50 Wh last 8 hours on wheels and 12 minutes in the air', () => {
  near(b.hours('wheels', 50, 0.5), 8.4, 0.1);
  near(b.hours('drone', 50, 0) * 60, 12, 0.5);
  assert.equal(b.hours('wheels', 50, 0), 10);
  assert.ok(b.hours('legs', 50, 0) < 5);
});

test('3 thrusters make 3 movements, 6 make 5, 8 make all, and a drone 4', () => {
  const able = (l: b.Layout) => b.freedoms.filter((f) => b.mix(l, f));
  assert.deepEqual(able('three'), ['ahead', 'up', 'yaw']);
  assert.deepEqual(able('six'), ['ahead', 'side', 'up', 'roll', 'yaw']);
  assert.equal(able('eight').length, 6);
  assert.deepEqual(able('drone'), ['up', 'roll', 'pitch', 'yaw']);
});

test('each job of the last figure has a winner, and each base wins or is left somewhere', () => {
  const job = (ground: b.Ground, slides: boolean, tight: boolean, hours: number, load: number) => b.fitting({ ground, slides, tight, hours, load });
  assert.equal(job('home', false, true, 2, 0)[0], 'two');
  assert.equal(job('smooth', true, true, 3, 0.8)[0], 'mecanum');
  assert.deepEqual(job('rough', false, false, 3, 1), ['four', 'car', 'tracks']);
  assert.deepEqual(job('soft', false, false, 2, 0.5), ['tracks']);
  assert.deepEqual(job('stairs', false, true, 1, 0.3), ['tracks', 'legs']);
  assert.deepEqual(job('air', false, false, 0.3, 0.1), ['drone']);
  assert.deepEqual(job('water', true, false, 1.5, 0.2), ['thrusters']);
});

test('the square of the program misses by 6.5 cm, and 11.78 closes it', () => {
  const miss = (turn: number) => {
    const { orders, error } = b.read(`for side in range(4):\n    wheels(20, 20, 4)   # one side\n    wheels(-${turn}, ${turn}, 2)`);
    assert.equal(error, undefined);
    assert.equal(orders.length, 8);
    const end = b.follow(orders).at(-1)!;
    return Math.hypot(end.x, end.y);
  };
  near(miss(12), 6.5, 0.05);
  assert.ok(miss(11.78) < 0.1);
});

test('a mistake in the program is explained with its line', () => {
  const error = (code: string) => b.read(code).error ?? '';
  assert.match(error('wheels(1, 2)'), /Line 1: wheels needs three numbers/);
  assert.match(error('wheels(1, 2, 3)\ngo()'), /Line 2: I only know/);
  assert.match(error('for i in range(3):\nwheels(1, 2, 3)'), /Line 1: put four spaces/);
  assert.match(error('wheels(90, 0, 1)'), /50 cm a second/);
  assert.match(error(''), /Write a first line/);
  assert.match(error('for i in range(9999):\n    wheels(1, 1, 1)'), /long trip/);
});
