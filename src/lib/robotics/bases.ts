/**
 * How a robot can move, for /learn/robotics/choosing-how-it-moves: the bases, one path driven by each of them,
 * wheels that drag, soft ground, steps, energy, thrusters, and which base survives a job.
 * No DOM here, so it can be tested. x is ahead (or right in a room), y is left (or up), angles in radians, lengths in metres.
 */
export interface Pose {
  x: number;
  y: number;
  a: number;
}
/** What a base is told to do: metres a second ahead and to the left, and radians a second to the left. */
export interface Move {
  ahead: number;
  left: number;
  turn: number;
}

/** The ground bases of the driving figures. They share one body, so that only the way they move differs. */
export const driven = ['two', 'car', 'four', 'tracks', 'mecanum', 'legs'] as const;
export type Driven = (typeof driven)[number];
export const body = { length: 0.4, width: 0.3 } as const;
export const speed = { ahead: 0.5, turn: (2 * Math.PI) / 3 } as const;
/** The tightest circle of the car, measured at its middle. */
export const carRadius = 0.6;

const can: Record<Driven, { sideways: number; turn: number; spot: boolean }> = {
  two: { sideways: 0, turn: 1, spot: true },
  car: { sideways: 0, turn: 0, spot: false },
  four: { sideways: 0, turn: 0.7, spot: true },
  tracks: { sideways: 0, turn: 0.7, spot: true },
  mecanum: { sideways: 0.8, turn: 1, spot: true },
  legs: { sideways: 0.6, turn: 0.8, spot: true },
};
export const sideways = (b: Driven): boolean => can[b].sideways > 0;
export const turnsOnSpot = (b: Driven): boolean => can[b].spot;

/** What really happens when the driver asks for something. Each wish is -1, 0 or 1. */
export function obey(b: Driven, wish: Move): Move {
  const ahead = wish.ahead * speed.ahead;
  // A car turns only while it rolls, and backwards the same steering turns it the other way.
  if (!can[b].spot) return { ahead, left: 0, turn: (wish.turn * ahead) / carRadius };
  return { ahead, left: wish.left * speed.ahead * can[b].sideways, turn: wish.turn * speed.turn * can[b].turn };
}
export function step(p: Pose, m: Move, dt: number): Pose {
  const a = p.a + (m.turn * dt) / 2;
  return { x: p.x + (m.ahead * Math.cos(a) - m.left * Math.sin(a)) * dt, y: p.y + (m.ahead * Math.sin(a) + m.left * Math.cos(a)) * dt, a: p.a + m.turn * dt };
}
/** How fast the rim of each wheel moves, in metres a second: front left, front right, back left, back right. */
export function rims(b: Driven, { ahead, left, turn }: Move): Four {
  const arm = b === 'mecanum' ? (axles + body.width) / 2 : body.width / 2;
  const side = b === 'mecanum' ? left : 0;
  return [ahead - side - turn * arm, ahead + side + turn * arm, ahead + side - turn * arm, ahead - side + turn * arm];
}
/** The angle of a car's front wheels. */
export const steering = ({ ahead, turn }: Move): number => (Math.abs(ahead) < 1e-6 ? 0 : Math.atan((axles * turn) / ahead));
/** The four corners of the robot. */
export function corners(p: Pose, length: number = body.length, width: number = body.width): { x: number; y: number }[] {
  const [c, s] = [Math.cos(p.a), Math.sin(p.a)];
  return ([[1, 1], [1, -1], [-1, -1], [-1, 1]] as const).map(([i, j]) => {
    const [u, v] = [(i * length) / 2, (j * width) / 2];
    return { x: p.x + u * c - v * s, y: p.y + u * s + v * c };
  });
}
export interface Rect {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
/** Does the robot touch an upright rectangle? Separating axes: the two of the room, and the two of the robot. */
export function touches(p: Pose, r: Rect): boolean {
  const mine = corners(p);
  const its = [{ x: r.x0, y: r.y0 }, { x: r.x1, y: r.y0 }, { x: r.x1, y: r.y1 }, { x: r.x0, y: r.y1 }];
  return [0, Math.PI / 2, p.a, p.a + Math.PI / 2].every((axis) => {
    const [c, s] = [Math.cos(axis), Math.sin(axis)];
    const span = (points: { x: number; y: number }[]) => points.map((q) => q.x * c + q.y * s);
    const [m, o] = [span(mine), span(its)];
    return Math.max(...m) > Math.min(...o) + 1e-9 && Math.max(...o) > Math.min(...m) + 1e-9;
  });
}

// ---------------------------------------------------------------- The same path with each base

export const paths = ['square', 'gap', 'statue'] as const;
export type PathKey = (typeof paths)[number];
/** Side of the square, how far the gap is to the side, and the circle around the statue. */
export const route = { side: 2, aside: 0.6, orbit: 0.8 } as const;

type Part = Move & { time: number };
const drive = (metres: number): Part => ({ ahead: Math.sign(metres) * speed.ahead, left: 0, turn: 0, time: Math.abs(metres) / speed.ahead });
const slide = (b: Driven, ahead: number, left: number): Part => {
  const time = Math.abs(ahead) / speed.ahead + Math.abs(left) / (speed.ahead * can[b].sideways);
  return { ahead: ahead / time, left: left / time, turn: 0, time };
};
const spin = (b: Driven, angle: number): Part => ({ ahead: 0, left: 0, turn: Math.sign(angle) * speed.turn * can[b].turn, time: Math.abs(angle) / (speed.turn * can[b].turn) });
/** A piece of circle. `way` is 1 ahead or -1 back, `angle` how much the robot turns. */
const arc = (way: 1 | -1, angle: number, radius: number): Part => {
  const time = (Math.abs(angle) * radius) / speed.ahead;
  return { ahead: way * speed.ahead, left: 0, turn: angle / time, time };
};

/** How this base drives a path. Every path starts at (0, 0), looking to the right. */
export function plan(b: Driven, path: PathKey): Part[] {
  const quarter = Math.PI / 2;
  if (path === 'square') {
    const { side } = route;
    const half = side / 2;
    if (sideways(b)) return [drive(half), slide(b, 0, side), drive(-side), slide(b, 0, -side), drive(half)];
    if (!turnsOnSpot(b)) {
      const straight = side - 2 * carRadius;
      const corner = arc(1, quarter, carRadius);
      return [drive(straight / 2), corner, drive(straight), corner, drive(straight), corner, drive(straight), corner, drive(straight / 2)];
    }
    const corner = spin(b, quarter);
    return [drive(half), corner, drive(side), corner, drive(side), corner, drive(side), corner, drive(half)];
  }
  if (path === 'gap') {
    const { aside } = route;
    if (sideways(b)) return [slide(b, 0, aside)];
    if (!turnsOnSpot(b)) {
      // Drive past the gap, then back into it with one bend to each side.
      const angle = Math.acos(1 - aside / (2 * carRadius));
      return [drive(2 * carRadius * Math.sin(angle)), arc(-1, -angle, carRadius), arc(-1, angle, carRadius)];
    }
    return [spin(b, quarter), drive(aside), spin(b, -quarter)];
  }
  // Around the statue, which stands to the left of the start. Bases that can go sideways first turn to look at it.
  const { orbit } = route;
  if (!sideways(b)) return [arc(1, 2 * Math.PI, orbit)];
  const v = speed.ahead * can[b].sideways;
  return [spin(b, quarter), { ahead: 0, left: -v, turn: v / orbit, time: (2 * Math.PI * orbit) / v }];
}

export interface Trip {
  /** One pose every `dt` seconds. */
  poses: Pose[];
  /** How far the rim of each wheel has turned at each pose, and the angle of the front wheels of a car. */
  rolled: Four[];
  steer: number[];
  dt: number;
  seconds: number;
  /** How far it drove or walked. */
  metres: number;
  /** All turning together, in degrees. */
  turned: number;
  /** How far an average wheel was dragged sideways over the floor. */
  dragged: number;
  /** Square: how far it missed the corners. */
  missed: number;
  /** Gap: the space along the wall that its body needed inside the gap. */
  gap: number;
  /** Statue: part of the time that it looked at the statue. */
  watched: number;
}
/** Where the shelves begin, seen from the start of the gap path. */
export const shelfLine = body.width / 2 + 0.05;

export function trip(b: Driven, path: PathKey): Trip {
  const dt = 1 / 60;
  const parts = plan(b, path);
  const seconds = parts.reduce((sum, p) => sum + p.time, 0);
  let p: Pose = { x: 0, y: 0, a: 0 };
  const out: Trip = { poses: [p], rolled: [[0, 0, 0, 0]], steer: [b === 'car' ? steering(parts[0]!) : 0], dt, seconds, metres: 0, turned: 0, dragged: 0, missed: 0, gap: 0, watched: 0 };
  let [index, left] = [0, parts[0]!.time];
  let [from, to] = [Infinity, -Infinity];
  const { side, orbit } = route;
  const square = [{ x: side / 2, y: 0 }, { x: side / 2, y: side }, { x: -side / 2, y: side }, { x: -side / 2, y: 0 }];
  const near = square.map(() => Infinity);
  const look = () => {
    out.poses.push(p);
    square.forEach((q, i) => (near[i] = Math.min(near[i]!, Math.hypot(q.x - p.x, q.y - p.y))));
    // The part of the body that is behind the shelf line.
    const c = corners(p);
    c.forEach((q, i) => {
      const r = c[(i + 1) % 4]!;
      if (q.y >= shelfLine) [from, to] = [Math.min(from, q.x), Math.max(to, q.x)];
      if (q.y >= shelfLine !== r.y >= shelfLine) {
        const x = q.x + ((r.x - q.x) * (shelfLine - q.y)) / (r.y - q.y);
        [from, to] = [Math.min(from, x), Math.max(to, x)];
      }
    });
    const off = Math.atan2(orbit - p.y, -p.x) - p.a;
    if (Math.cos(off) > Math.cos(0.35)) out.watched += dt / seconds;
  };
  for (let t = 0; t < seconds - 1e-9; t += dt) {
    let rolled = out.rolled.at(-1)!;
    let steer = 0;
    let todo = Math.min(dt, seconds - t);
    while (todo > 1e-9 && index < parts.length) {
      const m = parts[index]!;
      const piece = Math.min(todo, left);
      p = step(p, m, piece);
      const rim = rims(b, m);
      rolled = [rolled[0] + rim[0] * piece, rolled[1] + rim[1] * piece, rolled[2] + rim[2] * piece, rolled[3] + rim[3] * piece];
      if (b === 'car') steer = steering(m);
      out.metres += Math.hypot(m.ahead, m.left) * piece;
      out.turned += (Math.abs(m.turn) * piece * 180) / Math.PI;
      out.dragged += dragOf(b) * Math.abs(m.turn) * piece;
      left -= piece;
      todo -= piece;
      if (left <= 1e-9) left = parts[++index]?.time ?? 0;
    }
    out.rolled.push(rolled);
    out.steer.push(steer);
    look();
  }
  out.missed = Math.max(...near);
  out.gap = to > from ? to - from : 0;
  out.watched = Math.min(1, out.watched);
  return out;
}

// ---------------------------------------------------------------- Wheels that drag

/** Distance between the front and the back axle of the drawn robot. */
export const axles = 0.24;
export type Turner = 'two' | 'four' | 'tracks' | 'mecanum';
/** Metres that an average wheel is dragged sideways for each radian of turning on the spot. */
export function drag(kind: Turner, length: number): number {
  if (kind === 'four') return length / 2;
  // Under a track, the middle isn't dragged at all and the ends the most.
  if (kind === 'tracks') return length / 4;
  return 0;
}
const dragOf = (b: Driven): number => (b === 'four' || b === 'tracks' ? drag(b, axles) : 0);
/** One full turn on the spot: how far a wheel rolls, and how far it is dragged. */
export const fullTurn = (kind: Turner, length: number, width: number): { rolled: number; dragged: number } => ({ rolled: Math.PI * width, dragged: 2 * Math.PI * drag(kind, length) });

// ---------------------------------------------------------------- Mecanum: four pushes

export type Four = readonly [frontLeft: number, frontRight: number, backLeft: number, backRight: number];
/** Which way a wheel pushes the robot when it turns forward: ahead, and to the left. Its rollers let the rest slip away. */
export const pushes = [[1, -1], [1, 1], [1, 1], [1, -1]] as const;
/** Each wheel turns forward (1), stands (0) or turns back (-1). What the four pushes add up to. */
export function together(w: Four): Move {
  const ahead = pushes.reduce((sum, [a], i) => sum + a * w[i]!, 0) / 4;
  const left = pushes.reduce((sum, [, l], i) => sum + l * w[i]!, 0) / 4;
  return { ahead, left, turn: (-w[0] + w[1] - w[2] + w[3]) / 4 };
}
export function inWords({ ahead, left, turn }: Move): string {
  const go = [ahead > 0.01 ? 'ahead' : ahead < -0.01 ? 'back' : '', left > 0.01 ? 'left' : left < -0.01 ? 'right' : ''].filter(Boolean);
  const spin = turn > 0.01 ? 'turns left' : turn < -0.01 ? 'turns right' : '';
  if (!go.length && !spin) return 'Stands still';
  const slides = go.length === 2 ? `Goes ${go[0]} and to the ${go[1]}` : go[0] === 'left' || go[0] === 'right' ? `Slides to the ${go[0]}` : go.length ? `Drives ${go[0]}` : '';
  if (!slides) return `T${spin.slice(1)} on the spot`;
  return spin ? `${slides}, and ${spin}` : slides;
}

// ---------------------------------------------------------------- Soft ground

export const g = 9.81;
/** What touches the ground, in square centimetres, on a robot about 40 cm long. */
export const contact = { thin: 24, wide: 144, tracks: 300, legs: 20 } as const;
export type Sole = keyof typeof contact;
/** Weight divided by the area that carries it, in kPa. */
export const pressure = (mass: number, sole: Sole): number => (mass * g) / (contact[sole] / 1e4) / 1000;
/** Pressures to compare with, from the sources of the page. */
export const known = [
  { name: 'snowshoes', kPa: 3.5 },
  { name: 'your shoes', kPa: 17 },
  { name: 'a tank', kPa: 103 },
  { name: 'a car', kPa: 205 },
] as const;
/** How deep it sinks, 0 to 1. A sketch, not soil mechanics: nothing until the ground gives way, then quickly more. */
export const sinks = (kPa: number, holds: number): number => (kPa <= holds ? 0 : Math.min(1, 0.25 + 0.5 * Math.log2(kPa / holds)));

// ---------------------------------------------------------------- A step in the way

export type Climber = 'back' | 'all' | 'tracks' | 'legs';
/** Rubber on a clean, hard step. */
export const grip = 0.8;
/** The small robot of this figure: its axles are 30 cm apart, and on legs it stands 30 cm high. */
export const climber = { axles: 0.3, stands: 0.3 } as const;

/**
 * Can the front wheel lift itself over the edge of a step? The moment its weight leaves the floor, three forces hold the robot:
 * its weight in the middle, the back wheel on the floor, and the front wheel on the edge. The back wheel must push without slipping.
 */
export function wheelClimbs(height: number, radius: number, driveFront: boolean, mu: number = grip): boolean {
  if (height <= 0) return true;
  if (height >= 2 * radius) return false;
  const down = (radius - height) / radius;
  const side = Math.sqrt(1 - down * down);
  const pull = driveFront ? mu : 0;
  // The force at the edge for each newton that presses on it: back and up, plus what the driven tyre pulls forward and up.
  const [fx, fy] = [-side + pull * down, down + pull * side];
  const at = { x: climber.axles + radius * side, y: height };
  const turning = at.x * fy - at.y * fx;
  if (turning <= 0) return false;
  const edge = climber.axles / 2 / turning;
  const back = 1 - edge * fy;
  return back >= 0 && -edge * fx <= mu * back;
}
/** The highest step for each way to climb, in metres. */
export function highest(kind: Climber, radius: number): number {
  // A raised nose lets a track start climbing below the top of its front wheel. Spot steps up half of its own height.
  if (kind === 'tracks') return 2 * radius;
  if (kind === 'legs') return climber.stands / 2;
  // On paper, good tyres climb a little higher than the axle. A real edge is never that clean, so the figure stops there.
  let [low, high] = [0, radius];
  for (let i = 0; i < 40; i++) {
    const middle = (low + high) / 2;
    if (wheelClimbs(middle, radius, kind === 'all')) low = middle;
    else high = middle;
  }
  return low;
}

// ---------------------------------------------------------------- Energy

export const mass = 2;
/** Watts to stay in the air: the least that physics asks for (four propellers of 25 cm), and half of it is lost on the way. */
export const hover = ((): number => {
  const [weight, disc, air] = [mass * g, 4 * Math.PI * 0.127 ** 2, 1.2];
  return Math.sqrt(weight ** 3 / (2 * air * disc)) / 0.5;
})();
const rolls = (share: number): number => share * mass * g * speed.ahead;
/** Watts for a robot of 2 kg at half a metre a second. Rounded estimates: see the note on the page. */
export const watts: Record<'wheels' | 'mecanum' | 'tracks' | 'legs' | 'drone', { still: number; moving: number }> = {
  wheels: { still: 0, moving: rolls(0.2) },
  mecanum: { still: 0, moving: rolls(0.3) },
  tracks: { still: 0, moving: rolls(0.5) },
  // Spot's battery and running time give 11 watts for each kilogram.
  legs: { still: 5 * mass, moving: 11 * mass },
  drone: { still: hover, moving: hover },
};
export type Eater = keyof typeof watts;
/** The computer, the camera and the radio, which every base has to feed as well. */
export const brain = 5;
/** Hours on one battery when it moves for a part (0 to 1) of the time. */
export const hours = (kind: Eater, wattHours: number, moves: number): number => wattHours / (brain + watts[kind].moving * moves + watts[kind].still * (1 - moves));

// ---------------------------------------------------------------- Propellers and thrusters

type V3 = readonly [number, number, number];
export interface Thruster {
  /** Where it is, and which way it pushes. x is ahead, y is left, z is up. */
  at: V3;
  push: V3;
  /** A propeller also turns its body the other way around its own axis. 1 or -1. */
  twist?: number;
}
export const freedoms = ['ahead', 'side', 'up', 'roll', 'pitch', 'yaw'] as const;
export type Freedom = (typeof freedoms)[number];
const c45 = Math.SQRT1_2;
const slanted: Thruster[] = [
  { at: [0.6, 0.45, 0], push: [c45, -c45, 0] },
  { at: [0.6, -0.45, 0], push: [c45, c45, 0] },
  { at: [-0.6, 0.45, 0], push: [c45, c45, 0] },
  { at: [-0.6, -0.45, 0], push: [c45, -c45, 0] },
];
const upward = (x: number, y: number, twist?: number): Thruster => ({ at: [x, y, 0], push: [0, 0, 1], twist });
export const layouts: Record<'three' | 'six' | 'eight' | 'drone', Thruster[]> = {
  three: [{ at: [-0.6, 0.45, 0], push: [1, 0, 0] }, { at: [-0.6, -0.45, 0], push: [1, 0, 0] }, upward(0, 0)],
  six: [...slanted, upward(0, 0.45), upward(0, -0.45)],
  eight: [...slanted, upward(0.35, 0.45), upward(0.35, -0.45), upward(-0.35, 0.45), upward(-0.35, -0.45)],
  drone: [upward(0.6, 0.6, 1), upward(0.6, -0.6, -1), upward(-0.6, 0.6, -1), upward(-0.6, -0.6, 1)],
};
export type Layout = keyof typeof layouts;
/** What one thruster does to the whole robot: three pushes and three turns, in the order of `freedoms`. */
export function effect({ at: [x, y, z], push: [u, v, w], twist = 0 }: Thruster): number[] {
  // Nose up is a turn to the "wrong" side around y, so its sign is flipped to make up positive.
  return [u, v, w, y * w - z * v, -(z * u - x * w), x * v - y * u + 0.2 * twist];
}
/**
 * How hard each thruster pushes (-1 to 1) for exactly one movement and nothing else. Undefined when it can't be done.
 * Solves B u = wish with the smallest u: least squares by Gaussian elimination on B Bᵀ, a little stiffened, then a check.
 */
export function mix(layout: Layout, wish: Freedom): number[] | undefined {
  const B = layouts[layout].map(effect);
  const goal = freedoms.map((f) => (f === wish ? 1 : 0));
  const n = freedoms.length;
  const m = goal.map((q, i) => [...goal.map((_, j) => B.reduce((sum, col) => sum + col[i]! * col[j]!, 0) + (i === j ? 1e-9 : 0)), q]);
  for (let i = 0; i < n; i++) {
    const best = m.reduce((top, row, r) => (r >= i && Math.abs(row[i]!) > Math.abs(m[top]![i]!) ? r : top), i);
    [m[i], m[best]] = [m[best]!, m[i]!];
    for (let r = 0; r < n; r++) {
      if (r === i) continue;
      const f = m[r]![i]! / m[i]![i]!;
      for (let k = i; k <= n; k++) m[r]![k]! -= f * m[i]![k]!;
    }
  }
  const lambda = m.map((row, i) => row[n]! / row[i]!);
  const u = B.map((col) => col.reduce((sum, q, i) => sum + q * lambda[i]!, 0));
  const got = goal.map((_, i) => B.reduce((sum, col, j) => sum + col[i]! * u[j]!, 0));
  if (got.some((q, i) => Math.abs(q - goal[i]!) > 1e-3)) return undefined;
  const top = Math.max(...u.map(Math.abs));
  return u.map((q) => q / top);
}

// ---------------------------------------------------------------- Which base for which job

export type BaseKey = 'two' | 'car' | 'four' | 'mecanum' | 'tracks' | 'legs' | 'drone' | 'thrusters';
export const grounds = ['smooth', 'home', 'rough', 'soft', 'stairs', 'air', 'water'] as const;
export type Ground = (typeof grounds)[number];
export interface Base {
  name: string;
  /** Where it works. */
  on: readonly Ground[];
  spot: boolean;
  slides: boolean;
  /** Hours on one charge that are normal, and the load it can carry, as part of its own weight. */
  hours: number;
  load: number;
  /** 1 is the easiest to build and to repair. The simplest base that passes wins. */
  effort: number;
}
/** Rough figures for a robot that one person can lift. They sort the bases, they don't replace a data sheet. */
export const bases: Record<BaseKey, Base> = {
  two: { name: 'Two wheels and a caster', on: ['smooth', 'home'], spot: true, slides: false, hours: 6, load: 1, effort: 1 },
  four: { name: 'Four fixed wheels', on: ['smooth', 'home', 'rough'], spot: true, slides: false, hours: 4, load: 1.5, effort: 2 },
  car: { name: 'Car steering', on: ['smooth', 'home', 'rough'], spot: false, slides: false, hours: 6, load: 1.5, effort: 3 },
  mecanum: { name: 'Mecanum wheels', on: ['smooth'], spot: true, slides: true, hours: 4, load: 1, effort: 4 },
  tracks: { name: 'Tracks', on: ['smooth', 'home', 'rough', 'soft', 'stairs'], spot: true, slides: false, hours: 3, load: 1.5, effort: 5 },
  thrusters: { name: 'Thrusters', on: ['water'], spot: true, slides: true, hours: 2, load: 0.3, effort: 6 },
  drone: { name: 'Propellers', on: ['air'], spot: true, slides: true, hours: 0.4, load: 0.3, effort: 7 },
  legs: { name: 'Legs', on: ['smooth', 'home', 'rough', 'stairs'], spot: true, slides: true, hours: 1.5, load: 0.4, effort: 8 },
};
export interface Job {
  ground: Ground;
  /** No room to turn, or it has to keep looking at one thing: it must go sideways. */
  slides: boolean;
  /** No room for the bend of a car. */
  tight: boolean;
  hours: number;
  /** As part of its own weight. */
  load: number;
}
/** The first promise that this base breaks, or undefined when it fits. */
export function breaks(b: Base, job: Job): 'ground' | 'slides' | 'tight' | 'hours' | 'load' | undefined {
  if (!b.on.includes(job.ground)) return 'ground';
  if (job.slides && !b.slides) return 'slides';
  if (job.tight && !b.spot) return 'tight';
  if (b.load < job.load) return 'load';
  if (b.hours < job.hours) return 'hours';
  return undefined;
}
/** Every base that passes, the simplest first. */
export const fitting = (job: Job): BaseKey[] => (Object.keys(bases) as BaseKey[]).filter((k) => !breaks(bases[k], job)).sort((a, b) => bases[a].effort - bases[b].effort);

// ---------------------------------------------------------------- A few lines of code

/** Centimetres between the two wheels of the robot that the reader programs. */
export const between = 30;
export interface Order {
  left: number;
  right: number;
  seconds: number;
  /** Line of the program, counting from 1. */
  line: number;
}
const limit = { orders: 400, seconds: 180 } as const;
/** Reads the small part of Python that the page uses: wheels(left, right, seconds), for … in range(n), and comments. */
export function read(program: string): { orders: Order[]; error?: undefined } | { orders: []; error: string } {
  type Line = { indent: number; text: string; line: number };
  const lines: Line[] = program
    .split('\n')
    .map((raw, i) => ({ indent: raw.replace(/\t/g, '    ').search(/\S|$/), text: raw.replace(/#.*/, '').trim(), line: i + 1 }))
    .filter((l) => l.text);
  const wrong = (l: Line, why: string) => new Error(`Line ${l.line}: ${why}`);
  const run = (from: number, to: number, indent: number): Order[] => {
    const out: Order[] = [];
    for (let i = from; i < to; i++) {
      const l = lines[i]!;
      if (l.indent !== indent) throw wrong(l, 'the spaces at its start don\'t fit the line above.');
      const loop = /^for\s+\w+\s+in\s+range\(\s*(\d+)\s*\)\s*:$/.exec(l.text);
      if (loop) {
        let end = i + 1;
        while (end < to && lines[end]!.indent > indent) end++;
        if (end === i + 1) throw wrong(l, 'put four spaces before the lines that should repeat.');
        const inside = run(i + 1, end, lines[i + 1]!.indent);
        const times = Number(loop[1]);
        if (inside.length * times > limit.orders) throw wrong(l, 'that is a very long trip. Try fewer turns.');
        for (let k = 0; k < times; k++) out.push(...inside);
        i = end - 1;
        continue;
      }
      if (/^for\b/.test(l.text)) throw wrong(l, 'write it like this: for side in range(4):');
      const call = /^wheels\(([^()]*)\)$/.exec(l.text);
      if (!call) throw wrong(l, 'I only know wheels(left, right, seconds) and for side in range(4):');
      const values = call[1]!.split(',').map((v) => v.trim());
      if (values.length !== 3 || !values.every((v) => /^-?(\d+\.?\d*|\.\d+)$/.test(v))) throw wrong(l, 'wheels needs three numbers: left, right and seconds.');
      const [left, right, seconds] = values.map(Number) as [number, number, number];
      if (seconds < 0) throw wrong(l, 'the seconds can\'t be below zero.');
      if (Math.max(Math.abs(left), Math.abs(right)) > 50) throw wrong(l, 'this robot drives 50 cm a second at most.');
      out.push({ left, right, seconds, line: l.line });
    }
    return out;
  };
  try {
    if (!lines.length) throw new Error('Write a first line, for example wheels(20, 20, 3)');
    const orders = run(0, lines.length, lines[0]!.indent);
    if (orders.reduce((sum, o) => sum + o.seconds, 0) > limit.seconds) throw new Error('That trip takes more than three minutes. Make it shorter.');
    return { orders };
  } catch (e) {
    return { orders: [], error: (e as Error).message };
  }
}
/** The trip of the program, in centimetres, with a pose every 1/20 of a second, just like the Python script on the page. */
export function follow(orders: readonly Order[]): (Pose & { line: number })[] {
  const dt = 1 / 20;
  let p: Pose = { x: 0, y: 0, a: 0 };
  const out = [{ ...p, line: orders[0]?.line ?? 0 }];
  for (const o of orders) {
    const m: Move = { ahead: (o.left + o.right) / 2, left: 0, turn: (o.right - o.left) / between };
    for (let i = 0; i < Math.round(o.seconds / dt); i++) {
      p = step(p, m, dt);
      out.push({ ...p, line: o.line });
    }
  }
  return out;
}

// ---------------------------------------------------------------- Parking by hand

const room = { w: 3, h: 1.7 } as const;
const gap = { x: 1.95, size: 0.8, deep: 0.42 } as const;
/** A room with shelves along its upper wall, and a gap between them. The walls are obstacles too. */
export const parking: { room: { w: number; h: number }; gap: { x: number; size: number; deep: number }; shelves: (Rect & { shelf: boolean })[] } = {
  room,
  gap,
  shelves: [
    { x0: 0, y0: room.h - gap.deep, x1: gap.x - gap.size / 2, y1: room.h, shelf: true },
    { x0: gap.x + gap.size / 2, y0: room.h - gap.deep, x1: room.w, y1: room.h, shelf: true },
    { x0: -1, y0: room.h, x1: room.w + 1, y1: room.h + 1, shelf: false },
    { x0: -1, y0: -1, x1: room.w + 1, y1: 0, shelf: false },
    { x0: -1, y0: -1, x1: 0, y1: room.h + 1, shelf: false },
    { x0: room.w, y0: -1, x1: room.w + 1, y1: room.h + 1, shelf: false },
  ],
};
/** Parked: the whole body is behind the front of the shelves, and it looks to the right. */
export const inGap = (p: Pose): boolean => Math.cos(p.a) > Math.cos(0.17) && Math.abs(p.x - gap.x) < gap.size / 2 && corners(p).every((q) => q.y > room.h - gap.deep - 0.01);
