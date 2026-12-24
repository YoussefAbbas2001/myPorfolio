/** Draws the living room of maths.ts from above: metres on the floor, thick arrows, the sofa, the ball and the cat. */
import type { Frame } from './lab';
import { bodyRadius, sofa, type Arrow } from './maths';
import { body } from './rover';
import { drawRobot, type View } from './rover-scene';

/** The robot's two own directions have one colour each, in every figure and in the video. */
export const ownColour = { ahead: '#ff6b1a', left: '#2f8fe0' } as const;

/** Fits a room of w by h metres into the canvas, with a line for every metre. y points up. */
export function drawFloor({ ctx, c, w, h, text }: Frame, room: { w: number; h: number }, numbers = true): View {
  const edge = numbers ? 22 : 8;
  const k = Math.min((w - edge - 10) / room.w, (h - edge - 10) / room.h);
  const left = (w - room.w * k + (numbers ? 12 : 0)) / 2;
  const bottom = (h + room.h * k - (numbers ? 12 : 0)) / 2;
  const view: View = { X: (x) => left + x * k, Y: (y) => bottom - y * k, k };
  ctx.save();
  ctx.fillStyle = c.surface;
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(left, bottom - room.h * k, room.w * k, room.h * k, 10);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = 1; x < room.w; x++) {
    ctx.moveTo(view.X(x), view.Y(0));
    ctx.lineTo(view.X(x), view.Y(room.h));
  }
  for (let y = 1; y < room.h; y++) {
    ctx.moveTo(view.X(0), view.Y(y));
    ctx.lineTo(view.X(room.w), view.Y(y));
  }
  ctx.stroke();
  ctx.restore();
  if (numbers) {
    for (let x = 0; x <= room.w; x++) text(x === room.w ? `${x} m` : String(x), view.X(x), bottom + 17, { size: 12.5, color: c.ink3, align: x === room.w ? 'right' : 'center' });
    for (let y = 1; y <= room.h; y++) text(String(y), left - 8, view.Y(y) + (y === room.h ? 6 : 0), { size: 12.5, color: c.ink3, align: 'right', base: 'middle' });
  }
  return view;
}

/** A thick arrow from one place in the room to another. */
export function drawArrow({ ctx }: Frame, { X, Y }: View, from: Arrow, to: Arrow, color: string, { width = 5, dash = [] as number[], alpha = 1 } = {}): void {
  const [x1, y1, x2, y2] = [X(from.x), Y(from.y), X(to.x), Y(to.y)];
  const long = Math.hypot(x2 - x1, y2 - y1);
  if (long < 3) return;
  const head = Math.min(width * 3.2, long * 0.6);
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x1, y1);
  ctx.rotate(Math.atan2(y2 - y1, x2 - x1));
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = dash.length ? 'butt' : 'round';
  ctx.setLineDash(dash);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(long - head * 0.8, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(long, 0);
  ctx.lineTo(long - head, -head * 0.55);
  ctx.lineTo(long - head, head * 0.55);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A round grip at the end of something that can be dragged. */
export function drawGrip({ ctx, c }: Frame, x: number, y: number, color: string, r = 10): void {
  ctx.save();
  ctx.fillStyle = c.bg;
  ctx.strokeStyle = color;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.restore();
}

/** The small robot. `deg` is its heading in the room, to the left from the x direction. */
export function drawRoomRobot(f: Frame, v: View, at: Arrow, deg: number, look: { rolled?: number } = {}): void {
  // The robot of rover-scene.ts, as large as this room needs it.
  drawRobot(f, { ...v, k: (v.k * bodyRadius) / body.radius }, { ...at, a: (-deg * Math.PI) / 180 }, look);
}

export function drawBall({ ctx }: Frame, { X, Y, k }: View, at: Arrow, { rolled = 0, ghost = false }: { rolled?: number; ghost?: boolean } = {}): void {
  const r = Math.max(7, k * 0.13);
  ctx.save();
  ctx.translate(X(at.x), Y(at.y));
  if (ghost) {
    ctx.strokeStyle = '#e5484d';
    ctx.lineWidth = 2;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    return;
  }
  ctx.rotate(rolled * 5);
  ctx.fillStyle = '#e5484d';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = Math.max(2, r * 0.2);
  ctx.beginPath();
  ctx.arc(-r * 0.9, 0, r * 0.95, -0.95, 0.95);
  ctx.moveTo(r * 0.36, -r * 0.77);
  ctx.arc(r * 0.9, 0, r * 0.95, Math.PI + 0.95, Math.PI - 0.95, true);
  ctx.stroke();
  ctx.restore();
}

export function drawSofa({ ctx, text }: Frame, { X, Y, k }: View): void {
  const [x, y, w, h] = [X(sofa.x - sofa.w / 2), Y(sofa.y + sofa.h / 2), sofa.w * k, sofa.h * k];
  const block = (bx: number, by: number, bw: number, bh: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(bx, by, bw, bh, r);
    ctx.fill();
  };
  block(x, y, w, h, k * 0.12, '#6c5bb0');
  block(x + w * 0.12, y + h * 0.3, w * 0.37, h * 0.64, k * 0.07, '#8573cc');
  block(x + w * 0.51, y + h * 0.3, w * 0.37, h * 0.64, k * 0.07, '#8573cc');
  text('Sofa', x + w / 2, y + h * 0.17, { size: 13, weight: 700, color: '#ffffff', align: 'center', base: 'middle' });
}

/** The cat, from the side, sitting and looking to the left. (x, y) is the floor under it, `size` its height. */
export function drawCat({ ctx }: Frame, x: number, y: number, size: number, { alpha = 1, color = '#5b6b7a' } = {}): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(size / 56, size / 56);
  ctx.fillStyle = ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.quadraticCurveTo(34, -8, 30, -26);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(2, -16, 16, 17, 0, 0, Math.PI * 2);
  ctx.ellipse(-8, -36, 12, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  for (const [px, py] of [[-19, -41], [-18, -55], [-9, -46], [-7, -46], [2, -55], [3, -41]] as const) ctx.lineTo(px, py);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#ffc94d';
  for (const ex of [-13, -5]) {
    ctx.beginPath();
    ctx.arc(ex, -37, 2.4, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

/** Where on the canvas a pointer is. */
export const pointerAt = (canvas: HTMLCanvasElement, e: PointerEvent): [number, number] => {
  const b = canvas.getBoundingClientRect();
  return [e.clientX - b.left, e.clientY - b.top];
};
/**
 * Calls `start` when a finger or the mouse goes down. If it returns true, `move` follows until the pointer is lifted.
 * With `sideways`, a finger that moves up or down still scrolls the page.
 */
export function dragging(canvas: HTMLCanvasElement, start: (x: number, y: number) => boolean, move: (x: number, y: number) => void, sideways = false): void {
  let held = false;
  canvas.style.cursor = 'grab';
  canvas.style.touchAction = 'pan-y';
  // The page stands still only while a finger holds something.
  canvas.addEventListener('touchstart', (e) => {
    const [touch, b] = [e.touches[0]!, canvas.getBoundingClientRect()];
    if (!sideways && start(touch.clientX - b.left, touch.clientY - b.top)) e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('pointerdown', (e) => {
    held = start(...pointerAt(canvas, e));
    if (!held) return;
    canvas.setPointerCapture(e.pointerId);
    canvas.style.cursor = 'grabbing';
    move(...pointerAt(canvas, e));
  });
  canvas.addEventListener('pointermove', (e) => held && move(...pointerAt(canvas, e)));
  for (const name of ['pointerup', 'pointercancel'] as const) {
    canvas.addEventListener(name, () => {
      held = false;
      canvas.style.cursor = 'grab';
    });
  }
}
