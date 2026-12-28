/**
 * Draws frames and small robots in space, from any side. Everything is made of flat pieces that are sorted by their distance.
 * Only needs a canvas, so the films use the same file.
 */
import { apply4, axes4, dot, normalOf, unit, type M4, type V3 } from './frames.ts';

type Ctx = CanvasRenderingContext2D;
/** One colour for each arrow, in every figure of the lesson and in the video. */
export const axisColour = { x: '#ff6b1a', y: '#2f8fe0', z: '#1a9c66', place: '#d6409f' } as const;

export interface Eye {
  /** From a place in space to the canvas. The third number grows towards you. */
  P: (p: V3) => [number, number, number];
  k: number;
  /** From the scene to you. */
  towards: V3;
}
/** Looks at the middle of the scene from `azimuth` and `height`, in radians. `k` is pixels in a metre. */
export function eyeAt(cx: number, cy: number, k: number, azimuth = -0.9, height = 0.45, middle: V3 = [0, 0, 0]): Eye {
  const [ca, sa, ch, sh] = [Math.cos(azimuth), Math.sin(azimuth), Math.cos(height), Math.sin(height)];
  const towards: V3 = [ch * ca, ch * sa, sh];
  const right: V3 = [-sa, ca, 0];
  const up: V3 = [-sh * ca, -sh * sa, ch];
  return {
    k,
    towards,
    P: (p) => {
      const q: V3 = [p[0] - middle[0], p[1] - middle[1], p[2] - middle[2]];
      return [cx + dot(q, right) * k, cy - dot(q, up) * k, dot(q, towards)];
    },
  };
}

export interface Piece {
  p: readonly V3[];
  c: string;
  /** The middle of the part it belongs to: tells inside from outside. */
  m: V3;
  /** 0 to 1: how much of the light it takes. Eyes and lamps are flat. */
  shade?: number;
  alpha?: number;
}
const middleOfAll = (p: readonly V3[]): V3 => [0, 1, 2].map((i) => p.reduce((s, q) => s + q[i]!, 0) / p.length) as unknown as V3;

export function box([x, y, z]: V3, [lx, ly, lz]: V3, c: string): Piece[] {
  const v = (a: number, b: number, d: number): V3 => [x + (a * lx) / 2, y + (b * ly) / 2, z + (d * lz) / 2];
  const m: V3 = [x, y, z];
  return ([-1, 1] as const).flatMap((s) => [
    { m, c, p: [v(s, -1, -1), v(s, 1, -1), v(s, 1, 1), v(s, -1, 1)] },
    { m, c, p: [v(-1, s, -1), v(1, s, -1), v(1, s, 1), v(-1, s, 1)] },
    { m, c, p: [v(-1, -1, s), v(1, -1, s), v(1, 1, s), v(-1, 1, s)] },
  ]);
}
/** A round body from rings of [radius, height, colour of the band below it]. `sx` and `sy` stretch it. */
export function rings(at: V3, list: readonly (readonly [number, number, string])[], sx = 1, sy = 1, n = 16): Piece[] {
  const point = (r: number, z: number, i: number): V3 => [at[0] + Math.cos((i / n) * Math.PI * 2) * r * sx, at[1] + Math.sin((i / n) * Math.PI * 2) * r * sy, at[2] + z];
  const m: V3 = [at[0], at[1], at[2] + (list[0]![1] + list.at(-1)![1]) / 2];
  const out: Piece[] = [];
  for (let k = 1; k < list.length; k++) {
    const [[r0, z0], [r1, z1, c]] = [list[k - 1]!, list[k]!];
    for (let i = 0; i < n; i++) out.push({ m, c, p: [point(r0, z0, i), point(r0, z0, i + 1), point(r1, z1, i + 1), point(r1, z1, i)] });
  }
  for (const [r, z, c] of [list[0]!, list.at(-1)!]) if (r > 0.01) out.push({ m, c, p: Array.from({ length: n }, (_, i) => point(r, z, i)) });
  return out;
}
/** A flat round disc that faces along `face`. */
export function plate(at: V3, face: 'x' | 'y' | 'z', r: number, c: string, { m = at, shade = 0, alpha = 1, n = 18 }: { m?: V3; shade?: number; alpha?: number; n?: number } = {}): Piece {
  const p = Array.from({ length: n }, (_, i): V3 => {
    const [a, b] = [Math.cos((i / n) * Math.PI * 2) * r, Math.sin((i / n) * Math.PI * 2) * r];
    return face === 'x' ? [at[0], at[1] + a, at[2] + b] : face === 'y' ? [at[0] + a, at[1], at[2] + b] : [at[0] + a, at[1] + b, at[2]];
  });
  return { p, c, m, shade, alpha };
}
/** The eye that all robots of the series share. It looks along x. */
const eyeOn = (x: number, z: number, r: number, rim: string): Piece[] => [
  plate([x, 0, z], 'x', r, '#0f1c27', { m: [0, 0, z] }), plate([x + 0.006, 0, z], 'x', r * 0.86, rim, { m: [0, 0, z] }), plate([x + 0.012, 0, z], 'x', r * 0.74, '#1d4e7a', { m: [0, 0, z] }),
  plate([x + 0.018, 0, z], 'x', r * 0.56, '#5db2f7', { m: [0, 0, z] }), plate([x + 0.024, 0, z], 'x', r * 0.26, '#0a121a', { m: [0, 0, z] }), plate([x + 0.03, r * 0.24, z + r * 0.26], 'x', r * 0.16, '#ffffff', { m: [0, 0, z] }),
];
const [sun, sunDark, steel, ink, yellow, navy] = ['#ff7a2b', '#e05a10', '#c9d6e0', '#1b2a36', '#ffc94d', '#22405a'];

/** The rover, about 1 m long in its own units. Its frame sits in the middle, x through its eye. */
export const rover3: Piece[] = [
  ...rings([0, 0, 0], [[0.36, -0.36, sun], [0.45, -0.26, sun], [0.46, -0.16, sunDark], [0.46, 0.12, sun], [0.38, 0.34, sun], [0.22, 0.46, sun], [0, 0.5, sun]]),
  ...eyeOn(0.45, 0.07, 0.24, '#ffb37a'),
  ...([-1, 1] as const).flatMap((s) => [
    ...([0, 0.07] as const).map((d) => plate([0, s * (0.44 + d), -0.24], 'y', 0.24, ink, { m: [0, 0, -0.24], shade: 0.5 })),
    plate([0, s * 0.52, -0.24], 'y', 0.15, steel, { m: [0, 0, -0.24], shade: 0.5 }),
  ]),
  ...box([0, 0, 0.56], [0.03, 0.03, 0.16], '#9db0bf'),
  ...box([0, 0, 0.67], [0.08, 0.08, 0.08], '#46c98b'),
];
/** The diver. */
export const diver3: Piece[] = [
  ...rings([0, 0, 0], [[0.3, -0.26, navy], [0.42, -0.17, navy], [0.44, -0.12, '#ffffff'], [0.44, 0.08, yellow], [0.36, 0.26, yellow], [0.2, 0.34, yellow], [0, 0.36, yellow]], 1.12, 0.88),
  ...eyeOn(0.48, 0.03, 0.23, '#fff0c2'),
  ...([-1, 1] as const).flatMap((s) => [
    ...box([0, s * 0.34, -0.48], [0.95, 0.07, 0.07], navy), ...box([-0.26, s * 0.32, -0.34], [0.07, 0.07, 0.24], navy), ...box([0.26, s * 0.32, -0.34], [0.07, 0.07, 0.24], navy),
    ...([-0.36, 0.3] as const).flatMap((x) => [plate([x, s * 0.5, -0.06], 'y', 0.17, navy, { m: [x, 0, -0.06], shade: 0.4 }), plate([x, s * 0.51, -0.06], 'y', 0.13, '#7cc4fa', { m: [x, 0, -0.06] }), plate([x, s * 0.52, -0.06], 'y', 0.04, '#ff6b1a', { m: [x, 0, -0.06] })]),
    plate([-0.05, s * 0.24, 0.35], 'z', 0.14, navy, { m: [0, 0, 0] }), plate([-0.05, s * 0.24, 0.36], 'z', 0.11, '#7cc4fa', { m: [0, 0, 0] }),
  ]),
  ...box([0.2, 0, 0.44], [0.17, 0.17, 0.18], '#0f1c27'), ...box([0.2, 0, 0.45], [0.18, 0.18, 0.04], '#ff6b1a'),
];
/** A drone, for the lessons that need one. It isn't one of the two characters. */
export const drone3: Piece[] = [
  ...box([0, 0, 0], [0.5, 0.36, 0.17], '#b9cbd8'), ...box([0, 0, 0.12], [0.3, 0.22, 0.08], '#5f7587'),
  ...eyeOn(0.255, 0, 0.1, steel),
  ...([[1, 1], [1, -1], [-1, 1], [-1, -1]] as const).flatMap(([a, b]) => [
    ...box([a * 0.3, b * 0.28, 0.03], [0.24, 0.06, 0.05], '#5f7587'), ...box([a * 0.42, b * 0.34, 0.05], [0.09, 0.22, 0.05], '#5f7587'), ...box([a * 0.42, b * 0.42, 0.09], [0.08, 0.08, 0.1], '#33485a'),
    plate([a * 0.42, b * 0.42, 0.16], 'z', 0.25, a > 0 ? '#ff6b1a' : '#7fa8c4', { m: [0, 0, 0], alpha: 0.6 }),
  ]),
  ...([-1, 1] as const).flatMap((s) => [...box([0, s * 0.2, -0.2], [0.44, 0.04, 0.04], '#33485a'), ...box([0, s * 0.17, -0.14], [0.04, 0.04, 0.13], '#33485a')]),
];
/** A camera that looks along the x of its body. */
export const camera3: Piece[] = [...box([0, 0, 0], [0.5, 0.62, 0.46], '#33485a'), ...box([0.3, 0, 0], [0.14, 0.34, 0.34], '#0f1c27'), ...eyeOn(0.375, 0, 0.15, steel), ...box([-0.05, 0.12, 0.26], [0.16, 0.2, 0.08], '#ff6b1a')];
export const models = { rover: rover3, diver: diver3, drone: drone3, camera: camera3 } as const;

function tint(hex: string, light: number): string {
  const n = parseInt(hex.slice(1), 16);
  const part = (s: number) => {
    const v = (n >> s) & 255;
    return Math.round(light < 1 ? v * light : v + (255 - v) * (light - 1));
  };
  return `rgb(${part(16)} ${part(8)} ${part(0)})`;
}
const sunlight = unit([0.35, -0.45, 0.85]);

/** Draws a model that sits at `t`, `size` times as large. */
export function drawModel(c: Ctx, eye: Eye, t: M4, model: readonly Piece[], size = 1, alpha = 1): void {
  const put = (p: V3): V3 => apply4(t, [p[0] * size, p[1] * size, p[2] * size]);
  const faces = model.map((f) => {
    const p = f.p.map(put);
    const middle = middleOfAll(p);
    let n = normalOf(p[0]!, p[1]!, p[2]!);
    const m = put(f.m);
    if (dot(n, [middle[0] - m[0], middle[1] - m[1], middle[2] - m[2]]) < 0) n = [-n[0], -n[1], -n[2]];
    return { f, p: p.map(eye.P), far: eye.P(middle)[2], front: dot(n, eye.towards) > -0.02, light: dot(n, sunlight) };
  });
  faces.sort((a, b) => a.far - b.far);
  c.save();
  c.lineJoin = 'round';
  for (const { f, p, front, light } of faces) {
    if (!front && f.alpha === undefined) continue;
    // Flat discs on a body can only be seen from the outside.
    if (!front && f.shade === 0 && f.alpha === 1) continue;
    c.globalAlpha = alpha * (f.alpha ?? 1);
    const s = f.shade ?? 1;
    c.fillStyle = c.strokeStyle = tint(f.c, 1 + s * (light > 0 ? light * 0.22 - 0.06 : light * 0.38 - 0.06));
    c.lineWidth = 0.8;
    c.beginPath();
    for (const [x, y] of p) c.lineTo(x, y);
    c.closePath();
    c.fill();
    if ((f.alpha ?? 1) === 1) c.stroke();
  }
  c.restore();
}

/** An arrow in space. */
export function arrow3(c: Ctx, eye: Eye, from: V3, to: V3, color: string, { width = 5, dash = [] as number[], alpha = 1 } = {}): void {
  const [[x1, y1], [x2, y2]] = [eye.P(from), eye.P(to)];
  const long = Math.hypot(x2 - x1, y2 - y1);
  c.save();
  c.globalAlpha = alpha;
  c.strokeStyle = c.fillStyle = color;
  c.lineWidth = width;
  if (long < width * 1.4) {
    // It points at you, or away from you.
    c.beginPath();
    c.arc(x1, y1, width * 1.1, 0, Math.PI * 2);
    c.fill();
    c.restore();
    return;
  }
  const head = Math.min(width * 3.1, long * 0.6);
  c.translate(x1, y1);
  c.rotate(Math.atan2(y2 - y1, x2 - x1));
  c.lineCap = dash.length ? 'butt' : 'round';
  c.setLineDash(dash);
  c.beginPath();
  c.moveTo(0, 0);
  c.lineTo(long - head * 0.8, 0);
  c.stroke();
  c.setLineDash([]);
  c.beginPath();
  c.moveTo(long, 0);
  c.lineTo(long - head, -head * 0.55);
  c.lineTo(long - head, head * 0.55);
  c.closePath();
  c.fill();
  c.restore();
}
type Say = (s: string, x: number, y: number, color: string) => void;
/** The three arrows of a frame, the farthest one first. */
export function drawAxes3(c: Ctx, eye: Eye, t: M4, { size = 1, width = 5, alpha = 1, names = ['x', 'y', 'z'] as readonly string[], say = undefined as Say | undefined, axes = [[1, 0, 0], [0, 1, 0], [0, 0, 1]] as readonly V3[] } = {}): void {
  const o = apply4(t, [0, 0, 0]);
  const colours = [axisColour.x, axisColour.y, axisColour.z];
  axes
    .map((v, i) => ({ i, tip: apply4(t, [v[0] * size, v[1] * size, v[2] * size]) }))
    .sort((a, b) => eye.P(a.tip)[2] - eye.P(b.tip)[2])
    .forEach(({ i, tip }) => {
      arrow3(c, eye, o, tip, colours[i]!, { width, alpha });
      const [x0, y0] = eye.P(o);
      const [x, y] = eye.P(tip);
      const l = Math.hypot(x - x0, y - y0) || 1;
      say?.(names[i]!, x + ((x - x0) / l) * 13, y + ((y - y0) / l) * 13, colours[i]!);
    });
}
/** A floor of squares around the middle, at height z. */
export function drawGround(c: Ctx, eye: Eye, color: string, { n = 3, step = 0.5, z = 0, at = [0, 0] as readonly [number, number] } = {}): void {
  c.save();
  c.strokeStyle = color;
  c.lineWidth = 1.2;
  c.beginPath();
  const e = n * step;
  for (let i = -n; i <= n; i++) {
    for (const [a, b] of [[[at[0] + i * step, at[1] - e, z], [at[0] + i * step, at[1] + e, z]], [[at[0] - e, at[1] + i * step, z], [at[0] + e, at[1] + i * step, z]]] as const) {
      const [p, q] = [eye.P(a), eye.P(b)];
      c.moveTo(p[0], p[1]);
      c.lineTo(q[0], q[1]);
    }
  }
  c.stroke();
  c.restore();
}
export const still4 = axes4([1, 0, 0], [0, 1, 0], [0, 0, 1]);
