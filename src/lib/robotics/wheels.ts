/**
 * How wheels move a robot, and back: the kinematics of two wheels, a car, omni wheels and mecanum wheels.
 * Metres, seconds and radians, seen from above. Ahead is x, left is y, and a turn to the left is positive (ROS REP 103).
 * No DOM here, so it can be tested. The drawing is in wheels-scene.ts.
 */

/** What the body does: its speed ahead and to the left, and how fast it turns to the left. */
export interface Twist {
  ahead: number;
  left: number;
  turn: number;
}
export interface Wheel {
  name: string;
  short: string;
  /** Where it stands, from the middle of the robot. */
  x: number;
  y: number;
  /** The direction in which the motor drives it, in radians to the left of ahead. */
  drive: number;
  /** The only direction in which it holds the floor. Across that, its rollers run freely. */
  grip: number;
}
export interface Place {
  x: number;
  y: number;
}
/** `a` is the heading, in radians to the left of the x direction of the room. */
export interface Pose extends Place {
  a: number;
}

/** The robot of every figure: wheels with a radius of 5 cm, 10 cm ahead of the middle and 10 cm to the side. */
export const robot = { radius: 0.05, front: 0.1, side: 0.1 } as const;
/** The number that a turn is multiplied by on a mecanum robot. */
export const reach = robot.front + robot.side;
const rad = Math.PI / 180;
const { front: f, side: s } = robot;

/** Mecanum rollers seen from above: they form an X, as they should, or an O, or somebody swapped the front pair. */
export type Mount = 'x' | 'o' | 'swapped';
export function mecanum(mount: Mount = 'x', roller = 45): Wheel[] {
  const wheel = (name: string, short: string, x: number, y: number): Wheel => {
    // The rollers on the floor lie the other way round than those you see on top.
    const good = -Math.sign(x * y);
    return { name, short, x, y, drive: 0, grip: (mount === 'o' || (mount === 'swapped' && x > 0) ? -good : good) * roller * rad };
  };
  return [wheel('Front left', 'FL', f, s), wheel('Front right', 'FR', f, -s), wheel('Rear left', 'RL', -f, s), wheel('Rear right', 'RR', -f, -s)];
}
/** Omni wheels on a circle. Each one drives along the circle, to the left. */
export function omni(count: 3 | 4): Wheel[] {
  const far = Math.hypot(f, s);
  return Array.from({ length: count }, (_, i) => {
    const at = (count === 3 ? 60 + i * 120 : 45 + i * 90) * rad;
    return { name: `Wheel ${i + 1}`, short: String(i + 1), x: far * Math.cos(at), y: far * Math.sin(at), drive: at + Math.PI / 2, grip: at + Math.PI / 2 };
  });
}
export const twoWheels: Wheel[] = [
  { name: 'Left', short: 'L', x: 0, y: s, drive: 0, grip: 0 },
  { name: 'Right', short: 'R', x: 0, y: -s, drive: 0, grip: 0 },
];

/** One wheel: how much of each ingredient goes into its speed. The same three lines for every kind of wheel. */
export function shares({ x, y, drive, grip }: Wheel): Twist {
  const by = Math.cos(grip - drive);
  const [ahead, left] = [Math.cos(grip) / by, Math.sin(grip) / by];
  return { ahead, left, turn: x * left - y * ahead };
}
/** From a wish to the wheels (inverse kinematics): the speed of every rim, in metres per second. */
export const wheelSpeeds = (wheels: readonly Wheel[], t: Twist): number[] =>
  wheels.map((w) => {
    const k = shares(w);
    return k.ahead * t.ahead + k.left * t.left + k.turn * t.turn;
  });

/**
 * From the wheels to the motion (forward kinematics): the twist that fits all wheels best.
 * If the wheels disagree, no twist fits exactly, and `scrape` says how much rubber is lost, in metres per second.
 */
export function motionOf(wheels: readonly Wheel[], speeds: readonly number[]): Twist & { scrape: number } {
  // Least squares over ahead, left and turn. A tiny extra weight keeps a direction that no wheel holds at zero.
  const m = [[1e-9, 0, 0, 0], [0, 1e-9, 0, 0], [0, 0, 1e-9, 0]];
  wheels.forEach((w, i) => {
    const k = shares(w);
    const row = [k.ahead, k.left, k.turn, speeds[i]!];
    for (let a = 0; a < 3; a++) for (let b = 0; b < 4; b++) m[a]![b]! += row[a]! * row[b]!;
  });
  for (let a = 0; a < 3; a++) {
    for (let b = 0; b < 3; b++) {
      if (a === b) continue;
      const part = m[b]![a]! / m[a]![a]!;
      for (let i = a; i < 4; i++) m[b]![i]! -= part * m[a]![i]!;
    }
  }
  const [ahead, left, turn] = m.map((row, a) => row[3]! / row[a]!) as [number, number, number];
  const real = wheelSpeeds(wheels, { ahead, left, turn });
  return { ahead, left, turn, scrape: Math.sqrt(real.reduce((sum, v, i) => sum + (v - speeds[i]!) ** 2, 0) / wheels.length) };
}

/** The point that the robot circles around, seen from the robot. Undefined when it doesn't turn. */
export const centreOf = ({ ahead, left, turn }: Twist): Place | undefined => (Math.abs(turn) < 1e-6 ? undefined : { x: -left / turn, y: ahead / turn });

/** Drives on for a moment. The way is an exact arc, so large steps are fine too. */
export function move({ x, y, a }: Pose, { ahead, left, turn }: Twist, dt: number): Pose {
  const half = (turn * dt) / 2;
  const chord = Math.abs(half) < 1e-9 ? dt : (Math.sin(half) / half) * dt;
  const [c, n] = [Math.cos(a + half) * chord, Math.sin(a + half) * chord];
  return { x: x + ahead * c - left * n, y: y + ahead * n + left * c, a: a + turn * dt };
}
/** A wish in the directions of the room, as the robot has to understand it. */
export const fromRoom = (x: number, y: number, a: number): { ahead: number; left: number } => ({ ahead: x * Math.cos(a) + y * Math.sin(a), left: -x * Math.sin(a) + y * Math.cos(a) });

/** Too fast for the motors: cut every wheel on its own, or slow all of them down together. */
export function limit(speeds: readonly number[], max: number, how: 'cut' | 'scale'): number[] {
  if (how === 'cut') return speeds.map((v) => Math.max(-max, Math.min(max, v)));
  const most = Math.max(max, ...speeds.map(Math.abs));
  return speeds.map((v) => (v * max) / most);
}
/** The fastest that a base gets in one direction (radians from ahead), when no wheel goes over `max`. */
export const topSpeed = (wheels: readonly Wheel[], direction: number, max: number): number =>
  max / Math.max(...wheelSpeeds(wheels, { ahead: Math.cos(direction), left: Math.sin(direction), turn: 0 }).map(Math.abs));

/** A car: the angle of its steering (radians, positive to the left) and the distance between its axles. */
export function carTurn(steer: number, wheelbase: number, track: number): { radius: number; inner: number; outer: number } {
  if (Math.abs(steer) < 1e-6) return { radius: Infinity, inner: 0, outer: 0 };
  const radius = wheelbase / Math.tan(steer);
  const at = (half: number) => Math.atan(wheelbase / (radius - Math.sign(radius) * half));
  return { radius, inner: at(track / 2), outer: at(-track / 2) };
}

/** A motion in words. Anything under 2 cm/s counts as standing still. */
export function inWords({ ahead, left, turn }: Twist): string {
  const [a, l, t] = [ahead, left, turn * reach].map((v) => (Math.abs(v) < 0.02 ? 0 : Math.sign(v)));
  const way = [a && (a > 0 ? 'ahead' : 'back'), l && (l > 0 ? 'left' : 'right')].filter(Boolean);
  const go = way.length === 2 ? `drives ${way[0]} and ${way[1]}` : l ? `slides ${way[0]}` : a ? `drives ${way[0]}` : '';
  const spin = t ? `turns ${t > 0 ? 'left' : 'right'}` : '';
  return [go, spin].filter(Boolean).join(', and ') || 'stands still';
}

/** What can go wrong when a mecanum robot is wired up. */
export const faults = {
  none: 'Nothing, it is healthy',
  reversed: 'The front left motor turns backwards',
  crossed: 'The two left plugs are swapped',
  dead: 'The rear right motor stands still',
  mounted: 'The two front wheels are swapped',
} as const;
export type Fault = keyof typeof faults;
/** The healthy speeds go out, and the broken robot makes this of them. */
export function broken(fault: Fault, wish: Twist): Twist & { speeds: number[] } {
  const v = wheelSpeeds(mecanum(), wish);
  if (fault === 'reversed') v[0] = -v[0]!;
  if (fault === 'crossed') [v[0], v[2]] = [v[2]!, v[0]!];
  if (fault === 'dead') v[3] = 0;
  return { ...motionOf(mecanum(fault === 'mounted' ? 'swapped' : 'x'), v), speeds: v };
}

/** A robot that counts its wheels around a square. `belief` is what it adds up, `real` is where it is. */
export interface Lap {
  real: Pose[];
  belief: Pose[];
}
export function squareTrip(base: 'two' | 'mecanum', { wheel = 0, slip = 0, laps = 1, side = 1 }: { wheel?: number; slip?: number; laps?: number; side?: number }): Lap {
  const wheels = base === 'two' ? twoWheels : mecanum();
  const speed = 0.5;
  const legs: [Twist, number][] =
    base === 'two'
      ? [[{ ahead: speed, left: 0, turn: 0 }, side / speed], [{ ahead: 0, left: 0, turn: Math.PI / 2 }, 1]]
      : [{ ahead: speed, left: 0 }, { ahead: 0, left: speed }, { ahead: -speed, left: 0 }, { ahead: 0, left: -speed }].map((t) => [{ ...t, turn: 0 }, side / speed]);
  const out: Lap = { real: [{ x: 0, y: 0, a: 0 }], belief: [{ x: 0, y: 0, a: 0 }] };
  for (let i = 0; i < laps * 4; i++) {
    for (const [wish, time] of base === 'two' ? legs : [legs[i % 4]!]) {
      const v = wheelSpeeds(wheels, wish);
      const rolled = v.map((q, k) => (wheels[k]!.y < 0 ? q * (1 + wheel) : q));
      const real = motionOf(wheels, rolled);
      const steps = 20;
      for (let k = 0; k < steps; k++) {
        out.real.push(move(out.real.at(-1)!, { ...real, left: real.left * (1 - slip) }, time / steps));
        out.belief.push(move(out.belief.at(-1)!, wish, time / steps));
      }
    }
  }
  return out;
}

/** Reads a formula like "x - y - 0.2 * turn" with nothing but numbers, names, + − * / and brackets. */
export function readFormula(source: string, names: readonly string[]): (values: Record<string, number>) => number {
  const parts = source.replace(/−/g, '-').match(/\d*\.?\d+|[a-z_]\w*|\S/gi) ?? [];
  let i = 0;
  type Node = (v: Record<string, number>) => number;
  const atom = (): Node => {
    const p = parts[i++];
    if (p === undefined) throw new Error('Something is missing at the end');
    if (p === '-') {
      const inner = atom();
      return (v) => -inner(v);
    }
    if (p === '+') return atom();
    if (p === '(') {
      const inner = sum();
      if (parts[i++] !== ')') throw new Error('A bracket is not closed');
      return inner;
    }
    if (/^[\d.]*\d$/.test(p)) return () => Number(p);
    if (names.includes(p)) return (v) => v[p]!;
    throw new Error(/^[a-z_]/i.test(p) ? `"${p}" is not known. Use ${names.join(', ')}` : `"${p}" can't stand here`);
  };
  const product = (): Node => {
    let left = atom();
    while (parts[i] === '*' || parts[i] === '/') {
      const [times, a, b] = [parts[i++] === '*', left, atom()];
      left = (v) => (times ? a(v) * b(v) : a(v) / b(v));
    }
    return left;
  };
  const sum = (): Node => {
    let left = product();
    while (parts[i] === '+' || parts[i] === '-') {
      const [plus, a, b] = [parts[i++] === '+', left, product()];
      left = (v) => (plus ? a(v) + b(v) : a(v) - b(v));
    }
    return left;
  };
  const whole = sum();
  if (i < parts.length) throw new Error(`"${parts[i]}" can't stand here`);
  return whole;
}
