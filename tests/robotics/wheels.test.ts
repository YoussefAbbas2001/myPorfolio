/** The wheels behind /learn/robotics/wheeled-robot-kinematics. The text of that page promises these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as k from '../../src/lib/robotics/wheels.ts';

const near = (a: number, b: number, by = 1e-6) => assert.ok(Math.abs(a - b) <= by, `${a} is not ${b}`);
const nearAll = (a: readonly number[], b: readonly number[], by = 1e-6) => {
  assert.equal(a.length, b.length);
  a.forEach((v, i) => near(v, b[i]!, by));
};
const go = (ahead: number, left: number, turn: number): k.Twist => ({ ahead, left, turn });
const bases = { two: k.twoWheels, omni3: k.omni(3), omni4: k.omni(4), mecanum: k.mecanum() };

test('the four mecanum lines are the ones in the text', () => {
  const [x, y, turn] = [0.4, 0.15, 0.7];
  const t = k.reach * turn;
  nearAll(k.wheelSpeeds(k.mecanum(), go(x, y, turn)), [x - y - t, x + y + t, x + y - t, x - y + t]);
});

test('to slide left, the front left and the rear right wheel turn backwards', () => {
  nearAll(k.wheelSpeeds(k.mecanum(), go(0, 0.5, 0)), [-0.5, 0.5, 0.5, -0.5]);
  nearAll(k.wheelSpeeds(k.mecanum(), go(0.25, 0.25, 0)), [0, 0.5, 0.5, 0]);
});

test('two wheels: left is ahead minus half the track times the turn', () => {
  nearAll(k.wheelSpeeds(k.twoWheels, go(0.5, 0, 1)), [0.4, 0.6]);
  const m = k.motionOf(k.twoWheels, [0.4, 0.6]);
  near(m.ahead, 0.5, 1e-6);
  near(m.turn, 1, 1e-6);
  near(k.centreOf(m)!.y, 0.5, 1e-6);
});

test('three omni wheels: sideways at 1 needs 0.5, −1 and 0.5', () => {
  nearAll(k.wheelSpeeds(k.omni(3), go(0, 1, 0)), [0.5, -1, 0.5]);
  nearAll(k.wheelSpeeds(k.omni(3), go(1, 0, 0)), [-0.866, 0, 0.866], 1e-3);
});

test('back and forth gives the same motion, on every base', () => {
  for (const [name, wheels] of Object.entries(bases)) {
    const wish = go(0.3, name === 'two' ? 0 : -0.2, 0.8);
    const m = k.motionOf(wheels, k.wheelSpeeds(wheels, wish));
    for (const part of ['ahead', 'left', 'turn'] as const) near(m[part], wish[part], 1e-5);
    near(m.scrape, 0, 1e-5);
  }
});

test('four mecanum wheels can disagree, three omni wheels never do', () => {
  assert.ok(k.motionOf(k.mecanum(), [1, 1, -1, -1]).scrape > 0.9);
  near(k.motionOf(k.omni(3), [0.3, -0.9, 0.1]).scrape, 0, 1e-6);
});

test('rollers in an O on a square robot cannot turn it, and in an X they can', () => {
  const v = k.wheelSpeeds(k.mecanum(), go(0, 0, 1));
  near(k.motionOf(k.mecanum('x'), v).turn, 1, 1e-5);
  const o = k.motionOf(k.mecanum('o'), v);
  nearAll([o.ahead, o.left, o.turn], [0, 0, 0], 1e-5);
  // And left becomes right.
  near(k.motionOf(k.mecanum('o'), k.wheelSpeeds(k.mecanum(), go(0, 1, 0))).left, -1, 1e-5);
});

test('ahead, a mecanum robot is as fast as its wheels, and at 45° it reaches 71%. Four omni wheels are the other way round', () => {
  near(k.topSpeed(k.mecanum(), 0, 1), 1);
  near(k.topSpeed(k.mecanum(), Math.PI / 2, 1), 1);
  near(k.topSpeed(k.mecanum(), Math.PI / 4, 1), 0.7071, 1e-3);
  near(k.topSpeed(k.omni(4), 0, 1), 1.4142, 1e-3);
  near(k.topSpeed(k.omni(4), Math.PI / 4, 1), 1, 1e-6);
});

test('cutting single wheels bends the way, slowing all of them down keeps it', () => {
  const v = k.wheelSpeeds(k.mecanum(), go(1, 0.5, 0));
  nearAll(v, [0.5, 1.5, 1.5, 0.5]);
  const [cut, scaled] = (['cut', 'scale'] as const).map((how) => k.motionOf(k.mecanum(), k.limit(v, 1, how)));
  near(Math.atan2(scaled!.left, scaled!.ahead), Math.atan2(0.5, 1), 1e-6);
  near(cut!.left / cut!.ahead, 1 / 3, 1e-6);
});

test('a car: 50 cm between the axles and 30° of steering circle at 87 cm, and the inner wheel steers more', () => {
  const c = k.carTurn(30 * (Math.PI / 180), 0.5, 0.3);
  near(c.radius, 0.866, 1e-3);
  assert.ok(c.inner > 30 * (Math.PI / 180) && c.outer < 30 * (Math.PI / 180));
  near(k.carTurn(-0.4, 0.5, 0.3).inner, -k.carTurn(0.4, 0.5, 0.3).inner);
});

test('an arc of one second is the same in one step or in a thousand', () => {
  let p: k.Pose = { x: 0, y: 0, a: 0.3 };
  const t = go(0.4, 0.2, 1.3);
  const once = k.move(p, t, 1);
  for (let i = 0; i < 1000; i++) p = k.move(p, t, 0.001);
  near(p.x, once.x, 1e-6);
  near(p.y, once.y, 1e-6);
});

test('a wish in the room is turned into the view of the robot', () => {
  const w = k.fromRoom(1, 0, Math.PI / 2);
  near(w.ahead, 0);
  near(w.left, -1);
});

test('every fault answers differently to the three tests, and only the healthy robot does all of them right', () => {
  const answers = (Object.keys(k.faults) as k.Fault[]).map((fault) =>
    [go(0.5, 0, 0), go(0, 0.5, 0), go(0, 0, 1.5)].map((wish) => {
      const m = k.broken(fault, wish);
      return [m.ahead, m.left, m.turn * k.reach].map((v) => (Math.abs(v) < 1e-5 ? 0 : v).toFixed(2)).join();
    }),
  );
  assert.equal(new Set(answers.map((a) => a.join('|'))).size, answers.length);
  assert.deepEqual(answers[0], ['0.50,0.00,0.00', '0.00,0.50,0.00', '0.00,0.00,0.30']);
});

test('a wheel that is 1% larger turns the two-wheeled square, and sliding hides on a closed one', () => {
  const end = (l: k.Lap) => Math.hypot(l.real.at(-1)!.x - l.belief.at(-1)!.x, l.real.at(-1)!.y - l.belief.at(-1)!.y);
  const most = (l: k.Lap) => Math.max(...l.real.map((p, i) => Math.hypot(p.x - l.belief[i]!.x, p.y - l.belief[i]!.y)));
  near(end(k.squareTrip('two', {})), 0, 1e-6);
  const one = k.squareTrip('two', { wheel: 0.01 });
  // 1% of 1 m over a track of 20 cm is 0.05 rad, which is almost 3°.
  near((one.real[20]!.a * 180) / Math.PI, 2.9, 0.1);
  const slid = k.squareTrip('mecanum', { slip: 0.15 });
  near(end(slid), 0, 1e-6);
  near(most(slid), 0.15, 1e-6);
});

test('the small formula reader', () => {
  const run = (s: string) => k.readFormula(s, ['x', 'y', 'turn'])({ x: 2, y: 3, turn: 10 });
  near(run('x - y - 0.2 * turn'), -3);
  near(run('-(x + y) * 2 / 4'), -2.5);
  near(run('x − y'), -1);
  near(run('.5*x'), 1);
  for (const wrong of ['', 'x +', 'x y', '(x', 'alert(1)', 'x..y', 'constructor']) assert.throws(() => run(wrong), Error, wrong);
});
