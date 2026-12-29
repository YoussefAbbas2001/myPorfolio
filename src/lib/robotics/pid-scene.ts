/** Draws the robots of the lesson "PID control" and their curves. Used by every figure of the page and by the video. */
import { drawDiver, drawRover } from './crew.ts';
import type { Frame } from './lab.ts';
import { legend, plot, type Box, type Mark } from './plot.ts';
import { clamp, moment, type RobotName, type Run } from './pid.ts';
import { nose, type Balancer, type Drone, type Point, type Runner } from './pid-robots.ts';

export type { Box };
/** One colour for each part, everywhere: P is now, I is the past, D is the future. Pink is the wish. */
export const pidColour = { p: '#2f8fe0', i: '#8b5cf6', d: '#1a9c66', target: '#d6409f', y: '#ff6b1a', u: '#7f93a6', push: '#e5484d' } as const;
const dark = '#10202f';
const steel = '#7f93a6';
type Ctx = CanvasRenderingContext2D;

export const minus = (v: number, digits = 1): string => (Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v).toFixed(digits).replace('-', '−');

const rect = (c: Ctx, x: number, y: number, w: number, h: number, r: number | number[], fill: string): void => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
};
const disc = (c: Ctx, x: number, y: number, r: number, fill: string, stroke = '', wide = 3): void => {
  c.beginPath();
  c.arc(x, y, Math.max(0.1, r), 0, Math.PI * 2);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = wide;
    c.stroke();
  }
};
const line = (c: Ctx, x1: number, y1: number, x2: number, y2: number, color: string, wide = 3, dash: number[] = []): void => {
  c.save();
  c.setLineDash(dash);
  c.strokeStyle = color;
  c.lineWidth = wide;
  c.lineCap = dash.length ? 'butt' : 'round';
  c.beginPath();
  c.moveTo(x1, y1);
  c.lineTo(x2, y2);
  c.stroke();
  c.restore();
};
export function pointer(c: Ctx, x1: number, y1: number, x2: number, y2: number, color: string, wide = 5): void {
  const long = Math.hypot(x2 - x1, y2 - y1);
  if (long < 3) return;
  const head = Math.min(long, wide * 2.6);
  const a = Math.atan2(y2 - y1, x2 - x1);
  const [bx, by] = [x2 - Math.cos(a) * head, y2 - Math.sin(a) * head];
  if (long > head) line(c, x1, y1, bx, by, color, wide);
  c.fillStyle = color;
  c.beginPath();
  c.moveTo(x2, y2);
  c.lineTo(bx - Math.sin(a) * head * 0.62, by + Math.cos(a) * head * 0.62);
  c.lineTo(bx + Math.sin(a) * head * 0.62, by - Math.cos(a) * head * 0.62);
  c.closePath();
  c.fill();
}
/** Everything drawn by `paint` stays inside the box, with round corners and a background. */
function stage({ ctx }: Frame, b: Box, bg: string | CanvasGradient, paint: () => void): void {
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(b.x, b.y, b.w, b.h, 10);
  ctx.clip();
  ctx.fillStyle = bg;
  ctx.fillRect(b.x, b.y, b.w, b.h);
  paint();
  ctx.restore();
}
const label = (f: Frame, s: string, x: number, y: number, color: string, align: CanvasTextAlign = 'center', size = 13.5) => f.text(s, x, y, { size, weight: 700, color, align, base: 'middle' });

// ── One robot, one number ───────────────────────────────────────────────────────────────────────────────────────────

export interface Look {
  /** The state of the plant. */
  x: readonly number[];
  target: number;
  u: number;
  /** What the world does, as in the plant. */
  world?: number;
  /** Largest value that the picture must show. */
  top?: number;
  /** Metres that the rover has rolled, or anything else that keeps going. */
  t?: number;
  mood?: 'happy' | 'lost' | '';
  /** Hides the pink wish. */
  blind?: boolean;
}

/** The rover drives to a line in front of a wall. `world` is how steep the hill is. */
export function sceneRover(f: Frame, b: Box, { x, target, u, world = 0, top = 4, t = 0, mood = '', blind }: Look): void {
  const { ctx, c } = f;
  const size = Math.min(b.h * 0.0031, b.w * 0.0011);
  const half = 90 * size;
  const wall = top;
  const k = (b.w - half * 2 - 30) / (top + 0.4);
  const X = (m: number) => b.x + half + 8 + m * k;
  stage(f, b, c.raised, () => {
    ctx.save();
    const [px, py] = [b.x + b.w / 2, b.y + b.h * 0.86];
    ctx.translate(px, py);
    ctx.rotate(-clamp(world, -0.8, 0.8) * 0.3);
    ctx.translate(-px, -py);
    rect(ctx, b.x - b.w, py, b.w * 3, b.h, 0, c.line);
    line(ctx, b.x - b.w, py, b.x + b.w * 2, py, c.ink3, 3);
    for (let m = 0; m <= top + 0.01; m += 1) {
      line(ctx, X(m), py + 2, X(m), py + 9, c.ink3, 2);
      if (b.h > 110) f.text(`${m} m`, X(m), py + 19, { size: 12, align: 'center', color: c.ink3, base: 'middle' });
    }
    // The front of the rover counts, so the wall stands half a rover behind the end of the scale.
    const wx = X(wall) + half;
    rect(ctx, wx, py - b.h * 0.62, 60, b.h * 0.62, [6, 0, 0, 0], '#8b5a44');
    ctx.strokeStyle = '#c98f74';
    ctx.lineWidth = 1.5;
    for (let r = 0; r < 6; r++) {
      const yy = py - (r + 1) * b.h * 0.103;
      ctx.beginPath();
      ctx.moveTo(wx, yy);
      ctx.lineTo(wx + 60, yy);
      ctx.moveTo(wx + (r % 2 ? 18 : 34), yy);
      ctx.lineTo(wx + (r % 2 ? 18 : 34), yy + b.h * 0.103);
      ctx.stroke();
    }
    if (!blind) {
      line(ctx, X(target), py - b.h * 0.7, X(target), py, pidColour.target, 3, [7, 6]);
      disc(ctx, X(target), py - b.h * 0.7, 6, pidColour.target);
    }
    const at = Math.min(x[0]!, wall);
    drawRover(ctx, X(at), py, size, { h: 0.35, rolled: (at * k) / size, t, mood: x[0]! >= wall ? 'lost' : mood, lamps: [1, 1, Math.abs(u) > 0.03 ? 1 : 0] });
    pointer(ctx, X(at), py - 262 * size, X(at) + clamp(u, -1, 1) * 62, py - 262 * size, pidColour.y, 6);
    ctx.restore();
  });
}
/** A wheel that turns, with a brake that rubs on it. */
export function sceneWheel(f: Frame, b: Box, { x, target, u, world = 0, top = 8, t = 0 }: Look): void {
  const { ctx, c } = f;
  stage(f, b, c.raised, () => {
    const r = Math.min(b.h * 0.36, b.w * 0.2);
    const [cx, cy] = [b.x + b.w * 0.3, b.y + b.h * 0.5];
    disc(ctx, cx, cy, r, '#1b2a36', '#33475a', r * 0.08);
    disc(ctx, cx, cy, r * 0.68, '#c9d6e0');
    for (let i = 0; i < 5; i++) {
      const a = t * Math.PI * 2 + (i * Math.PI * 2) / 5;
      line(ctx, cx, cy, cx + Math.cos(a) * r * 0.6, cy + Math.sin(a) * r * 0.6, i ? '#9db0bf' : pidColour.y, r * 0.14);
    }
    disc(ctx, cx, cy, r * 0.17, dark);
    if (Math.abs(world) > 0.01) {
      rect(ctx, cx - r * 0.35, cy - r * 1.32, r * 0.7, r * 0.3, 5, pidColour.push);
      for (let i = 0; i < 4; i++) line(ctx, cx - r * 0.4 - i * 7, cy - r * (0.98 - i * 0.02), cx - r * 0.5 - i * 9, cy - r * (1.1 + 0.05 * Math.sin(t * 30 + i)), '#ffc94d', 2.5);
    }
    // The gauge: what it does, and what it should do.
    const [gx, gy, gr] = [b.x + b.w * 0.72, b.y + b.h * 0.62, Math.min(b.h * 0.42, b.w * 0.2)];
    const A = (v: number) => Math.PI * (1 + clamp(v / top, 0, 1));
    ctx.strokeStyle = c.line;
    ctx.lineWidth = gr * 0.2;
    ctx.lineCap = 'butt';
    ctx.beginPath();
    ctx.arc(gx, gy, gr, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.strokeStyle = pidColour.y;
    ctx.beginPath();
    ctx.arc(gx, gy, gr, Math.PI, A(x[0]!));
    ctx.stroke();
    const a = A(target);
    line(ctx, gx + Math.cos(a) * gr * 0.82, gy + Math.sin(a) * gr * 0.82, gx + Math.cos(a) * gr * 1.2, gy + Math.sin(a) * gr * 1.2, pidColour.target, 5);
    label(f, `${minus(x[0]!)}`, gx, gy - gr * 0.22, c.ink, 'center', Math.max(16, gr * 0.34));
    f.text('turns per second', gx, gy + 12, { size: 12.5, align: 'center', color: c.ink2, base: 'middle' });
    rect(ctx, gx - gr, gy + 26, gr * 2, 8, 4, c.line);
    rect(ctx, u >= 0 ? gx : gx + gr * u, gy + 26, Math.abs(u) * gr, 8, 4, steel);
  });
}
/** An arm that must hold its hand up. `world` is the weight in it. */
export function sceneArm(f: Frame, b: Box, { x, target, u, world = 0, blind }: Look): void {
  const { ctx, c } = f;
  stage(f, b, c.raised, () => {
    const long = Math.min(b.h * 0.43, b.w * 0.3);
    const [cx, cy] = [b.x + b.w * 0.42, b.y + b.h * 0.52];
    rect(ctx, cx - long * 0.14, cy, long * 0.28, b.h, 0, '#33475a');
    rect(ctx, cx - long * 0.5, b.y + b.h - 10, long, 12, [6, 6, 0, 0], '#22405a');
    const hand = (a: number): [number, number] => [cx + Math.cos(a) * long, cy - Math.sin(a) * long];
    if (!blind) {
      const [tx, ty] = hand(target);
      line(ctx, cx, cy, tx, ty, pidColour.target, 3, [7, 6]);
      disc(ctx, tx, ty, long * 0.12, '', pidColour.target, 3);
    }
    const [hx, hy] = hand(x[0]!);
    // Gravity on the hand.
    if (world > 0) {
      const s = long * (0.16 + 0.1 * world);
      line(ctx, hx, hy, hx, hy + s, steel, 3);
      rect(ctx, hx - s * 0.6, hy + s * 0.8, s * 1.2, s * 1.1, 5, '#5b6b7a');
      label(f, `${minus(world * 2)} kg`, hx, hy + s * 1.38, '#ffffff', 'center', Math.max(11, s * 0.36));
    }
    line(ctx, cx, cy, hx, hy, pidColour.y, long * 0.17);
    line(ctx, cx, cy, hx, hy, '#ffb37a', long * 0.04);
    disc(ctx, hx, hy, long * 0.115, dark, '#ffffff', 2.5);
    disc(ctx, cx, cy, long * 0.17, dark, steel, 3);
    // The torque, as an arc around the shoulder.
    if (Math.abs(u) > 0.02) {
      const r = long * 0.3;
      const [from, to] = [-x[0]!, -x[0]! - clamp(u, -1, 1) * 1.9];
      ctx.strokeStyle = steel;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(cx, cy, r, from, to, u > 0);
      ctx.stroke();
      const e = to + Math.sign(u) * 0.16;
      pointer(ctx, cx + Math.cos(e) * r, cy + Math.sin(e) * r, cx + Math.cos(to - Math.sign(u) * 0.22) * r, cy + Math.sin(to - Math.sign(u) * 0.22) * r, steel, 6);
    }
    label(f, `${minus((x[0]! * 180) / Math.PI, 0)}°`, b.x + b.w - 14, b.y + 20, c.ink, 'right', 17);
    if (!blind) label(f, `wish ${minus((target * 180) / Math.PI, 0)}°`, b.x + b.w - 14, b.y + 42, pidColour.target, 'right');
  });
}
/** The diver in the sea. The value is its depth. */
export function sceneDiver(f: Frame, b: Box, { x, target, u, world = 0, top = 5, t = 0, mood = '', blind }: Look): void {
  const { ctx } = f;
  const sea = ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  sea.addColorStop(0, '#5bb8e8');
  sea.addColorStop(1, '#0f4c75');
  const Y = (m: number) => b.y + b.h * 0.16 + (m / top) * b.h * 0.74;
  stage(f, b, sea, () => {
    rect(ctx, b.x, b.y, b.w, Y(0) - b.y - b.h * 0.05, 0, '#d9f0fb');
    ctx.fillStyle = '#5bb8e8';
    ctx.beginPath();
    ctx.moveTo(b.x, Y(0));
    for (let i = 0; i <= 40; i++) ctx.lineTo(b.x + (b.w * i) / 40, Y(0) - b.h * 0.05 + Math.sin(i * 0.8 + t * 1.6) * 2.5);
    ctx.lineTo(b.x + b.w, Y(0) + 4);
    ctx.fill();
    for (let m = 1; m <= top; m++) {
      line(ctx, b.x + 6, Y(m), b.x + 15, Y(m), 'rgb(255 255 255 / 0.7)', 2);
      f.text(`${m} m`, b.x + 20, Y(m), { size: 12.5, color: '#ffffff', base: 'middle' });
    }
    ctx.fillStyle = '#d9b777';
    ctx.beginPath();
    ctx.ellipse(b.x + b.w / 2, b.y + b.h + 8, b.w * 0.7, b.h * 0.07, 0, 0, 7);
    ctx.fill();
    if (!blind) line(ctx, b.x + 56, Y(target), b.x + b.w - 8, Y(target), pidColour.target, 3, [8, 6]);
    const size = Math.min(b.h * 0.00125, b.w * 0.0016);
    const [cx, cy] = [b.x + b.w * 0.55, Y(clamp(x[0]!, -0.2, top + 0.2))];
    drawDiver(ctx, cx, cy, size, { h: 0.5, t, thrust: Math.abs(u), light: 0.8, mood, tether: false });
    pointer(ctx, cx + 150 * size, cy, cx + 150 * size, cy + clamp(u, -1, 1) * 44, pidColour.y, 6);
    if (Math.abs(world) > 0.01) for (const dx of [-170, -200, -230]) pointer(ctx, cx + dx * size, cy + 24, cx + dx * size, cy + 24 - world * 130, '#ffffff', 4);
    for (let i = 0; i < 5; i++) disc(ctx, cx - 60 * size + Math.sin(t * 2 + i * 2) * 5, cy - ((t * 26 + i * 31) % 150), 2 + (i % 3), 'rgb(255 255 255 / 0.55)');
  });
}
/** The body of a drone from the side: two rotors on an arm, with the blue eye of the family. */
export function drawDrone(c: Ctx, x: number, y: number, s: number, { a = 0, t = 0, left = 0.5, right = 0.5, load = 0 } = {}): void {
  c.save();
  c.translate(x, y);
  c.rotate(a);
  c.scale(s, s);
  if (load > 0) {
    line(c, 0, 20, 0, 62, steel, 3);
    rect(c, -22, 60, 44, 34, 4, '#c99a63');
    rect(c, -4, 60, 8, 34, 0, '#e6c999');
  }
  line(c, -84, -8, 84, -8, '#22405a', 11);
  for (const [side, power] of [[-1, left], [1, right]] as const) {
    rect(c, side * 84 - 8, -26, 16, 24, 4, dark);
    c.globalAlpha = 0.35;
    disc(c, side * 84, -30, 0.1, '');
    c.beginPath();
    c.ellipse(side * 84, -30, 52, 6, 0, 0, 7);
    c.fillStyle = '#7cc4fa';
    c.fill();
    c.globalAlpha = 1;
    const w = 50 * Math.cos(t * (20 + 30 * power) + side);
    line(c, side * 84 - w, -30, side * 84 + w, -30, '#dfe8f0', 5);
    if (power > 0.04) pointer(c, side * 84, 12, side * 84, 12 + power * 64, pidColour.y, 7);
  }
  for (const side of [-1, 1]) line(c, side * 30, 18, side * 44, 40, '#22405a', 6);
  line(c, -56, 41, 56, 41, '#22405a', 5);
  const g = c.createLinearGradient(-46, 0, 46, 0);
  g.addColorStop(0, '#ff8a3d');
  g.addColorStop(1, '#d9530b');
  c.beginPath();
  c.roundRect(-46, -30, 92, 54, 26);
  c.fillStyle = g;
  c.fill();
  disc(c, 12, -3, 19, dark, '#ffb37a', 3);
  disc(c, 14, -3, 12, '#5db2f7');
  disc(c, 17, -6, 4, '#ffffff');
  c.restore();
}
function sky(f: Frame, b: Box): CanvasGradient {
  const g = f.ctx.createLinearGradient(0, b.y, 0, b.y + b.h);
  g.addColorStop(0, '#8fcdf2');
  g.addColorStop(1, '#e3f4fd');
  return g;
}
export function sceneDrone(f: Frame, b: Box, { x, target, u, world = 0, top = 4, t = 0, blind }: Look): void {
  const { ctx } = f;
  const size = Math.min(b.h * 0.0017, b.w * 0.0026);
  const Y = (m: number) => b.y + b.h * 0.88 - 42 * size - (m / top) * b.h * 0.7;
  stage(f, b, sky(f, b), () => {
    rect(ctx, b.x, b.y + b.h * 0.88, b.w, b.h, 0, '#7fb069');
    for (let m = 1; m <= top; m++) {
      line(ctx, b.x + 6, Y(m), b.x + 15, Y(m), '#22405a', 2);
      f.text(`${m} m`, b.x + 20, Y(m), { size: 12.5, color: '#22405a', base: 'middle' });
    }
    if (!blind) line(ctx, b.x + 56, Y(target), b.x + b.w - 8, Y(target), pidColour.target, 3, [8, 6]);
    drawDrone(ctx, b.x + b.w * 0.55, Y(Math.min(x[0]!, top + 0.4)), size, { t, left: u, right: u, load: world });
  });
}
/** The nozzle of a 3D printer. */
export function sceneHeater(f: Frame, b: Box, { x, target, u, world = 0, t = 0 }: Look): void {
  const { ctx, c } = f;
  stage(f, b, c.raised, () => {
    const s = Math.min(b.h / 230, b.w / 300);
    ctx.save();
    ctx.translate(b.x + b.w * 0.36, b.y + b.h * 0.5);
    ctx.scale(s, s);
    const hot = clamp((x[0]! - 22) / 220, 0, 1);
    for (let i = 0; i < 4; i++) rect(ctx, -34, -98 + i * 20, 68, 11, 3, '#9db0bf');
    rect(ctx, -9, -110, 18, 100, 0, '#c9d6e0');
    rect(ctx, -52, -14, 104, 46, 6, `rgb(${Math.round(110 + 145 * hot)} ${Math.round(125 - 25 * hot)} ${Math.round(140 - 95 * hot)})`);
    disc(ctx, 30, 9, 11, u > 0.03 ? `rgb(255 ${Math.round(210 - 140 * u)} 60)` : '#33475a', dark, 2);
    disc(ctx, -30, 9, 7, '#5db2f7', dark, 2);
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.moveTo(-22, 32);
    ctx.lineTo(22, 32);
    ctx.lineTo(6, 58);
    ctx.lineTo(-6, 58);
    ctx.fill();
    if (x[1]! > 175) line(ctx, 0, 58, 0, 92, pidColour.y, 7);
    rect(ctx, -70, 92, 140, 9, 3, '#33475a');
    if (world > 0.1) {
      for (let i = 0; i < 3; i++) {
        const q = (t * 60 + i * 30) % 90;
        ctx.strokeStyle = '#5db2f7';
        ctx.lineWidth = 4;
        ctx.globalAlpha = 1 - q / 90;
        ctx.beginPath();
        ctx.arc(-150 + q, 10, 18, -0.8, 0.8);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    label(f, `${minus(x[1]!, 0)} °C`, b.x + b.w * 0.82, b.y + b.h * 0.4, c.ink, 'center', Math.max(18, 24 * s));
    label(f, `wish ${minus(target, 0)} °C`, b.x + b.w * 0.82, b.y + b.h * 0.4 + 26, pidColour.target);
    label(f, `heater ${minus(u * 100, 0)} %`, b.x + b.w * 0.82, b.y + b.h * 0.4 + 48, c.ink2);
  });
}
/** A ship from above on its way, and the course that it should hold. */
export function sceneShip(f: Frame, b: Box, { x, target, u, world = 0, t = 0 }: Look): void {
  const { ctx } = f;
  stage(f, b, '#1d6fa3', () => {
    const [cx, cy] = [b.x + b.w * 0.5, b.y + b.h * 0.58];
    ctx.strokeStyle = 'rgb(255 255 255 / 0.28)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 9; i++) {
      const [wx, wy] = [b.x + ((i * 97) % b.w), b.y + ((i * 53 + t * 24) % (b.h + 20)) - 10];
      ctx.beginPath();
      ctx.arc(wx, wy, 12, Math.PI * 1.15, Math.PI * 1.85);
      ctx.stroke();
    }
    const s = Math.min(b.h / 220, b.w / 260);
    const far = 125 * s;
    line(ctx, cx, cy, cx + Math.sin(target) * far, cy - Math.cos(target) * far, pidColour.target, 3, [8, 6]);
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(s, s);
    ctx.rotate(x[0]!);
    line(ctx, 0, 0, 0, -110, '#ffc94d', 2.5);
    ctx.fillStyle = 'rgb(255 255 255 / 0.25)';
    ctx.beginPath();
    ctx.moveTo(-10, 60);
    ctx.lineTo(-34, 150);
    ctx.lineTo(34, 150);
    ctx.lineTo(10, 60);
    ctx.fill();
    ctx.fillStyle = '#9aa7b3';
    ctx.beginPath();
    ctx.moveTo(0, -84);
    ctx.bezierCurveTo(26, -44, 24, 20, 17, 66);
    ctx.lineTo(-17, 66);
    ctx.bezierCurveTo(-24, 20, -26, -44, 0, -84);
    ctx.fill();
    rect(ctx, -11, -22, 22, 48, 5, '#5b6b7a');
    for (const y of [-42, 40]) {
      disc(ctx, 0, y, 9, '#5b6b7a');
      line(ctx, -3, y, -3, y - 20 * Math.sign(50 - y), '#33475a', 3);
      line(ctx, 3, y, 3, y - 20 * Math.sign(50 - y), '#33475a', 3);
    }
    disc(ctx, 0, 2, 7, pidColour.y);
    ctx.translate(0, 66);
    ctx.rotate(-clamp(u, -1, 1) * 0.6);
    line(ctx, 0, 0, 0, 26, pidColour.y, 7);
    ctx.restore();
    if (Math.abs(world) > 0.01) for (let i = 0; i < 3; i++) pointer(ctx, cx - Math.sign(world) * 120 * s, cy - 60 * s + i * 22, cx - Math.sign(world) * (120 - 200 * Math.abs(world)) * s, cy - 60 * s + i * 22, '#ffffff', 4);
  });
}
/** Two fingers around something that can break. `world`: how soft it is. */
export function sceneGripper(f: Frame, b: Box, { x, target, top = 10, world = 0, broken = false }: Look & { broken?: boolean }): void {
  const { ctx, c } = f;
  stage(f, b, c.raised, () => {
    const s = Math.min(b.h / 210, b.w / 330);
    ctx.save();
    ctx.translate(b.x + b.w * 0.38, b.y + b.h * 0.56);
    ctx.scale(s, s);
    const gap = Math.max(0, 8 - x[0]!) * 6;
    const press = clamp(x[1]! / 10, 0, 1.6) * (world > 0 ? 13 : 3);
    rect(ctx, -96, 60, 192, 10, 3, '#33475a');
    if (broken) {
      ctx.fillStyle = '#ffd977';
      ctx.beginPath();
      ctx.ellipse(0, 57, 62, 9, 0, 0, 7);
      ctx.fill();
      disc(ctx, 6, 50, 14, '#ffb02e');
      for (const [px, py, r] of [[-34, 40, 0.5], [38, 42, -0.7], [-12, 32, 2]] as const) {
        ctx.save();
        ctx.translate(px, py);
        ctx.rotate(r);
        rect(ctx, -12, -7, 24, 14, [12, 12, 2, 2], '#f7efe2');
        ctx.restore();
      }
    } else {
      ctx.fillStyle = world > 0 ? '#ffc94d' : '#f7efe2';
      ctx.strokeStyle = world > 0 ? '#e39a1c' : '#cbb998';
      ctx.lineWidth = 3;
      ctx.beginPath();
      if (world > 0) ctx.roundRect(-38 + press, 8 - press * 0.4, 76 - press * 2, 52 + press * 0.4, 9);
      else ctx.ellipse(0, 20, 36 - press, 40 + press * 0.4, 0, 0, 7);
      ctx.fill();
      ctx.stroke();
    }
    for (const side of [-1, 1]) {
      const fx = side * ((world > 0 ? 38 : 36) + gap - press);
      rect(ctx, side < 0 ? fx - 15 : fx, -48, 15, 96, 5, pidColour.y);
      rect(ctx, side < 0 ? fx - 4 : fx, 2, 4, 40, 2, dark);
    }
    rect(ctx, -86, -62, 172, 20, 6, dark);
    rect(ctx, -22, -100, 44, 42, 6, '#33475a');
    ctx.restore();
    const [gx, gy, gh] = [b.x + b.w * 0.86, b.y + 34, b.h - 60];
    rect(ctx, gx - 9, gy, 18, gh, 9, c.line);
    const h = clamp(x[1]! / top, 0, 1) * gh;
    rect(ctx, gx - 9, gy + gh - h, 18, h, 9, pidColour.y);
    const ty = gy + gh - (target / top) * gh;
    line(ctx, gx - 17, ty, gx + 17, ty, pidColour.target, 4);
    label(f, `${minus(x[1]!)} N`, gx, b.y + 18, c.ink, 'center', 15);
  });
}
const scenes: Record<RobotName, (f: Frame, b: Box, l: Look) => void> = { rover: sceneRover, wheel: sceneWheel, arm: sceneArm, diver: sceneDiver, drone: sceneDrone, heater: sceneHeater, ship: sceneShip, gripper: sceneGripper };
export const drawRobot = (f: Frame, name: RobotName, b: Box, l: Look): void => scenes[name](f, b, l);

// ── Robots with more numbers ────────────────────────────────────────────────────────────────────────────────────────

/** A robot on two wheels, from the side. `k` is pixels in a metre. */
export function drawBalancer(f: Frame, x: number, floor: number, k: number, b: Balancer, t = 0): void {
  const { ctx } = f;
  const r = 0.075 * k;
  const long = 0.52 * k;
  ctx.save();
  ctx.translate(x, floor - r);
  ctx.save();
  ctx.rotate(b.a);
  rect(ctx, -0.055 * k, -long, 0.11 * k, long, 0.05 * k, pidColour.y);
  rect(ctx, -0.035 * k, -long + 0.24 * k, 0.07 * k, 0.17 * k, 0.015 * k, dark);
  [pidColour.p, '#ffc94d', '#46c98b'].forEach((q, i) => disc(ctx, 0, -long + (0.28 + i * 0.05) * k, 0.014 * k, q));
  const ex = 0.012 * k;
  disc(ctx, ex, -long + 0.11 * k, 0.05 * k, dark, '#ffb37a', 3);
  disc(ctx, ex, -long + 0.11 * k, 0.033 * k, '#5db2f7');
  disc(ctx, ex + 0.012 * k, -long + 0.1 * k, 0.011 * k, '#ffffff');
  if (Math.abs(b.a) < 0.02 && t % 3.3 < 0.12) rect(ctx, ex - 0.045 * k, -long + 0.065 * k, 0.09 * k, 0.09 * k, 0.045 * k, pidColour.y);
  ctx.restore();
  disc(ctx, 0, 0, r, '#1b2a36', '#33475a', 3);
  disc(ctx, 0, 0, r * 0.6, '#c9d6e0');
  const a = b.x / 0.075;
  line(ctx, -Math.cos(a) * r * 0.5, -Math.sin(a) * r * 0.5, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, steel, 4);
  ctx.restore();
}
export function sceneDroneFree(f: Frame, b: Box, d: Drone, to: { x: number; z: number }, { t = 0, wind = 0, load = 0, wide = 6, high = 4 } = {}): { X: (x: number) => number; Z: (z: number) => number; k: number } {
  const { ctx } = f;
  const k = Math.min(b.w / wide, (b.h * 0.9) / high);
  const X = (x: number) => b.x + b.w / 2 + x * k;
  const Z = (z: number) => b.y + b.h * 0.9 - z * k;
  stage(f, b, sky(f, b), () => {
    rect(ctx, b.x, Z(0), b.w, b.h, 0, '#7fb069');
    if (wind) {
      ctx.strokeStyle = 'rgb(255 255 255 / 0.85)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 7; i++) {
        const q = (((t * wind * 34 + i * 131) % (b.w + 80)) + b.w + 80) % (b.w + 80);
        const y = b.y + 24 + ((i * 47) % (b.h * 0.7));
        ctx.beginPath();
        ctx.moveTo(b.x + q - 70, y);
        ctx.bezierCurveTo(b.x + q - 45, y - 6, b.x + q - 25, y + 6, b.x + q, y);
        ctx.stroke();
      }
    }
    line(ctx, X(to.x) - 14, Z(to.z), X(to.x) + 14, Z(to.z), pidColour.target, 4);
    line(ctx, X(to.x), Z(to.z) - 14, X(to.x), Z(to.z) + 14, pidColour.target, 4);
    disc(ctx, X(to.x), Z(to.z), 9, '', pidColour.target, 3);
    drawDrone(ctx, X(d.x), Z(d.z), (k * 0.62) / 170, { a: d.a, t, left: d.left, right: d.right, load });
  });
  return { X, Z, k };
}
/** The line on the floor and the small robot that follows it, from above. */
export function sceneTrack(f: Frame, b: Box, road: readonly Point[], r: Runner, trail: readonly Point[] = []): void {
  const { ctx } = f;
  const k = Math.min(b.w / 4.8, b.h / 3.1);
  const X = (x: number) => b.x + b.w / 2 + (x - 2.36) * k;
  const Y = (y: number) => b.y + b.h / 2 - (y - 1.5) * k;
  stage(f, b, '#f3f1ea', () => {
    ctx.strokeStyle = dark;
    ctx.lineWidth = 0.05 * k;
    ctx.beginPath();
    road.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))));
    ctx.closePath();
    ctx.stroke();
    ctx.strokeStyle = pidColour.y;
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    trail.forEach((p, i) => (i ? ctx.lineTo(X(p.x), Y(p.y)) : ctx.moveTo(X(p.x), Y(p.y))));
    ctx.stroke();
    ctx.globalAlpha = 1;
    ctx.save();
    ctx.translate(X(r.x), Y(r.y));
    ctx.rotate(-r.a);
    ctx.scale(k * 1.25, k * 1.25);
    for (const s of [-1, 1]) rect(ctx, -0.045, s * 0.085 - 0.018, 0.09, 0.036, 0.01, '#1b2a36');
    rect(ctx, -0.1, -0.07, 0.17, 0.14, 0.04, pidColour.y);
    disc(ctx, 0.02, 0, 0.035, dark);
    disc(ctx, 0.022, 0, 0.026, '#5db2f7');
    rect(ctx, nose.ahead / 1.25 - 0.012, -nose.half / 1.25, 0.024, (nose.half * 2) / 1.25, 0.01, r.lost ? pidColour.push : '#22405a');
    disc(ctx, nose.ahead / 1.25, -clamp(r.off, -nose.half, nose.half) / 1.25, 0.02, '#ffc94d');
    ctx.restore();
  });
}

// ── Curves ──────────────────────────────────────────────────────────────────────────────────────────────────────────

export interface Curve {
  name: string;
  values: readonly number[];
  color: string;
  mark?: Mark;
  width?: number;
  /** Always shown as a whole, also while the run is playing. */
  whole?: boolean;
  alpha?: number;
}
/** Curves over time in a box, with their names above. `now` cuts them off at a moment, while a run is playing. */
export function curves(f: Frame, b: Box, items: readonly Curve[], dt: number, { y, yUnit = '', xUnit = ' s', now, names = true, yTicks }: { y: [number, number]; yUnit?: string; xUnit?: string; now?: number; names?: boolean; yTicks?: number[] }) {
  const { ctx, c } = f;
  const top = names ? legend(f, items.filter((i) => i.name).map((i) => [i.name, i.color, i.mark ?? 'line'] as [string, string, Mark]), b.x + 8, b.y + 8, b.x + b.w - 6) : b.y;
  const long = (Math.max(...items.map((i) => i.values.length)) - 1) * dt;
  const p = plot(f, { box: { x: b.x, y: top, w: b.w, h: b.y + b.h - top }, x: [0, long], y, xUnit, yUnit, ...(yTicks ? { yTicks } : {}) });
  for (const i of items) {
    const values = now === undefined || i.whole ? i.values : i.values.slice(0, Math.round(now / dt) + 1);
    if (now !== undefined && !i.whole && values.length < i.values.length) p.line(i.values, dt, { color: i.color, width: 1.5, alpha: 0.2 });
    if (i.mark === 'dots') p.dots(values, dt, i.color, 1.8, 0.6);
    else p.line(values, dt, { color: i.color, width: i.width ?? 3, dash: i.mark === 'dash' ? [7, 6] : [], alpha: i.alpha ?? 1 });
  }
  if (now !== undefined) line(ctx, p.X(now), p.inner.y, p.X(now), p.inner.y + p.inner.h, c.ink3, 1.5, [3, 4]);
  return p;
}
/** The three parts as bars that add up to the command, around a middle line. */
export function partBars(f: Frame, b: Box, { p, i, d, u }: { p: number; i: number; d: number; u: number }, most = 1): void {
  const { ctx, c } = f;
  const rows: [string, number, string][] = [['P  now', p, pidColour.p], ['I  past', i, pidColour.i], ['D  future', d, pidColour.d], ['Motor', u, pidColour.y]];
  const high = b.h / rows.length;
  const middle = b.x + b.w * 0.6;
  const half = b.w * 0.38;
  rows.forEach(([name, v, color], k) => {
    const y = b.y + k * high;
    const tall = Math.min(16, high * 0.6);
    f.text(name, b.x + 6, y + high / 2, { size: 13.5, weight: 700, color, base: 'middle' });
    rect(ctx, middle - half, y + high / 2 - tall / 2, half * 2, tall, 5, c.raised);
    const w = clamp(v / most, -1, 1) * half;
    rect(ctx, Math.min(middle, middle + w), y + high / 2 - tall / 2, Math.abs(w), tall, 4, color);
    line(ctx, middle, y + high / 2 - tall / 2 - 1, middle, y + high / 2 + tall / 2 + 1, c.ink3, 1.5);
  });
}
/** Splits the canvas into the robot above and the curves below. */
export const split = ({ w, h }: Frame, part = 0.45, gap = 8): [Box, Box] => [
  { x: 6, y: 6, w: w - 12, h: h * part - 6 },
  { x: 4, y: h * part + gap, w: w - 8, h: h * (1 - part) - gap },
];
/** The moment of a run that plays again and again, with a pause at the end. */
export const playing = (t: number, time: number, pause = 1.6): number => Math.min(time, t % (time + pause));
/** The look of a robot at a moment of a run. */
export const lookAt = (r: Run, t: number, more: Partial<Look> = {}): Look => {
  const k = moment(r, t);
  return { x: r.x[k]!, target: r.target[k]!, u: r.u[k]!, t, ...more };
};
/** The turns of the wheel until each saved point. */
export function rolled(r: Run): number[] {
  let s = 0;
  return r.y.map((v) => (s += v * r.dt));
}
