/** Draws the disc with windows, its two light eyes and what they see. Also lets the reader turn a wheel by hand. */
import { edges, eyes, type Eyes } from './encoder';
import type { Frame } from './lab';
import { pointerAt } from './maths-scene';

/** A and B have one colour each, in every figure and in the video. */
export const eyeColour = { a: '#ff6b1a', b: '#2f8fe0' } as const;
const dark = '#10202f';
const light = '#ffd977';

interface DiscLook {
  windows: number;
  /** Turned by this much, in counts. Forward is clockwise. */
  position: number;
  /** One eye, or two of them this far apart, in windows. */
  gap?: number;
  how?: 'one' | 'two';
  /** A mark of paint, to see a full turn. */
  mark?: boolean;
}
export const angleOf = (position: number, windows: number): number => (position / (windows * edges)) * Math.PI * 2;

/** The disc, with its eyes at the top. An eye shines when a window is in front of it. */
export function drawDisc(f: Frame, x: number, y: number, r: number, { windows, position, gap = 0.25, how = 'two', mark = false }: DiscLook): void {
  const { ctx, text } = f;
  const pitch = (Math.PI * 2) / windows;
  const top = -Math.PI / 2;
  const [inside, outside] = [r * 0.66, r * 0.9];
  ctx.save();
  ctx.translate(x, y);
  ctx.save();
  ctx.rotate(angleOf(position, windows));
  ctx.fillStyle = '#33475a';
  ctx.strokeStyle = '#6f8599';
  ctx.lineWidth = Math.max(2, r * 0.02);
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#dfe8f0';
  for (let i = 0; i < windows; i++) {
    const [from, to] = [top + (i - 0.5) * pitch, top + i * pitch];
    ctx.beginPath();
    ctx.arc(0, 0, outside, from, to);
    ctx.arc(0, 0, inside, to, from, true);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#ff6b1a';
  ctx.beginPath();
  ctx.arc(0, 0, r * 0.36, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#33475a';
  ctx.lineWidth = r * 0.07;
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(i * 1.2566) * r * 0.32, Math.sin(i * 1.2566) * r * 0.32);
  }
  ctx.stroke();
  if (mark) {
    ctx.fillStyle = '#e5484d';
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, -r * 0.5, Math.max(6, r * 0.07), 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  }
  ctx.restore();

  const seen = eyes(position, gap);
  const size = Math.max(8, Math.min(r * 0.13, pitch * r * 0.13));
  const middle = (inside + outside) / 2;
  for (const i of how === 'one' ? ([0] as const) : ([0, 1] as const)) {
    const at = top + i * gap * pitch;
    const [ex, ey] = [Math.cos(at) * middle, Math.sin(at) * middle];
    const color = i ? eyeColour.b : eyeColour.a;
    // The name stands outside, on a short line. Eyes that are close together get their names apart.
    const out = at + (i ? 1 : -1) * Math.max(0, 0.2 - (gap * pitch) / 2) * (how === 'two' ? 1 : 0);
    const [nx, ny] = [Math.cos(out) * r * 1.19, Math.sin(out) * r * 1.19];
    ctx.strokeStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(ex, ey);
    ctx.lineTo(nx, ny);
    ctx.stroke();
    if (seen[i]) {
      ctx.globalAlpha = 0.5;
      ctx.fillStyle = light;
      ctx.beginPath();
      ctx.arc(ex, ey, size * 1.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = seen[i] ? light : dark;
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(3, size * 0.4);
    ctx.beginPath();
    ctx.arc(ex, ey, size, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(nx, ny, 14, 0, Math.PI * 2);
    ctx.fill();
    text(i ? 'B' : 'A', nx, ny + 1, { align: 'center', base: 'middle', size: 16, weight: 750, color: '#ffffff' });
  }
  ctx.restore();
}

/** An arrow around the disc: which way it is going. */
export function drawWay({ ctx }: Frame, x: number, y: number, r: number, way: number, color: string): void {
  if (!way) return;
  const [from, to] = way > 0 ? [Math.PI * 0.62, Math.PI * 0.38] : [Math.PI * 0.38, Math.PI * 0.62];
  ctx.save();
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = 6;
  ctx.beginPath();
  // Clockwise at the top is to the left at the bottom.
  ctx.arc(x, y, r, way > 0 ? to : from, way > 0 ? from : to, way < 0);
  ctx.stroke();
  const end = way > 0 ? from : to;
  ctx.translate(x + Math.cos(end) * r, y + Math.sin(end) * r);
  ctx.rotate(end + (way > 0 ? Math.PI / 2 : -Math.PI / 2));
  ctx.beginPath();
  ctx.moveTo(15, 0);
  ctx.lineTo(-7, -12);
  ctx.lineTo(-7, 12);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** What an eye has seen, as a line that is high in the light. The newest value is on the right. */
export function drawTrace({ ctx, text, c }: Frame, box: { x: number; y: number; w: number; h: number }, values: readonly (0 | 1)[], color: string, name: string): void {
  const { x, y, w, h } = box;
  const Y = (v: number) => y + h * (v ? 0.12 : 0.88);
  text(name, x, y + h / 2, { size: 18, weight: 750, color, base: 'middle' });
  const [left, wide] = [x + 26, w - 26];
  ctx.save();
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(left, Y(0));
  ctx.lineTo(left + wide, Y(0));
  ctx.stroke();
  ctx.strokeStyle = color;
  ctx.lineWidth = 3.5;
  ctx.lineJoin = 'miter';
  ctx.beginPath();
  values.forEach((v, i) => {
    const at = left + (i / Math.max(1, values.length - 1)) * wide;
    if (i) ctx.lineTo(at, Y(values[i - 1]!));
    ctx.lineTo(at, Y(v));
  });
  ctx.stroke();
  ctx.restore();
}

/** Remembers what the eyes saw, one entry per small bit of turning, for drawTrace. */
export function tape(length = 160) {
  let seen: Eyes[] = [];
  return {
    clear: () => void (seen = []),
    add(e: Eyes) {
      seen.push(e);
      if (seen.length > length) seen.shift();
    },
    /** Always `length` long, so that the newest value stays on the right. */
    of: (i: 0 | 1): (0 | 1)[] => [...Array<0 | 1>(Math.max(0, length - seen.length)).fill(seen[0]?.[i] ?? 0), ...seen.map((e) => e[i])],
  };
}

/**
 * Lets the reader turn something around (x, y). `turn` gets the angle since the last move, clockwise in radians.
 * The disc must be touched, so that a phone can still scroll beside it.
 */
export function turnByHand(canvas: HTMLCanvasElement, disc: () => { x: number; y: number; r: number }, turn: (by: number) => void): void {
  let last: number | undefined;
  const at = (e: PointerEvent) => {
    const [px, py] = pointerAt(canvas, e);
    const { x, y, r } = disc();
    return { angle: Math.atan2(py - y, px - x), inside: Math.hypot(px - x, py - y) < r * 1.15 };
  };
  canvas.addEventListener('touchstart', (e) => {
    const [touch, box, { x, y, r }] = [e.touches[0]!, canvas.getBoundingClientRect(), disc()];
    if (Math.hypot(touch.clientX - box.left - x, touch.clientY - box.top - y) < r * 1.15) e.preventDefault();
  }, { passive: false });
  canvas.addEventListener('pointerdown', (e) => {
    const p = at(e);
    if (!p.inside) return;
    canvas.setPointerCapture(e.pointerId);
    last = p.angle;
  });
  canvas.addEventListener('pointermove', (e) => {
    const p = at(e);
    if (last === undefined) return void (canvas.style.cursor = p.inside ? 'grab' : '');
    canvas.style.cursor = 'grabbing';
    // The short way round, also across the left side where the angle jumps.
    const by = Math.atan2(Math.sin(p.angle - last), Math.cos(p.angle - last));
    last = p.angle;
    turn(by);
  });
  for (const name of ['pointerup', 'pointercancel'] as const) canvas.addEventListener(name, () => void (last = undefined));
}

/**
 * The two buttons of Roll.astro turn while they are held. `nudge` runs at once on every press, so they also work without motion.
 * Returns the present direction.
 */
export function rollButtons(root: HTMLElement, nudge: (way: number) => void): () => number {
  let way = 0;
  root.querySelectorAll<HTMLButtonElement>('[data-roll]').forEach((b) => {
    const hold = (on: boolean) => {
      way = on ? Number(b.dataset.roll) : 0;
      b.toggleAttribute('data-held', on);
      if (on) nudge(way);
    };
    // Pressing the other button takes the focus away from this one. That must not stop the other one.
    const release = () => b.hasAttribute('data-held') && hold(false);
    b.addEventListener('pointerdown', (e) => {
      b.setPointerCapture(e.pointerId);
      hold(true);
    });
    for (const name of ['pointerup', 'pointercancel', 'blur'] as const) b.addEventListener(name, release);
    b.addEventListener('contextmenu', (e) => e.preventDefault());
    b.addEventListener('keydown', (e) => (e.key === ' ' || e.key === 'Enter') && !e.repeat && hold(true));
    b.addEventListener('keyup', release);
  });
  return () => way;
}
