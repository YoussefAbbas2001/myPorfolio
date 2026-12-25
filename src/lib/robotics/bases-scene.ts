/** Draws the bases of bases.ts: from above for driving, and from the side for the ground. Also used by the video. */
import { axles, body, corners, type BaseKey, type Pose, type Sole } from './bases';
import type { Frame } from './lab';
import { loopColour, type View } from './rover-scene';

type Ctx = Pick<Frame, 'ctx'>;
const dark = '#10202f';
const rubber = '#4b5b6b';
const tread = '#9fb0bf';
export const baseColour = { rolls: '#3ddc97', drags: '#ff5a5f', push: '#5db2f7' } as const;

function block(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number | number[], color: string): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}
const wrap = (x: number) => ((x % 1) + 1) % 1;

export interface TopLook {
  /** How far each wheel has rolled, in metres: front left, front right, back left, back right. */
  rolled?: readonly number[];
  /** Front wheels of the car, in radians to the left. */
  steer?: number;
  /** Seconds, for legs and propellers. */
  t?: number;
  /** Is it walking? */
  walking?: boolean;
  /** Longer or wider than the usual body, for the figure about dragging. */
  axles?: number;
  width?: number;
  color?: string;
}
/** The four places where wheels or feet are, in metres: ahead and to the left. */
export const wheelPlaces = (kind: BaseKey, length: number = axles, width: number = body.width): [number, number][] => {
  const y = width / 2 - 0.028;
  if (kind === 'two') return [[0, y], [0, -y]];
  return [[length / 2, y], [length / 2, -y], [-length / 2, y], [-length / 2, -y]];
};

/** One wheel from above. Mecanum wheels show the rollers on their top, which lean the other way than those on the floor. */
export function drawWheelTop(ctx: CanvasRenderingContext2D, long: number, wide: number, rolled: number, rollers: -1 | 0 | 1 = 0): void {
  block(ctx, -long / 2, -wide / 2, long, wide, wide * 0.3, rubber);
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-long / 2, -wide / 2, long, wide, wide * 0.3);
  ctx.clip();
  ctx.strokeStyle = tread;
  ctx.lineWidth = rollers ? long * 0.13 : long * 0.05;
  ctx.lineCap = 'butt';
  ctx.beginPath();
  const n = rollers ? 4 : 5;
  const slant = rollers * wide * 0.5;
  for (let i = -1; i <= n; i++) {
    const x = -long / 2 + ((i + wrap((rolled / long) * 1.2 * (n / 4))) / n) * long + long / (2 * n);
    ctx.moveTo(x - slant, -wide * 0.55);
    ctx.lineTo(x + slant, wide * 0.55);
  }
  ctx.stroke();
  ctx.restore();
}

function propeller(ctx: CanvasRenderingContext2D, x: number, y: number, r: number, angle: number): void {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = 'rgb(93 178 247 / 0.28)';
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.rotate(angle);
  ctx.strokeStyle = dark;
  ctx.lineWidth = r * 0.18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-r * 0.86, 0);
  ctx.lineTo(r * 0.86, 0);
  ctx.stroke();
  ctx.restore();
}

/** A robot from above. (x, y) in pixels, `k` pixels in a metre, `a` its angle on the canvas (clockwise). */
export function drawTop({ ctx }: Ctx, kind: BaseKey, x: number, y: number, k: number, a: number, look: TopLook = {}): void {
  const { rolled = [0, 0, 0, 0], steer = 0, t = 0, walking = false, color = loopColour.act } = look;
  const length = look.axles ?? axles;
  const width = look.width ?? body.width;
  const long = Math.max(body.length, length + 0.13);
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(a);
  ctx.scale(k, k);
  // On the canvas, left of the robot is up when it looks to the right.
  const places = wheelPlaces(kind, length, width).map(([u, v]) => [u, -v] as const);
  if (kind === 'legs') {
    ctx.lineCap = ctx.lineJoin = 'round';
    places.forEach(([u, v], i) => {
      const swing = walking ? Math.sin(t * 9 + (i === 0 || i === 3 ? 0 : Math.PI)) * 0.045 : 0;
      const out = Math.sign(v) * 0.035;
      ctx.strokeStyle = rubber;
      ctx.lineWidth = 0.036;
      ctx.beginPath();
      ctx.moveTo(u * 0.9, v * 0.6);
      ctx.lineTo(u + swing, v + out * 0.4);
      ctx.stroke();
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(u + swing, v + out * 0.4, 0.024, 0, Math.PI * 2);
      ctx.fill();
    });
  } else if (kind === 'tracks') {
    for (const side of [-1, 1]) {
      const w = 0.066;
      const l = length + 0.12;
      const v = side * (width / 2 - w / 2);
      block(ctx, -l / 2, v - w / 2, l, w, 0.03, rubber);
      ctx.strokeStyle = tread;
      ctx.lineWidth = 0.008;
      ctx.beginPath();
      const n = Math.round(l / 0.035);
      for (let i = 0; i < n; i++) {
        const u = -l / 2 + 0.008 + ((i + wrap((rolled[side < 0 ? 0 : 1]! / l) * n)) / n) * (l - 0.016);
        ctx.moveTo(u, v - w * 0.4);
        ctx.lineTo(u, v + w * 0.4);
      }
      ctx.stroke();
    }
  } else if (kind === 'drone') {
    ctx.strokeStyle = rubber;
    ctx.lineWidth = 0.03;
    ctx.beginPath();
    ctx.moveTo(-0.15, -0.15);
    ctx.lineTo(0.15, 0.15);
    ctx.moveTo(-0.15, 0.15);
    ctx.lineTo(0.15, -0.15);
    ctx.stroke();
    for (const [i, [u, v]] of ([[0.15, -0.15], [0.15, 0.15], [-0.15, -0.15], [-0.15, 0.15]] as const).entries()) propeller(ctx, u, v, 0.09, t * 22 * (i === 0 || i === 3 ? 1 : -1) + i);
  } else if (kind !== 'thrusters') {
    places.forEach(([u, v], i) => {
      ctx.save();
      ctx.translate(u, v);
      if (kind === 'car' && i < 2) {
        // The inner wheel turns more, so that both roll around the same middle.
        const r = steer ? length / Math.tan(steer) : 0;
        ctx.rotate(steer ? -Math.atan(length / (r + v)) : 0);
      }
      // From above, the four sets of rollers form an X.
      const rollers = kind === 'mecanum' ? (i === 0 || i === 3 ? -1 : 1) : 0;
      drawWheelTop(ctx, kind === 'two' ? 0.13 : 0.105, 0.056, rolled[i] ?? 0, rollers);
      ctx.restore();
    });
  }
  if (kind === 'two') {
    ctx.fillStyle = tread;
    ctx.beginPath();
    ctx.arc(-long / 2 + 0.035, 0, 0.026, 0, Math.PI * 2);
    ctx.fill();
  }
  const [bl, bw] = kind === 'drone' ? [0.2, 0.15] : [long, width - 0.12];
  block(ctx, -bl / 2, -bw / 2, bl, bw, [0.045, 0.075, 0.075, 0.045], color);
  block(ctx, -bl / 2 + 0.03, -bw / 2 + 0.028, bl * 0.34, bw - 0.056, 0.025, 'rgb(255 255 255 / 0.22)');
  const eye = Math.min(0.066, bw * 0.4);
  const ex = bl / 2 - eye * 0.95;
  for (const [r, c, dx, dy] of [[eye, dark, 0, 0], [eye * 0.74, loopColour.sense, eye * 0.06, 0], [eye * 0.22, '#ffffff', eye * 0.3, -eye * 0.26]] as const) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(ex + dx, dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}
/** A robot in a room whose y points up. */
export const drawBase = (f: Ctx, v: View, kind: BaseKey, p: Pose, look?: TopLook): void => drawTop(f, kind, v.X(p.x), v.Y(p.y), v.k, -p.a, look);

export interface Swept {
  x: number;
  y: number;
}
/** The floor that its body covered. */
export function drawSwept({ ctx }: Ctx, v: View, poses: readonly Pose[], color: string, alpha = 0.16): void {
  if (!poses.length) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.fillStyle = color;
  ctx.beginPath();
  const each = Math.max(1, Math.floor(poses.length / 160));
  for (let i = 0; i < poses.length; i += each) {
    const c = corners(poses[i]!);
    // Every outline runs the same way, so overlapping ones fill evenly.
    c.forEach((q, j) => (j ? ctx.lineTo(v.X(q.x), v.Y(q.y)) : ctx.moveTo(v.X(q.x), v.Y(q.y))));
    ctx.closePath();
  }
  ctx.fill('nonzero');
  ctx.restore();
}

export type SideKind = Sole | 'mecanum' | 'back' | 'drone';
export interface SideLook {
  /** Radius of its wheels, as part of its length. */
  wheel?: number;
  rolled?: number;
  tilt?: number;
  t?: number;
  walking?: boolean;
  /** Mark the wheels that have a motor. */
  driven?: 'back' | 'all';
  color?: string;
}
/** A robot from the side, looking to the right. (x, y) is the ground under its middle, `size` its length in pixels. */
export function drawSide({ ctx }: Ctx, kind: SideKind, x: number, y: number, size: number, look: SideLook = {}): void {
  const { wheel = 0.14, rolled = 0, tilt = 0, t = 0, walking = false, driven = 'all', color = loopColour.act } = look;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(tilt);
  ctx.scale(size, size);
  ctx.lineCap = ctx.lineJoin = 'round';
  let floor = wheel * 1.05;
  if (kind === 'legs') {
    floor = 0.42;
    for (const [far, u, phase] of [[1, 0.3, 0], [1, -0.3, Math.PI], [0, 0.33, Math.PI], [0, -0.27, 0]] as const) {
      const s = walking ? Math.sin(t * 8 + phase) : 0;
      const lift = walking ? Math.max(0, Math.cos(t * 8 + phase)) * 0.09 : 0;
      ctx.strokeStyle = far ? '#33424f' : rubber;
      ctx.lineWidth = 0.075;
      ctx.beginPath();
      ctx.moveTo(u, -floor);
      ctx.lineTo(u - 0.13 + s * 0.04, -floor * 0.52 - lift * 0.6);
      ctx.lineTo(u + s * 0.09, -0.035 - lift);
      ctx.stroke();
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.arc(u + s * 0.09, -0.035 - lift, 0.04, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'tracks') {
    floor = 0.2;
    // The belt: flat below, with a raised nose in front and behind.
    const belt = () => {
      ctx.beginPath();
      ctx.moveTo(-0.3, -0.03);
      ctx.lineTo(0.3, -0.03);
      ctx.lineTo(0.47, -0.19);
      ctx.quadraticCurveTo(0.5, -0.27, 0.41, -0.27);
      ctx.lineTo(-0.41, -0.27);
      ctx.quadraticCurveTo(-0.5, -0.27, -0.47, -0.19);
      ctx.closePath();
    };
    belt();
    ctx.fillStyle = '#33424f';
    ctx.fill();
    ctx.strokeStyle = rubber;
    ctx.lineWidth = 0.06;
    ctx.stroke();
    ctx.strokeStyle = tread;
    ctx.lineWidth = 0.07;
    ctx.lineCap = 'butt';
    ctx.setLineDash([0.014, 0.05]);
    ctx.lineDashOffset = -rolled;
    belt();
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = tread;
    for (const [u, v, r] of [[-0.24, -0.1, 0.055], [-0.08, -0.1, 0.055], [0.08, -0.1, 0.055], [0.24, -0.1, 0.055], [0.38, -0.2, 0.045], [-0.38, -0.2, 0.045]] as const) {
      ctx.beginPath();
      ctx.arc(u, v, r, 0, Math.PI * 2);
      ctx.fill();
    }
  } else if (kind === 'drone') {
    floor = 0.22;
    ctx.strokeStyle = rubber;
    ctx.lineWidth = 0.05;
    ctx.beginPath();
    ctx.moveTo(-0.46, -0.42);
    ctx.lineTo(0.46, -0.42);
    ctx.moveTo(-0.2, -0.24);
    ctx.lineTo(-0.27, -0.02);
    ctx.moveTo(0.2, -0.24);
    ctx.lineTo(0.27, -0.02);
    ctx.stroke();
    for (const u of [-0.44, 0.44]) {
      const wide = 0.26 * (0.35 + 0.65 * Math.abs(Math.cos(t * 26 + u)));
      block(ctx, u - 0.03, -0.52, 0.06, 0.12, 0.02, dark);
      ctx.fillStyle = 'rgb(93 178 247 / 0.35)';
      ctx.beginPath();
      ctx.ellipse(u, -0.53, 0.27, 0.035, 0, 0, Math.PI * 2);
      ctx.fill();
      block(ctx, u - wide, -0.545, wide * 2, 0.026, 0.013, dark);
    }
  } else {
    const wide = kind === 'wide';
    const r = wide ? Math.max(wheel, 0.18) : wheel;
    floor = r * 1.05;
    for (const [i, u] of [0.3, -0.3].entries()) {
      const free = driven === 'back' && i === 0;
      ctx.save();
      ctx.translate(u, -r);
      ctx.rotate(rolled / r);
      ctx.fillStyle = rubber;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.fill();
      if (wide) {
        ctx.strokeStyle = '#33424f';
        ctx.lineWidth = 0.05;
        ctx.setLineDash([0.05, 0.045]);
        ctx.beginPath();
        ctx.arc(0, 0, r * 0.93, 0, Math.PI * 2);
        ctx.stroke();
        ctx.setLineDash([]);
      }
      if (kind === 'mecanum') {
        ctx.strokeStyle = tread;
        ctx.lineWidth = r * 0.24;
        ctx.beginPath();
        for (let j = 0; j < 8; j++) {
          const q = (j / 8) * Math.PI * 2;
          ctx.moveTo(Math.cos(q) * r * 0.72, Math.sin(q) * r * 0.72);
          ctx.lineTo(Math.cos(q + 0.45) * r * 0.88, Math.sin(q + 0.45) * r * 0.88);
        }
        ctx.stroke();
      }
      ctx.fillStyle = free ? '#ffffff' : color;
      ctx.beginPath();
      ctx.arc(0, 0, r * 0.45, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = free ? tread : dark;
      ctx.lineWidth = r * 0.14;
      ctx.beginPath();
      ctx.moveTo(-r * 0.3, 0);
      ctx.lineTo(r * 0.3, 0);
      ctx.stroke();
      ctx.restore();
    }
  }
  const tall = 0.3;
  const top = -floor - tall;
  const under = kind === 'legs' || kind === 'drone' || kind === 'tracks' ? 0 : wheel * 0.4;
  const half = kind === 'drone' ? 0.27 : 0.46;
  if (kind !== 'legs' && kind !== 'drone' && kind !== 'tracks') {
    // The shell goes over the wheels: draw it above them, and leave their lower half free.
    block(ctx, -half, top - under * 0.2, half * 2, tall, [0.09, 0.15, 0.07, 0.07], color);
  } else block(ctx, -half, top, half * 2, tall, [0.09, 0.15, 0.09, 0.07], color);
  const at = top - (under ? under * 0.2 : 0);
  block(ctx, -half + 0.07, at + 0.055, half * 0.7, 0.07, 0.035, 'rgb(255 255 255 / 0.25)');
  for (const [r, c, dx, dy] of [[0.105, dark, 0, 0], [0.078, loopColour.sense, 0.008, 0], [0.023, '#ffffff', 0.034, -0.03]] as const) {
    ctx.fillStyle = c;
    ctx.beginPath();
    ctx.arc(half - 0.13 + dx, at + 0.15 + dy, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = dark;
  ctx.lineWidth = 0.022;
  ctx.beginPath();
  ctx.moveTo(-half + 0.1, at);
  ctx.lineTo(-half + 0.05, at - 0.12);
  ctx.stroke();
  ctx.fillStyle = dark;
  ctx.beginPath();
  ctx.arc(-half + 0.05, at - 0.13, 0.028, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** A shelf full of boxes, from above. */
export function drawShelf({ ctx }: Ctx, x: number, y: number, w: number, h: number): void {
  if (w <= 0 || h <= 0) return;
  block(ctx, x, y, w, h, 5, '#8f6636');
  const n = Math.max(1, Math.round(w / Math.max(26, h * 0.8)));
  const cell = (w - 6) / n;
  for (let i = 0; i < n; i++) {
    block(ctx, x + 3 + i * cell + 1.5, y + 4, cell - 3, h - 8, 3, i % 2 ? '#c99a63' : '#d8ae7c');
    ctx.fillStyle = '#e6c999';
    ctx.fillRect(x + 3 + i * cell + cell * 0.42, y + 4, cell * 0.16, h - 8);
  }
}
