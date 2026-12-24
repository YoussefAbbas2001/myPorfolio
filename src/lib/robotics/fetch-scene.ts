/** Draws the small orange robot from the side while it fetches a cup: its lift arm, the low table, and you on the sofa. */
import { drawOpenRobot } from './anatomy-scene';
import type { Moment } from './flowchart';
import type { Frame } from './lab';
import { loopColour } from './rover-scene';

const dark = '#10202f';
const steel = '#9fb0bf';
/** The drawing is 760 units wide and 300 high. The floor is at y = 0. */
const size = { w: 760, h: 300 };
const table = 640;
const homeX = 235;
const tableX = table - 150;
const reach = 150;
const handY = { up: -148, down: -84 } as const;

type Ctx = CanvasRenderingContext2D;
const block = (ctx: Ctx, x: number, y: number, w: number, h: number, r: number, color: string) => {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
};
/** A cup, standing at (x, y), which is the middle of its bottom. */
function drawCup(ctx: Ctx, x: number, y: number, tilt = 0): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.strokeStyle = '#2f7fc4';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(16, -19, 9, 9, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = loopColour.sense;
  ctx.beginPath();
  ctx.moveTo(-16, -36);
  ctx.lineTo(16, -36);
  ctx.lineTo(13, 0);
  ctx.lineTo(-13, 0);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}
function drawSofa({ ctx, text, c }: Frame): void {
  block(ctx, 14, -96, 34, 88, 12, '#6c5bb0');
  block(ctx, 22, -52, 96, 42, 10, '#8573cc');
  block(ctx, 96, -66, 24, 56, 9, '#6c5bb0');
  block(ctx, 26, -10, 10, 10, 2, dark);
  block(ctx, 102, -10, 10, 10, 2, dark);
  text('You', 66, -112, { size: 20, weight: 700, color: c.ink, align: 'center' });
}
/** From the side of the table that the robot sees: a top on two legs. */
function drawTable(ctx: Ctx): void {
  block(ctx, table - 42, -62, 9, 62, 2, '#8f6636');
  block(ctx, table + 33, -62, 9, 62, 2, '#8f6636');
  block(ctx, table - 52, -70, 104, 11, 4, '#c99a63');
}

const ease = (u: number): number => u * u * (3 - 2 * u);
const mix = (a: number, b: number, u: number): number => a + (b - a) * u;

/** Draws the way from one moment to the next. `u` goes from 0 to 1, and `say` is written over the robot. */
export function drawFetch(f: Frame, from: Moment, to: Moment, u: number, say = ''): void {
  const { ctx, w, h, c, text } = f;
  const k = Math.min(w / size.w, h / size.h);
  const e = ease(Math.max(0, Math.min(1, u)));
  const x = mix(from.at ? tableX : homeX, to.at ? tableX : homeX, e);
  const hand = mix(handY[from.arm], handY[to.arm], e);
  const gap = mix(from.hand === 'open' ? 28 : 17, to.hand === 'open' ? 28 : 17, e);
  ctx.save();
  ctx.translate((w - size.w * k) / 2, h / 2 + (size.h / 2 - 26) * k);
  ctx.scale(k, k);
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(4, 1.5);
  ctx.lineTo(size.w - 4, 1.5);
  ctx.stroke();
  drawSofa(f);
  drawTable(ctx);

  // The cup, wherever it is. It falls when it leaves the table or the hand.
  const place = (cup: Moment['cup'], at: Moment, y: number): [number, number, number] =>
    cup === 'hand' ? [x + reach, y + 16, 0] : cup === 'floor' ? [at.at ? table + 78 : table - 80, -13, Math.PI / 2] : [table, -70, 0];
  if (to.cup !== 'none') {
    const a = place(from.cup, from, hand);
    const b = place(to.cup, to, hand);
    // It only starts to move when the hand touches it, and it falls faster and faster.
    const fall = from.cup === to.cup ? 1 : to.cup === 'hand' ? 0 : Math.max(0, (e - 0.45) / 0.55);
    if (to.cup === 'hand' && from.cup !== 'hand') drawCup(ctx, table, -70);
    else drawCup(ctx, mix(a[0], b[0], fall), mix(a[1], b[1], fall * fall), mix(a[2], b[2], fall));
  }

  // The robot is 180 wide, and its wheels end 48 under its frame.
  ctx.save();
  ctx.translate(x, -48);
  drawOpenRobot(f, { lift: 0, turned: x / 176 });
  ctx.restore();
  block(ctx, x + 92, -178, 10, 150, 4, steel);
  block(ctx, x + 86, hand - 13, 22, 22, 6, dark);
  block(ctx, x + 98, hand - 32, reach - 98 + gap, 10, 4, loopColour.think);
  for (const side of [-1, 1]) block(ctx, x + reach + side * gap - 4, hand - 32, 8, 42, 3, loopColour.think);

  if (say) {
    ctx.font = `700 19px ${getComputedStyle(ctx.canvas).fontFamily}`;
    const width = ctx.measureText(say).width + 30;
    block(ctx, x - width / 2, -232, width, 38, 12, c.ink);
    ctx.beginPath();
    ctx.moveTo(x - 8, -196);
    ctx.lineTo(x + 8, -196);
    ctx.lineTo(x, -184);
    ctx.fill();
    text(say, x, -212, { size: 19, weight: 700, color: c.bg, align: 'center', base: 'middle' });
  }
  ctx.restore();
}
