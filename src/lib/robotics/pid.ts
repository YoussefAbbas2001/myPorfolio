/**
 * The control loop of the lesson "PID control": the controller, the robots that it steers, and the methods that tune it.
 * Every figure of the page and every curve of the video comes from here. No DOM, so it can be tested.
 * Seconds, metres and radians. The command `u` is a share of what the motor can do, −1 to 1.
 */
export const clamp = (v: number, lo: number, hi: number): number => Math.max(lo, Math.min(hi, v));
/** The short way round, −π to π. */
export const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** The same random numbers on every visit. */
export function random(seed: number): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** Noise with a spread of 1. */
export const normal = (r: () => number): number => Math.sqrt(-2 * Math.log(1 - r())) * Math.cos(2 * Math.PI * r());

// ── The controller ──────────────────────────────────────────────────────────────────────────────────────────────────

export interface Gains {
  kp: number;
  ki: number;
  kd: number;
}
export interface PidOptions {
  min?: number;
  max?: number;
  /** What the sum does while the motor is already at its limit: run on, or wait. */
  windup?: boolean;
  /** D looks at the error (and gets a kick from every new target), or only at the measurement. */
  kick?: boolean;
  /** Time constant of the low-pass in front of D, in seconds. 0 is no filter. */
  filter?: number;
  /** The error is an angle: take the short way round. */
  angle?: boolean;
}
export interface Parts {
  u: number;
  p: number;
  i: number;
  d: number;
  /** What it wanted before the limit. */
  wish: number;
  error: number;
}
export class Pid {
  sum = 0;
  private last: number | undefined;
  private slope = 0;
  gains: Gains;
  options: PidOptions;
  constructor(gains: Gains, options: PidOptions = {}) {
    this.gains = gains;
    this.options = options;
  }
  /** One round of the loop. `extra` is the feedforward, `rate` a measured speed (from a gyro), if there is one. */
  step(target: number, measured: number, dt: number, extra = 0, rate?: number): Parts {
    const { kp, ki, kd } = this.gains;
    const { min = -1, max = 1, windup = false, kick = false, filter = 0, angle = false } = this.options;
    const error = angle ? wrap(target - measured) : target - measured;
    const seen = kick ? error : measured;
    let raw = 0;
    if (rate !== undefined && !kick) raw = -rate;
    else if (this.last !== undefined) {
      const step = angle ? wrap(seen - this.last) : seen - this.last;
      raw = (kick ? step : -step) / dt;
    }
    this.last = seen;
    this.slope += (raw - this.slope) * (filter > 0 ? dt / (filter + dt) : 1);
    const p = kp * error;
    const d = kd * this.slope;
    const add = ki * error * dt;
    const before = p + this.sum + add + d + extra;
    // Wait with the sum while the motor is at its limit and the error pushes further into it.
    if (windup || (before <= max && before >= min) || (before > max && add < 0) || (before < min && add > 0)) this.sum += add;
    const wish = p + this.sum + d + extra;
    return { u: clamp(wish, min, max), p, i: this.sum, d, wish, error };
  }
  reset(): void {
    this.sum = 0;
    this.last = undefined;
    this.slope = 0;
  }
}

// ── The robots ──────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Plant {
  /** The state changes in place. `d` is what the world does: a hill, a push, a weight. */
  step: (x: number[], u: number, dt: number, d: number) => void;
  start: () => number[];
  read: (x: readonly number[]) => number;
  min: number;
  max: number;
}
export type RobotName = 'rover' | 'wheel' | 'arm' | 'diver' | 'drone' | 'heater' | 'ship' | 'gripper';

/** Below this command, the gears of the rover don't turn. */
export const stiction = 0.05;
export const plants: Record<RobotName, Plant> = {
  /** Position along the floor. x = [place, speed]. d is a hill: a constant pull, in the units of the command. */
  rover: {
    min: -1,
    max: 1,
    start: () => [0, 0],
    read: (x) => x[0]!,
    step(x, u, dt, d) {
      let push = u - d;
      if (Math.abs(x[1]!) < 0.004) push = Math.abs(push) < stiction ? 0 : push - Math.sign(push) * stiction * 0.5;
      x[1]! += ((1.6 * push - x[1]!) / 0.8) * dt;
      x[0]! += x[1]! * dt;
    },
  },
  /** Speed of a driven wheel, in turns per second. d is the load. */
  wheel: {
    min: -1,
    max: 1,
    start: () => [0],
    read: (x) => x[0]!,
    step(x, u, dt, d) {
      x[0]! += ((8 * (u - d) - x[0]!) / 0.18) * dt;
    },
  },
  /** Angle of an arm above the horizontal. d is the weight in the hand, 0 is empty. x = [angle, speed, motor]. */
  arm: {
    min: -1,
    max: 1,
    start: () => [-Math.PI / 2, 0, 0],
    read: (x) => x[0]!,
    step(x, u, dt, d) {
      x[2]! += ((u - x[2]!) / 0.03) * dt;
      x[1]! += ((42 * x[2]! - 3 * x[1]! - 13 * (1 + d) * Math.cos(x[0]!)) / (1 + 0.6 * d)) * dt;
      x[0]! += x[1]! * dt;
    },
  },
  /** Depth of the diver, down is plus. It floats up a little. d is more lift. x = [depth, speed, thruster]. */
  diver: {
    min: -1,
    max: 1,
    start: () => [0, 0, 0],
    read: (x) => x[0]!,
    step(x, u, dt, d) {
      x[2]! += ((u - x[2]!) / 0.15) * dt;
      x[1]! += (1.3 * x[2]! - 0.28 - 1.3 * d - 0.25 * x[1]! - 0.9 * x[1]! * Math.abs(x[1]!)) * dt;
      x[0]! += x[1]! * dt;
    },
  },
  /** Height of a drone. The command is the thrust, 0 to 1, and 0.5 carries it. d is extra weight. x = [height, speed, thrust]. */
  drone: {
    min: 0,
    max: 1,
    start: () => [0, 0, 0],
    read: (x) => x[0]!,
    step(x, u, dt, d) {
      x[2]! += ((clamp(u, 0, 1) - x[2]!) / 0.06) * dt;
      x[1]! += ((19.62 * x[2]!) / (1 + d) - 9.81 - 0.35 * x[1]!) * dt;
      x[0]! += x[1]! * dt;
      if (x[0]! < 0) {
        x[0] = 0;
        x[1] = Math.max(0, x[1]!);
      }
    },
  },
  /** The hot end of a 3D printer, in °C. It can only heat. x = [block, sensor]. d is the fan. */
  heater: {
    min: 0,
    max: 1,
    start: () => [22, 22],
    read: (x) => x[1]!,
    step(x, u, dt, d) {
      x[0]! += (5.2 * clamp(u, 0, 1) - ((x[0]! - 22) / 90) * (1 + d)) * dt;
      x[1]! += ((x[0]! - x[1]!) / 5) * dt;
    },
  },
  /** Heading of a ship. The command is the rudder. x = [heading, turning, rudder]. d is wind and waves. */
  ship: {
    min: -1,
    max: 1,
    start: () => [0, 0, 0],
    read: (x) => x[0]!,
    step(x, u, dt, d) {
      x[2]! += clamp(u - x[2]!, -0.25 * dt, 0.25 * dt);
      x[1]! += ((0.045 * (x[2]! + d) - x[1]!) / 14) * dt;
      x[0]! += x[1]! * dt;
    },
  },
  /** The force of a gripper on something soft, in newtons. x = [closing, force]. d is how soft it is. */
  gripper: {
    min: -1,
    max: 1,
    start: () => [0, 0],
    read: (x) => x[1]!,
    step(x, u, dt, d) {
      x[0]! = Math.max(0, x[0]! + 14 * u * dt);
      const stiff = 1.6 / (1 + d);
      const force = Math.max(0, x[0]! - 8) * stiff;
      x[1]! += ((force - x[1]!) / 0.04) * dt;
    },
  },
};

// ── A run ───────────────────────────────────────────────────────────────────────────────────────────────────────────

type Over = number | ((t: number) => number);
const at = (v: Over, t: number): number => (typeof v === 'number' ? v : v(t));
export interface RunOptions extends PidOptions {
  /** Length of the run in seconds. */
  time: number;
  target: Over;
  /** What the world does to the robot. */
  world?: Over;
  /** Seconds between two rounds of the loop. */
  dt?: number;
  /** Seconds between two saved points. */
  save?: number;
  /** Spread of the sensor's noise. */
  noise?: number;
  /** The measurement is this many seconds old. */
  delay?: number;
  extra?: (target: number, measured: number, t: number) => number;
  start?: number[];
  seed?: number;
}
export interface Run {
  dt: number;
  target: number[];
  y: number[];
  seen: number[];
  u: number[];
  p: number[];
  i: number[];
  d: number[];
  /** The whole state, for the drawing. */
  x: number[][];
}
/** Anything that turns a target and a measurement into a command. */
export interface Brain {
  step: (target: number, measured: number, dt: number, extra?: number) => Partial<Parts> & { u: number };
}
const fine = 0.002;

export function run(plant: Plant, brain: Gains | Brain, o: RunOptions): Run {
  const { time, target, world = 0, dt = 0.01, save = time / 400, noise = 0, delay = 0, extra, seed = 3 } = o;
  const tick = Math.max(fine, Math.min(dt, time / 4000));
  const c: Brain = 'step' in brain ? brain : new Pid(brain, { min: plant.min, max: plant.max, ...o });
  const x = o.start ? [...o.start] : plant.start();
  const r = random(seed);
  const out: Run = { dt: save, target: [], y: [], seen: [], u: [], p: [], i: [], d: [], x: [] };
  const old: number[] = [];
  let parts: Partial<Parts> & { u: number } = { u: 0, p: 0, i: 0, d: 0 };
  let seen = plant.read(x);
  let [nextLoop, nextSave] = [0, 0];
  const late = Math.round(delay / tick);
  for (let k = 0; k * tick <= time + 1e-9; k++) {
    const t = k * tick;
    old.push(plant.read(x));
    if (t >= nextLoop - 1e-9) {
      seen = old[Math.max(0, old.length - 1 - late)]! + (noise ? noise * normal(r) : 0);
      const goal = at(target, t);
      parts = c.step(goal, seen, dt, extra?.(goal, seen, t) ?? 0);
      nextLoop += dt;
    }
    if (t >= nextSave - 1e-9) {
      out.target.push(at(target, t));
      out.y.push(plant.read(x));
      out.seen.push(seen);
      out.u.push(parts.u);
      out.p.push(parts.p ?? 0);
      out.i.push(parts.i ?? 0);
      out.d.push(parts.d ?? 0);
      out.x.push([...x]);
      nextSave += save;
    }
    const steps = Math.max(1, Math.ceil(tick / 0.005));
    for (let j = 0; j < steps; j++) plant.step(x, parts.u, tick / steps, at(world, t));
  }
  return out;
}
/** The saved point at a moment of the run. */
export const moment = (r: Run, t: number): number => clamp(Math.round(t / r.dt), 0, r.y.length - 1);

export interface Score {
  /** How far it shot past the target, as a share of the step. */
  over: number;
  /** When it came within 90 % of the way. */
  rise: number;
  /** When it stayed within the band for good. NaN if it never did. */
  settle: number;
  /** What is left at the end. */
  left: number;
  /** All error added up, times time. */
  total: number;
  /** How much the command jumps about. */
  nervous: number;
  swings: boolean;
}
export function score(r: Run, { from = r.y[0]!, to = r.target.at(-1)!, band = 0.02 } = {}): Score {
  const size = to - from || 1;
  const part = r.y.map((y) => (y - from) / size);
  const risen = part.findIndex((v) => v >= 0.9);
  let settled = -1;
  for (let k = part.length - 1; k >= 0 && Math.abs(part[k]! - 1) <= band; k--) settled = k;
  const tail = part.slice(Math.floor(part.length * 0.75));
  const mean = tail.reduce((a, b) => a + b, 0) / tail.length;
  let nervous = 0;
  for (let k = 1; k < r.u.length; k++) nervous += Math.abs(r.u[k]! - r.u[k - 1]!);
  return {
    over: Math.max(0, Math.max(...part) - 1),
    rise: risen < 0 ? NaN : risen * r.dt,
    settle: settled < 0 ? NaN : settled * r.dt,
    left: (1 - mean) * size,
    total: part.reduce((a, _, k) => a + Math.abs(r.target[k]! - r.y[k]!) * r.dt, 0),
    nervous,
    swings: Math.max(...tail) - Math.min(...tail) > 0.1,
  };
}

// ── Tuning ──────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Swing {
  /** The gain at which it swings for ever, and how long one swing takes. */
  ku: number;
  tu: number;
  /** Half the height of the swing. */
  a: number;
  run: Run;
}
/** The relay test of Åström and Hägglund: full steps up and down around the target, and watch the swing. */
export function relay(plant: Plant, { target, step = 0.3, middle = 0, time, dt = 0.01, band = 0, start, world = 0, delay = 0 }: { target: number; step?: number; middle?: number; time: number; dt?: number; band?: number; start?: number[]; world?: Over; delay?: number }): Swing {
  let up = true;
  const brain: Brain = {
    step: (goal, y) => {
      if (y > goal + band) up = false;
      if (y < goal - band) up = true;
      return { u: middle + (up ? step : -step) };
    },
  };
  const r = run(plant, brain, { time, target, dt, start, world, delay, save: time / 1500 });
  // The last three full swings count. The first ones are still finding their rhythm.
  const crossings: number[] = [];
  for (let k = 1; k < r.y.length; k++) if (r.y[k - 1]! < target && r.y[k]! >= target) crossings.push(k);
  const last = crossings.slice(-4);
  const tu = last.length > 1 ? ((last.at(-1)! - last[0]!) * r.dt) / (last.length - 1) : NaN;
  const piece = r.y.slice(last[0] ?? 0, last.at(-1));
  const a = piece.length ? (Math.max(...piece) - Math.min(...piece)) / 2 : NaN;
  return { ku: (4 * step) / (Math.PI * Math.sqrt(Math.max(1e-9, a * a - band * band))), tu, a, run: r };
}
export const rules = {
  zn: { name: 'Ziegler and Nichols, PID', of: (ku: number, tu: number): Gains => ({ kp: 0.6 * ku, ki: (1.2 * ku) / tu, kd: 0.075 * ku * tu }) },
  znpi: { name: 'Ziegler and Nichols, PI', of: (ku: number, tu: number): Gains => ({ kp: 0.45 * ku, ki: (0.54 * ku) / tu, kd: 0 }) },
  tl: { name: 'Tyreus and Luyben', of: (ku: number, tu: number): Gains => ({ kp: ku / 2.2, ki: ku / 2.2 / (2.2 * tu), kd: ((ku / 2.2) * tu) / 6.3 }) },
  calm: { name: '"No overshoot"', of: (ku: number, tu: number): Gains => ({ kp: 0.2 * ku, ki: (0.4 * ku) / tu, kd: (0.2 * ku * tu) / 3 }) },
} as const;
export type RuleName = keyof typeof rules;

/** What a step test tells: how far it goes (K), how long nothing happens (L), and how long the climb takes (T). */
export interface Step {
  k: number;
  l: number;
  t: number;
}
/** Two points on the curve, at 28 % and 63 % of the way, give all three numbers. */
export function measureStep(y: readonly number[], dt: number, u: number): Step {
  const [from, to] = [y[0]!, y.slice(-20).reduce((a, b) => a + b, 0) / Math.min(20, y.length)];
  const reach = (part: number) => {
    const goal = from + (to - from) * part;
    const k = y.findIndex((v) => (to > from ? v >= goal : v <= goal));
    const before = y[Math.max(0, k - 1)]!;
    return (k - (y[k]! === before ? 0 : (y[k]! - goal) / (y[k]! - before))) * dt;
  };
  const [a, b] = [reach(0.283), reach(0.632)];
  const t = 1.5 * (b - a);
  return { k: (to - from) / u, l: Math.max(0, b - t), t };
}
/** Skogestad's rule: pick only how fast the closed loop should be (tc, in seconds). */
export function simc({ k, l, t }: Step, tc: number): Gains {
  const kp = t / (k * (tc + l));
  return { kp, ki: kp / Math.min(t, 4 * (tc + l)), kd: 0 };
}

/** One number for a whole run: slow, late, shooting over and jumping about all cost. */
export function cost(r: Run, over = 4): number {
  const s = score(r);
  const size = Math.abs(r.target.at(-1)! - r.y[0]!) || 1;
  const c = s.total / size + over * s.over * 0.5 + s.nervous * 0.02;
  return Number.isFinite(c) ? c : 99;
}

/** A guess with its doubt between the measured points: a Gaussian process with one input. */
export function guess(xs: readonly number[], ys: readonly number[], at: readonly number[], width: number, height: number, noise = 1e-3): { mean: number[]; doubt: number[] } {
  const k = (a: number, b: number) => height * height * Math.exp(-((a - b) ** 2) / (2 * width * width));
  const n = xs.length;
  const middle = n ? ys.reduce((a, b) => a + b, 0) / n : 0;
  // Cholesky: K = L Lᵀ.
  const l = Array.from({ length: n }, () => new Array<number>(n).fill(0));
  for (let i = 0; i < n; i++)
    for (let j = 0; j <= i; j++) {
      let s = k(xs[i]!, xs[j]!) + (i === j ? noise : 0);
      for (let m = 0; m < j; m++) s -= l[i]![m]! * l[j]![m]!;
      l[i]![j] = i === j ? Math.sqrt(Math.max(1e-12, s)) : s / l[j]![j]!;
    }
  const forward = (b: readonly number[]) => {
    const z: number[] = [];
    for (let i = 0; i < n; i++) z.push((b[i]! - z.reduce((a, v, m) => a + l[i]![m]! * v, 0)) / l[i]![i]!);
    return z;
  };
  const zy = forward(ys.map((y) => y - middle));
  const mean: number[] = [];
  const doubt: number[] = [];
  for (const x of at) {
    const z = forward(xs.map((a) => k(a, x)));
    mean.push(middle + z.reduce((a, v, i) => a + v * zy[i]!, 0));
    doubt.push(Math.sqrt(Math.max(0, height * height - z.reduce((a, v) => a + v * v, 0))));
  }
  return { mean, doubt };
}
