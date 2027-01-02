/** Draws the parts that several figures of the IMU lesson share. Only needs a canvas, so the film uses the same file. */
import { drawRover } from './crew';
import { axisColour, box, type Piece } from './frames-3d';
import type { V3 } from './frames';
import type { Frame } from './lab';

type Ctx = CanvasRenderingContext2D;
export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
export const senseColour = { accel: '#1a9c66', gyro: '#ff6b1a', magnet: '#8b5cf6' } as const;
export const axisNames = ['x', 'y', 'z'] as const;
export const axisColours = [axisColour.x, axisColour.y, axisColour.z] as const;
/** A number with a real minus sign, and never −0. */
export const num = (v: number, digits = 1): string => (Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v).toFixed(digits).replace('-', '−');

/** A phone, or a small board with one chip: x to the right, y to its top edge, z out of its face. About 2 units high. */
export const slab3: Piece[] = [
  ...box([0, 0, 0], [1.1, 1.9, 0.16], '#22405a'),
  ...box([0, -0.02, 0.09], [0.96, 1.6, 0.03], '#7cc4fa'),
  ...box([0, 0, 0.14], [0.36, 0.36, 0.08], '#10202f'),
  ...box([-0.1, 0.1, 0.19], [0.07, 0.07, 0.02], '#ffc94d'),
  ...box([0, 0.9, 0.09], [0.3, 0.05, 0.04], '#ff6b1a'),
];

/** Three bars that grow from a middle line: one sensor with its three arrows. */
export function axisBars({ ctx, c, text }: Frame, { x, y, w, h }: Area, title: string, color: string, values: V3 | undefined, most: number, unit: string, digits = 1, silent = ''): void {
  text(title, x, y + 15, { size: 15, weight: 700, color });
  if (!values) return text(silent, x, y + 40, { size: 13.5, color: c.ink3 });
  const row = (h - 24) / 3;
  const number = 84;
  const [left, wide] = [x + 20, w - 20 - number];
  const middle = left + wide / 2;
  values.forEach((v, i) => {
    const at = y + 24 + row * (i + 0.5);
    const tall = Math.min(15, row * 0.62);
    text(axisNames[i]!, x + 1, at, { size: 15, weight: 700, color: axisColours[i]!, base: 'middle' });
    ctx.fillStyle = c.raised;
    ctx.beginPath();
    ctx.roundRect(left, at - tall / 2, wide, tall, 4);
    ctx.fill();
    const long = (Math.max(-1, Math.min(1, v / most)) * wide) / 2;
    ctx.fillStyle = axisColours[i]!;
    ctx.beginPath();
    ctx.roundRect(Math.min(middle, middle + long), at - tall / 2, Math.abs(long), tall, 3);
    ctx.fill();
    ctx.fillStyle = c.ink3;
    ctx.fillRect(middle - 0.75, at - tall / 2 - 2, 1.5, tall + 4);
    text(`${num(v, digits)}${unit}`, x + w, at, { size: 14, weight: 700, color: c.ink, align: 'right', base: 'middle' });
  });
}

function spring(ctx: Ctx, x1: number, y1: number, x2: number, y2: number, wide: number, color: string, thick = 3): void {
  const [dx, dy] = [x2 - x1, y2 - y1];
  const l = Math.hypot(dx, dy) || 1;
  const [nx, ny] = [-dy / l, dx / l];
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  for (let i = 1; i < 9; i++) {
    const k = (i - 0.5) / 8;
    const s = (i % 2 ? 1 : -1) * wide;
    ctx.lineTo(x1 + dx * k + nx * s, y1 + dy * k + ny * s);
  }
  ctx.lineTo(x2, y2);
  ctx.strokeStyle = color;
  ctx.lineWidth = thick;
  ctx.lineJoin = 'round';
  ctx.stroke();
}
/** A box with a ball on four springs. `off` moves the ball, as a part of the box; `turn` leans the box, in radians. */
export function springBox(ctx: Ctx, x: number, y: number, size: number, off: readonly [number, number], turn = 0, { wall = '#22405a', inside = '#e8f1f8', ball = '#ff6b1a', wire = '#7f93a6', face = true } = {}): void {
  const s = size / 2;
  const [bx, by] = [Math.max(-0.62, Math.min(0.62, off[0])) * s, -Math.max(-0.62, Math.min(0.62, off[1])) * s];
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.beginPath();
  ctx.roundRect(-s, -s, size, size, size * 0.1);
  ctx.fillStyle = inside;
  ctx.fill();
  const r = size * 0.13;
  const thick = Math.max(1.6, size * 0.016);
  ctx.setLineDash([size * 0.03, size * 0.03]);
  ctx.strokeStyle = wire;
  ctx.globalAlpha = 0.5;
  ctx.lineWidth = thick * 0.7;
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, 7);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = 1;
  for (const [sx, sy] of [[-1, 0], [1, 0], [0, -1], [0, 1]] as const) spring(ctx, sx * s * 0.95, sy * s * 0.95, bx + sx * r, by + sy * r, size * 0.045, wire, thick);
  ctx.strokeStyle = wall;
  ctx.lineWidth = size * 0.055;
  ctx.beginPath();
  ctx.roundRect(-s, -s, size, size, size * 0.1);
  ctx.stroke();
  ctx.fillStyle = ball;
  ctx.beginPath();
  ctx.arc(bx, by, r, 0, 7);
  ctx.fill();
  if (face) {
    ctx.fillStyle = '#10202f';
    for (const k of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(bx + k * r * 0.35, by - r * 0.1, r * 0.13, 0, 7);
      ctx.fill();
    }
    ctx.strokeStyle = '#10202f';
    ctx.lineWidth = r * 0.11;
    ctx.beginPath();
    ctx.arc(bx, by + r * 0.15, r * 0.3, 0.3, Math.PI - 0.3);
    ctx.stroke();
  }
  ctx.restore();
}

/** A compass card. Angles go to the right from north, in radians. */
export function dial({ ctx, c, text }: Frame, x: number, y: number, r: number, hands: readonly { a: number; color: string; dash?: boolean; wide?: number }[]): void {
  ctx.save();
  ctx.fillStyle = c.surface;
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 7);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = c.ink3;
  ctx.beginPath();
  for (let i = 0; i < 24; i++) {
    const a = (i * Math.PI) / 12;
    const long = i % 6 ? 0.94 : 0.9;
    ctx.moveTo(x + Math.sin(a) * r * 0.98, y - Math.cos(a) * r * 0.98);
    ctx.lineTo(x + Math.sin(a) * r * long, y - Math.cos(a) * r * long);
  }
  ctx.stroke();
  for (const [i, n] of ['N', 'E', 'S', 'W'].entries()) text(n, x + Math.sin((i * Math.PI) / 2) * r * 0.77, y - Math.cos((i * Math.PI) / 2) * r * 0.77, { size: Math.max(12, r * 0.2), weight: 700, align: 'center', base: 'middle', color: i ? c.ink2 : c.ink });
  for (const { a, color, dash, wide = 5 } of hands) needle(ctx, x, y, r * 0.66, a, color, wide, dash);
  ctx.restore();
}
function needle(ctx: Ctx, x: number, y: number, long: number, a: number, color: string, wide: number, dash = false): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = wide;
  ctx.lineCap = dash ? 'butt' : 'round';
  ctx.setLineDash(dash ? [6, 5] : []);
  ctx.beginPath();
  ctx.moveTo(0, long * 0.25);
  ctx.lineTo(0, -long + wide * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(0, -long);
  ctx.lineTo(-wide * 1.5, -long + wide * 3);
  ctx.lineTo(wide * 1.5, -long + wide * 3);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** The rover from above, `long` pixels from nose to tail. Heading to the right from up, in radians. */
export function roverTop(ctx: Ctx, x: number, y: number, long: number, heading: number, { ghost = false, alpha = 1, color = '#ff6b1a' } = {}): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(heading);
  ctx.scale(long / 100, long / 100);
  ctx.globalAlpha = alpha;
  ctx.lineJoin = 'round';
  if (ghost) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 5;
    ctx.setLineDash([11, 8]);
    ctx.beginPath();
    ctx.roundRect(-36, -50, 72, 100, 30);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.beginPath();
    ctx.moveTo(-13, -22);
    ctx.lineTo(0, -38);
    ctx.lineTo(13, -22);
    ctx.stroke();
  } else {
    ctx.fillStyle = '#1b2a36';
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.roundRect(s * 42 - 9, -24, 18, 48, 7);
      ctx.fill();
    }
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(-36, -50, 72, 100, 30);
    ctx.fill();
    ctx.fillStyle = '#ffb37a';
    ctx.beginPath();
    ctx.ellipse(-14, 20, 8, 15, 0.3, 0, 7);
    ctx.fill();
    for (const [r, q] of [[19, '#0f1c27'], [13, '#5db2f7'], [6, '#0f1c27']] as const) {
      ctx.fillStyle = q;
      ctx.beginPath();
      ctx.ellipse(0, -34, r, r * 0.72, 0, 0, 7);
      ctx.fill();
    }
  }
  ctx.restore();
}
/** The rover from the side, leaning around the place where its wheels touch. `believed` is a dashed picture of what it thinks. */
export function roverSide(ctx: Ctx, x: number, y: number, size: number, lean: number, { t = 0, rolled = 0, believed = undefined as number | undefined, color = '#d6409f' } = {}): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-lean);
  drawRover(ctx, 0, 0, size, { h: 0.35, t, rolled, shadow: false });
  ctx.restore();
  if (believed === undefined) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-believed);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.setLineDash([9, 7]);
  ctx.beginPath();
  ctx.roundRect(-92 * size, -196 * size, 184 * size, 196 * size, 44 * size);
  ctx.stroke();
  ctx.restore();
}

/**
 * The tuning fork of a gyroscope, much slower than in real life: a weight swings left and right in a frame that turns.
 * `swing` is the phase, `turn` the angle of the frame, `push` how far the turning throws the weight sideways, −1 to 1.
 */
export function fork(ctx: Ctx, x: number, y: number, size: number, { swing = 0, turn = 0, push = 0, wall = '#22405a', inside = '#e8f1f8' } = {}): { x: number; y: number } {
  const s = size / 2;
  const mx = Math.sin(swing) * s * 0.34;
  const my = Math.cos(swing) * push * s * 0.34;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(turn);
  ctx.fillStyle = inside;
  ctx.strokeStyle = wall;
  ctx.lineWidth = size * 0.05;
  ctx.beginPath();
  ctx.roundRect(-s, -s, size, size, size * 0.1);
  ctx.fill();
  ctx.stroke();
  const [w, h] = [s * 0.36, s * 0.36];
  for (const k of [-1, 1]) {
    spring(ctx, k * s * 0.95, 0, mx + k * w, my, size * 0.03, '#7f93a6', 2.5);
    spring(ctx, 0, k * s * 0.95, mx, my + k * h, size * 0.03, '#7f93a6', 2.5);
    // The fingers that feel how near the weight is.
    ctx.strokeStyle = senseColour.magnet;
    ctx.lineWidth = size * 0.016;
    ctx.beginPath();
    for (const q of [-0.5, -0.25, 0.25, 0.5]) {
      ctx.moveTo(q * s, k * s * 0.93);
      ctx.lineTo(q * s, k * s * 0.72);
    }
    ctx.stroke();
  }
  ctx.fillStyle = '#ff6b1a';
  ctx.beginPath();
  ctx.roundRect(mx - w, my - h, w * 2, h * 2, size * 0.05);
  ctx.fill();
  ctx.fillStyle = '#ffb37a';
  ctx.beginPath();
  ctx.roundRect(mx - w * 0.7, my - h * 0.72, w * 0.7, h * 0.28, size * 0.03);
  ctx.fill();
  ctx.restore();
  const [ca, sa] = [Math.cos(turn), Math.sin(turn)];
  return { x: x + mx * ca - my * sa, y: y + mx * sa + my * ca };
}
/** A flat curved arrow that shows a turn around the middle. Positive turns to the right on the screen. */
export function turnArrow(ctx: Ctx, x: number, y: number, r: number, amount: number, color: string, wide = 5): void {
  if (Math.abs(amount) < 0.03) return;
  const from = -Math.PI / 2;
  const to = from + amount;
  const s = Math.sign(amount);
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = wide;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.arc(x, y, r, from, to, s < 0);
  ctx.stroke();
  ctx.translate(x + Math.cos(to) * r, y + Math.sin(to) * r);
  ctx.rotate(to + (s * Math.PI) / 2);
  ctx.beginPath();
  ctx.moveTo(wide * 2.6, 0);
  ctx.lineTo(-wide * 0.8, -wide * 1.7);
  ctx.lineTo(-wide * 0.8, wide * 1.7);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
