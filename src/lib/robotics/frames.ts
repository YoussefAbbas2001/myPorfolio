/**
 * The numbers behind /learn/robotics/transformations: where something is, seen from somewhere else.
 * No DOM here, so it can be tested. The drawing is in frames-scene.ts (flat) and frames-3d.ts (in space).
 *
 * Every frame has x ahead, y to the left and z up, as in ROS. Angles are radians and turn to the left.
 * `apply(roomFromRobot, p)` takes a place that the robot has measured, and gives the same place as the room counts it.
 */
export interface Place {
  x: number;
  y: number;
}
export interface Pose extends Place {
  /** The heading, to the left from x. */
  a: number;
}
/** Nine numbers, row by row. */
export type M3 = readonly [number, number, number, number, number, number, number, number, number];
export type V3 = readonly [number, number, number];
/** Sixteen numbers, row by row. */
export type M4 = readonly number[];
/** w, x, y, z */
export type Quat = readonly [number, number, number, number];

export const rad = (deg: number): number => (deg * Math.PI) / 180;
export const deg = (r: number): number => (r * 180) / Math.PI;
/** The same direction, between −180° and 180°. */
export const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/* ---------------------------------------------------------------- flat: three by three */

export const pose3 = ({ x, y, a }: Pose): M3 => {
  const [c, s] = [Math.cos(a), Math.sin(a)];
  return [c, -s, x, s, c, y, 0, 0, 1];
};
/** a × b: first b, then a. */
export const mul3 = (a: M3, b: M3): M3 =>
  [0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => a[r * 3]! * b[c]! + a[r * 3 + 1]! * b[3 + c]! + a[r * 3 + 2]! * b[6 + c]!)) as unknown as M3;
export const chain3 = (...all: readonly M3[]): M3 => all.reduce(mul3);
export const apply3 = (m: M3, { x, y }: Place): Place => ({ x: m[0] * x + m[1] * y + m[2], y: m[3] * x + m[4] * y + m[5] });
/** The way back. The turn is mirrored along its diagonal, and the place is turned with it. */
export const inverse3 = (m: M3): M3 => {
  const [a, b, x, c, d, y] = m;
  return [a, c, -(a * x + c * y), b, d, -(b * x + d * y), 0, 0, 1];
};
export const poseOf = (m: M3): Pose => ({ x: m[2], y: m[5], a: Math.atan2(m[3], m[0]) });

/* ---------------------------------------------------------------- in space: four by four */

const cross = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
export const dot = (a: V3, b: V3): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const unit = (v: V3): V3 => {
  const l = Math.hypot(...v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
export const normalOf = (a: V3, b: V3, c: V3): V3 => unit(cross([b[0] - a[0], b[1] - a[1], b[2] - a[2]], [c[0] - a[0], c[1] - a[1], c[2] - a[2]]));

/** Roll around x, pitch around y, yaw around z, all of them in radians. Rz × Ry × Rx, as in ROS. */
export function turn4(roll: number, pitch: number, yaw: number, [x, y, z]: V3 = [0, 0, 0]): M4 {
  const [cr, sr, cp, sp, cy, sy] = [Math.cos(roll), Math.sin(roll), Math.cos(pitch), Math.sin(pitch), Math.cos(yaw), Math.sin(yaw)];
  return [
    cy * cp, cy * sp * sr - sy * cr, cy * sp * cr + sy * sr, x,
    sy * cp, sy * sp * sr + cy * cr, sy * sp * cr - cy * sr, y,
    -sp, cp * sr, cp * cr, z,
    0, 0, 0, 1,
  ];
}
/** A frame from its three arrows: the columns. */
export const axes4 = (x: V3, y: V3, z: V3, at: V3 = [0, 0, 0]): M4 => [x[0], y[0], z[0], at[0], x[1], y[1], z[1], at[1], x[2], y[2], z[2], at[2], 0, 0, 0, 1];
export const mul4 = (a: M4, b: M4): M4 => Array.from({ length: 16 }, (_, i) => [0, 1, 2, 3].reduce((sum, k) => sum + a[(i >> 2) * 4 + k]! * b[k * 4 + (i & 3)]!, 0));
export const chain4 = (...all: readonly M4[]): M4 => all.reduce(mul4);
export const apply4 = (m: M4, p: V3): V3 => [0, 4, 8].map((r) => m[r]! * p[0] + m[r + 1]! * p[1] + m[r + 2]! * p[2] + m[r + 3]!) as unknown as V3;
/** Directions turn, but they have no place that could move. */
export const direct4 = (m: M4, p: V3): V3 => [0, 4, 8].map((r) => m[r]! * p[0] + m[r + 1]! * p[1] + m[r + 2]! * p[2]) as unknown as V3;
export function inverse4(m: M4): M4 {
  const t: V3 = [m[3]!, m[7]!, m[11]!];
  const col = (i: number): V3 => [m[i]!, m[i + 4]!, m[i + 8]!];
  return [0, 1, 2].flatMap((i) => [...col(i), -dot(col(i), t)]).concat(0, 0, 0, 1);
}
/** Back to three angles. At a pitch of ±90° roll and yaw are the same turn, so roll is set to 0. */
export function anglesOf(m: M4): { roll: number; pitch: number; yaw: number; locked: boolean } {
  const pitch = Math.asin(Math.max(-1, Math.min(1, -m[8]!)));
  if (Math.abs(m[8]!) > 0.99999) return { roll: 0, pitch, yaw: Math.atan2(-m[1]!, m[5]!), locked: true };
  return { roll: Math.atan2(m[9]!, m[10]!), pitch, yaw: Math.atan2(m[4]!, m[0]!), locked: false };
}

/** A quarter of a circle is 90°, but the numbers use half of the angle. */
export const quatOn = (axis: V3, angle: number): Quat => {
  const [x, y, z] = unit(axis);
  const s = Math.sin(angle / 2);
  return [Math.cos(angle / 2), x * s, y * s, z * s];
};
export const quatMul = (a: Quat, b: Quat): Quat => [
  a[0] * b[0] - a[1] * b[1] - a[2] * b[2] - a[3] * b[3],
  a[0] * b[1] + a[1] * b[0] + a[2] * b[3] - a[3] * b[2],
  a[0] * b[2] - a[1] * b[3] + a[2] * b[0] + a[3] * b[1],
  a[0] * b[3] + a[1] * b[2] - a[2] * b[1] + a[3] * b[0],
];
export const quatFrom = (roll: number, pitch: number, yaw: number): Quat => quatMul(quatOn([0, 0, 1], yaw), quatMul(quatOn([0, 1, 0], pitch), quatOn([1, 0, 0], roll)));
export function quatTurn([w, x, y, z]: Quat, at: V3 = [0, 0, 0]): M4 {
  return [
    1 - 2 * (y * y + z * z), 2 * (x * y - w * z), 2 * (x * z + w * y), at[0],
    2 * (x * y + w * z), 1 - 2 * (x * x + z * z), 2 * (y * z - w * x), at[1],
    2 * (x * z - w * y), 2 * (y * z + w * x), 1 - 2 * (x * x + y * y), at[2],
    0, 0, 0, 1,
  ];
}

/* ---------------------------------------------------------------- habits: which letter points where */

export const habits = {
  body: { name: 'ROS body', x: 'ahead', y: 'left', z: 'up', from: (a: number, l: number, u: number): V3 => [a, l, u], axes: [[1, 0, 0], [0, 1, 0], [0, 0, 1]] },
  camera: { name: 'Camera', x: 'right', y: 'down', z: 'ahead', from: (a: number, l: number, u: number): V3 => [-l, -u, a], axes: [[0, -1, 0], [0, 0, -1], [1, 0, 0]] },
  pilot: { name: 'Drone and diver', x: 'ahead', y: 'right', z: 'down', from: (a: number, l: number, u: number): V3 => [a, -l, -u], axes: [[1, 0, 0], [0, -1, 0], [0, 0, -1]] },
} as const satisfies Record<string, { name: string; x: string; y: string; z: string; from: (a: number, l: number, u: number) => V3; axes: readonly [V3, V3, V3] }>;
export type Habit = keyof typeof habits;
/** East, north, up to north, east, down, and back: the same swap both times. */
export const enuNed = ([a, b, c]: V3): V3 => [b, a, -c];

/* ---------------------------------------------------------------- the tree */

export interface Link {
  name: string;
  /** Without one, it is the root. */
  parent?: string;
  /** Takes places of this frame to its parent. */
  t: M3;
}
export function pathUp(tree: readonly Link[], name: string): Link[] {
  const way: Link[] = [];
  for (let l = tree.find((x) => x.name === name); l; l = tree.find((x) => x.name === l!.parent)) {
    if (way.includes(l)) throw new Error(`"${name}" goes round in a circle`);
    way.push(l);
  }
  return way;
}
export const inRoot = (tree: readonly Link[], name: string): M3 => pathUp(tree, name).reduceRight<M3>((m, l) => (l.parent ? mul3(m, l.t) : m), [1, 0, 0, 0, 1, 0, 0, 0, 1]);
/** Takes places of `from` to `to`, up to the shared root and down again. */
export const between = (tree: readonly Link[], to: string, from: string): M3 => mul3(inverse3(inRoot(tree, to)), inRoot(tree, from));
/** Everything that hangs below a frame, and so moves with it. */
export const below = (tree: readonly Link[], name: string): string[] => tree.filter((l) => l.name !== name && pathUp(tree, l.name).some((x) => x.name === name)).map((l) => l.name);

/** What is wrong with a set of parents, in words. Empty when it is a tree. `names[0]` must be the root. */
export function treeTrouble(parents: Readonly<Record<string, string>>, names: readonly string[]): string {
  for (const n of names.slice(1)) {
    if (!parents[n]) return `${n} has no parent yet, so nobody knows where it is.`;
    const seen = [n];
    let at = n;
    while (parents[at] && at !== names[0]) {
      at = parents[at]!;
      if (seen.includes(at)) return `${[...seen.slice(seen.indexOf(at)), at].join(' → ')} goes round in a circle.`;
      seen.push(at);
    }
  }
  return '';
}

/* ---------------------------------------------------------------- what small mistakes cost */

/** A sensor that is mounted wrong by an angle misses by this much, at a distance. */
export const missBy = (degrees: number, distance: number): number => 2 * distance * Math.sin(rad(Math.abs(degrees)) / 2);
/** The middle of some headings, over their arrows. Adding degrees goes wrong at the seam between 359° and 0°. */
export const middleOf = (headings: readonly number[]): number => Math.atan2(headings.reduce((s, a) => s + Math.sin(a), 0), headings.reduce((s, a) => s + Math.cos(a), 0));

/* ---------------------------------------------------------------- a room and a laser, to calibrate the mount */

export const laserRoom = { w: 5, h: 3.4 } as const;
/** Walls and a box, as lines from (x1, y1) to (x2, y2). */
export const laserWalls: readonly (readonly [number, number, number, number])[] = [
  [0, 0, 5, 0], [5, 0, 5, 3.4], [5, 3.4, 0, 3.4], [0, 3.4, 0, 0],
  [3.5, 2.2, 4.2, 2.2], [4.2, 2.2, 4.2, 2.8], [4.2, 2.8, 3.5, 2.8], [3.5, 2.8, 3.5, 2.2],
];
/** How the laser really sits on the robot. */
export const laserTrue: Pose = { x: 0.18, y: 0.06, a: rad(14) };
/** Three stops of the robot in the room. */
export const laserStops: readonly Pose[] = [{ x: 1.1, y: 1, a: 0 }, { x: 2.5, y: 1.2, a: rad(100) }, { x: 1.7, y: 2.3, a: rad(215) }];
/** What the laser measures at a stop, in its own frame. */
export function laserScan(at: Pose, mount: Pose = laserTrue, rays = 90): Place[] {
  const o = poseOf(mul3(pose3(at), pose3(mount)));
  return Array.from({ length: rays }, (_, i) => {
    const own = (i / rays) * Math.PI * 2;
    const [dx, dy] = [Math.cos(o.a + own), Math.sin(o.a + own)];
    let d = Infinity;
    for (const [x1, y1, x2, y2] of laserWalls) {
      const [ex, ey] = [x2 - x1, y2 - y1];
      const det = ex * dy - ey * dx;
      if (Math.abs(det) < 1e-9) continue;
      const along = (ex * (y1 - o.y) - ey * (x1 - o.x)) / det;
      const part = (dx * (y1 - o.y) - dy * (x1 - o.x)) / det;
      if (along > 0 && part >= -1e-9 && part <= 1 + 1e-9) d = Math.min(d, along);
    }
    return { x: Math.cos(own) * d, y: Math.sin(own) * d };
  });
}
/** How far the dots are from the nearest wall on average, in metres. */
export function wallGap(points: readonly Place[]): number {
  const far = (p: Place) =>
    Math.min(...laserWalls.map(([x1, y1, x2, y2]) => {
      const [ex, ey] = [x2 - x1, y2 - y1];
      const u = Math.max(0, Math.min(1, ((p.x - x1) * ex + (p.y - y1) * ey) / (ex * ex + ey * ey)));
      return Math.hypot(p.x - x1 - ex * u, p.y - y1 - ey * u);
    }));
  return points.reduce((s, p) => s + far(p), 0) / points.length;
}

/* ---------------------------------------------------------------- exercises with fresh numbers */

export type Drill = 'shift' | 'turn' | 'both' | 'back' | 'chain';
export interface Exercise {
  robot: Pose;
  /** Only in a chain: how the camera sits on the robot. */
  camera?: Pose;
  given: Place;
  answer: Place;
  steps: string[];
}
const say = (v: number): string => String(Math.round(v * 100) / 100 || 0).replace('-', '−');
const pair = (p: Place): string => `(${say(p.x)}, ${say(p.y)})`;
/** Whole metres and quarter turns, so that nobody needs a calculator. */
export function exercise(kind: Drill, random: () => number = Math.random): Exercise {
  const pick = <T>(list: readonly T[]): T => list[Math.floor(random() * list.length)]!;
  const quarter = kind === 'shift' ? 0 : pick([1, 2, 3]);
  const robot: Pose = { x: kind === 'turn' ? 0 : pick([1, 2, 3]), y: kind === 'turn' ? 0 : pick([1, 2]), a: (quarter * Math.PI) / 2 };
  const own: Place = { x: pick([1, 2, 3]), y: pick([-2, -1, 1, 2]) };
  const spin = (p: Place, q: number): Place => [p, { x: -p.y, y: p.x }, { x: -p.x, y: -p.y }, { x: p.y, y: -p.x }][q]!;
  const words = ['', 'A quarter turn left makes (a, l) into (−l, a)', 'Half a turn makes (a, l) into (−a, −l)', 'Three quarter turns left make (a, l) into (l, −a)'];
  const room = apply3(pose3(robot), own);
  const clean = (p: Place): Place => ({ x: Math.round(p.x) || 0, y: Math.round(p.y) || 0 });
  if (kind === 'back') {
    const gap = { x: room.x - robot.x, y: room.y - robot.y };
    return { robot, given: clean(room), answer: own, steps: [`First take the place away: ${pair(clean(room))} − ${pair(robot)} = ${pair(clean(gap))}.`, `Then turn back by ${quarter * 90}°, which is the same as ${360 - quarter * 90}° to the left: ${pair(own)}.`] };
  }
  if (kind === 'chain') {
    const q = pick([0, 1, 3]);
    const camera: Pose = { x: 1, y: 0, a: (q * Math.PI) / 2 };
    const onRobot = clean(apply3(pose3(camera), own));
    const inRoom = clean(apply3(pose3(robot), onRobot));
    return { robot, camera, given: own, answer: inRoom, steps: [`Camera to robot: turn by ${q * 90}°, which gives ${pair(spin(own, q))}. Then add (1, 0): ${pair(onRobot)}.`, `Robot to room: turn by ${quarter * 90}°, which gives ${pair(spin(onRobot, quarter))}. Then add ${pair(robot)}: ${pair(inRoom)}.`] };
  }
  const turned = spin(own, quarter);
  const steps: string[] = [];
  if (quarter) steps.push(`${words[quarter]}: ${pair(own)} becomes ${pair(turned)}.`);
  if (kind !== 'turn') steps.push(`Add the place of the robot: ${pair(turned)} + ${pair(robot)} = ${pair(clean(room))}.`);
  return { robot, given: own, answer: clean(room), steps };
}
