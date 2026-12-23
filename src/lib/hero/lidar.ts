/**
 * A tiny 2D LiDAR: walls, round obstacles and the first thing a ray hits.
 * Drives the scan behind the home page photo. Pure maths, no DOM, so it can be tested.
 */
export interface Point {
  x: number;
  y: number;
}
export interface Wall {
  a: Point;
  b: Point;
}
export interface Disc extends Point {
  r: number;
}
export interface Room {
  walls: Wall[];
  discs: Disc[];
}
export interface Rect {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

/** Distance along a ray to a wall, or null when it misses. (dx, dy) must have length 1. */
export function hitWall(o: Point, dx: number, dy: number, { a, b }: Wall): number | null {
  const ex = b.x - a.x;
  const ey = b.y - a.y;
  const det = dx * ey - dy * ex;
  if (Math.abs(det) < 1e-9) return null;
  const t = ((a.x - o.x) * ey - (a.y - o.y) * ex) / det;
  const u = ((a.x - o.x) * dy - (a.y - o.y) * dx) / det;
  return t > 0 && u >= 0 && u <= 1 ? t : null;
}

/** Distance along a ray to the near side of a disc, or null when it misses or starts inside it. */
export function hitDisc(o: Point, dx: number, dy: number, d: Disc): number | null {
  const fx = d.x - o.x;
  const fy = d.y - o.y;
  const along = fx * dx + fy * dy;
  const off2 = fx * fx + fy * fy - along * along;
  if (along <= 0 || off2 > d.r * d.r) return null;
  const t = along - Math.sqrt(d.r * d.r - off2);
  return t > 0 ? t : null;
}

/** The first point a ray at `angle` hits, or null when it leaves the room through a gap. */
export function cast(o: Point, angle: number, room: Room): Point | null {
  const dx = Math.cos(angle);
  const dy = Math.sin(angle);
  let best = Infinity;
  for (const w of room.walls) best = Math.min(best, hitWall(o, dx, dy, w) ?? Infinity);
  for (const d of room.discs) best = Math.min(best, hitDisc(o, dx, dy, d) ?? Infinity);
  return best === Infinity ? null : { x: o.x + dx * best, y: o.y + dy * best };
}

const line = (...points: [number, number][]): Wall[] =>
  points.slice(1).map(([x, y], i) => ({ a: { x: points[i]![0], y: points[i]![1] }, b: { x, y } }));

/**
 * A floor plan that fits a w × h area: outer walls with doorways, an alcove, two partitions and a few pillars.
 * Everything stands towards the sides, so the middle stays clear for the text.
 */
export function buildRoom(w: number, h: number): Room {
  const x = (f: number) => f * w;
  const y = (f: number) => f * h;
  const walls = [
    ...line([x(0.36), y(0.03)], [x(0.05), y(0.03)], [x(0.05), y(0.3)], [x(0.015), y(0.3)], [x(0.015), y(0.52)], [x(0.05), y(0.52)], [x(0.05), y(0.7)]),
    ...line([x(0.05), y(0.82)], [x(0.05), y(0.97)], [x(0.4), y(0.97)]),
    ...line([x(0.6), y(0.97)], [x(0.97), y(0.97)], [x(0.97), y(0.62)]),
    ...line([x(0.97), y(0.48)], [x(0.97), y(0.03)], [x(0.64), y(0.03)]),
    ...line([x(0.05), y(0.6)], [x(0.15), y(0.6)]),
    ...line([x(0.97), y(0.36)], [x(0.88), y(0.36)], [x(0.88), y(0.24)]),
  ];
  const r = Math.min(w, h);
  const discs = w < 900 ? [] : [
    { x: x(0.16), y: y(0.26), r: r * 0.022 },
    { x: x(0.19), y: y(0.44), r: r * 0.014 },
    { x: x(0.79), y: y(0.16), r: r * 0.018 },
    { x: x(0.86), y: y(0.8), r: r * 0.026 },
  ];
  return { walls, discs };
}

export const inside = (p: Point, r: Rect) => p.x > r.left && p.x < r.right && p.y > r.top && p.y < r.bottom;

/** The ellipse a robot drives: its centre and its two radii. */
export interface Lap {
  x: number;
  y: number;
  rx: number;
  ry: number;
}

/** Room the robot and its brackets need around the path. */
const CLEARANCE = 28;

/** The robot's lap on the right side of the room. If text is in the way, the lap shrinks to fit above it, or is dropped. */
export function planLap(w: number, h: number, avoid: Rect[]): Lap | null {
  const lap = { x: w * 0.815, y: h * 0.5, rx: w * 0.045, ry: h * 0.17 };
  const blocking = avoid.filter(
    (r) =>
      r.left < lap.x + lap.rx + CLEARANCE &&
      r.right > lap.x - lap.rx - CLEARANCE &&
      r.top < lap.y + lap.ry + CLEARANCE &&
      r.bottom > lap.y - lap.ry - CLEARANCE,
  );
  if (!blocking.length) return lap;
  const top = h * 0.18 + CLEARANCE; // just under the obstacle in that corner
  const bottom = Math.min(...blocking.map((r) => r.top)) - CLEARANCE;
  const ry = (bottom - top) / 2;
  return ry < 40 ? null : { ...lap, y: top + ry, ry };
}

/** Where the robot is at `t` seconds; one lap takes 26 s. */
export function patrol(t: number, lap: Lap): Point {
  const a = (t / 26) * Math.PI * 2;
  return { x: lap.x + lap.rx * Math.sin(a), y: lap.y + lap.ry * Math.cos(a) };
}
