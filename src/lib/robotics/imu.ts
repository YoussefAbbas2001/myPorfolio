/**
 * The numbers behind /learn/robotics/imu: what the three sensors of an IMU feel, why they drift, and how to mix them.
 * No DOM here, so it can be tested, and the film uses the same file. The drawing is in imu-scene.ts.
 *
 * The world has x east, y north and z up. Angles are radians unless a name says otherwise.
 */
import { random } from './filters.ts';
import { dot, quatMul, quatTurn, rad, turn4, unit, wrap, type M4, type Quat, type V3 } from './frames.ts';

export const g = 9.81;
const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: V3, b: V3, k = 1): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k];
export const length = (v: V3): number => Math.hypot(...v);

/* ---------------------------------------------------------------- what each one feels */

/** A direction of the world, as the body with the turn `m` sees it. */
export const toBody = (m: M4, v: V3): V3 => [0, 1, 2].map((i) => m[i]! * v[0] + m[i + 4]! * v[1] + m[i + 8]! * v[2]) as unknown as V3;
/** An accelerometer feels the push that holds it up, and every real acceleration on top. In free fall it feels nothing. */
export const feel = (m: M4, a: V3 = [0, 0, 0]): V3 => toBody(m, [a[0], a[1], a[2] + g]);
/** Roll and pitch from gravity alone, for a body with x ahead, y left and z up. Only true while nothing accelerates. */
export const tiltFrom = ([x, y, z]: V3): { roll: number; pitch: number } => ({ roll: Math.atan2(y, z), pitch: Math.atan2(-x, Math.hypot(y, z)) });
/** The tilt that a level robot believes in while it accelerates. */
export const fooledBy = (a: number): number => Math.atan2(a, g);
/** What an accelerometer feels at `r` metres from the axis of a turn with `w` radians in a second. */
export const roundabout = (w: number, r: number): number => w * w * r;

export interface City {
  name: string;
  /** Strength in microtesla, and how steeply it points into the ground and how far it misses true north, in degrees. */
  field: number;
  dip: number;
  off: number;
}
/** From the World Magnetic Model 2025, for the start of 2027. */
export const cities = {
  alex: { name: 'Alexandria', field: 44.4, dip: 46.5, off: 4.9 },
  singapore: { name: 'Singapore', field: 42.1, dip: -12.7, off: 0.2 },
  london: { name: 'London', field: 49.1, dip: 66.5, off: 1.3 },
  oslo: { name: 'Oslo', field: 51.6, dip: 72.9, off: 5.1 },
} as const satisfies Record<string, City>;
export const fieldOf = ({ field, dip, off }: City): V3 => [field * Math.cos(rad(dip)) * Math.sin(rad(off)), field * Math.cos(rad(dip)) * Math.cos(rad(off)), -field * Math.sin(rad(dip))];

/** The turn of a robot with x ahead: heading to the right from north, like a compass. Nose up is a positive climb. */
export const robotTurn = (heading: number, climb = 0, roll = 0): M4 => turn4(roll, -climb, Math.PI / 2 - heading);
/** The heading from the two flat numbers of a magnetometer. Wrong as soon as the robot leans. */
export const flatHeading = ([x, y]: V3): number => Math.atan2(y, x);
/** The same, after the field was turned back to level with the help of gravity. */
export function levelHeading(m: V3, a: V3): number {
  const { roll, pitch } = tiltFrom(a);
  const level = turn4(roll, pitch, 0);
  return flatHeading([0, 1, 2].map((r) => level[r * 4]! * m[0] + level[r * 4 + 1]! * m[1] + level[r * 4 + 2]! * m[2]) as unknown as V3);
}

/** A weight on springs in a box: the heart of an accelerometer. `x` is how far it hangs away from the middle. */
export class Ball {
  x: [number, number] = [0, 0];
  private v: [number, number] = [0, 0];
  /** `felt` is what the box does to it, in m/s². It settles at −felt ÷ stiff. */
  step(dt: number, felt: readonly [number, number], stiff = 260, damp = 13): void {
    for (const i of [0, 1] as const) {
      this.v[i] += (-felt[i] - stiff * this.x[i] - damp * this.v[i]) * dt;
      this.x[i] += this.v[i] * dt;
    }
  }
}

/* ---------------------------------------------------------------- six rides in a closed box */

export interface Moment {
  roll: number;
  pitch: number;
  yaw: number;
  /** The real acceleration in the room, for a box that looks along x. */
  a: V3;
  /** Turning speed around the box's own axes, in degrees per second. */
  w: V3;
}
const bump = (t: number, from: number, to: number): number => (t < from || t > to ? 0 : Math.sin(((t - from) / (to - from)) * Math.PI) ** 2);
const ramp = (t: number, from: number, to: number): number => {
  const k = Math.max(0, Math.min(1, (t - from) / (to - from)));
  return k - Math.sin(k * 2 * Math.PI) / (2 * Math.PI);
};
/** How fast `ramp` grows. */
const slope = (t: number, from: number, to: number): number => (2 * bump(t, from, to)) / (to - from);
const calm = { roll: 0, pitch: 0, yaw: 0, a: [0, 0, 0], w: [0, 0, 0] } as const satisfies Moment;
export interface Ride {
  id: string;
  name: string;
  why: string;
  at: (t: number) => Moment;
}
/** All of them take six seconds. */
export const rides: readonly Ride[] = [
  { id: 'lift', name: 'A lift goes up', why: 'First a bit more than 9.81, then a bit less. In the middle the lift moves, and nobody feels it: a steady speed is invisible.', at: (t) => ({ ...calm, a: [0, 0, 1.6 * bump(t, 0.8, 2) - 1.6 * bump(t, 4, 5.2)] }) },
  { id: 'turn', name: 'It turns on the table', why: 'Only the gyroscope notices. Gravity looks the same from every side.', at: (t) => ({ ...calm, yaw: rad(180) * ramp(t, 1.2, 4.6), w: [0, 0, 180 * slope(t, 1.2, 4.6)] }) },
  { id: 'fall', name: 'Somebody drops it', why: 'In free fall, the accelerometer feels nothing at all. Then comes the pillow.', at: (t) => ({ ...calm, a: [0, 0, t > 2.4 && t < 3 ? -g : t >= 3 && t < 3.3 ? 19 * Math.sin(((t - 3) / 0.3) * Math.PI) : 0] }) },
  { id: 'tip', name: 'It is tipped on its side', why: 'Gravity wanders from one arrow to another, and stays there. The gyroscope only speaks while it turns.', at: (t) => ({ ...calm, roll: rad(90) * ramp(t, 1.5, 3.2), w: [90 * slope(t, 1.5, 3.2), 0, 0] }) },
  { id: 'car', name: 'A car starts and brakes', why: 'A push to the front, then one to the back. And no turning at all.', at: (t) => ({ ...calm, a: [3 * bump(t, 0.8, 2.6) - 4.5 * bump(t, 4, 5.2), 0, 0] }) },
  { id: 'still', name: 'Nothing happens', why: 'So this is what "nothing" looks like: 9.81 upwards, for ever. And a little noise.', at: () => calm },
];
/** What the box measures on a ride, 50 times in a second. */
export function record(ride: Ride, seed = 1): { accel: number[][]; gyro: number[][]; dt: number } {
  const r = random(seed);
  const [accel, gyro]: [number[][], number[][]] = [[[], [], []], [[], [], []]];
  for (let i = 0; i <= 300; i++) {
    const { roll, pitch, yaw, a, w } = ride.at(i * 0.02);
    const felt = feel(turn4(roll, pitch, yaw), a);
    for (let k = 0; k < 3; k++) {
      accel[k]!.push(felt[k]! + r.gauss() * 0.07);
      gyro[k]!.push(w[k]! + r.gauss() * 0.7);
    }
  }
  return { accel, gyro, dt: 0.02 };
}

/* ---------------------------------------------------------------- why they drift */

export interface Gyro {
  /** What it says while it stands still, in °/s. */
  bias: number;
  /** In °/s for √Hz, as on the data sheet. */
  noise: number;
  /** How much the bias moves while the chip warms up, in °/s. */
  warm?: number;
}
/** The angle that a gyro believes in while its robot stands still, one value every `dt` seconds. */
export function stillAngle({ bias, noise, warm = 0 }: Gyro, seconds: number, dt: number, seed: number): number[] {
  const r = random(seed);
  let angle = 0;
  return Array.from({ length: Math.round(seconds / dt) + 1 }, (_, i) => {
    if (i) angle += (bias + warm * (1 - Math.exp((-i * dt) / 60))) * dt + noise * Math.sqrt(dt) * r.gauss();
    return angle;
  });
}
/** The rest of a bias after a robot has stood still for `seconds` and taken the average. */
export const leftOver = (noise: number, seconds: number): number => noise / Math.sqrt(seconds);

/** A small steady mistake of the acceleration, as metres after `t` seconds. */
export const wayOff = (a: number, t: number): number => 0.5 * a * t * t;
/** Gravity that leaks into the way, because the robot believes that it leans by `deg`. */
export const leak = (deg: number): number => g * Math.sin(rad(deg));

/** Allan deviation: cut a silent recording into pieces of `m` values, and see how much neighbouring averages differ. */
export function allan(rate: readonly number[], m: number): number {
  const means: number[] = [];
  for (let i = 0; i + m <= rate.length; i += m) {
    let s = 0;
    for (let k = 0; k < m; k++) s += rate[i + k]!;
    means.push(s / m);
  }
  let s = 0;
  for (let i = 1; i < means.length; i++) s += (means[i]! - means[i - 1]!) ** 2;
  return means.length < 2 ? NaN : Math.sqrt(s / (2 * (means.length - 1)));
}
export interface Grade {
  name: string;
  price: string;
  /** °/s for √Hz. */
  noise: number;
  /** The floor of the Allan curve, in degrees per hour. */
  floor: number;
  /** Where the slow wandering takes over, in seconds. */
  turn: number;
  use: string;
}
/** Typical values. The noise of the first two is from their data sheets, the third floor as well. The rest is the usual order of size. */
export const grades: readonly Grade[] = [
  { name: 'Hobby chip', price: 'a few $', noise: 0.005, floor: 10, turn: 100, use: 'balancing, games, a drone that hovers' },
  { name: 'Good drone chip', price: 'about $10', noise: 0.0028, floor: 6, turn: 200, use: 'drones, vacuum robots' },
  { name: 'Industrial', price: '$100 to $1,000', noise: 0.0015, floor: 1.8, turn: 900, use: 'cars, ships, survey drones' },
  { name: 'Fibre optic', price: '$10,000 and more', noise: 0.0002, floor: 0.05, turn: 3000, use: 'submarines, planes' },
];
/** A smooth Allan curve in °/h: noise falls with the root of time, then the floor, then the bias wanders off. */
export function allanCurve({ noise, floor, turn }: Grade, tau: number): number {
  const n = (noise * 3600) / Math.sqrt(tau);
  return Math.sqrt(n * n + floor * floor + (floor * 0.5) ** 2 * (tau / turn));
}

/* ---------------------------------------------------------------- iron, and six sides */

export interface Iron {
  /** A magnet that turns with the robot: it moves the whole circle. In microtesla. */
  hard: readonly [number, number];
  /** Steel that bends the field: it squeezes the circle, 0 to 1, along `along`. */
  soft: number;
  along?: number;
}
/** What a robot measures in the plane while it looks to `heading`, in a field with the flat strength `h`. */
export function ironed(heading: number, h: number, { hard, soft, along = rad(35) }: Iron): [number, number] {
  const [x, y] = [h * Math.cos(heading), h * Math.sin(heading)];
  const [c, s] = [Math.cos(along), Math.sin(along)];
  const u = (x * c + y * s) * (1 + soft);
  const v = (-x * s + y * c) * (1 - soft);
  return [u * c - v * s + hard[0], u * s + v * c + hard[1]];
}
export interface Fit {
  middle: [number, number];
  /** Undoes the squeeze. Row by row. */
  m: [number, number, number, number];
}
/** Turn once, and learn the middle and the shape of the ring from the points. `shape` off: only the middle. */
export function fitRing(points: readonly (readonly [number, number])[], shape = true): Fit {
  const ends = (k: 0 | 1) => [Math.min(...points.map((p) => p[k])), Math.max(...points.map((p) => p[k]))] as const;
  const [[x0, x1], [y0, y1]] = [ends(0), ends(1)];
  const middle: [number, number] = [(x0 + x1) / 2, (y0 + y1) / 2];
  if (!shape) return { middle, m: [1, 0, 0, 1] };
  // The ellipse from the spread of the points: its square root, turned around, makes it round again.
  let [a, b, d] = [0, 0, 0];
  for (const [x, y] of points) {
    a += (x - middle[0]) ** 2;
    b += (x - middle[0]) * (y - middle[1]);
    d += (y - middle[1]) ** 2;
  }
  const n = points.length;
  [a, b, d] = [a / n, b / n, d / n];
  const det = Math.sqrt(a * d - b * b);
  const t = Math.sqrt(a + d + 2 * det);
  const [p, q, r] = [(a + det) / t, b / t, (d + det) / t];
  const size = Math.sqrt(det) / (p * r - q * q);
  return { middle, m: [r * size, -q * size, -q * size, p * size] };
}
export const cleaned = ([x, y]: readonly [number, number], { middle, m }: Fit): [number, number] => {
  const [u, v] = [x - middle[0], y - middle[1]];
  return [m[0] * u + m[1] * v, m[2] * u + m[3] * v];
};
export const headingOff = ([x, y]: readonly [number, number], truth: number): number => wrap(Math.atan2(y, x) - truth);

/** One axis of an accelerometer looked up, and then down. Its zero and its scale follow from the two numbers. */
export const upDown = (up: number, down: number): { zero: number; scale: number } => ({ zero: (up + down) / 2, scale: (up - down) / (2 * g) });
export const sixth = { zero: [0.35, -0.5, 0.78], scale: [1.02, 0.985, 1.03] } as const;
/** What the uncalibrated chip of the lesson says for an axis that really feels `a`. */
export const crooked = (axis: number, a: number): number => a * sixth.scale[axis]! + sixth.zero[axis]!;

/* ---------------------------------------------------------------- mixing */

/** The turn of a frame as a quaternion. */
export function quatOf(m: M4): Quat {
  const t = m[0]! + m[5]! + m[10]!;
  if (t > 0) {
    const s = Math.sqrt(t + 1) * 2;
    return [s / 4, (m[9]! - m[6]!) / s, (m[2]! - m[8]!) / s, (m[4]! - m[1]!) / s];
  }
  const i = m[0]! > m[5]! && m[0]! > m[10]! ? 0 : m[5]! > m[10]! ? 1 : 2;
  const [j, k] = [(i + 1) % 3, (i + 2) % 3];
  const at = (r: number, c: number) => m[r * 4 + c]!;
  const s = Math.sqrt(1 + at(i, i) - at(j, j) - at(k, k)) * 2;
  const v = [0, 0, 0];
  v[i] = s / 4;
  v[j] = (at(j, i) + at(i, j)) / s;
  v[k] = (at(k, i) + at(i, k)) / s;
  return [(at(k, j) - at(j, k)) / s, v[0]!, v[1]!, v[2]!];
}
/** Three sensors, one turn: the filter of Mahony and others. The gyro leads, gravity and the field pull it back softly. */
export class Fusion {
  q: Quat | undefined;
  /** What it has learned about the zero of the gyro, in rad/s. */
  bias: V3 = [0, 0, 0];
  private readonly trust: number;
  private readonly learn: number;
  constructor(trust = 1, learn = 0.05) {
    this.trust = trust;
    this.learn = learn;
  }
  get turn(): M4 {
    return quatTurn(this.q ?? [1, 0, 0, 0]);
  }
  /** `gyro` in rad/s. Without a field, the heading is only added up. In a fall there is no up to feel, so the gyro works alone. */
  step(gyro: V3, accel: V3, dt: number, field?: V3): void {
    const falling = length(accel) < 2;
    const up = unit(accel);
    if (!this.q) {
      if (falling) return;
      const ahead: V3 = field ?? (Math.abs(up[1]) < 0.9 ? [0, 1, 0] : [0, 0, -1]);
      const north = unit(add(ahead, up, -dot(ahead, up)));
      const east = cross(north, up);
      this.q = quatOf([...east, 0, ...north, 0, ...up, 0, 0, 0, 0, 1]);
      return;
    }
    const m = this.turn;
    let pull: V3 = falling ? [0, 0, 0] : cross(up, toBody(m, [0, 0, 1]));
    if (field) {
      const b = unit(field);
      const world = [0, 1, 2].map((r) => m[r * 4]! * b[0] + m[r * 4 + 1]! * b[1] + m[r * 4 + 2]! * b[2]) as unknown as V3;
      pull = add(pull, cross(b, toBody(m, [0, Math.hypot(world[0], world[1]), world[2]])));
    }
    this.bias = add(this.bias, pull, -this.learn * dt);
    const w = add(add(gyro, this.bias, -1), pull, this.trust);
    const [a, x, y, z] = quatMul(this.q, [0, w[0], w[1], w[2]]);
    const q: Quat = [this.q[0] + (a * dt) / 2, this.q[1] + (x * dt) / 2, this.q[2] + (y * dt) / 2, this.q[3] + (z * dt) / 2];
    const l = Math.hypot(...q);
    this.q = [q[0] / l, q[1] / l, q[2] / l, q[3] / l];
  }
}

export interface Corridor {
  dt: number;
  truth: number[];
  gyro: number[];
  compass: number[];
  /** Where along the way it is, 0 to 1. */
  place: number[];
}
/** A drive of two minutes through a corridor with two steel doors. Headings in degrees. */
export const doors = [0.34, 0.72] as const;
export function corridor(bias = 0.35, steel = 45, seed = 4): Corridor {
  const r = random(seed);
  const dt = 0.1;
  const out: Corridor = { dt, truth: [], gyro: [], compass: [], place: [] };
  const turnAt = (t: number) => 30 * ramp(t, 20, 26) - 50 * ramp(t, 58, 66) + 20 * ramp(t, 100, 105);
  for (let i = 0; i <= 1200; i++) {
    const t = i * dt;
    const place = t / 120;
    const bend = doors.reduce((s, d, k) => s + (k ? -0.8 : 1) * steel * Math.exp(-(((place - d) / 0.035) ** 2)), 0);
    out.truth.push(turnAt(t));
    out.gyro.push((turnAt(t) - turnAt(t - dt)) / dt + bias + r.gauss() * 0.15);
    out.compass.push(turnAt(t) + bend + r.gauss() * 2.5);
    out.place.push(place);
  }
  return out;
}

/** A balancing robot for twelve seconds: its real tilt, and what its two sensors say about it. In degrees. */
export function wobble(seed = 5): { dt: number; truth: number[]; gyro: number[]; accel: number[] } {
  const r = random(seed);
  const dt = 0.01;
  const at = (t: number) => 14 * Math.sin(t * 1.1) * Math.exp(-(((t - 4) / 3) ** 2)) + 9 * Math.sin(t * 2.3) * Math.exp(-(((t - 9) / 2) ** 2));
  const truth = Array.from({ length: 1201 }, (_, i) => at(i * dt));
  return { dt, truth, gyro: truth.map((_, i) => (at(i * dt) - at((i - 1) * dt)) / dt + 1.5 + r.gauss() * 0.4), accel: truth.map((v) => v + r.gauss() * 5) };
}
/** Runs the reader's own line over the recording. */
export function runLine(line: (v: Record<string, number>) => number, data: ReturnType<typeof wobble>): number[] {
  let angle = 0;
  return data.gyro.map((gyro, i) => {
    const next = line({ angle, gyro, dt: data.dt, accel: data.accel[i]! });
    angle = Number.isFinite(next) ? Math.max(-1e4, Math.min(1e4, next)) : 1e4;
    return angle;
  });
}
