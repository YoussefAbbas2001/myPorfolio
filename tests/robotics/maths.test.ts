/** The room behind the figures of /learn/robotics/the-maths-you-really-need. The text of that page promises these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as m from '../../src/lib/robotics/maths.ts';

const near = (a: number, b: number, by: number) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);

test('from the robot to the ball is (4, 3): 5 m, 37° up', () => {
  const way = m.between(m.start, m.ball);
  assert.deepEqual(way, { x: 4, y: 3 });
  assert.equal(m.length(way), 5);
  near(m.direction(way), 37, 0.2);
});

test('the sofa blocks the straight way, and a corner beside it is free', () => {
  assert.ok(m.freeWay(m.start, m.between(m.start, m.ball)) < 1);
  const corner = { x: 3.3, y: 1.3 };
  const [one, two] = [m.between(m.start, corner), m.between(corner, m.ball)];
  assert.equal(m.freeWay(m.start, one), 1);
  assert.equal(m.freeWay(corner, two), 1);
  near(m.length(one) + m.length(two), 5.4, 0.05);
  const sum = m.add(one, two);
  near(sum.x, 4, 1e-9);
  near(sum.y, 3, 1e-9);
});

test('at 90°, 2 m ahead and 1 m to the left is 1 m left and 2 m up', () => {
  const p = m.apply(m.turned(90), 2, 1);
  near(p.x, -1, 1e-9);
  near(p.y, 2, 1e-9);
});

test('a matrix only turns while its columns are 1 long and stand at a right angle', () => {
  for (let deg = -180; deg <= 180; deg += 5) assert.equal(m.effect(m.turned(deg)), 'turns');
  const { ahead, left } = m.turned(30);
  assert.equal(m.effect({ ahead: { x: ahead.x * 2, y: ahead.y * 2 }, left }), 'stretches');
  assert.equal(m.effect({ ahead, left: { x: -left.x, y: -left.y } }), 'mirrors');
  assert.equal(m.effect({ ahead, left: ahead }), 'flattens');
});

test('a short time between two looks gives the speed, a long one cuts the corners', () => {
  for (let t = 0.2; t < m.tripTime; t += 0.1) near(m.rateAt(t, 0.1), m.speedAt(t), 0.05);
  assert.ok(Math.abs(m.rateAt(4, 1) - m.speedAt(4)) > 0.2);
});

test('the place is the area under the speed, and small steps come close to it', () => {
  near(m.placeAt(4.5), 2.8, 1e-9);
  near(m.placeAt(8), 1.75, 1e-9);
  m.addUp(0.1).forEach((place, i) => near(place, m.placeAt(i * 0.1), 0.05));
  assert.ok(m.placeAt(2) - m.addUp(2)[1]! > 1);
});

test('68, 95 and 99.7 percent, and one bump in about 740 evenings', () => {
  const within = (k: number) => m.below(k, 0, 1) - m.below(-k, 0, 1);
  near(within(1), 0.683, 0.001);
  near(within(2), 0.954, 0.001);
  near(within(3), 0.997, 0.001);
  near(1 / m.below(35, 50, 5), 740, 5);
  near(m.below(75, 80, 5), 0.16, 0.005);
});

test('many evenings agree with the chance', () => {
  const many = m.evenings(50, 5, 7, 20000);
  near(many.filter((cm) => cm < 45).length / many.length, m.below(45, 50, 5), 0.01);
});

test('with all four ideas it catches the ball, and it misses with any of them switched off', () => {
  assert.ok(m.plansTrip(m.everything).caught);
  for (let off = 1; off < 16; off++) {
    const uses = Object.fromEntries(m.ideas.map((idea, i) => [idea, !(off & (1 << i))])) as m.Uses;
    assert.equal(m.plansTrip(uses).caught, false, JSON.stringify(uses));
  }
});
