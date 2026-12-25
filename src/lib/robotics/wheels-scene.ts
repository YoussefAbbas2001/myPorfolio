/** Draws the robots of wheels.ts from above: their wheels with moving rollers, their arrows, and the floor under them. */
import type { Frame } from './lab';
import { drawArrow, ownColour } from './maths-scene';
import type { View } from './rover-scene';
import { move, robot, wheelSpeeds, type Place, type Pose, type Twist, type Wheel } from './wheels';

/** The three ingredients of every motion have one colour each, in every figure and in the video. */
export const partColour = { ...ownColour, turn: '#8b5cf6' } as const;
const dark = '#10202f';
/** How wide a wheel is, in metres. */
const wide = 0.044;

/** Distance that every wheel has rolled, in metres. Keeps the rollers moving. */
export type Rolled = number[];
export const rollOn = (rolled: Rolled, speeds: readonly number[], dt: number): void => speeds.forEach((v, i) => (rolled[i] = (rolled[i] ?? 0) + v * dt));

/** Runs `draw` with the robot's own axes: x ahead, y left, in pixels. */
function within({ ctx }: Frame, { X, Y, k }: View, at: Pose, draw: (k: number) => void): void {
  ctx.save();
  ctx.translate(X(at.x), Y(at.y));
  ctx.rotate(-at.a);
  ctx.scale(1, -1);
  draw(k);
  ctx.restore();
}

/** One wheel in the robot's axes. Rubber has treads, the others have rollers, as you see them from above. */
export function drawWheel({ ctx }: Frame, k: number, w: Wheel, { rolled = 0, rubber = false } = {}): void {
  const [long, half] = [robot.radius * 2 * k, (wide * k) / 2];
  ctx.save();
  ctx.translate(w.x * k, w.y * k);
  ctx.rotate(w.drive);
  ctx.beginPath();
  ctx.roundRect(-long / 2, -half, long, half * 2, long * 0.09);
  ctx.fillStyle = rubber ? '#33475a' : dark;
  ctx.fill();
  // The edge keeps a dark wheel visible on a dark page.
  ctx.strokeStyle = '#6f8599';
  ctx.lineWidth = Math.max(2, long * 0.05);
  ctx.stroke();
  ctx.clip();
  // On top, the rollers lie the other way round than on the floor.
  const lean = rubber ? Math.PI / 2 : -(w.grip - w.drive);
  const straight = !rubber && Math.abs(lean) < 0.01;
  const gap = long / (rubber ? 6 : straight ? 2.6 : 3.4);
  const shift = (((rolled * k) % gap) + gap) % gap;
  ctx.strokeStyle = rubber ? '#7f93a6' : '#d5dfe8';
  ctx.lineWidth = rubber ? Math.max(1, long * 0.035) : straight ? half * 0.72 : gap * 0.46;
  ctx.lineCap = rubber ? 'butt' : 'round';
  ctx.beginPath();
  const reachOut = rubber ? half * 0.8 : straight ? gap * 0.24 : half * 0.95;
  for (let i = -3; i <= 4; i++) {
    for (const row of straight ? [-1, 1] : [0]) {
      const [cx, cy] = [(i - 0.5) * gap + shift + (row > 0 ? gap / 2 : 0), row * half * 0.48];
      ctx.moveTo(cx - Math.cos(lean) * reachOut, cy - Math.sin(lean) * reachOut);
      ctx.lineTo(cx + Math.cos(lean) * reachOut, cy + Math.sin(lean) * reachOut);
    }
  }
  ctx.stroke();
  ctx.restore();
}

interface Look {
  rolled?: Rolled;
  rubber?: boolean;
  /** Only an outline, for where it should have been. */
  ghost?: boolean;
}
export function drawBase(f: Frame, v: View, at: Pose, wheels: readonly Wheel[], { rolled = [], rubber = wheels.length === 2, ghost = false }: Look = {}): void {
  const { ctx, c } = f;
  within(f, v, at, (k) => {
    const body = () => {
      ctx.beginPath();
      if (wheels[0]!.drive) ctx.arc(0, 0, 0.112 * k, 0, Math.PI * 2);
      else ctx.roundRect(-0.125 * k, -0.072 * k, 0.25 * k, 0.144 * k, [0.03 * k, 0.055 * k, 0.055 * k, 0.03 * k]);
    };
    if (ghost) {
      ctx.strokeStyle = c.ink3;
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      body();
      ctx.stroke();
      for (const w of wheels) {
        ctx.save();
        ctx.translate(w.x * k, w.y * k);
        ctx.rotate(w.drive);
        ctx.strokeRect(-robot.radius * k, (-wide * k) / 2, robot.radius * 2 * k, wide * k);
        ctx.restore();
      }
      ctx.beginPath();
      ctx.arc(0.055 * k, 0, 0.035 * k, 0, Math.PI * 2);
      ctx.stroke();
      return;
    }
    // The axles, so that a wheel never floats.
    ctx.strokeStyle = '#7f93a6';
    ctx.lineWidth = Math.max(3, 0.018 * k);
    ctx.beginPath();
    for (const w of wheels) {
      ctx.moveTo(wheels[0]!.drive ? 0 : w.x * k, 0);
      ctx.lineTo(w.x * k, w.y * k);
    }
    ctx.stroke();
    wheels.forEach((w, i) => drawWheel(f, k, w, { rolled: rolled[i], rubber }));
    ctx.fillStyle = '#ff6b1a';
    body();
    ctx.fill();
    ctx.fillStyle = 'rgb(255 255 255 / 0.2)';
    ctx.beginPath();
    ctx.roundRect(-0.09 * k, -0.048 * k, 0.075 * k, 0.096 * k, 0.02 * k);
    ctx.fill();
    for (const [r, x, y, color] of [[0.046, 0.052, 0, dark], [0.035, 0.055, 0, '#5db2f7'], [0.011, 0.066, 0.013, '#ffffff']] as const) {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(x * k, y * k, r * k, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

/** A place on the robot, in the room. */
export const onRobot = (at: Pose, { x, y }: Place): Place => ({ x: at.x + x * Math.cos(at.a) - y * Math.sin(at.a), y: at.y + x * Math.sin(at.a) + y * Math.cos(at.a) });

/** An arrow on every wheel. `along` is the way the motor drives it, or the way it pulls the robot. `long` is metres on the floor for 1 m/s. */
export function drawWheelArrows(f: Frame, v: View, at: Pose, wheels: readonly Wheel[], speeds: readonly number[], { long = 0.3, along = 'drive' as 'drive' | 'grip', color = '', width = 6 } = {}): void {
  wheels.forEach((w, i) => {
    const size = speeds[i]! * long * (along === 'grip' ? Math.cos(w.grip - w.drive) : 1);
    if (Math.abs(size) * v.k < 4) return;
    const from = onRobot(at, w);
    const a = at.a + w[along];
    drawArrow(f, v, from, { x: from.x + Math.cos(a) * size, y: from.y + Math.sin(a) * size }, color || (speeds[i]! > 0 ? f.c.good : f.c.bad), { width });
  });
}

/** Fits a tiled floor of w by h metres into the canvas. y points up. */
export function tiledFloor({ ctx, c, w, h }: Frame, room: { w: number; h: number }, tile = 0.2): View {
  const k = Math.min((w - 16) / room.w, (h - 16) / room.h);
  const [left, top] = [(w - room.w * k) / 2, (h - room.h * k) / 2];
  ctx.save();
  ctx.fillStyle = c.surface;
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(left, top, room.w * k, room.h * k, 10);
  ctx.fill();
  ctx.stroke();
  ctx.globalAlpha = 0.6;
  ctx.lineWidth = 1;
  ctx.beginPath();
  for (let x = tile; x < room.w - 0.01; x += tile) {
    ctx.moveTo(left + x * k, top);
    ctx.lineTo(left + x * k, top + room.h * k);
  }
  for (let y = tile; y < room.h - 0.01; y += tile) {
    ctx.moveTo(left, top + y * k);
    ctx.lineTo(left + room.w * k, top + y * k);
  }
  ctx.stroke();
  ctx.restore();
  return { X: (x) => left + x * k, Y: (y) => top + (room.h - y) * k, k };
}

/** A floor that runs away under a robot which stays in the middle of the picture, looking up. `metres` is how much of it fits across the smaller side. */
export function movingFloor({ ctx, c, w, h }: Frame, at: Pose, metres: number, centre: [number, number] = [w / 2, h / 2]): { view: View; pose: Pose } {
  const k = Math.min(w, h) / metres;
  const [cx, cy] = centre;
  const far = Math.hypot(w, h) / k;
  const tile = 0.2;
  ctx.save();
  ctx.translate(cx, cy);
  // Up on the canvas is ahead for the robot, so the room turns instead.
  ctx.rotate(at.a - Math.PI / 2);
  ctx.strokeStyle = c.line;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  const n = Math.ceil(far / tile);
  const [ox, oy] = [at.x - Math.round(at.x / tile) * tile, at.y - Math.round(at.y / tile) * tile];
  for (let i = -n; i <= n; i++) {
    ctx.moveTo((i * tile - ox) * k, -far * k);
    ctx.lineTo((i * tile - ox) * k, far * k);
    ctx.moveTo(-far * k, (oy - i * tile) * k);
    ctx.lineTo(far * k, (oy - i * tile) * k);
  }
  ctx.stroke();
  // A few dark tiles make the motion easier to see.
  ctx.fillStyle = c.line;
  ctx.globalAlpha = 0.55;
  const [tx, ty] = [Math.round(at.x / tile), Math.round(at.y / tile)];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) if (((((i + tx) * 3 + (j + ty) * 5) % 11) + 11) % 11 === 0) ctx.fillRect((i * tile - ox) * k, (oy - j * tile) * k - tile * k, tile * k, tile * k);
  ctx.restore();
  return { view: { X: (x) => cx + x * k, Y: (y) => cy - y * k, k }, pose: { x: 0, y: 0, a: Math.PI / 2 } };
}

/** The motion of the whole robot: a thick arrow for the drive, and a bent one for the turn. */
export function drawMotion(f: Frame, v: View, at: Pose, { ahead, left, turn }: Twist, { long = 0.5, color = partColour.ahead as string, width = 9 } = {}): void {
  const tip = onRobot(at, { x: ahead * long, y: left * long });
  if (Math.hypot(ahead, left) > 0.02) drawArrow(f, v, at, tip, color, { width });
  if (Math.abs(turn) < 0.08) return;
  const { ctx } = f;
  const r = 0.235 * v.k;
  const sweep = Math.min(2.4, 0.35 + Math.abs(turn) * 0.5) * Math.sign(turn);
  const from = -at.a - Math.PI / 2 + sweep / 2;
  ctx.save();
  ctx.translate(v.X(at.x), v.Y(at.y));
  ctx.strokeStyle = ctx.fillStyle = partColour.turn;
  ctx.lineWidth = width * 0.75;
  ctx.beginPath();
  ctx.arc(0, 0, r, from, from - sweep, sweep > 0);
  ctx.stroke();
  ctx.rotate(from - sweep);
  ctx.translate(r, 0);
  ctx.scale(1, sweep > 0 ? -1 : 1);
  ctx.beginPath();
  ctx.moveTo(-width * 1.5, -2);
  ctx.lineTo(width * 1.5, -2);
  ctx.lineTo(0, width * 1.9);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

/** A line through places in the room. */
export function drawWay({ ctx }: Frame, { X, Y }: View, way: readonly Place[], color: string, { width = 4, dash = [] as number[], alpha = 1 } = {}): void {
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.setLineDash(dash);
  ctx.beginPath();
  for (const p of way) ctx.lineTo(X(p.x), Y(p.y));
  ctx.stroke();
  ctx.restore();
}

/** Keeps a robot and its wheels in motion between two frames, whatever the page does in between. */
export function motor(wheels: () => readonly Wheel[]): { pose: Pose; rolled: Rolled; go: (t: number, body: Twist, speeds?: readonly number[]) => void } {
  let last = 0;
  const self = {
    pose: { x: 0, y: 0, a: 0 } as Pose,
    rolled: [] as Rolled,
    go(t: number, body: Twist, speeds: readonly number[] = wheelSpeeds(wheels(), body)) {
      const dt = Math.max(0, Math.min(0.05, t - last));
      last = t;
      Object.assign(self.pose, move(self.pose, body, dt));
      rollOn(self.rolled, speeds, dt);
    },
  };
  return self;
}
