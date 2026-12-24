/** Draws the workbench of the safety lesson: tables, the stop switch and lithium packs. */
import type { Frame } from './lab';
import { cell } from './safety';

const dark = '#10202f';

export function block({ ctx }: Frame, x: number, y: number, w: number, h: number, r: number | number[], color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** A table top from x0 to x1 with two legs down to the floor. */
export function drawTable(f: Frame, x0: number, x1: number, y: number, floor: number): void {
  for (const x of [x0 + 22, x1 - 34]) block(f, x, y + 8, 12, floor - y - 8, 0, '#8a654a');
  block(f, x0, y, x1 - x0, 13, 4, '#b0835f');
}

/** The big red button on its yellow plate. (x, y) is the middle of its bottom. `down` is 0 to 1. */
export function drawStop(f: Frame, x: number, y: number, size: number, down: number): void {
  block(f, x - size * 0.6, y - size * 0.34, size * 1.2, size * 0.34, 4, '#ffc94d');
  block(f, x - size * 0.2, y - size * 0.5, size * 0.4, size * 0.2, 0, dark);
  const top = y - size * (0.86 - 0.22 * down);
  block(f, x - size * 0.42, top, size * 0.84, size * 0.36, [size * 0.3, size * 0.3, 4, 4], '#e5484d');
}

/** A hand that comes from above and points at (x, y). */
export function drawHand({ ctx }: Frame, x: number, y: number, size: number, lean = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(lean);
  ctx.scale(size / 60, size / 60);
  const bar = (px: number, py: number, w: number, h: number, r: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(px, py, w, h, r);
    ctx.fill();
  };
  bar(-2, -120, 34, 66, 6, '#27407a');
  bar(1, -66, 28, 20, 6, '#edb592');
  bar(-7, -54, 40, 34, 13, '#edb592');
  bar(-7, -44, 12, 44, 6, '#edb592');
  for (const dx of [7, 16, 25]) bar(dx, -34, 9, 22, 4.5, '#d9946f');
  ctx.restore();
}

interface PackLook {
  puff?: number;
  dent?: boolean;
  smoke?: boolean;
}
/** A soft lithium pack from the side, with its two wires. (x, y) is the middle. The filling shows how full it is. */
export function drawPack(f: Frame, x: number, y: number, w: number, volts: number, { puff = 0, dent = false, smoke = false }: PackLook = {}): void {
  const { ctx, c, t } = f;
  const h = w * 0.46;
  const [l, r, u, d] = [x - w / 2, x + w / 2, y - h / 2, y + h / 2];
  ctx.save();
  ctx.lineWidth = Math.max(4, w * 0.028);
  for (const [dy, color] of [[-0.2, '#ff5a5f'], [0.12, c.ink3]] as const) {
    ctx.strokeStyle = color;
    ctx.beginPath();
    ctx.moveTo(r - 4, y + dy * h);
    ctx.bezierCurveTo(r + w * 0.12, y + dy * h, r + w * 0.08, y + dy * h * 0.3 - 6, r + w * 0.22, y + dy * h * 0.5);
    ctx.stroke();
  }
  block(f, r + w * 0.19, y - h * 0.18, w * 0.11, h * 0.32, 4, '#ffc94d');
  const bulge = puff * h * 0.55;
  // A swollen pack is a pillow, so its long sides run right into the ends.
  const corner = 10 - 8 * puff;
  const outline = () => {
    ctx.beginPath();
    ctx.moveTo(l + corner, u);
    ctx.quadraticCurveTo(x, u - bulge, r - (dent ? w * 0.2 : corner), u);
    if (dent) ctx.lineTo(r - w * 0.13, u + h * 0.24), ctx.lineTo(r - w * 0.05, u + h * 0.2);
    ctx.quadraticCurveTo(r, dent ? u + h * 0.24 : u, r, dent ? u + h * 0.36 : u + corner);
    ctx.lineTo(r, d - corner);
    ctx.quadraticCurveTo(r, d, r - corner, d);
    ctx.quadraticCurveTo(x, d + bulge, l + corner, d);
    ctx.quadraticCurveTo(l, d, l, d - corner);
    ctx.lineTo(l, u + corner);
    ctx.quadraticCurveTo(l, u, l + corner, u);
    ctx.closePath();
  };
  outline();
  ctx.fillStyle = '#36506b';
  ctx.fill();
  ctx.save();
  ctx.clip();
  const full = Math.min(1, Math.max(0, (volts - 3) / (cell.full - 3)));
  ctx.fillStyle = volts < cell.low ? '#ffc94d' : '#48c78e';
  ctx.fillRect(l, u - bulge, w * full, h + 2 * bulge);
  if (volts < cell.empty) {
    ctx.fillStyle = '#e5484d';
    ctx.fillRect(l, u - bulge, w * 0.05, h + 2 * bulge);
  }
  ctx.restore();
  outline();
  ctx.strokeStyle = dark;
  ctx.lineWidth = 3;
  ctx.stroke();
  block(f, x - w * 0.24, y - h * 0.2, w * 0.48, h * 0.4, 7, '#ffffff');
  f.text(`${volts.toFixed(volts * 10 % 1 ? 2 : 1)} V a cell`, x, y + 1, { size: Math.max(12, w * 0.066), weight: 750, align: 'center', base: 'middle', color: dark });
  if (smoke) {
    ctx.fillStyle = c.ink3;
    for (let i = 0; i < 9; i++) {
      const age = (t * 0.6 + i / 9) % 1;
      ctx.globalAlpha = 0.6 * (1 - age);
      ctx.beginPath();
      ctx.arc(l + w * 0.18 + Math.sin(i * 2.4 + t * 1.5) * w * 0.07 * (1 + age), u - age * h * 1.1, w * (0.025 + age * 0.07), 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}
