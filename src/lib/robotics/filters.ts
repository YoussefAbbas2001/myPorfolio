/**
 * Digital filters for the interactive figures. They give the same numbers as the Python library Filterha
 * (tests/robotics/filters.test.ts compares them). A missing measurement is NaN.
 */
export type Signal = readonly number[];

/** Repeatable random numbers, so a figure looks the same on every visit. `gauss` has mean 0 and spread 1. */
export function random(seed: number): { uniform: () => number; gauss: () => number } {
  let a = seed >>> 0;
  const uniform = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let x = Math.imul(a ^ (a >>> 15), 1 | a);
    x = (x + Math.imul(x ^ (x >>> 7), 61 | x)) ^ x;
    return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
  };
  return { uniform, gauss: () => Math.sqrt(-2 * Math.log(1 - uniform())) * Math.cos(2 * Math.PI * uniform()) };
}

/* ---------------------------------------------------------------- how good is it? */

/** Root mean square error. Samples without a value are left out. */
export function rmse(estimate: Signal, truth: Signal): number {
  let sum = 0;
  let count = 0;
  estimate.forEach((v, i) => {
    if (Number.isNaN(v)) return;
    sum += (v - truth[i]!) ** 2;
    count++;
  });
  return Math.sqrt(sum / count);
}
export const mean = (v: Signal): number => v.reduce((a, b) => a + b, 0) / v.length;
export const spread = (v: Signal): number => {
  const m = mean(v);
  return Math.sqrt(mean(v.map((x) => (x - m) ** 2)));
};

/* ---------------------------------------------------------------- windows */

/** The last `n` values that arrived, at every sample. */
function overWindow(z: Signal, n: number, combine: (w: number[]) => number): number[] {
  const w: number[] = [];
  return z.map((v) => {
    if (!Number.isNaN(v)) w.push(v);
    if (w.length > n) w.shift();
    return combine(w);
  });
}
export const movingAverage = (z: Signal, n: number): number[] => overWindow(z, n, mean);
export const median = (z: Signal, n: number): number[] =>
  overWindow(z, n, (w) => {
    const s = [...w].sort((a, b) => a - b);
    const mid = s.length >> 1;
    return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
  });

/* ---------------------------------------------------------------- exponential smoothing */

/** Exponential moving average: move a fraction `alpha` of the way to each new sample. */
export function ema(z: Signal, alpha: number): number[] {
  let x = z.find((v) => !Number.isNaN(v))!;
  return z.map((v) => (Number.isNaN(v) ? x : (x += alpha * (v - x))));
}
/** The alpha whose average delay equals that of a moving average over `n` samples. */
export const alphaFromWindow = (n: number): number => 2 / (n + 1);
/** The alpha of a first-order low-pass with this cutoff frequency (Hz). */
export const alphaFromCutoff = (cutoff: number, dt: number): number => dt / (1 / (2 * Math.PI * cutoff) + dt);

/** One Euro filter (Casiez and others, 2012): a low-pass whose cutoff rises with speed. Feed it one sample at a time. */
export function oneEuroFilter(minCutoff: number, beta: number, dCutoff = 1) {
  let x: number | undefined;
  let speed = 0;
  return (z: number, dt: number): number => {
    if (x === undefined) return (x = z);
    if (Number.isNaN(z)) return x;
    speed += alphaFromCutoff(dCutoff, dt) * ((z - x) / dt - speed);
    x += alphaFromCutoff(minCutoff + beta * Math.abs(speed), dt) * (z - x);
    return x;
  };
}
export function oneEuro(z: Signal, dt: number, minCutoff: number, beta: number): number[] {
  const step = oneEuroFilter(minCutoff, beta);
  return z.map((v) => step(v, dt));
}

/* ---------------------------------------------------------------- filters designed by frequency */

/** Second-order section: y = b0 x + b1 x₋₁ + b2 x₋₂ − a1 y₋₁ − a2 y₋₂. */
export interface Section {
  b: [number, number, number];
  a: [number, number];
}
export const lowPass1 = (cutoff: number, fs: number): Section[] => {
  const alpha = alphaFromCutoff(cutoff, 1 / fs);
  return [{ b: [alpha, 0, 0], a: [alpha - 1, 0] }];
};
/** Butterworth low-pass of order 2 or 4. */
export function butterworth(cutoff: number, fs: number, order: 2 | 4): Section[] {
  const k = Math.tan((Math.PI * Math.min(cutoff, fs * 0.499)) / fs);
  const qs = order === 2 ? [Math.SQRT1_2] : [0.5 / Math.cos(Math.PI / 8), 0.5 / Math.cos((3 * Math.PI) / 8)];
  return qs.map((q) => {
    const norm = 1 / (1 + k / q + k * k);
    const b = k * k * norm;
    return { b: [b, 2 * b, b], a: [2 * (k * k - 1) * norm, (1 - k / q + k * k) * norm] };
  });
}
/** Removes one frequency and keeps the rest. A higher `q` cuts a narrower band. */
export function notch(centre: number, fs: number, q = 2): Section[] {
  const w = (2 * Math.PI * Math.min(centre, fs * 0.499)) / fs;
  const alpha = Math.sin(w) / (2 * q);
  const a0 = 1 + alpha;
  const b1 = (-2 * Math.cos(w)) / a0;
  return [{ b: [1 / a0, b1, 1 / a0], a: [b1, (1 - alpha) / a0] }];
}
/** Runs the sections one after the other, starting as if the first sample had always been there. */
export function runSections(sections: Section[], z: Signal): number[] {
  return sections.reduce<number[]>((x, { b, a }) => {
    const gain = (b[0] + b[1] + b[2]) / (1 + a[0] + a[1]);
    let [x1, x2] = [x[0]!, x[0]!];
    let [y1, y2] = [x1 * gain, x1 * gain];
    return x.map((v) => {
      const y = b[0] * v + b[1] * x1 + b[2] * x2 - a[0] * y1 - a[1] * y2;
      [x2, x1, y2, y1] = [x1, v, y1, y];
      return y;
    });
  }, [...z]);
}
/** What the filter does to a sine wave of frequency `f`: how much is left (1 = all), and its delay in seconds. */
export function response(sections: Section[], f: number, fs: number): { gain: number; delay: number } {
  const w = (2 * Math.PI * f) / fs;
  let gain = 1;
  let phase = 0;
  for (const { b, a } of sections) {
    const re = (c: number[]) => c[0]! + c[1]! * Math.cos(w) + c[2]! * Math.cos(2 * w);
    const im = (c: number[]) => -c[1]! * Math.sin(w) - c[2]! * Math.sin(2 * w);
    const den = [1, a[0], a[1]];
    gain *= Math.hypot(re(b), im(b)) / Math.hypot(re(den), im(den));
    phase += Math.atan2(im(b), re(b)) - Math.atan2(im(den), re(den));
  }
  while (phase > 0.001) phase -= 2 * Math.PI;
  return { gain, delay: f ? -phase / (2 * Math.PI * f) : 0 };
}
/** The frequency a sampled sine wave seems to have. Above half the sample rate it folds back. */
export function alias(f: number, fs: number): number {
  const r = f % fs;
  return r > fs / 2 ? fs - r : r;
}

/* ---------------------------------------------------------------- predict, then correct */

/** g-h filter: position and speed, corrected by fixed fractions of the surprise. */
export function ghFilter(z: Signal, dt: number, g: number, h: number): number[] {
  let x = z.find((v) => !Number.isNaN(v))!;
  let v = 0;
  return z.map((m, i) => {
    if (i) x += v * dt;
    if (Number.isNaN(m)) return x;
    const surprise = m - x;
    x += g * surprise;
    v += (h * surprise) / dt;
    return x;
  });
}

/** Two beliefs about one number, joined. This is the whole update step of a Kalman filter with one state. */
export function joinBeliefs(a: { mean: number; sd: number }, b: { mean: number; sd: number }): { mean: number; sd: number; gain: number } {
  const gain = a.sd ** 2 / (a.sd ** 2 + b.sd ** 2);
  return { mean: a.mean + gain * (b.mean - a.mean), sd: Math.sqrt(1 - gain) * a.sd, gain };
}

export interface KalmanRun {
  x: number[];
  /** The filter's own uncertainty (one standard deviation). */
  sd: number[];
  /** Kalman gain for the position. */
  gain: number[];
  /** Surprise squared over its expected size. Averages 1 when the settings match reality. */
  nis: number[];
}
/** Kalman filter for something that moves at nearly constant speed. `q`: how much the speed may change. `r`: sensor variance. */
export function kalman(z: Signal, dt: number, q: number, r: number): KalmanRun {
  const run: KalmanRun = { x: [], sd: [], gain: [], nis: [] };
  let x = z.find((v) => !Number.isNaN(v))!;
  let v = 0;
  let [p00, p01, p11] = [r, 0, 100];
  z.forEach((m, i) => {
    if (i) {
      x += v * dt;
      p00 += 2 * dt * p01 + dt * dt * p11 + (q * dt ** 3) / 3;
      p01 += dt * p11 + (q * dt ** 2) / 2;
      p11 += q * dt;
    }
    let k0 = 0;
    if (!Number.isNaN(m)) {
      const s = p00 + r;
      const surprise = m - x;
      const k1 = p01 / s;
      k0 = p00 / s;
      x += k0 * surprise;
      v += k1 * surprise;
      p11 -= k1 * p01;
      p01 *= 1 - k0;
      p00 *= 1 - k0;
      run.nis.push((surprise * surprise) / s);
    }
    run.x.push(x);
    run.sd.push(Math.sqrt(p00));
    run.gain.push(k0);
  });
  return run;
}

/* ---------------------------------------------------------------- two sensors, one angle */

/** Trust the gyro for fast changes and the accelerometer for slow ones. `tau` (s) is where they meet. */
export function complementary(gyro: Signal, accel: Signal, dt: number, tau: number): number[] {
  const a = tau / (tau + dt);
  let x = accel[0]!;
  return gyro.map((w, i) => (x = a * (x + w * dt) + (1 - a) * accel[i]!));
}
/** Kalman filter with the angle and the gyro's bias as its state. */
export function tiltKalman(gyro: Signal, accel: Signal, dt: number, r: number, qAngle = 0.01, qBias = 0.003): { x: number[]; bias: number[] } {
  let x = accel[0]!;
  let b = 0;
  let [p00, p01, p11] = [r, 0, 10];
  const bias: number[] = [];
  const angle = gyro.map((w, i) => {
    if (i) {
      x += (w - b) * dt;
      p00 += -2 * dt * p01 + dt * dt * p11 + qAngle * dt;
      p01 -= dt * p11;
      p11 += qBias * dt;
    }
    const s = p00 + r;
    const surprise = accel[i]! - x;
    const [k0, k1] = [p00 / s, p01 / s];
    x += k0 * surprise;
    b += k1 * surprise;
    p11 -= k1 * p01;
    p01 *= 1 - k0;
    p00 *= 1 - k0;
    bias.push(b);
    return x;
  });
  return { x: angle, bias };
}

/* ---------------------------------------------------------------- Bayes filter on a round corridor */

const normalise = (p: number[]): number[] => {
  const sum = p.reduce((a, b) => a + b, 0);
  return p.map((v) => v / sum);
};
/** The sensor says `seen`, and is right with probability `trust`. Places that fit become more likely. */
export const bayesSense = (belief: number[], map: readonly boolean[], seen: boolean, trust: number): number[] =>
  normalise(belief.map((p, i) => p * (map[i] === seen ? trust : 1 - trust)));
/** Drive one cell on. It works with probability `sure`; otherwise the robot slips and stays, or goes one too far. */
export const bayesMove = (belief: number[], sure: number): number[] => {
  const n = belief.length;
  const miss = (1 - sure) / 2;
  return belief.map((p, i) => p * miss + belief[(i - 1 + n) % n]! * sure + belief[(i - 2 + n) % n]! * miss);
};

/* ---------------------------------------------------------------- a robot that brakes for a wall */

export interface BrakeSetup {
  /** m/s */
  speed: number;
  /** Spread of the distance sensor, in m. */
  noise: number;
  /** Moving average over this many samples. */
  window: number;
}
export const brake = { start: 2.4, stopAt: 0.6, slowing: 2.5, dt: 0.05 } as const;
export interface BrakeRun {
  /** Per sample: true distance to the wall and what the filter says. */
  distance: number[];
  filtered: number[];
  /** Sample at which the robot started to brake. */
  braked: number;
  /** Distance left at the end. 0 is a crash. */
  left: number;
  crashed: boolean;
}
/** Drives at a wall and brakes as soon as the filtered distance is below `brake.stopAt`. */
export function brakeRun({ speed, noise, window }: BrakeSetup, seed: number): BrakeRun {
  const { gauss, uniform } = random(seed * 7919 + 13);
  const raw: number[] = [];
  const run: BrakeRun = { distance: [], filtered: [], braked: -1, left: 0, crashed: false };
  // Readings don't arrive at the same place in every run.
  let d = brake.start + uniform() * speed * brake.dt;
  let v = speed;
  // The filter has been running for a while before the robot gets here.
  for (let i = window; i > 0; i--) raw.push(d + i * speed * brake.dt + noise * gauss());
  while (v > 0 && d > 0) {
    raw.push(d + noise * gauss());
    const now = mean(raw.slice(-window));
    run.distance.push(d);
    run.filtered.push(now);
    if (run.braked < 0 && now < brake.stopAt) run.braked = run.distance.length - 1;
    const after = run.braked < 0 ? v : Math.max(0, v - brake.slowing * brake.dt);
    d -= ((v + after) / 2) * brake.dt;
    v = after;
  }
  run.crashed = d <= 0;
  run.left = Math.max(0, d);
  run.distance.push(run.left);
  run.filtered.push(run.filtered.at(-1)!);
  return run;
}
