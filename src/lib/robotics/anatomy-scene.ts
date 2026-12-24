/** Draws the small orange robot with its shell off: its parts from the side, and the lines between them. */
import type { Frame } from './lab';
import { loopColour } from './rover-scene';

/** The two lines through a robot have one colour each, in every figure and in the video. */
export const lineColour = { message: '#3ddc97', power: '#ff5a5f' } as const;
const dark = '#10202f';
const steel = '#9fb0bf';
type P = [number, number];

/* ---------------------------------------------------------------- lines */

/** A point at `part` (0 to 1) of the way along a path. */
function along(path: readonly P[], part: number): P {
  const lengths = path.slice(1).map((p, i) => Math.hypot(p[0] - path[i]![0], p[1] - path[i]![1]));
  let left = part * lengths.reduce((a, b) => a + b, 0);
  for (const [i, length] of lengths.entries()) {
    if (left <= length || i === lengths.length - 1) {
      const u = length ? Math.min(1, left / length) : 0;
      const [a, b] = [path[i]!, path[i + 1]!];
      return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    }
    left -= length;
  }
  return path[0]!;
}
interface Flow {
  /** Is something flowing? */
  on?: boolean;
  /** How strong, 0 to 1: more and faster beads. */
  strength?: number;
}
function stroke(ctx: CanvasRenderingContext2D, path: readonly P[]): void {
  ctx.beginPath();
  for (const p of path) ctx.lineTo(...p);
  ctx.stroke();
}
function beads({ ctx, t }: Frame, path: readonly P[], r: number, gap: number, speed: number, color: string): void {
  const length = path.slice(1).reduce((sum, p, i) => sum + Math.hypot(p[0] - path[i]![0], p[1] - path[i]![1]), 0);
  const many = Math.max(1, Math.round(length / gap));
  ctx.fillStyle = color;
  for (let i = 0; i < many; i++) {
    ctx.beginPath();
    ctx.arc(...along(path, (((i + 0.5) / many + (t * speed) / length) % 1 + 1) % 1), r, 0, Math.PI * 2);
    ctx.fill();
  }
}
/** The thin line that says what to do. */
export function messageLine(f: Frame, path: readonly P[], { on = true, strength = 1 }: Flow = {}): void {
  const { ctx, c } = f;
  ctx.save();
  ctx.strokeStyle = on ? lineColour.message : c.ink3;
  ctx.lineWidth = 2;
  if (!on) ctx.setLineDash([3, 6]);
  stroke(ctx, path);
  if (on) beads(f, path, 4, 22, 50 + 30 * strength, lineColour.message);
  ctx.restore();
}
/** The thick line that makes it happen. */
export function powerLine(f: Frame, path: readonly P[], { on = true, strength = 1 }: Flow = {}): void {
  const { ctx, c } = f;
  ctx.save();
  ctx.strokeStyle = on ? lineColour.power : c.ink3;
  ctx.lineWidth = on ? 9 : 4;
  if (!on) ctx.setLineDash([3, 9]);
  stroke(ctx, path);
  if (on && strength > 0) beads(f, path, 2.6, 16, 20 + 70 * strength, '#ffffff');
  ctx.restore();
}

/* ---------------------------------------------------------------- the parts, from the side */

export const parts = ['shell', 'eye', 'antenna', 'board', 'driver', 'battery', 'motor', 'frame'] as const;
export type Part = (typeof parts)[number];
export const partName: Record<Part, string> = { shell: 'Shell', eye: 'Distance sensor', antenna: 'Radio', board: 'Board', driver: 'Motor driver', battery: 'Battery', motor: 'Motors and wheels', frame: 'Frame' };

/** How far each layer goes up when the robot is fully open. */
const rise: Record<Part, number> = { shell: 215, eye: 215, antenna: 98, board: 98, driver: 72, battery: 36, motor: 0, frame: 0 };
/** Where the middle of a part is, and half its size, with the robot closed. The frame is at y = 0. */
const place: Record<Part, [x: number, y: number, halfW: number, halfH: number]> = {
  shell: [0, -52, 90, 48],
  eye: [58, -52, 22, 22],
  antenna: [-52, -84, 14, 26],
  board: [4, -58, 62, 7],
  driver: [34, -36, 24, 8],
  battery: [-30, -20, 44, 15],
  motor: [0, 18, 82, 32],
  frame: [0, 0, 84, 6],
};
export function partAt(part: Part, lift: number): { x: number; y: number; halfW: number; halfH: number } {
  const [x, y, halfW, halfH] = place[part];
  return { x, y: y - rise[part] * lift, halfW, halfH };
}
/** The part under a point of the drawing. The small ones win over the shell. */
export function partUnder(x: number, y: number, lift: number): Part | undefined {
  const order: Part[] = lift > 0.4 ? ['eye', 'antenna', 'board', 'driver', 'battery', 'frame', 'motor', 'shell'] : ['eye', 'motor', 'shell'];
  return order.find((p) => {
    const at = partAt(p, lift);
    return Math.abs(x - at.x) <= at.halfW + 6 && Math.abs(y - at.y) <= at.halfH + 6;
  });
}

interface Look {
  /** 0 is closed, 1 is fully open. */
  lift: number;
  /** The part in the light. The others step back. */
  focus?: Part;
  /** Turns of the wheels. */
  turned?: number;
}
/** The robot from the side, with the middle of its frame at 0, 0. About 180 wide, and 130 (closed) to 360 (open) high. */
export function drawOpenRobot({ ctx, c }: Frame, { lift, focus, turned = 0 }: Look): void {
  const block = (x: number, y: number, w: number, h: number, r: number | number[], color: string) => {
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
  const line = (points: P[], width: number, color: string) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    stroke(ctx, points);
  };
  const layer = (part: Part, draw: () => void) => {
    ctx.save();
    if (focus && focus !== part && lift > 0.4) ctx.globalAlpha = 0.28;
    ctx.translate(0, -rise[part] * lift);
    draw();
    ctx.restore();
  };

  if (lift > 0.05) {
    ctx.save();
    ctx.setLineDash([2, 8]);
    ctx.globalAlpha = Math.min(1, lift * 2);
    for (const x of [-70, 70]) line([[x, -6], [x, -rise.shell * lift - 6]], 2, c.ink3);
    ctx.restore();
  }
  layer('frame', () => block(-84, -5, 168, 10, 4, c.ink3));
  layer('motor', () => {
    for (const x of [-46, 46]) {
      block(x - 30, 5, 60, 20, 5, '#ffc94d');
      dot(x, 20, 28, '#3d4c5b');
      dot(x, 20, 17, steel);
      for (let i = 0; i < 3; i++) {
        const a = turned * Math.PI * 2 + (i * Math.PI) / 3;
        line([[x - Math.cos(a) * 15, 20 - Math.sin(a) * 15], [x + Math.cos(a) * 15, 20 + Math.sin(a) * 15]], 3, '#3d4c5b');
      }
      dot(x, 20, 5, dark);
    }
  });
  layer('battery', () => {
    block(-74, -34, 88, 28, 5, '#3b4a5a');
    for (let i = 0; i < 4; i++) block(-70 + i * 21, -31, 18, 22, 4, i % 2 ? lineColour.power : '#ff8488');
    block(14, -28, 5, 14, 2, steel);
  });
  layer('driver', () => {
    block(10, -34, 48, 7, 2, '#b4263a');
    block(24, -43, 20, 9, 2, dark);
    for (let i = 0; i < 5; i++) line([[14 + i * 10, -27], [14 + i * 10, -22]], 2, steel);
  });
  layer('board', () => {
    block(-58, -58, 124, 7, 2, '#1c7f70');
    block(-14, -67, 38, 9, 2, dark);
    block(-56, -68, 20, 10, 2, steel);
    for (let i = 0; i < 7; i++) line([[34 + i * 4.5, -58], [34 + i * 4.5, -64]], 2, '#ffc94d');
  });
  layer('antenna', () => {
    block(-64, -72, 24, 9, 2, '#36506b');
    // Closed, the rod sticks out of the roof.
    const top = -122 + 22 * lift;
    line([[-52, -72], [-52, top]], 3, c.ink2);
    dot(-52, top, 5, lineColour.message);
  });
  layer('shell', () => {
    ctx.fillStyle = loopColour.act;
    ctx.beginPath();
    ctx.moveTo(-90, -4);
    ctx.lineTo(-90, -44);
    ctx.quadraticCurveTo(-90, -100, -30, -100);
    ctx.lineTo(24, -100);
    ctx.quadraticCurveTo(90, -100, 90, -40);
    ctx.lineTo(90, -4);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgb(255 255 255 / 0.22)';
    ctx.beginPath();
    ctx.ellipse(-42, -78, 26, 9, -0.45, 0, Math.PI * 2);
    ctx.fill();
  });
  layer('eye', () => {
    dot(58, -52, 22, dark);
    dot(58, -52, 16, loopColour.sense);
    dot(64, -58, 5, '#ffffff');
  });
}

/* ---------------------------------------------------------------- the lines between the parts */

export type Node = 'radio' | 'board' | 'driver' | 'motor' | 'battery' | 'wheel';
export interface Plan {
  at: Record<Node, P>;
  /** Half the size of a node. */
  half: P;
}
/** Two rows: the message goes along the top, the power comes from below. */
export function plan({ w, h }: Frame): Plan {
  const half: P = [Math.min(58, w * 0.1), Math.min(30, h * 0.1)];
  const x = (part: number) => half[0] + 8 + (w - 2 * half[0] - 16) * part;
  const [top, low] = [h * 0.3, h * 0.76];
  return { half, at: { radio: [x(0), top], board: [x(1 / 3), top], driver: [x(2 / 3), top], motor: [x(1), top], battery: [x(1 / 2), low], wheel: [x(1), low] } };
}
/** Half way between two nodes, which is where a reader tests. */
export const between = ({ at }: Plan, a: Node, b: Node): P => [(at[a][0] + at[b][0]) / 2, (at[a][1] + at[b][1]) / 2];

const look: Record<Exclude<Node, 'wheel'>, { name: string; fill: string; ink: string }> = {
  radio: { name: 'Radio', fill: '#36506b', ink: '#ffffff' },
  board: { name: 'Board', fill: '#1c7f70', ink: '#ffffff' },
  driver: { name: 'Driver', fill: '#b4263a', ink: '#ffffff' },
  motor: { name: 'Motor', fill: '#ffc94d', ink: dark },
  battery: { name: 'Battery', fill: '#3b4a5a', ink: '#ffffff' },
};
export function drawNode({ ctx, text, w }: Frame, { at, half }: Plan, node: Exclude<Node, 'wheel'>, dim = false): void {
  const { name, fill, ink } = look[node];
  const [x, y] = at[node];
  ctx.save();
  if (dim) ctx.globalAlpha = 0.35;
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x - half[0], y - half[1], half[0] * 2, half[1] * 2, 9);
  ctx.fill();
  text(name, x, y + 1, { size: w < 460 ? 12.5 : 16, color: ink, align: 'center', weight: 700, base: 'middle' });
  ctx.restore();
}
export function drawWheel({ ctx }: Frame, { at, half }: Plan, turned: number): void {
  const [x, y] = at.wheel;
  const r = Math.min(half[0], half[1] * 1.5);
  const disc = (size: number, color: string) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, size, 0, Math.PI * 2);
    ctx.fill();
  };
  disc(r, '#3d4c5b');
  disc(r * 0.62, steel);
  ctx.save();
  ctx.strokeStyle = '#3d4c5b';
  ctx.lineWidth = r * 0.12;
  for (let i = 0; i < 3; i++) {
    const a = turned * Math.PI * 2 + (i * Math.PI) / 3;
    stroke(ctx, [[x - Math.cos(a) * r * 0.55, y - Math.sin(a) * r * 0.55], [x + Math.cos(a) * r * 0.55, y + Math.sin(a) * r * 0.55]]);
  }
  ctx.restore();
  disc(r * 0.18, dark);
}
/** The axle from the motor down to the wheel. */
export function drawAxle({ ctx, c }: Frame, { at }: Plan, broken = false): void {
  ctx.save();
  ctx.strokeStyle = broken ? c.ink3 : loopColour.act;
  ctx.lineWidth = 6;
  if (broken) ctx.setLineDash([3, 10]);
  stroke(ctx, [at.motor, at.wheel]);
  ctx.restore();
}
