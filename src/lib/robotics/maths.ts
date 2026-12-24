/**
 * The numbers behind /learn/robotics/the-maths-you-really-need: a small robot brings a ball to the cat.
 * Four ideas, one for each question it asks: arrows, turning, rates of change and chance.
 * No DOM here, so it can be tested. The drawing is in maths-scene.ts.
 *
 * The room is seen from above, in metres. x points to the right and y points up, as on paper in school.
 * For the robot itself, the first number is ahead and the second is to its left (ROS uses the same order).
 */
import { random } from './filters.ts';

export interface Arrow {
  x: number;
  y: number;
}
const radians = (deg: number): number => (deg * Math.PI) / 180;
export const add = (a: Arrow, b: Arrow): Arrow => ({ x: a.x + b.x, y: a.y + b.y });
export const between = (from: Arrow, to: Arrow): Arrow => ({ x: to.x - from.x, y: to.y - from.y });
export const length = ({ x, y }: Arrow): number => Math.hypot(x, y);
/** Degrees from the x direction, to the left. */
export const direction = ({ x, y }: Arrow): number => (Math.atan2(y, x) * 180) / Math.PI;

/* ---------------------------------------------------------------- arrows: around the sofa */

export const room = { w: 5, h: 4 } as const;
export const start: Arrow = { x: 0.5, y: 0.5 };
export const ball: Arrow = { x: 4.5, y: 3.5 };
/** The middle of the sofa, and its size. */
export const sofa = { x: 2.4, y: 2, w: 1.5, h: 0.9 } as const;
/** Half the width of the robot, as the figures draw it. */
export const bodyRadius = 0.24;

/** The first place, from 0 to 1, where a robot that drives this arrow hits the sofa. Without a hit, 1. */
export function freeWay(from: Arrow, arrow: Arrow): number {
  const steps = 200;
  for (let i = 0; i <= steps; i++) {
    const p = { x: from.x + (arrow.x * i) / steps, y: from.y + (arrow.y * i) / steps };
    const dx = Math.max(0, Math.abs(p.x - sofa.x) - sofa.w / 2);
    const dy = Math.max(0, Math.abs(p.y - sofa.y) - sofa.h / 2);
    if (Math.hypot(dx, dy) < bodyRadius) return i / steps;
  }
  return 1;
}

/* ---------------------------------------------------------------- turning: two columns */

/** Where the robot's own "ahead" and "left" point in the room. They are the two columns of the matrix. */
export interface Matrix {
  ahead: Arrow;
  left: Arrow;
}
export const turned = (deg: number): Matrix => {
  const [c, s] = [Math.cos(radians(deg)), Math.sin(radians(deg))];
  return { ahead: { x: c, y: s }, left: { x: -s, y: c } };
};
/** So much of the first column, and so much of the second. That is all that a matrix does. */
export const apply = ({ ahead, left }: Matrix, a: number, l: number): Arrow => ({ x: a * ahead.x + l * left.x, y: a * ahead.y + l * left.y });
/** How large a square of 1 m by 1 m becomes. Negative when it is mirrored. */
export const area = ({ ahead, left }: Matrix): number => ahead.x * left.y - ahead.y * left.x;

export type Effect = 'turns' | 'stretches' | 'mirrors' | 'flattens';
export function effect(m: Matrix): Effect {
  const size = area(m);
  if (Math.abs(size) < 0.12) return 'flattens';
  if (size < 0) return 'mirrors';
  const square = Math.abs(m.ahead.x * m.left.x + m.ahead.y * m.left.y) < 0.03;
  return square && Math.abs(length(m.ahead) - 1) < 0.03 && Math.abs(length(m.left) - 1) < 0.03 ? 'turns' : 'stretches';
}

/* ---------------------------------------------------------------- rates of change: one trip along the wall */

/** Speed in metres a second at some moments, with straight lines between them. It drives out, waits and comes back a little. */
const plan = [[0, 0], [1, 0.8], [3.5, 0.8], [4.5, 0], [5.5, 0], [6.25, -0.6], [7.25, -0.6], [8, 0]] as const;
export const tripTime = 8;
export function speedAt(t: number): number {
  for (let i = 1; i < plan.length; i++) {
    const [[t0, v0], [t1, v1]] = [plan[i - 1]!, plan[i]!];
    if (t <= t1) return v0 + ((v1 - v0) * (Math.max(t, t0) - t0)) / (t1 - t0);
  }
  return 0;
}
/** Metres from the start: the area under the speed. */
export function placeAt(t: number): number {
  let sum = 0;
  for (let i = 1; i < plan.length; i++) {
    const [[t0, v0], [t1]] = [plan[i - 1]!, plan[i]!];
    if (t <= t0) break;
    const end = Math.min(t, t1);
    sum += ((v0 + speedAt(end)) / 2) * (end - t0);
  }
  return sum;
}
/** Speed as a robot finds it: where am I now, where was I at the last look, and how long ago was that? */
export function rateAt(t: number, gap: number): number {
  const before = Math.max(0, t - gap);
  return t > before ? (placeAt(t) - placeAt(before)) / (t - before) : 0;
}
/** The other way round: at every look, add speed × time. Gives the place at 0, dt, 2 dt, … up to `until`. */
export function addUp(dt: number, until = tripTime): number[] {
  const places = [0];
  for (let i = 0; (i + 1) * dt <= until + 1e-9; i++) places.push(places[i]! + speedAt(i * dt) * dt);
  return places;
}

/* ---------------------------------------------------------------- chance: how close to the cat? */

/** Height of the bell curve. Its area is 1. */
export const bell = (x: number, middle: number, spread: number): number => Math.exp(-0.5 * ((x - middle) / spread) ** 2) / (spread * Math.sqrt(2 * Math.PI));
/** Part of a bell curve that lies below x. Good to about one in ten million (Abramowitz and Stegun 26.2.17). */
export function below(x: number, middle: number, spread: number): number {
  const z = Math.abs(x - middle) / spread;
  const k = 1 / (1 + 0.2316419 * z);
  const tail = bell(z, 0, 1) * k * (0.31938153 + k * (-0.356563782 + k * (1.781477937 + k * (-1.821255978 + k * 1.330274429))));
  return x < middle ? tail : 1 - tail;
}
/** Where the cat really was, in a number of evenings with the same reading. */
export function evenings(middle: number, spread: number, seed: number, count = 100): number[] {
  const { gauss } = random(seed);
  return Array.from({ length: count }, () => middle + spread * gauss());
}

/* ---------------------------------------------------------------- all four together: catch the ball */

export const ideas = ['arrow', 'turn', 'rate', 'chance'] as const;
export type Idea = (typeof ideas)[number];
export type Uses = Record<Idea, boolean>;
export const everything: Uses = { arrow: true, turn: true, rate: true, chance: true };

/** The robot looks up the room, and the ball rolls to the right. */
export const chase = { robot: { x: 1, y: 0.7 }, heading: 90, ball: { x: 1.8, y: 3.1 }, roll: { x: 0.5, y: -0.08 }, speed: 0.9, turnRate: 220, reach: 0.34 } as const;
/** What the eye adds to each of five looks, in metres ahead and to the left. The first one is a reflection in the window. */
const errors = [[-0.9, 1.3], [0.04, -0.03], [-0.03, 0.05], [0.02, 0.04], [-0.05, -0.02]] as const;
export const ballAt = (t: number): Arrow => ({ x: chase.ball.x + chase.roll.x * t, y: chase.ball.y + chase.roll.y * t });
const middleOf = (values: number[]): number => values.sort((a, b) => a - b)[Math.floor(values.length / 2)]!;

/** The ball as the robot sees it, for each of the five looks: metres ahead, and metres to the left. */
export function looks(): Arrow[] {
  const away = between(chase.robot, chase.ball);
  const { ahead, left } = turned(chase.heading);
  // The other way round: how much of each column is in this arrow?
  const [a, l] = [away.x * ahead.x + away.y * ahead.y, away.x * left.x + away.y * left.y];
  return errors.map(([ea, el]) => ({ x: a + ea, y: l + el }));
}

export interface Chase {
  /** Where it drives to. */
  target: Arrow;
  /** Where it believes that the ball lies when it looks. */
  believed: Arrow;
  heading: number;
  turning: number;
  driving: number;
  caught: boolean;
  /** Seconds until it stands still or has the ball. */
  time: number;
}
const wrap = (deg: number): number => ((((deg + 180) % 360) + 360) % 360) - 180;
/** Plans one trip with the ideas that are switched on, and drives it. */
export function plansTrip(uses: Uses): Chase {
  const { robot, heading, speed, turnRate, reach } = chase;
  const seen = looks();
  // Chance: one look can be wrong, so ask five times and take the middle.
  const eye: Arrow = uses.chance ? { x: middleOf(seen.map((s) => s.x)), y: middleOf(seen.map((s) => s.y)) } : seen[0]!;
  // Arrow: without a direction, only the distance is left, and it goes straight ahead.
  const own: Arrow = uses.arrow ? eye : { x: length(eye), y: 0 };
  // Turn: without it, "ahead" is taken for the x direction of the room.
  const away = uses.turn ? apply(turned(heading), own.x, own.y) : own;
  const believed = add(robot, away);
  const inside = (p: Arrow): Arrow => ({ x: Math.min(room.w - bodyRadius, Math.max(bodyRadius, p.x)), y: Math.min(room.h - bodyRadius, Math.max(bodyRadius, p.y)) });
  const wayTo = (p: Arrow) => {
    const way = between(robot, p);
    const turn = wrap(direction(way) - heading);
    return { turn, turning: Math.abs(turn) / turnRate, driving: length(way) / speed };
  };
  let target = inside(believed);
  // Rate: the ball will have moved on by the time that it arrives.
  if (uses.rate) {
    for (let i = 0; i < 40; i++) {
      const { turning, driving } = wayTo(target);
      target = inside({ x: believed.x + chase.roll.x * (turning + driving), y: believed.y + chase.roll.y * (turning + driving) });
    }
  }
  const { turn, turning, driving } = wayTo(target);
  const result = { target, believed, heading: heading + turn, turning, driving, caught: false, time: turning + driving };
  for (let t = 0; t <= result.time + 0.2; t += 0.01) {
    if (length(between(chaserAt(result, t), ballAt(t))) < reach) return { ...result, caught: true, time: t };
  }
  return result;
}
/** Where the robot is after t seconds. */
export function chaserAt({ target, turning, driving }: Pick<Chase, 'target' | 'turning' | 'driving'>, t: number): Arrow {
  const p = Math.min(1, Math.max(0, (t - turning) / driving));
  return { x: chase.robot.x + (target.x - chase.robot.x) * p, y: chase.robot.y + (target.y - chase.robot.y) * p };
}
