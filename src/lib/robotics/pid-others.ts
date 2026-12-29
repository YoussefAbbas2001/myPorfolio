/**
 * The relatives of PID, small enough to read: on-off, fuzzy, LQR, MPC, sliding mode and ADRC.
 * All of them steer the same kind of thing here: a place that a motor pushes, y'' = b·u − c·y' + something unknown.
 */
import { clamp, type Brain, type Plant } from './pid.ts';

// ── Fuzzy ───────────────────────────────────────────────────────────────────────────────────────────────────────────

/** How much a value belongs to "minus", "about zero" and "plus": three triangles that always add up to 1. */
export function belongs(v: number, wide: number): [number, number, number] {
  const s = clamp(v / wide, -1, 1);
  return [Math.max(0, -s), 1 - Math.abs(s), Math.max(0, s)];
}
/** What each word of the rule table means as a command. */
export const words = [-1, -0.45, 0, 0.45, 1] as const;
export const wordNames = ['hard back', 'softly back', 'nothing', 'softly on', 'hard on'] as const;
/** rules[error][speed], each an index into `words`. Error: past it, there, before it. Speed: going back, standing, going on. */
export type RuleTable = number[][];
export const goodRules: RuleTable = [
  [2, 0, 0],
  [4, 2, 0],
  [4, 4, 2],
];
export interface FuzzyLook {
  u: number;
  error: [number, number, number];
  speed: [number, number, number];
  /** How strongly each rule speaks. */
  fire: number[][];
}
export function fuzzy(error: number, speed: number, table: RuleTable, wide: { error: number; speed: number }): FuzzyLook {
  const [e, v] = [belongs(error, wide.error), belongs(speed, wide.speed)];
  let [top, all] = [0, 0];
  const fire = e.map((a, i) =>
    v.map((b, j) => {
      const f = Math.min(a, b);
      top += f * words[table[i]![j]!]!;
      all += f;
      return f;
    }),
  );
  return { u: all ? top / all : 0, error: e, speed: v, fire };
}
/** A slope from the measurement, smoothed a little. Every controller below needs one. */
function slope() {
  let last: number | undefined;
  let v = 0;
  return (y: number, dt: number) => {
    v += ((last === undefined ? 0 : (y - last) / dt) - v) * (dt / (0.02 + dt));
    last = y;
    return v;
  };
}
export function fuzzyBrain(table: RuleTable = goodRules, wide = { error: 0.5, speed: 1.7 }, min = -1, max = 1, middle = 0): Brain {
  const speed = slope();
  return { step: (goal, y, dt) => ({ u: clamp(middle + fuzzy(goal - y, speed(y, dt), table, wide).u, min, max) }) };
}

export function onOff(band = 0, step = 1, middle = 0): Brain {
  let up = true;
  return {
    step: (goal, y) => {
      if (y > goal + band) up = false;
      if (y < goal - band) up = true;
      return { u: middle + (up ? step : -step) };
    },
  };
}

// ── LQR ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

type Mat = number[][];
const mul = (a: Mat, b: Mat): Mat => a.map((r) => b[0]!.map((_, j) => r.reduce((s, v, k) => s + v * b[k]![j]!, 0)));
const flip = (a: Mat): Mat => a[0]!.map((_, j) => a.map((r) => r[j]!));
const plus = (a: Mat, b: Mat, f = 1): Mat => a.map((r, i) => r.map((v, j) => v + f * b[i]![j]!));
/** The gains with the smallest bill, for x' = Ax + Bu in small steps: `q` is the price of each error, `r` the price of the command. */
export function lqr(a: Mat, b: Mat, q: readonly number[], r: number): number[] {
  const [at, bt] = [flip(a), flip(b)];
  const price = q.map((v, i) => q.map((_, j) => (i === j ? v : 0)));
  let p = price;
  let k: Mat = [q.map(() => 0)];
  for (let n = 0; n < 6000; n++) {
    const pb = mul(p, b);
    const d = r + mul(bt, pb)[0]![0]!;
    k = mul(flip(pb), a).map((row) => row.map((v) => v / d));
    const next = plus(price, mul(at, mul(p, plus(a, mul(b, k), -1))));
    const change = Math.max(...next.flatMap((row, i) => row.map((v, j) => Math.abs(v - p[i]![j]!))));
    p = next;
    if (change < 1e-10 * (1 + p[0]![0]!)) break;
  }
  return k[0]!;
}
/** What the model-based ones know about the robot. */
export interface Model {
  b: number;
  c: number;
}
const matrices = ({ b, c }: Model, dt: number): [Mat, Mat] => [
  [[1, dt], [0, 1 - c * dt]],
  [[0.5 * b * dt * dt], [b * dt]],
];
export function lqrBrain(m: Model, price: { place: number; speed: number; power: number }, dt = 0.01, min = -1, max = 1, middle = 0): Brain {
  const [k1, k2] = lqr(...matrices(m, dt), [price.place, price.speed], price.power) as [number, number];
  const speed = slope();
  return { step: (goal, y, h) => ({ u: clamp(middle + k1 * (goal - y) - k2 * speed(y, h), min, max) }) };
}

// ── MPC ─────────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Plan {
  /** Commands and places of the whole look ahead. */
  u: number[];
  y: number[];
}
/**
 * Plans `n` steps ahead with the model, inside the limits, and tries to make the plan cheaper many times (projected gradient).
 * `wall` is a place that it must not pass. Good enough to show the idea. Real robots use a solver such as OSQP or acados.
 */
export function plan({ b, c }: Model, y0: number, v0: number, goal: number, { n = 28, dt = 0.05, top = 1, wall = Infinity, power = 0.02, guess = [] as number[], rounds = 60, middle = 0, stiff = 12 } = {}): Plan {
  const u = Array.from({ length: n }, (_, i) => guess[i] ?? 0);
  const y = new Array<number>(n + 1).fill(0);
  const v = new Array<number>(n + 1).fill(0);
  const go = () => {
    [y[0], v[0]] = [y0, v0];
    for (let i = 0; i < n; i++) {
      v[i + 1] = v[i]! + (b * u[i]! - c * v[i]!) * dt;
      y[i + 1] = y[i]! + ((v[i]! + v[i + 1]!) / 2) * dt;
    }
  };
  // The steepest that the bill can get, for a step size that is safe.
  const steep = (b * dt * dt) ** 2 * (n ** 4 / 12 + n * n) * (Number.isFinite(wall) ? 1 + stiff : 1) + 0.4 * (b * dt) ** 2 * n + power;
  const rate = 0.5 / steep;
  // Nesterov's trick: lean into the direction of the last step.
  let before = [...u];
  for (let round = 1; round <= rounds; round++) {
    const lean = u.map((x, i) => x + ((round - 1) / (round + 2)) * (x - before[i]!));
    before = [...u];
    lean.forEach((x, i) => (u[i] = x));
    go();
    let [ly, lv] = [0, 0];
    for (let i = n - 1; i >= 0; i--) {
      const past = Math.max(0, y[i + 1]! - wall);
      ly += 2 * (y[i + 1]! - goal) + 2 * stiff * past;
      const lvNow = lv + (ly * dt) / 2 + (i === n - 1 ? 2 * 0.4 * v[n]! : 0);
      const slopeU = lvNow * b * dt + 2 * power * u[i]!;
      lv = lvNow * (1 - c * dt) + (ly * dt) / 2;
      u[i] = clamp(lean[i]! - rate * slopeU, -top - middle, top - middle);
    }
  }
  go();
  return { u, y: [...y] };
}
export function mpcBrain(m: Model, o: Parameters<typeof plan>[4] = {}, min = -1, max = 1, middle = 0): Brain & { last?: Plan } {
  const speed = slope();
  let [next, u] = [0, 0];
  const brain: Brain & { last?: Plan } = {
    step(goal, y, dt) {
      const v = speed(y, dt);
      next -= dt;
      if (next <= 0) {
        brain.last = plan(m, y, v, goal, { ...o, guess: brain.last?.u.slice(1), rounds: brain.last ? 25 : 120 });
        u = brain.last.u[0]!;
        next += o.dt ?? 0.05;
      }
      return { u: clamp(middle + u, min, max) };
    },
  };
  return brain;
}

// ── Sliding mode and ADRC ───────────────────────────────────────────────────────────────────────────────────────────

/** Draw a line "the nearer, the slower", and push with full power towards that line. `soft` rounds the switch off. */
export function slidingBrain(steep: number, soft: number, power = 1, min = -1, max = 1, middle = 0): Brain {
  const speed = slope();
  return { step: (goal, y, dt) => ({ u: clamp(middle + power * clamp((steep * (goal - y) - speed(y, dt)) / Math.max(1e-6, soft), -1, 1), min, max) }) };
}
/** Guesses everything that it doesn't know as one number, and takes it away. `fast` is the speed of the loop, `eyes` that of the observer. */
export function adrcBrain({ b }: Pick<Model, 'b'>, fast: number, eyes: number, min = -1, max = 1): Brain & { unknown: number } {
  const z = [0, 0, 0];
  let [first, u] = [true, 0];
  const brain = {
    unknown: 0,
    step(goal: number, y: number, dt: number) {
      if (first) z[0] = y;
      first = false;
      const e = y - z[0]!;
      z[0]! += (z[1]! + 3 * eyes * e) * dt;
      z[1]! += (z[2]! + b * u + 3 * eyes * eyes * e) * dt;
      z[2]! += eyes ** 3 * e * dt;
      brain.unknown = z[2]!;
      u = clamp((fast * fast * (goal - z[0]!) - 2 * fast * z[1]! - z[2]!) / b, min, max);
      return { u };
    },
  };
  return brain;
}

/** The robot of the race: a carriage on a rail. d is a push. x = [place, speed]. */
export const carriage: Model = { b: 6, c: 1 };
export const rail: Plant = {
  min: -1,
  max: 1,
  start: () => [0, 0],
  read: (x) => x[0]!,
  step(x, u, dt, d) {
    x[1]! += (carriage.b * (u - d) - carriage.c * x[1]!) * dt;
    x[0]! += x[1]! * dt;
  },
};
/** The same carriage with something on it. */
export const loaded = (times: number): Plant => ({ ...rail, step: (x, u, dt, d) => {
  x[1]! += ((carriage.b * (u - d)) / times - (carriage.c * x[1]!) / times) * dt;
  x[0]! += x[1]! * dt;
} });
