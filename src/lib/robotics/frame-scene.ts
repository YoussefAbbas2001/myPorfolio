/** Draws the tall robot of the lesson "Frame and materials", the point where its weight sits, and the plates that bend. */
import { lineColour } from './anatomy-scene';
import { box, feet, type Centre, type MaterialKey } from './frame';
import type { Frame } from './lab';
import { loopColour } from './rover-scene';

const dark = '#10202f';
const steel = '#9fb0bf';
export const materialColour: Record<MaterialKey, string> = { alu: '#9fb0bf', carbon: '#3b4a5a', ply: '#d9a566', pla: '#ff6b1a', hdpe: '#5db2f7' };

export interface Ground {
  /** The middle between the wheels, on the floor, in pixels. */
  x: number;
  y: number;
  /** Pixels in a millimetre. */
  k: number;
  /** Radians, positive when the floor goes up to the right. */
  tilt: number;
}
/** Height of the axles. The robot turns around one of them when it falls, so that the wheel stays on the floor. */
const axle = 30;
/** How far it leans when its nose or its tail lies on the floor. */
export const onFloor = 0.78;
/** Runs `draw` with millimetres as units, x to the front and y pointing down from the floor. `lean` turns the robot over one pair of wheels. */
function onGround({ ctx }: Frame, { x, y, k, tilt }: Ground, lean: number, draw: () => void): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-tilt);
  ctx.scale(k, k);
  const pivot = lean > 0 ? feet.front : feet.back;
  ctx.translate(pivot, -axle);
  ctx.rotate(lean);
  ctx.translate(-pivot, axle);
  draw();
  ctx.restore();
}
/** A floor that leans, through the ground point. */
export function drawGround({ ctx, c, w, h }: Frame, { x, y, tilt }: Ground): void {
  const Y = (px: number) => y - (px - x) * Math.tan(tilt);
  ctx.fillStyle = c.raised;
  ctx.beginPath();
  for (const [px, py] of [[0, Y(0)], [w, Y(w)], [w, h], [0, h]] as const) ctx.lineTo(px, py);
  ctx.fill();
  ctx.strokeStyle = c.ink3;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(0, Y(0));
  ctx.lineTo(w, Y(w));
  ctx.stroke();
}

export function drawTall(f: Frame, ground: Ground, at: { x: number; y: number }, { lean = 0, turned = 0, held = false }: { lean?: number; turned?: number; held?: boolean } = {}): void {
  const { ctx, c } = f;
  const block = (x: number, y: number, w: number, h: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  };
  const dot = (x: number, y: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  };
  onGround(f, ground, lean, () => {
    // Mast, arm and the box that it carries.
    block(88, -262, 14, 204, 4, c.ink3);
    block(88, -219, 142, 9, 4, c.ink3);
    block(box.x - 30, -box.y - 30, 60, 60, 4, '#c99a63');
    block(box.x - 6, -box.y - 30, 12, 60, 0, '#e6c999');
    // The head.
    block(48, -316, 94, 62, 22, loopColour.act);
    dot(116, -286, 19, dark);
    dot(116, -286, 13, loopColour.sense);
    dot(121, -291, 4, '#ffffff');
    // Two posts lift the battery when it isn't on the plate.
    if (at.y > 90) for (const px of [-30, 24]) block(at.x + px, -at.y + 20, 6, at.y - 72, 0, steel);
    block(-140, -60, 280, 12, 5, c.ink3);
    for (const x of [feet.back, feet.front]) {
      dot(x, -30, 30, '#3d4c5b');
      dot(x, -30, 18, steel);
      ctx.strokeStyle = '#3d4c5b';
      ctx.lineWidth = 3.5;
      for (let i = 0; i < 3; i++) {
        const a = turned * Math.PI * 2 + (i * Math.PI) / 3;
        ctx.beginPath();
        ctx.moveTo(x - Math.cos(a) * 16, -30 - Math.sin(a) * 16);
        ctx.lineTo(x + Math.cos(a) * 16, -30 + Math.sin(a) * 16);
        ctx.stroke();
      }
      dot(x, -30, 5, dark);
    }
    block(at.x - 44, -at.y - 23, 88, 46, 7, '#3b4a5a');
    for (let i = 0; i < 4; i++) block(at.x - 39 + i * 19.5, -at.y - 17, 17, 34, 4, i % 2 ? lineColour.power : '#ff8488');
    if (held) {
      ctx.strokeStyle = c.ink;
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.roundRect(at.x - 49, -at.y - 28, 98, 56, 11);
      ctx.stroke();
    }
  });
}

/** Where a point of the robot is on the canvas. */
export function placeOf({ x, y, k, tilt }: Ground, point: { x: number; y: number }, lean = 0): { x: number; y: number } {
  const pivot = lean > 0 ? feet.front : feet.back;
  const [dx, dy] = [point.x - pivot, axle - point.y];
  const [rx, ry] = [pivot + dx * Math.cos(lean) - dy * Math.sin(lean), dx * Math.sin(lean) + dy * Math.cos(lean) - axle];
  return { x: x + k * (rx * Math.cos(tilt) + ry * Math.sin(tilt)), y: y + k * (-rx * Math.sin(tilt) + ry * Math.cos(tilt)) };
}

/** The sign for a centre of mass: a circle in four quarters. */
export function drawCentre({ ctx, c }: Frame, x: number, y: number, r: number): void {
  ctx.save();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = dark;
  for (const from of [0, Math.PI]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.arc(x, y, r, from, from + Math.PI / 2);
    ctx.fill();
  }
  ctx.strokeStyle = c.bg;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.arc(x, y, r + 1, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}
/** The plumb line down to the floor, and the green piece of floor between the wheels that has to catch it. */
export function drawPlumb(f: Frame, ground: Ground, c0: Centre, safe: boolean, lean = 0): void {
  const { ctx, c } = f;
  const { x, y, k, tilt } = ground;
  const from = placeOf(ground, c0, lean);
  const down = y - (from.x - x) * Math.tan(tilt);
  const [a, b] = [placeOf(ground, { x: feet.back, y: 0 }), placeOf(ground, { x: feet.front, y: 0 })];
  ctx.save();
  ctx.strokeStyle = safe ? c.good : c.ink3;
  ctx.lineWidth = Math.max(6, 11 * k);
  ctx.lineCap = 'butt';
  ctx.beginPath();
  ctx.moveTo(a.x, a.y + 7);
  ctx.lineTo(b.x, b.y + 7);
  ctx.stroke();
  ctx.strokeStyle = safe ? c.good : c.bad;
  ctx.lineWidth = 3;
  ctx.setLineDash([7, 6]);
  ctx.beginPath();
  ctx.moveTo(from.x, from.y);
  ctx.lineTo(from.x, Math.max(from.y, down + 7));
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = safe ? c.good : c.bad;
  ctx.beginPath();
  ctx.moveTo(from.x - 8, down - 5);
  ctx.lineTo(from.x + 8, down - 5);
  ctx.lineTo(from.x, down + 9);
  ctx.fill();
  ctx.restore();
  drawCentre(f, from.x, from.y, Math.max(9, 15 * k));
}

/** A plate on two supports with a weight in the middle. `low` is how far the middle goes down, in pixels. */
export function drawPlank({ ctx, c }: Frame, x: number, y: number, long: number, thick: number, low: number, color: string, weight = 26): void {
  const bend = (u: number) => low * (u < 0.5 ? 3 * u - 4 * u ** 3 : 3 * (1 - u) - 4 * (1 - u) ** 3);
  ctx.save();
  ctx.fillStyle = c.ink3;
  for (const px of [x, x + long]) {
    ctx.beginPath();
    ctx.moveTo(px, y + thick);
    ctx.lineTo(px - 8, y + thick + 14);
    ctx.lineTo(px + 8, y + thick + 14);
    ctx.fill();
  }
  ctx.fillStyle = color;
  ctx.strokeStyle = c.ink3;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) ctx.lineTo(x + (long * i) / 40, y + bend(i / 40));
  for (let i = 40; i >= 0; i--) ctx.lineTo(x + (long * i) / 40, y + thick + bend(i / 40));
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  const [mx, my] = [x + long / 2, y + low];
  ctx.fillStyle = c.ink2;
  ctx.beginPath();
  ctx.roundRect(mx - weight * 0.62, my - weight * 0.8, weight * 1.24, weight * 0.8, 3);
  ctx.fill();
  ctx.lineWidth = 3;
  ctx.strokeStyle = c.ink2;
  ctx.beginPath();
  ctx.arc(mx, my - weight * 0.86, weight * 0.22, Math.PI, 0);
  ctx.stroke();
  ctx.restore();
}
