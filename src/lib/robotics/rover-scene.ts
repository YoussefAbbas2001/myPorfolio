/** Draws the small robot of rover.ts and its room, seen from above. */
import type { Frame } from './lab';
import { body, type Box, type Point, type Pose, type Ray, type Room } from './rover';

/** The three parts of the loop have one colour each, in every figure and in the video. */
export const loopColour = { sense: '#5db2f7', think: '#ffc94d', act: '#ff6b1a' } as const;
const dark = '#10202f';

export interface View {
  X: (x: number) => number;
  Y: (y: number) => number;
  /** Pixels in a metre. */
  k: number;
}

/** Fits a room into a part of the canvas, and draws its floor. */
export function floor({ ctx, c, w }: Frame, room: Room, top: number, height: number): View {
  const k = Math.min((w - 16) / room.w, height / room.h);
  const left = (w - room.w * k) / 2;
  const y0 = top + (height - room.h * k) / 2;
  ctx.fillStyle = c.surface;
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(left, y0, room.w * k, room.h * k, 10);
  ctx.fill();
  ctx.stroke();
  return { X: (x) => left + x * k, Y: (y) => y0 + y * k, k };
}

export function drawBox({ ctx }: Frame, { X, Y, k }: View, { x, y, size }: Box, lift = 0): void {
  const s = size * k;
  ctx.save();
  ctx.translate(X(x), Y(y));
  // A box that is falling is closer to us, so it looks bigger.
  ctx.fillStyle = 'rgb(16 32 47 / 0.16)';
  ctx.beginPath();
  ctx.roundRect(-s / 2 + 3 + lift * 18, -s / 2 + 4 + lift * 24, s, s, 3);
  ctx.fill();
  ctx.scale(1 + lift, 1 + lift);
  ctx.fillStyle = '#c99a63';
  ctx.beginPath();
  ctx.roundRect(-s / 2, -s / 2, s, s, 3);
  ctx.fill();
  ctx.fillStyle = '#e6c999';
  ctx.fillRect(-s * 0.09, -s / 2, s * 0.18, s);
  ctx.strokeStyle = '#8f6636';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();
}

export function drawDock({ ctx, c, t }: Frame, { X, Y, k }: View, { x, y }: Point, reached = false): void {
  const s = body.radius * 1.35 * k;
  const color = reached ? c.good : c.ink3;
  ctx.save();
  ctx.translate(X(x), Y(y));
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.setLineDash([5, 5]);
  ctx.lineDashOffset = -t * 8;
  ctx.beginPath();
  ctx.roundRect(-s, -s, s * 2, s * 2, 8);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = color;
  ctx.beginPath();
  for (const [px, py] of [[0.12, -0.6], [-0.36, 0.1], [-0.04, 0.1], [-0.12, 0.6], [0.36, -0.1], [0.04, -0.1]] as const) ctx.lineTo(px * s, py * s);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** What the eye saw: a blue fan, with a dot wherever something stopped a ray. */
export function drawSight({ ctx }: Frame, { X, Y }: View, at: Point, seen: readonly Ray[], far: number = body.sight): void {
  if (!seen.length) return;
  const end = (r: Ray): [number, number] => [X(at.x + Math.cos(r.a) * r.d), Y(at.y + Math.sin(r.a) * r.d)];
  ctx.save();
  ctx.fillStyle = loopColour.sense;
  ctx.globalAlpha = 0.22;
  ctx.beginPath();
  ctx.moveTo(X(at.x), Y(at.y));
  for (const r of seen) ctx.lineTo(...end(r));
  ctx.closePath();
  ctx.fill();
  ctx.globalAlpha = 1;
  for (const r of seen) {
    if (r.d >= far) continue;
    ctx.beginPath();
    ctx.arc(...end(r), 2, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** The direction it decided on. */
export function drawThought({ ctx }: Frame, { X, Y, k }: View, at: Point, heading: number): void {
  const [from, to] = [body.radius * 1.35 * k, body.radius * 3 * k];
  ctx.save();
  ctx.translate(X(at.x), Y(at.y));
  ctx.rotate(heading);
  ctx.strokeStyle = ctx.fillStyle = loopColour.think;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(from, 0);
  ctx.lineTo(to, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(to + 9, 0);
  ctx.lineTo(to - 3, -7);
  ctx.lineTo(to - 3, 7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

export function drawTrail({ ctx }: Frame, { X, Y }: View, trail: readonly Point[], color: string): void {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.setLineDash([1, 8]);
  ctx.beginPath();
  for (const p of trail) ctx.lineTo(X(p.x), Y(p.y));
  ctx.stroke();
  ctx.restore();
}

interface Look {
  /** The grey copy with a closed eye. */
  blind?: boolean;
  /** Distance its wheels have turned, in metres. */
  rolled?: number;
}
export function drawRobot({ ctx }: Frame, { X, Y, k }: View, at: Pose, { blind = false, rolled = 0 }: Look = {}): void {
  const r = body.radius * k;
  ctx.save();
  ctx.translate(X(at.x), Y(at.y));
  ctx.rotate(at.a);
  // Two wheels, with treads that move.
  for (const side of [-1, 1]) {
    ctx.fillStyle = '#4b5b6b';
    ctx.beginPath();
    ctx.roundRect(-r * 0.52, side * r * 0.86 - r * 0.17, r * 0.9, r * 0.34, r * 0.12);
    ctx.fill();
    ctx.strokeStyle = '#9fb0bf';
    ctx.lineWidth = Math.max(1, r * 0.06);
    ctx.beginPath();
    for (let i = 0; i < 4; i++) {
      const x = -r * 0.45 + (((i / 4 + rolled * 6) % 1) + 1) % 1 * r * 0.76;
      ctx.moveTo(x, side * r * 0.86 - r * 0.12);
      ctx.lineTo(x, side * r * 0.86 + r * 0.12);
    }
    ctx.stroke();
  }
  ctx.fillStyle = blind ? '#8b9dae' : loopColour.act;
  ctx.beginPath();
  ctx.roundRect(-r * 0.92, -r * 0.7, r * 1.84, r * 1.4, [r * 0.42, r * 0.66, r * 0.66, r * 0.42]);
  ctx.fill();
  ctx.fillStyle = 'rgb(255 255 255 / 0.2)';
  ctx.beginPath();
  ctx.roundRect(-r * 0.74, -r * 0.52, r * 0.62, r * 1.04, r * 0.22);
  ctx.fill();
  // The antenna.
  ctx.strokeStyle = dark;
  ctx.lineWidth = Math.max(1.5, r * 0.08);
  ctx.beginPath();
  ctx.moveTo(-r * 0.45, 0);
  ctx.lineTo(-r * 0.86, -r * 0.3);
  ctx.stroke();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(-r * 0.86, -r * 0.3, r * 0.11, 0, Math.PI * 2);
  ctx.fill();
  // The eye.
  ctx.beginPath();
  ctx.arc(r * 0.42, 0, r * 0.44, 0, Math.PI * 2);
  ctx.fill();
  if (blind) {
    ctx.strokeStyle = '#8b9dae';
    ctx.beginPath();
    ctx.moveTo(r * 0.42, -r * 0.26);
    ctx.lineTo(r * 0.42, r * 0.26);
    ctx.stroke();
  } else {
    ctx.fillStyle = loopColour.sense;
    ctx.beginPath();
    ctx.arc(r * 0.45, 0, r * 0.33, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(r * 0.55, -r * 0.12, r * 0.1, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Short lines around the place where it hit something. `age` is the time since, in seconds. */
export function drawCrash({ ctx, c }: Frame, { X, Y, k }: View, at: Pose, age: number): void {
  const grow = Math.min(1, age / 0.18);
  const r = body.radius * k;
  ctx.save();
  ctx.translate(X(at.x) + Math.cos(at.a) * r, Y(at.y) + Math.sin(at.a) * r);
  ctx.strokeStyle = c.bad;
  ctx.lineWidth = 3;
  ctx.beginPath();
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2 + 0.3;
    ctx.moveTo(Math.cos(a) * r * 0.45 * grow, Math.sin(a) * r * 0.45 * grow);
    ctx.lineTo(Math.cos(a) * r * 1.05 * grow, Math.sin(a) * r * 1.05 * grow);
  }
  ctx.stroke();
  ctx.restore();
}
