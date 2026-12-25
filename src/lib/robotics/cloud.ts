/**
 * The robot on the front page: a mobile manipulator made of points, like a scan from a depth sensor.
 * Every point belongs to a part, and every part stands for a module. x is forward, y is left, z is up, in metres.
 * No DOM here, so it can be tested.
 */
import { robotParts, type RobotPart } from './outline.ts';

export type Vec = [number, number, number];

/** The same "random" numbers every time, so the robot never changes between visits. */
export function mulberry(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export interface Cloud {
  /** x, y, z of each point, one after another. */
  position: Float32Array;
  /** Which way the surface faces at each point. */
  normal: Float32Array;
  /** Index into robotParts. */
  part: Uint8Array;
  count: number;
  /** The middle of each part, for the line that points at it. */
  centre: Record<RobotPart, Vec>;
}

/** Where the parts of the network meet: computer to each of the others. */
export const links: [Vec, Vec][] = (
  [
    [0.32, 0, 0.42],
    [-0.36, 0, 1.0],
    [0.1, 0, 0.46],
    [0.12, 0.1, 0.27],
    [-0.24, 0, 0.27],
  ] as Vec[]
).map((to) => [[-0.17, 0, 0.44], to]);

/** Shoulder, elbow and wrist of the arm. */
export const joints: Vec[] = [
  [0.08, 0, 0.47],
  [0.2, 0, 0.88],
  [0.56, 0, 0.74],
];

export function buildRobot(density = 1): Cloud {
  const rnd = mulberry(7);
  const p: number[] = [];
  const nrm: number[] = [];
  const part: number[] = [];
  let current = 0;
  const add = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => {
    p.push(x, y, z);
    nrm.push(nx, ny, nz);
    part.push(current);
  };
  const many = (n: number, f: () => void) => {
    for (let i = 0; i < n * density; i++) f();
  };

  /** A box: some points on its faces and more on its edges, which is what makes a shape readable. */
  const box = ([cx, cy, cz]: Vec, [sx, sy, sz]: Vec, faces: number, edges: number) => {
    const half = [sx / 2, sy / 2, sz / 2] as const;
    const areas = [sy * sz, sx * sz, sx * sy] as const;
    const total = areas[0] + areas[1] + areas[2];
    many(faces, () => {
      let r = rnd() * total;
      const axis = r < areas[0] ? 0 : (r -= areas[0]) < areas[1] ? 1 : 2;
      const side = rnd() < 0.5 ? -1 : 1;
      const v = half.map((k, i) => (i === axis ? side * k : (rnd() * 2 - 1) * k));
      const n = [0, 0, 0];
      n[axis] = side;
      add(cx + v[0]!, cy + v[1]!, cz + v[2]!, n[0]!, n[1]!, n[2]!);
    });
    const length = sx + sy + sz;
    many(edges, () => {
      const r = rnd() * length;
      const axis = r < sx ? 0 : r < sx + sy ? 1 : 2;
      const sign = [0, 1, 2].map(() => (rnd() < 0.5 ? -1 : 1));
      const v = half.map((k, i) => (i === axis ? (rnd() * 2 - 1) * k : sign[i]! * k));
      const n = sign.map((q, i) => (i === axis ? 0 : q * Math.SQRT1_2));
      add(cx + v[0]!, cy + v[1]!, cz + v[2]!, n[0]!, n[1]!, n[2]!);
    });
  };

  /** A cylinder between two points: rings at the ends, and a lighter side. */
  const tube = (a: Vec, b: Vec, r: number, side: number, rings: number) => {
    const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as Vec;
    const len = Math.hypot(...d);
    const w = d.map((q) => q / len) as Vec;
    const ref: Vec = Math.abs(w[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0];
    const cross = (m: Vec, k: Vec): Vec => [m[1] * k[2] - m[2] * k[1], m[2] * k[0] - m[0] * k[2], m[0] * k[1] - m[1] * k[0]];
    const u0 = cross(w, ref);
    const ul = Math.hypot(...u0);
    const u = u0.map((q) => q / ul) as Vec;
    const v = cross(w, u);
    const at = (s: number, ang: number, rr: number) => {
      const n = u.map((q, i) => q * Math.cos(ang) + v[i]! * Math.sin(ang)) as Vec;
      add(a[0] + d[0] * s + n[0] * rr, a[1] + d[1] * s + n[1] * rr, a[2] + d[2] * s + n[2] * rr, ...n);
    };
    many(side, () => at(rnd(), rnd() * Math.PI * 2, r));
    many(rings, () => at(rnd() < 0.5 ? 0 : 1, rnd() * Math.PI * 2, r));
  };
  const is = (name: RobotPart) => (current = robotParts.indexOf(name));

  is('robot');
  box([0, 0, 0.24], [0.92, 0.54, 0.17], 700, 900);
  box([0, 0, 0.345], [0.8, 0.48, 0.015], 260, 480);
  tube([-0.36, 0, 0.35], [-0.36, 0, 0.99], 0.016, 230, 20);
  is('wheels');
  for (const x of [-0.29, 0.29]) {
    for (const y of [-0.33, 0.33]) {
      tube([x, y - 0.045, 0.14], [x, y + 0.045, 0.14], 0.14, 190, 330);
      tube([x, y - 0.045, 0.14], [x, y + 0.045, 0.14], 0.055, 10, 90);
    }
  }
  is('battery');
  box([-0.24, 0, 0.24], [0.26, 0.3, 0.1], 260, 420);
  is('board');
  box([0.12, 0.06, 0.225], [0.3, 0.32, 0.008], 300, 420);
  is('chip');
  box([0.12, 0.1, 0.245], [0.08, 0.08, 0.02], 110, 170);
  is('computer');
  box([-0.17, 0, 0.41], [0.24, 0.22, 0.1], 190, 420);
  for (let i = -3; i <= 3; i++) box([-0.17, i * 0.03, 0.468], [0.2, 0.004, 0.016], 6, 34);
  is('lidar');
  tube([0.34, 0, 0.352], [0.34, 0, 0.39], 0.06, 130, 170);
  tube([0.34, 0, 0.395], [0.34, 0, 0.44], 0.068, 190, 260);
  is('camera');
  box([-0.35, 0, 1.02], [0.06, 0.3, 0.07], 230, 460);
  for (const y of [-0.1, 0.1]) {
    tube([-0.318, y, 1.02], [-0.285, y, 1.02], 0.026, 60, 130);
    tube([-0.3, y, 1.02], [-0.285, y, 1.02], 0.012, 10, 50);
  }
  is('arm');
  const [shoulder, elbow, wrist] = joints as [Vec, Vec, Vec];
  tube([0.08, 0, 0.352], [0.08, 0, 0.43], 0.075, 170, 240);
  for (const [j, r] of [[shoulder, 0.06], [elbow, 0.05], [wrist, 0.038]] as const) tube([j[0], -0.065, j[2]], [j[0], 0.065, j[2]], r, 90, 190);
  tube(shoulder, elbow, 0.034, 330, 40);
  tube(elbow, wrist, 0.028, 300, 40);
  box([0.6, 0, 0.7], [0.05, 0.13, 0.025], 30, 110);
  for (const y of [-0.055, 0.055]) box([0.64, y, 0.655], [0.03, 0.014, 0.1], 24, 100);
  is('network');
  for (const [a, b] of links) many(70, () => {
    const s = rnd();
    add(a[0] + (b[0] - a[0]) * s, a[1] + (b[1] - a[1]) * s, a[2] + (b[2] - a[2]) * s, 0, 0, 0);
  });

  const count = part.length;
  const centre = Object.fromEntries(
    robotParts.map((name, index) => {
      const sum = [0, 0, 0];
      let k = 0;
      for (let i = 0; i < count; i++) {
        if (part[i] !== index) continue;
        k++;
        for (let j = 0; j < 3; j++) sum[j]! += p[i * 3 + j]!;
      }
      return [name, sum.map((q) => q / k) as Vec];
    }),
  ) as Record<RobotPart, Vec>;
  // The middle of the four wheels is inside the body, so point at the front left one.
  centre.wheels = [0.29, 0.375, 0.14];
  // The middle of the arm is empty air, so point at its elbow. The network meets at the computer.
  centre.arm = elbow;
  centre.network = links[0]![0];
  return { position: Float32Array.from(p), normal: Float32Array.from(nrm), part: Uint8Array.from(part), count, centre };
}

export interface View {
  yaw: number;
  pitch: number;
  /** Pixels per metre at the robot's centre. */
  scale: number;
  cx: number;
  cy: number;
}
const MIDDLE = 0.5;
const EYE = 4.2;

/** Turn a point into screen coordinates. The last number is how close it is: more than 1 is nearer than the centre. */
export function project([x, y, z]: Vec, v: View): Vec {
  const [cy, sy, cp, sp] = [Math.cos(v.yaw), Math.sin(v.yaw), Math.cos(v.pitch), Math.sin(v.pitch)];
  const right = x * sy - y * cy;
  const away = x * cy + y * sy;
  const up = z - MIDDLE;
  const near = -away * cp + up * sp;
  const k = EYE / (EYE - near);
  return [v.cx + right * v.scale * k, v.cy - (up * cp + away * sp) * v.scale * k, k];
}
