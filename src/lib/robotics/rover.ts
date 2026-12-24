/**
 * The small two-wheeled robot of the "Start here" topics: what it sees, what it decides and how it moves.
 * Seen from above, in metres and seconds. Angles are in radians, 0 points to the right and y grows downwards.
 * No DOM here, so it can be tested. The drawing is in rover-scene.ts.
 */
import { random } from './filters.ts';

export interface Box {
  /** The middle of a square box, and the length of its side. */
  x: number;
  y: number;
  size: number;
}
export interface Room {
  w: number;
  h: number;
  boxes: Box[];
}
export interface Point {
  x: number;
  y: number;
}
export interface Pose extends Point {
  a: number;
}
/** One ray of the eye: its direction in the room, and how far it got. */
export interface Ray {
  a: number;
  d: number;
}

export const body = { radius: 0.17, sight: 0.95, turnRate: 4.5 } as const;
const wrap = (a: number): number => Math.atan2(Math.sin(a), Math.cos(a));

/** Distance to the first thing in one direction, never more than `max`. */
export function cast({ w, h, boxes }: Room, { x, y }: Point, a: number, max: number): number {
  const [dx, dy] = [Math.cos(a), Math.sin(a)];
  let near = max;
  if (dx) near = Math.min(near, ((dx > 0 ? w : 0) - x) / dx);
  if (dy) near = Math.min(near, ((dy > 0 ? h : 0) - y) / dy);
  for (const b of boxes) {
    const half = b.size / 2;
    const tx = [(b.x - half - x) / dx, (b.x + half - x) / dx].sort((p, q) => p - q);
    const ty = [(b.y - half - y) / dy, (b.y + half - y) / dy].sort((p, q) => p - q);
    const enter = Math.max(tx[0]!, ty[0]!);
    if (enter >= 0 && enter <= Math.min(tx[1]!, ty[1]!)) near = Math.min(near, enter);
  }
  return Math.max(0, near);
}

/** Does a round body at this place touch a wall or a box? */
export function touches({ w, h, boxes }: Room, { x, y }: Point, r: number = body.radius): boolean {
  if (x < r || y < r || x > w - r || y > h - r) return true;
  return boxes.some((b) => {
    const half = b.size / 2;
    return Math.hypot(Math.max(0, Math.abs(x - b.x) - half), Math.max(0, Math.abs(y - b.y) - half)) < r;
  });
}

/** Everything in front of the eye: a fan of rays, `half` to each side. */
export function look(room: Room, at: Pose, half = 1.9, rays = 57, max: number = body.sight): Ray[] {
  return Array.from({ length: rays }, (_, i) => {
    const a = at.a + half * ((2 * i) / (rays - 1) - 1);
    return { a, d: cast(room, at, a, max) };
  });
}

/** The best direction: close to the goal's, with a free way ahead in what the eye saw. `last` is what it decided before. */
export function decide(seen: readonly Ray[], at: Pose, goal: Point, last = at.a): number {
  const direct = Math.atan2(goal.y - at.y, goal.x - at.x);
  const enough = Math.min(0.62, Math.hypot(goal.x - at.x, goal.y - at.y));
  const things = seen.filter((r) => r.d < body.sight);
  /** How far it can drive that way before it touches something, up to `enough`. */
  const free = (a: number) =>
    things.reduce((least, r) => {
      const along = r.d * Math.cos(r.a - a);
      const beside = Math.abs(r.d * Math.sin(r.a - a));
      return along <= 0 || beside > body.radius + 0.06 ? least : Math.min(least, along - body.radius);
    }, enough);
  let best = at.a + Math.PI / 2;
  let least = Infinity;
  for (let i = -60; i <= 60; i++) {
    const off = (i * Math.PI) / 60;
    const way = free(direct + off);
    if (way < Math.min(0.12, enough)) continue;
    // A new direction costs a little too. That keeps it from changing its mind in front of a box.
    const price = Math.abs(off) + 0.6 * Math.abs(wrap(direct + off - last)) + 5 * (enough - way);
    if (price < least) {
      least = price;
      best = direct + off;
    }
  }
  return best;
}

/* ---------------------------------------------------------------- crossing the room */

export interface Loop {
  sense: boolean;
  think: boolean;
  act: boolean;
  /** How many times a second it goes round. */
  rate: number;
  speed: number;
}
export const goodLoop: Loop = { sense: true, think: true, act: true, rate: 20, speed: 0.6 };

export interface Trip extends Pose {
  time: number;
  /** When the loop runs next. */
  next: number;
  /** Where it wants to go. */
  heading: number;
  seen: Ray[];
  end?: 'dock' | 'crash';
}
export const startTrip = (at: Pose): Trip => ({ ...at, time: 0, next: 0, heading: at.a, seen: [] });

/** Moves the robot on by `dt`. Between two rounds of the loop it keeps doing the last thing it decided. */
export function drive(trip: Trip, room: Room, dock: Point, loop: Loop, dt: number): void {
  if (trip.end) return;
  if (trip.time >= trip.next) {
    trip.next = trip.time + 1 / loop.rate;
    trip.seen = loop.sense ? look(room, trip) : [];
    // Without its eye it doesn't know about the box, or where the dock is. It goes straight on.
    if (loop.think && loop.sense) trip.heading = decide(trip.seen, trip, dock, trip.heading);
  }
  trip.time += dt;
  if (!loop.act) return;
  const off = wrap(trip.heading - trip.a);
  const turn = Math.sign(off) * Math.min(Math.abs(off), body.turnRate * dt);
  trip.a += turn;
  const go = loop.speed * Math.max(0, Math.cos(off)) ** 2 * dt;
  trip.x += Math.cos(trip.a) * go;
  trip.y += Math.sin(trip.a) * go;
  if (Math.hypot(dock.x - trip.x, dock.y - trip.y) < 0.09) trip.end = 'dock';
  else if (touches(room, trip)) trip.end = 'crash';
}

/** A whole trip at once. Gives up after `limit` seconds. */
export function wholeTrip(from: Pose, room: Room, dock: Point, loop: Loop, limit = 30): Trip {
  const trip = startTrip(from);
  while (!trip.end && trip.time < limit) drive(trip, room, dock, loop, 1 / 60);
  return trip;
}

/* ---------------------------------------------------------------- the first rule */

/** If something is closer than `near` do `then`, otherwise do `other`. */
export interface FirstRule {
  near: number;
  then: 'turn' | 'stop' | 'back';
  other: 'drive' | 'wait';
}
export type Move = FirstRule['then'] | FirstRule['other'];

export interface Walk extends Pose {
  time: number;
  next: number;
  /** What its distance sensor reads, from the front of the robot. */
  distance: number;
  move: Move;
  bumped: boolean;
  /** Parts of the floor it has been to, as a grid. */
  been: Set<number>;
  chance: () => number;
}
/** Side of one square of floor. */
export const tile = 0.1;
/** Half the width of the sensor's beam. */
export const beam = 0.45;
export const startWalk = (at: Pose, seed = 1): Walk => ({ ...at, time: 0, next: 0, distance: 2, move: 'wait', bumped: false, been: new Set(), chance: random(seed).uniform });

export function follow(walk: Walk, room: Room, rule: FirstRule, dt: number): void {
  if (walk.bumped) return;
  if (walk.time >= walk.next) {
    walk.distance = Math.max(0, Math.min(...look(room, walk, beam, 9, 3).map((r) => r.d)) - body.radius);
    walk.move = walk.distance < rule.near ? rule.then : rule.other;
    // A turn takes 0.3 to 0.9 seconds, by chance. Always the same turn would repeat the same path for ever.
    walk.next = walk.time + (walk.move === 'turn' ? 0.3 + 0.6 * walk.chance() : 0.06);
  }
  walk.time += dt;
  if (walk.move === 'turn') walk.a += 2.6 * dt;
  const go = walk.move === 'drive' ? 0.5 : walk.move === 'back' ? -0.5 : 0;
  walk.x += Math.cos(walk.a) * go * dt;
  walk.y += Math.sin(walk.a) * go * dt;
  walk.bumped = touches(room, walk);
  const columns = Math.ceil(room.w / tile);
  const reach = Math.ceil(body.radius / tile);
  const [cx, cy] = [Math.floor(walk.x / tile), Math.floor(walk.y / tile)];
  for (let j = -reach; j <= reach; j++) {
    for (let i = -reach; i <= reach; i++) {
      const [tx, ty] = [cx + i, cy + j];
      if (Math.hypot((tx + 0.5) * tile - walk.x, (ty + 0.5) * tile - walk.y) <= body.radius) walk.been.add(ty * columns + tx);
    }
  }
}
/** How much of the floor that a robot can reach it has been to, from 0 to 1. */
export function covered(walk: Walk, room: Room): number {
  let open = 0;
  for (let y = tile / 2; y < room.h; y += tile) for (let x = tile / 2; x < room.w; x += tile) if (!touches(room, { x, y }, 0.001)) open++;
  return Math.min(1, walk.been.size / open);
}
