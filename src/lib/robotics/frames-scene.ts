/** Draws the flat figures of frames.ts: frames as two arrows, the rover from above with its own grid, and labels that stay readable. */
import { axisColour } from './frames-3d';
import { apply3, pose3, type Place, type Pose } from './frames';
import type { Frame, Handle } from './lab';
import { drawArrow, dragging, drawRoomRobot } from './maths-scene';
import type { View } from './rover-scene';

export { axisColour };
export const say = (v: number, digits = 2): string => (Math.abs(v) < 0.5 * 10 ** -digits ? 0 : v).toFixed(digits).replace('-', '−');
export const pair = (p: Place, digits = 2): string => `(${say(p.x, digits)}, ${say(p.y, digits)})`;

/** A small sign with a background, so that it can lie on top of anything. */
export function sign({ ctx, c, text }: Frame, s: string, x: number, y: number, { color = c.ink, bg = c.bg, size = 13.5, align = 'center' as CanvasTextAlign, border = '' } = {}): void {
  ctx.save();
  // Measured with the page's own typeface, which `text` has set the last time.
  text('', 0, 0, { size, weight: 700 });
  const wide = ctx.measureText(s).width + 14;
  const left = align === 'center' ? x - wide / 2 : align === 'right' ? x - wide : x;
  ctx.globalAlpha = 0.92;
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.roundRect(left, y - size * 0.95, wide, size * 1.9, 7);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  text(s, left + 7, y + 0.5, { size, weight: 700, color, base: 'middle' });
  ctx.restore();
}

/** A frame: orange points ahead (x), blue to the left (y). */
export function drawFrame(f: Frame, v: View, at: Pose, { size = 0.6, width = 5, alpha = 1, name = '', letters = false } = {}): void {
  const m = pose3(at);
  const [x, y] = [apply3(m, { x: size, y: 0 }), apply3(m, { x: 0, y: size })];
  drawArrow(f, v, at, y, axisColour.y, { width, alpha });
  drawArrow(f, v, at, x, axisColour.x, { width, alpha });
  const { ctx } = f;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = f.c.ink;
  ctx.beginPath();
  ctx.arc(v.X(at.x), v.Y(at.y), width * 0.9, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (letters) {
    for (const [p, s, color] of [[apply3(m, { x: size * 1.2, y: 0 }), 'x', axisColour.x], [apply3(m, { x: 0, y: size * 1.2 }), 'y', axisColour.y]] as const) f.text(s, v.X(p.x), v.Y(p.y), { size: 15, weight: 700, color, align: 'center', base: 'middle' });
  }
  if (name) {
    const below = apply3(m, { x: -size * 0.32, y: -size * 0.32 });
    sign(f, name, v.X(below.x), v.Y(below.y) + 12);
  }
}
/** The frame's own squares, one metre each, inside the room. */
export function drawOwnGrid({ ctx }: Frame, v: View, at: Pose, room: { w: number; h: number }, { step = 1, n = 4, alpha = 0.35 } = {}): void {
  const m = pose3(at);
  ctx.save();
  ctx.beginPath();
  ctx.rect(v.X(0), v.Y(room.h), room.w * v.k, room.h * v.k);
  ctx.clip();
  ctx.globalAlpha = alpha;
  ctx.lineWidth = 1.4;
  for (const [color, across] of [[axisColour.x, false], [axisColour.y, true]] as const) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    for (let i = -n; i <= n; i++) {
      const line = across ? [{ x: i * step, y: -n * step }, { x: i * step, y: n * step }] : [{ x: -n * step, y: i * step }, { x: n * step, y: i * step }];
      line.map((p) => apply3(m, p)).forEach((p, j) => (j ? ctx.lineTo(v.X(p.x), v.Y(p.y)) : ctx.moveTo(v.X(p.x), v.Y(p.y))));
    }
    ctx.stroke();
  }
  ctx.restore();
}
/** How a place is counted in a frame: so far ahead, then so far to the left. */
export function drawWayTo(f: Frame, v: View, at: Pose, own: Place, { width = 3, alpha = 0.95 } = {}): void {
  const m = pose3(at);
  const corner = apply3(m, { x: own.x, y: 0 });
  const end = apply3(m, own);
  drawArrow(f, v, at, corner, axisColour.x, { width, dash: [7, 5], alpha });
  drawArrow(f, v, corner, end, axisColour.y, { width, dash: [7, 5], alpha });
}
/** The rover from above, on its pose. */
export const drawRoverAt = (f: Frame, v: View, at: Pose, alpha = 1): void => {
  f.ctx.save();
  f.ctx.globalAlpha = alpha;
  drawRoomRobot(f, v, at, (at.a * 180) / Math.PI);
  f.ctx.restore();
};
/** The cup that everybody in this lesson looks for, from above. */
export function drawCupTop({ ctx }: Frame, x: number, y: number, r: number, { ghost = false, color = '#e5484d' } = {}): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = ghost ? color : '#ffffff';
  ctx.lineWidth = ghost ? 2.5 : r * 0.3;
  if (ghost) ctx.setLineDash([5, 4]);
  ctx.beginPath();
  ctx.arc(r * 1.05, 0, r * 0.45, 0, Math.PI * 2);
  if (!ghost) {
    ctx.strokeStyle = color;
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  if (ghost) ctx.stroke();
  else {
    ctx.fillStyle = color;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, r * 0.72, 0, Math.PI * 2);
    ctx.fillStyle = '#5b2a1a';
    ctx.fill();
  }
  ctx.restore();
}
/** The same cup from the side. x, y is the table under it, `h` its height. */
export function drawCupSide({ ctx }: Frame, x: number, y: number, h: number): void {
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = '#e5484d';
  ctx.lineWidth = h * 0.13;
  ctx.beginPath();
  ctx.arc(x + h * 0.42, y - h * 0.52, h * 0.22, -1.5, 1.5);
  ctx.stroke();
  ctx.beginPath();
  ctx.roundRect(x - h * 0.42, y - h, h * 0.84, h, [h * 0.06, h * 0.06, h * 0.2, h * 0.2]);
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(x - h * 0.42, y - h * 0.64, h * 0.84, h * 0.14);
  ctx.restore();
}
/** Where the reader stands. Both numbers are radians. */
export interface Look {
  azimuth: number;
  height: number;
}
/** Lets the reader walk around a scene in space by dragging it. */
export function orbit({ canvas, redraw, used }: Handle, look: Look): void {
  let from = { x: 0, y: 0, ...look };
  dragging(
    canvas,
    (x, y) => {
      from = { x, y, ...look };
      used();
      return true;
    },
    (x, y) => {
      look.azimuth = from.azimuth - (x - from.x) * 0.01;
      look.height = Math.max(-0.25, Math.min(1.45, from.height + (y - from.y) * 0.008));
      redraw();
    },
    true,
  );
}
