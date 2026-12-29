/** Robots with more than one number to watch: a drone from the side, a robot that balances, a line follower, and wheels with a map. */
import { clamp, Pid, random, normal, wrap, type Gains } from './pid.ts';

// ── A drone, from the side ──────────────────────────────────────────────────────────────────────────────────────────

export interface Drone {
  x: number;
  z: number;
  vx: number;
  vz: number;
  /** Lean to the right, in radians. */
  a: number;
  w: number;
  left: number;
  right: number;
}
export const newDrone = (x = 0, z = 1.5): Drone => ({ x, z, vx: 0, vz: 0, a: 0, w: 0, left: 0.5, right: 0.5 });
/** Four loops, one inside the other: place → speed → lean → turning. Any of them can be switched off from the outside in. */
export class DroneBrain {
  rate: Pid;
  height = new Pid({ kp: 0.55, ki: 0.25, kd: 0.32 }, { min: 0, max: 1 });
  drift = new Pid({ kp: 0.16, ki: 0.05, kd: 0 }, { min: -0.5, max: 0.5 });
  /** How hard each outer loop pulls. */
  outer: { place: number; lean: number };
  /** What each loop asked of the next one. */
  asked = { speed: 0, lean: 0, turning: 0 };
  /** The gyro is filtered, so its news is 12 ms old. That is what limits the innermost loop. */
  private news: number[] = [];
  constructor(rate: Gains = { kp: 0.05, ki: 0.05, kd: 0 }, outer = { place: 1.1, lean: 7 }) {
    this.rate = new Pid(rate, { min: -0.35, max: 0.35 });
    this.outer = outer;
  }
  step(d: Drone, to: { x: number; z: number }, dt: number): void {
    this.asked.speed = clamp(this.outer.place * (to.x - d.x), -2.5, 2.5);
    this.asked.lean = this.drift.step(this.asked.speed, d.vx, dt).u;
    this.asked.turning = this.outer.lean * (this.asked.lean - d.a);
    this.news.push(d.w);
    const w = this.news.length * dt > 0.012 ? this.news.shift()! : this.news[0]!;
    const turn = this.rate.step(this.asked.turning, w, dt).u;
    const lift = this.height.step(to.z, d.z, dt, 0.5, d.vz).u / Math.max(0.6, Math.cos(d.a));
    d.left = clamp(lift + turn, 0, 1);
    d.right = clamp(lift - turn, 0, 1);
  }
}
export interface Air {
  wind?: number;
  load?: number;
}
export function flyDrone(d: Drone, dt: number, { wind = 0, load = 0 }: Air = {}, motors: { l: number; r: number }): void {
  motors.l += ((d.left - motors.l) / 0.04) * dt;
  motors.r += ((d.right - motors.r) / 0.04) * dt;
  const lift = (9.81 * (motors.l + motors.r)) / (1 + load);
  d.w += (170 * (motors.l - motors.r) - 1.2 * d.w) * dt;
  d.a += d.w * dt;
  d.vx += (Math.sin(d.a) * lift - 0.35 * (d.vx - wind)) * dt;
  d.vz += (Math.cos(d.a) * lift - 9.81 - 0.35 * d.vz) * dt;
  d.x += d.vx * dt;
  d.z = Math.max(0, d.z + d.vz * dt);
  if (d.z === 0 && d.vz < 0) d.vz = 0;
}

// ── A robot on two wheels that wants to fall over ───────────────────────────────────────────────────────────────────

export interface Balancer {
  x: number;
  v: number;
  /** Lean, in radians. Plus is to the right. */
  a: number;
  w: number;
}
export const newBalancer = (a = 0): Balancer => ({ x: 0, v: 0, a, w: 0 });
export const pole = 0.35;
/** The wheels speed up by `pull` m/s². A pull under the lean catches it. */
export function stepBalancer(b: Balancer, pull: number, push: number, dt: number): void {
  if (Math.abs(b.a) > 1.25) {
    b.w = 0;
    b.v *= 1 - 3 * dt;
    b.a += (Math.sign(b.a) * 1.5 - b.a) * 6 * dt;
    b.x += b.v * dt;
    return;
  }
  b.w += ((9.81 * Math.sin(b.a) - pull * Math.cos(b.a)) / pole + push) * dt;
  b.a += b.w * dt;
  b.v += pull * dt;
  b.x += b.v * dt;
}

// ── A line on the floor ─────────────────────────────────────────────────────────────────────────────────────────────

export interface Point {
  x: number;
  y: number;
}
/** A closed track through these points, as many short pieces. */
export function track(points: readonly Point[], pieces = 40): Point[] {
  const n = points.length;
  const p = (i: number) => points[((i % n) + n) % n]!;
  const out: Point[] = [];
  for (let i = 0; i < n; i++)
    for (let j = 0; j < pieces; j++) {
      const t = j / pieces;
      const c = (k: 'x' | 'y') => {
        const [a, b, d, e] = [p(i - 1)[k], p(i)[k], p(i + 1)[k], p(i + 2)[k]];
        return 0.5 * (2 * b + (d - a) * t + (2 * a - 5 * b + 4 * d - e) * t * t + (3 * b - a - 3 * d + e) * t * t * t);
      };
      out.push({ x: c('x'), y: c('y') });
    }
  return out;
}
export const circuit = track([
  { x: 0.9, y: 0.6 }, { x: 2.2, y: 0.45 }, { x: 3.5, y: 0.6 }, { x: 4.3, y: 1.15 }, { x: 3.85, y: 1.75 }, { x: 3.0, y: 1.75 }, { x: 2.55, y: 2.25 }, { x: 1.75, y: 2.55 }, { x: 0.8, y: 2.35 }, { x: 0.42, y: 1.45 },
]);
/** How far a place is beside the line: plus means that the line is to the left. `near` keeps it on the same part of the track. */
export function beside(line: readonly Point[], at: Point, heading: number, near: number, reach = 30): { off: number; index: number } {
  const n = line.length;
  let [best, index] = [Infinity, near];
  for (let k = -reach; k <= reach; k++) {
    const i = (((near + k) % n) + n) % n;
    const d = (line[i]!.x - at.x) ** 2 + (line[i]!.y - at.y) ** 2;
    if (d < best) [best, index] = [d, i];
  }
  const q = line[index]!;
  const off = -(q.x - at.x) * Math.sin(heading) + (q.y - at.y) * Math.cos(heading);
  return { off: Math.sign(off) * Math.sqrt(best), index };
}
export interface Runner {
  x: number;
  y: number;
  a: number;
  turn: number;
  index: number;
  /** How far beside the line its sensor is. */
  off: number;
  lost: boolean;
  /** How far it has come along the line, in pieces. */
  far: number;
}
/** The sensor sits this far ahead of the axle, in metres, and it sees the line only this far to each side. */
export const nose = { ahead: 0.09, half: 0.12 } as const;
export function newRunner(line: readonly Point[] = circuit): Runner {
  const [p, q] = [line[4]!, line[6]!];
  return { x: p.x, y: p.y, a: Math.atan2(q.y - p.y, q.x - p.x), turn: 0, index: 4, off: 0, lost: false, far: 0 };
}
export function stepRunner(r: Runner, turn: number, speed: number, dt: number, line: readonly Point[] = circuit): void {
  r.turn += ((clamp(turn, -9, 9) - r.turn) / 0.06) * dt;
  r.a = wrap(r.a + r.turn * dt);
  r.x += Math.cos(r.a) * speed * dt;
  r.y += Math.sin(r.a) * speed * dt;
  const seen = beside(line, { x: r.x + Math.cos(r.a) * nose.ahead, y: r.y + Math.sin(r.a) * nose.ahead }, r.a, r.index);
  const n = line.length;
  r.far += ((seen.index - r.index + n * 1.5) % n) - n / 2;
  r.index = seen.index;
  r.lost = Math.abs(seen.off) > nose.half;
  // Off the line, it only remembers on which side it was lost.
  r.off = r.lost ? Math.sign(seen.off) * nose.half : seen.off;
}
/** Drives without drawing, for tests and for scores. Returns the average distance, and if it stayed on the line. */
export function drive(g: Gains, speed: number, time: number, noise = 0): { mean: number; kept: boolean } {
  const r = newRunner();
  const c = new Pid(g, { min: -9, max: 9, filter: 0.02 });
  const rnd = random(5);
  let [sum, kept, n] = [0, true, 0];
  for (let t = 0; t < time; t += 0.01) {
    stepRunner(r, -c.step(0, r.off + noise * normal(rnd), 0.01).u, speed, 0.01);
    sum += Math.abs(r.off);
    n++;
    if (r.lost) kept = false;
  }
  return { mean: sum / n, kept };
}
