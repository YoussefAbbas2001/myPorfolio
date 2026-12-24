/** Draws the way from the kitchen to the sofa, and the robot that carries the tea. */
import { drawOpenRobot, lineColour } from './anatomy-scene';
import type { Frame } from './lab';
import { loopColour } from './rover-scene';

const dark = '#10202f';

function block({ ctx }: Frame, x: number, y: number, w: number, h: number, r: number | number[], color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** A cup of tea. (x, y) is the middle of its bottom, `size` its height. `spilled` is 0 to 1. */
export function drawCup(f: Frame, x: number, y: number, size: number, { spilled = 0, steam = true }: { spilled?: number; steam?: boolean } = {}): void {
  const { ctx, t, c } = f;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spilled * 1.35);
  ctx.scale(size / 30, size / 30);
  ctx.strokeStyle = c.measure;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.arc(14, -16, 7, -1.4, 1.4);
  ctx.stroke();
  block(f, -14, -30, 28, 30, [3, 3, 9, 9], c.measure);
  block(f, -11, -29, 22, 4, 2, '#8a4b1f');
  ctx.restore();
  if (!steam || spilled) return;
  ctx.save();
  ctx.strokeStyle = c.ink3;
  ctx.lineWidth = 2;
  for (const dx of [-0.2, 0.2]) {
    ctx.beginPath();
    for (let i = 0; i <= 8; i++) ctx.lineTo(x + dx * size + Math.sin(i * 0.9 + t * 3 + dx * 9) * size * 0.07, y - size * (1.15 + i * 0.07));
    ctx.stroke();
  }
  ctx.restore();
}

/** The robot from the side with its cup. (x, y) is the floor under its middle, `size` its length. */
export function drawCarrier(f: Frame, x: number, y: number, size: number, { turned = 0, tilt = 0, spilled = 0, steam = true, cup = true }: { turned?: number; tilt?: number; spilled?: number; steam?: boolean; cup?: boolean } = {}): void {
  const { ctx } = f;
  const k = size / 184;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(k, k);
  ctx.translate(0, -48);
  drawOpenRobot(f, { lift: 0, turned });
  // A tray on the roof.
  block(f, -36, -108, 78, 8, 4, dark);
  if (cup && !spilled) drawCup(f, 4, -108, 46, { steam });
  ctx.restore();
  if (cup && spilled) {
    const far = size * (0.25 + 0.35 * spilled);
    drawCup(f, x + far, y - size * 0.85 * (1 - spilled * spilled), 46 * k, { spilled });
    if (spilled >= 1) {
      ctx.save();
      ctx.fillStyle = '#8a4b1f';
      ctx.beginPath();
      ctx.ellipse(x + far + 46 * k, y + 2, size * 0.24, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function drawCat({ ctx, t }: Frame, x: number, y: number, size: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 50, size / 50);
  ctx.fillStyle = ctx.strokeStyle = '#5b6b7a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(14, -6);
  ctx.quadraticCurveTo(34, -8, 30, -26 + Math.sin(t * 3) * 4);
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(2, -16, 16, 17, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(-8, -36, 12, 0, Math.PI * 2);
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

export interface Home {
  /** Where the middle of the robot is, 0 (kitchen) to 1 (sofa), in pixels, and how the floor leans there. */
  at: (part: number) => { x: number; y: number; tilt: number };
  size: number;
  /** Parts of the way: in front of the cat, and on the ramp. */
  cat: number;
  ramp: number;
}
/** Kitchen on the left, a ramp in the doorway, the sofa on the right. The ramp is drawn steeper than it is. */
export function drawHome(f: Frame, catAway = 0): Home {
  const { ctx, w, h, c } = f;
  const size = Math.min(118, w * 0.17, h * 0.34);
  const floor = h * 0.8;
  const rise = Math.min(26, h * 0.07);
  const [foot, top] = [w * 0.56, w * 0.67];
  const ground = (x: number) => floor - rise * Math.min(1, Math.max(0, (x - foot) / (top - foot)));

  // The kitchen: a cupboard with a kettle.
  block(f, w * 0.02, floor - h * 0.36, w * 0.11, h * 0.36, [6, 6, 0, 0], c.raised);
  block(f, w * 0.01, floor - h * 0.39, w * 0.13, h * 0.035, 3, c.ink3);
  block(f, w * 0.05, floor - h * 0.49, w * 0.05, h * 0.1, [12, 12, 4, 4], c.ink3);
  // The doorway.
  ctx.fillStyle = c.line;
  ctx.fillRect(foot - 7, h * 0.12, 7, floor - h * 0.12);
  ctx.fillRect(top + size * 0.7, h * 0.12, 7, floor - rise - h * 0.12);
  ctx.fillRect(foot - 7, h * 0.12 - 7, top + size * 0.7 - foot + 14, 7);
  // The sofa.
  const sofa = w * 0.9;
  block(f, sofa, floor - rise - h * 0.36, w * 0.09, h * 0.36, [14, 10, 0, 0], loopColour.think);
  block(f, sofa - w * 0.035, floor - rise - h * 0.16, w * 0.125, h * 0.16, 8, '#e5ad2c');
  // The floor.
  ctx.fillStyle = c.raised;
  ctx.beginPath();
  for (const [x, y] of [[0, floor], [foot, floor], [top, floor - rise], [w, floor - rise], [w, h], [0, h]] as const) ctx.lineTo(x, y);
  ctx.fill();
  const cat = w * 0.42;
  if (catAway < 1) drawCat(f, cat, floor + catAway * h * 0.3, size * 0.5);

  const [from, to] = [w * 0.15 + size / 2, sofa - w * 0.04 - size / 2];
  const part = (x: number) => (x - from) / (to - from);
  return {
    size,
    cat: part(cat - size * 0.82),
    ramp: part((foot + top) / 2),
    at: (p) => {
      const x = from + (to - from) * p;
      const [back, front] = [ground(x - size * 0.25), ground(x + size * 0.25)];
      return { x, y: (back + front) / 2, tilt: Math.atan2(front - back, size * 0.5) };
    },
  };
}

/** Blue eye beam in front of the robot, until something stops it. */
export function drawBeam({ ctx }: Frame, x: number, y: number, size: number, far: number): void {
  ctx.save();
  ctx.fillStyle = loopColour.sense;
  ctx.globalAlpha = 0.3;
  ctx.beginPath();
  ctx.moveTo(x + size * 0.42, y - size * 0.53);
  ctx.lineTo(x + far, y - size * 0.8);
  ctx.lineTo(x + far, y - size * 0.15);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** Smoke of a motor that works too hard. */
export function drawSmoke({ ctx, c, t }: Frame, x: number, y: number, size: number): void {
  ctx.save();
  ctx.fillStyle = c.ink3;
  for (let i = 0; i < 5; i++) {
    const age = (t * 0.7 + i / 5) % 1;
    ctx.globalAlpha = 0.5 * (1 - age);
    ctx.beginPath();
    ctx.arc(x - size * (0.2 + age * 0.25) + Math.sin(i * 3 + t) * 4, y - age * size * 0.7, size * (0.04 + age * 0.09), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

export const motorColour = { yellow: '#ffc94d', small: lineColour.message, big: '#a98bf0' } as const;
