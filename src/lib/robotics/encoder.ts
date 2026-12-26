/**
 * Encoders: two light eyes A and B on a disc with windows, the counts that come out of them, and what can go wrong.
 * Positions are in counts: four for every window, one for each change of A or B. Forward is positive.
 */

/** The small gear motor of the lesson, and the wheel of the robot in "Wheeled robot kinematics". */
export const motor = { windows: 11, gear: 30, radius: 5 } as const;
/** Every change of A and B is counted. */
export const edges = 4;
export const countsPerTurn = (windows: number, gear: number): number => windows * edges * gear;
/** Radius in centimetres, result in millimetres. */
export const mmPerCount = (counts: number, radius: number): number => (2 * Math.PI * radius * 10) / counts;

export type Eyes = readonly [a: 0 | 1, b: 0 | 1];
const part = (x: number): number => x - Math.floor(x);
/** What both eyes see. `gap` is the distance between them, in windows with their bar: a quarter is right. */
export function eyes(position: number, gap = 0.25): Eyes {
  const p = position / edges;
  // The tiny step keeps an exact position on the side it has just reached.
  const sees = (q: number): 0 | 1 => (part(q + 1e-9) < 0.5 ? 1 : 0);
  return [sees(p), sees(p - gap)];
}

/** The four pictures in the order of driving forward. */
export const ring: readonly Eyes[] = [[1, 0], [1, 1], [0, 1], [0, 0]];
const place = ([a, b]: Eyes): number => ring.findIndex((r) => r[0] === a && r[1] === b);
/** From one picture to the next: 1 forward, −1 back, 0 nothing. NaN: both changed, so one was missed. */
export function step(before: Eyes, after: Eyes): number {
  const by = (place(after) - place(before) + 4) % 4;
  return by === 3 ? -1 : by === 2 ? NaN : by;
}

/** One eye only knows that something changed. */
export const oneEye = (before: Eyes, after: Eyes): number => (before[0] === after[0] ? 0 : 1);

/** Follows a wheel and counts it, with one eye or two. */
export function counter(how: 'one' | 'two', gap = 0.25, from = 0) {
  let last = eyes(from, gap);
  const me = { count: 0, missed: 0, see };
  function see(now: Eyes): void {
    if (how === 'one') me.count += oneEye(last, now);
    else {
      const by = step(last, now);
      if (Number.isNaN(by)) me.missed++;
      else me.count += by;
    }
    last = now;
  }
  return me;
}

/** A program that only looks every `every` milliseconds while the wheel sends `rate` counts a second. */
export function polled(rate: number, every: number, seconds = 1): { real: number; counted: number; looks: { t: number; eyes: Eyes; lost: boolean }[] } {
  const me = counter('two', 0.25, 0.5);
  const looks: { t: number; eyes: Eyes; lost: boolean }[] = [];
  const n = Math.floor((seconds * 1000) / every + 1e-9);
  let before = 0;
  for (let i = 1; i <= n; i++) {
    const t = (i * every) / 1000;
    const now = eyes(0.5 + rate * t);
    me.see(now);
    looks.push({ t, eyes: now, lost: rate * (t - before) >= 2 });
    before = t;
  }
  return { real: Math.round(((n * every) / 1000) * rate), counted: me.count, looks };
}

/** Speed of the rim over time, in mm/s. */
export type Drive = (t: number) => number;
export const drives = {
  crawl: () => 10,
  walk: () => 500,
  start: (t: number) => (t < 0.3 ? 8 : t < 0.8 ? 8 + ((t - 0.3) / 0.5) * 292 : 300),
  stop: (t: number) => (t < 0.5 ? 60 : 0),
} satisfies Record<string, Drive>;

/** When each count arrives, in seconds. */
export function countTimes(drive: Drive, mm: number, seconds: number, dt = 1e-5): number[] {
  const out: number[] = [];
  // Starts between two counts, as a real wheel does.
  let way = 0.4;
  for (let i = 0; i * dt < seconds; i++) {
    way += (drive(i * dt) * dt) / mm;
    if (way >= 1) {
      way -= 1;
      out.push(i * dt);
    }
  }
  return out;
}
/** Way 1: how many counts came in the last window? One value at the end of every window. */
export function speedByCounting(times: readonly number[], mm: number, window: number, seconds: number): number[] {
  const n = Math.round(seconds / window);
  const bins = Array<number>(n).fill(0);
  for (const t of times) {
    const i = Math.floor(t / window);
    if (i < n) bins[i]!++;
  }
  return bins.map((c) => (c * mm) / window);
}
/**
 * Way 2: how long did the last count take? One value every `dt`. The clock of an Arduino Uno moves in steps of 4 µs.
 * `patience`: while no count comes, the wheel can't be faster than one count in the time that has already passed.
 */
export function speedByTiming(times: readonly number[], mm: number, seconds: number, dt: number, { patience = true, clock = 4e-6 } = {}): number[] {
  const out: number[] = [];
  let i = -1;
  for (let t = dt; t <= seconds + 1e-9; t += dt) {
    while (i + 1 < times.length && times[i + 1]! <= t) i++;
    if (i < 1) out.push(0);
    else {
      const long = Math.max(clock, Math.round((times[i]! - times[i - 1]!) / clock) * clock);
      out.push(mm / (patience ? Math.max(long, t - times[i]!) : long));
    }
  }
  return out;
}

/** A metal contact that closes: it jumps `jumps` times before it stays. Returns what A shows, B staying as it is. */
export const rattle = (from: 0 | 1, to: 0 | 1, jumps: number): (0 | 1)[] => [...Array.from({ length: jumps }, () => [to, from]).flat(), to] as (0 | 1)[];
/** One click of a knob, in both ways of counting. The simple one counts every rising A, the other one uses the ring. */
export function knobClick(jumps: number): { simple: number; ring: number; trace: Eyes[] } {
  const trace: Eyes[] = [[0, 0]];
  const go = (which: 0 | 1, to: 0 | 1) => {
    const last = trace.at(-1)!;
    for (const v of rattle(last[which], to, jumps)) trace.push(which === 0 ? [v, last[1]] : [last[0], v]);
  };
  go(0, 1);
  go(1, 1);
  go(0, 0);
  go(1, 0);
  let [simple, turned] = [0, 0];
  for (let i = 1; i < trace.length; i++) {
    if (trace[i]![0] > trace[i - 1]![0]) simple++;
    turned += step(trace[i - 1]!, trace[i]!);
  }
  return { simple, ring: turned / edges, trace };
}

/** The numbers of an absolute disc. In Gray's order only one ring changes from one place to the next. */
export const gray = (n: number): number => n ^ (n >> 1);
export const fromGray = (g: number): number => {
  let n = g;
  for (let s = g >> 1; s; s >>= 1) n ^= s;
  return n;
};
/**
 * What an absolute disc with `bits` rings answers. The eyes never sit in one perfect line: each looks a little beside its place,
 * so close to a border some rings already show the next number.
 */
export function readDisc(angle: number, bits: number, order: 'gray' | 'binary', crooked: readonly number[] = [0.05, -0.05, 0.05, -0.05]): number {
  const n = 2 ** bits;
  let word = 0;
  for (let bit = 0; bit < bits; bit++) {
    const at = Math.floor((((angle + crooked[bit]!) % n) + n) % n);
    word |= (((order === 'gray' ? gray(at) : at) >> bit) & 1) << bit;
  }
  return order === 'gray' ? fromGray(word) : word;
}

/** Drives without eyes: for a fixed time, or up to a number of counts. All lengths in centimetres. */
export const rides = {
  floor: { smooth: 1, carpet: 0.72 },
  /** At full battery on a smooth floor. */
  speed: 50,
} as const;
export type FloorKind = keyof typeof rides.floor;
/** An empty battery (0) still gives 60% of the speed. */
export const rideSpeed = (battery: number, floor: FloorKind): number => rides.speed * (0.6 + 0.4 * battery) * rides.floor[floor];
/** The timed program was tuned to 1 m at 75% battery on a smooth floor. */
export const tunedSeconds = 100 / rideSpeed(0.75, 'smooth');
export const rideEnd = (how: 'time' | 'counts', battery: number, floor: FloorKind): number => (how === 'counts' ? 100 : rideSpeed(battery, floor) * tunedSeconds);

export const faults = {
  swapped: 'A and B are swapped',
  loose: 'The wire of B has come off',
  slow: 'The program looks too rarely',
  slip: 'The wheel slips on the floor',
  none: 'Nothing. It is healthy',
} as const;
export type Fault = keyof typeof faults;
/** Turned slowly by hand to `position`: what the eyes show, and what the counter says. */
export function byHand(fault: Fault, position: number): { eyes: Eyes; count: number } {
  const [a, b] = eyes(position);
  const count = Math.floor(position + 1e-9);
  if (fault === 'swapped') return { eyes: [b, a], count: count ? -count : 0 };
  // B always shows 1: every change of A goes one up, and the next one goes down again.
  if (fault === 'loose') return { eyes: [a, 1], count: a ? 0 : 1 };
  return { eyes: [a, b], count };
}
/** Told to drive 1 m and stop at its count. `per` is how many counts it adds for each real one, `cm` where the tape measure finds it. */
export function drivenMetre(fault: Fault): { per: number; cm: number } {
  switch (fault) {
    case 'swapped':
      return { per: -1, cm: Infinity };
    case 'loose':
      return { per: 0, cm: Infinity };
    case 'slow':
      return { per: 0.6, cm: 100 / 0.6 };
    case 'slip':
      return { per: 1 / 0.82, cm: 82 };
    default:
      return { per: 1, cm: 100 };
  }
}

/**
 * Counts the clicks of a real mouse wheel. A browser should report 120 for each click, but many scale it with the zoom of
 * the page or the screen. So the smallest big step that was seen is one click, and only the small steps of a smooth wheel
 * or a touchpad are added up to 120. `delta` is the step of one event; it gives back whole clicks, with their sign.
 */
export function wheelClicks(): (delta: number) => number {
  let notch = Infinity;
  let rest = 0;
  return (delta) => {
    const size = Math.abs(delta);
    if (size >= 50) {
      notch = Math.min(notch, size);
      rest = 0;
      return Math.sign(delta) * Math.max(1, Math.round(size / notch));
    }
    rest += delta / 120;
    const whole = Math.trunc(rest + Math.sign(rest) * 1e-6);
    rest -= whole;
    return whole;
  };
}
