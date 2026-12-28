/**
 * The pictures of the camera figures, as functions of their sliders. The site draws them in a figure, the video on its stage.
 * x, y, w, h is where to draw. Colours come from the page (light or dark).
 */
import * as cam from './camera';
import { beam, circle, drawBox, drawBucket, drawLens, line } from './camera-draw';
import type { Thing } from './camera-cases';
import * as scene from './camera-scene';
import { mulberry } from './cloud';
import { drawRover } from './crew';
import type { Frame } from './lab';

type Ctx = CanvasRenderingContext2D;
export type Colours = Pick<Frame['c'], 'bg' | 'surface' | 'raised' | 'line' | 'ink' | 'ink2' | 'ink3' | 'signal' | 'measure' | 'good' | 'bad'>;
const face = '"Atkinson Hyperlegible Next Variable", Atkinson, sans-serif';
export function write(c: Ctx, s: string, x: number, y: number, color: string, size = 14, { align = 'center' as CanvasTextAlign, weight = 700, base = 'middle' as CanvasTextBaseline } = {}): void {
  c.font = `${weight} ${size}px ${face}`;
  c.fillStyle = color;
  c.textAlign = align;
  c.textBaseline = base;
  c.fillText(s, x, y);
}
/** Text on a small plate, so that it can be read on any picture. */
export function tag(c: Ctx, s: string, x: number, y: number, k: Colours, { size = 14, color = k.ink, bg = k.surface, align = 'center' as 'center' | 'left' } = {}): void {
  c.font = `700 ${size}px ${face}`;
  const wide = c.measureText(s).width + size * 1.1;
  const left = align === 'center' ? x - wide / 2 : x;
  c.fillStyle = bg;
  c.beginPath();
  c.roundRect(left, y - size * 0.9, wide, size * 1.8, size * 0.5);
  c.fill();
  write(c, s, left + wide / 2, y + size * 0.06, color, size);
}
/** Two halves beside each other, or one above the other where the page is narrow. */
export function halves(x: number, y: number, w: number, h: number, share = 0.5, gap = 14): [Area, Area] {
  if (w > 540) return [{ x, y, w: w * share - gap / 2, h }, { x: x + w * share + gap / 2, y, w: w * (1 - share) - gap / 2, h }];
  return [{ x, y, w, h: h * share - gap / 2 }, { x, y: y + h * share + gap / 2, w, h: h * (1 - share) - gap / 2 }];
}
export interface Area {
  x: number;
  y: number;
  w: number;
  h: number;
}
const inside = (c: Ctx, { x, y, w, h }: Area, r: number, paint: () => void) => {
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.clip();
  paint();
  c.restore();
};
const border = (c: Ctx, { x, y, w, h }: Area, color: string, wide = 2, r = 8) => {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.strokeStyle = color;
  c.lineWidth = wide;
  c.stroke();
};
const cache = new Map<string, cam.Light>();
/** The same photograph is needed for every step of a slider, so it is taken only once. */
const once = (key: string, take: () => cam.Light): cam.Light => {
  let light = cache.get(key);
  if (!light) cache.set(key, (light = take()));
  return light;
};
const show = scene.projector();
const onStage = (c: Ctx, a: Area, paint: () => void, view: { w: number; h: number } = scene.stage) => {
  c.save();
  c.translate(a.x, a.y);
  c.scale(a.w / view.w, a.h / view.h);
  paint();
  c.restore();
};

// ---------------------------------------------------------------- run or laugh?
export function drawFool(c: Ctx, x: number, y: number, w: number, h: number, z: number, t: number, k: Colours): { toy: number; real: number } {
  const top = h * 0.44;
  const m = Math.min((w - 70) / 14.2, top / 5);
  const [eye, axis] = [x + 34 + m * 0.5, y + top * 0.54];
  const at = (d: number) => eye + d * m;
  c.save();
  c.beginPath();
  c.rect(x, y, w, top);
  c.clip();
  for (const s of [-1, 1]) line(c, [[eye, axis], [at(12), axis + s * 2 * m]], k.signal, 2, [7, 6]);
  c.fillStyle = k.line;
  c.fillRect(x, axis + 2 * m, w, 4);
  scene.drawDino(c, at(12) + m * 0.35, axis + 2 * m, 4 * m);
  const sway = Math.sin(t * 1.4) * 0.03 * m;
  line(c, [[at(z), axis + 0.5 * m], [at(z), axis + 2 * m]], k.ink3, 1.5);
  scene.drawDino(c, at(z) + sway, axis + 0.5 * m, m, { color: '#e06aa5', dark: '#b8437e', belly: '#ffd9ec' });
  // The rover stands on a box, so that its eye is on the line.
  const size = (m * 2.1) / 237;
  c.fillStyle = k.raised;
  c.beginPath();
  c.roundRect(eye - 1.2 * m, axis + 112 * size, 1.7 * m, 2 * m - 112 * size, 5);
  c.fill();
  drawRover(c, eye - 42 * size, axis + 112 * size, size, { h: 0.12, t, shadow: false });
  c.restore();
  const frame = scene.fit(1.6, x, y + top + 6, w, h - top - 10);
  const px = frame.h / 600; // the picture has 960 × 600 pixels, and the lens a focal length of 900 pixels
  const toy = 900 / z;
  const real = (900 * 4) / 12;
  inside(c, frame, 10, () => {
    c.fillStyle = '#a9d3ee';
    c.fillRect(frame.x, frame.y, frame.w, frame.h);
    c.fillStyle = '#93b96f';
    c.fillRect(frame.x, frame.y + frame.h * 0.75, frame.w, frame.h);
    const mid = frame.y + frame.h * 0.5;
    scene.drawDino(c, frame.x + frame.w * 0.29, mid + (real / 2) * px, real * px);
    line(c, [[frame.x + frame.w * 0.73, mid + (toy / 2) * px], [frame.x + frame.w * 0.73, frame.y + frame.h]], '#5c6f82', 1.5);
    scene.drawDino(c, frame.x + frame.w * 0.73, mid + (toy / 2) * px, toy * px, { color: '#e06aa5', dark: '#b8437e', belly: '#ffd9ec' });
  });
  border(c, frame, k.signal, 3, 10);
  return { toy, real };
}

// ---------------------------------------------------------------- a box with a hole
const depth = 100; // mm between the hole and the wall behind it
const wall = 120; // mm, its width
export interface HoleView {
  hole: number;
  lens: boolean;
}
export function holeLight({ hole, lens }: HoleView): cam.Light {
  const light = once('street', () => cam.upsideDown(scene.shoot(240, 150, scene.drawStreet)));
  const spot = lens ? 0.3 : cam.holeSpot(hole, depth, 20000).total;
  return cam.discBlur(light, (spot / wall) * light.w);
}
export function drawHole(c: Ctx, a: Area, v: HoleView, k: Colours): void {
  const [left, right] = halves(a.x, a.y, a.w, a.h, 0.5);
  drawBox(c, left.x, left.y, left.w, left.h, { hole: Math.min(left.h * 0.34, 2 + (v.lens ? 14 : v.hole) * 3.4), lens: v.lens, ink: k.ink });
  const frame = scene.fit(1.6, right.x, right.y, right.w, right.h);
  inside(c, frame, 10, () => show(c, holeLight(v), frame.x, frame.y, frame.w, frame.h, { smooth: true }));
  border(c, frame, k.ink, 5, 10);
}

// ---------------------------------------------------------------- the lens: only one distance is sharp
const things = [
  { z: 500, draw: (c: Ctx) => scene.drawMug(c, 250, 590, 250) },
  { z: 1200, draw: (c: Ctx) => drawRover(c, 520, 560, 1.35, { h: 1.25, look: [-0.2, 0.1] }) },
  { z: 4000, draw: (c: Ctx) => scene.drawSittingCat(c, 800, 440, 190) },
] as const;
const back = (c: Ctx) => {
  c.fillStyle = '#bcd2de';
  c.fillRect(0, 0, 960, 600);
  c.fillStyle = '#c79a68';
  c.fillRect(0, 430, 960, 170);
  c.fillStyle = '#ffffff';
  c.fillRect(90, 50, 210, 200);
  c.fillStyle = '#7fb7dc';
  c.fillRect(104, 64, 182, 172);
  c.fillStyle = '#6b4a2f';
  c.fillRect(560, 70, 330, 12);
  ['#c8553d', '#4f7cac', '#d9a441', '#6b9080', '#9a6fb0', '#c8553d'].forEach((color, i) => {
    c.fillStyle = color;
    c.fillRect(576 + i * 50, 82 - 62 + (i % 3) * 8 + 50 - 50, 40, 62 - (i % 3) * 8 - 12);
  });
};
export const focusMm = 16;
export function drawFocus(c: Ctx, a: Area, focus: number, n: number, k: Colours): number[] {
  const size = [240, 150] as const;
  const layers = [{ z: 6000, draw: back }, ...[...things].reverse()].map(({ z, draw }, i) => {
    const white = once(`focus-cover-${i}`, () => {
      // The drawing on black and on white tells how much it covers.
      const [black, light] = [0, 1].map((v) => scene.shoot(...size, (q) => {
        q.fillStyle = v ? '#ffffff' : '#000000';
        q.fillRect(0, 0, 960, 600);
        draw(q);
      }));
      return { ...black!, rgb: black!.rgb.map((v, j) => 1 - Math.max(0, light!.rgb[j]! - v)) };
    });
    const light = once(`focus-${i}`, () => scene.shoot(...size, (q) => {
      q.fillStyle = '#000000';
      q.fillRect(0, 0, 960, 600);
      draw(q);
    }));
    const spot = (cam.lensSpot(focusMm, n, focus * 1000, z) / 5) * size[0]; // the sensor is 5 mm wide
    return { light: cam.discBlur(light, spot), cover: i ? cam.discBlur(white, spot) : { ...white, rgb: new Float32Array(white.rgb.length).fill(1) }, spot };
  });
  const [top, frameArea] = [{ ...a, h: a.h * 0.34 }, { x: a.x, y: a.y + a.h * 0.36, w: a.w, h: a.h * 0.64 }];
  // Above: where the light of each thing comes together. Drawn with a lens of its own, so that the cones are easy to see.
  const lens = top.x + top.w * 0.56;
  const mid = top.y + top.h * 0.5;
  const shown = (z: number) => lens - top.w * (0.1 + 0.42 * (Math.log(z / 300) / Math.log(20)));
  const behind = (z: number) => top.w * 0.2 * (1 + 0.55 * (500 / z)) ;
  const sensor = lens + behind(focus * 1000);
  const open = Math.min(top.h * 0.94, (top.h * 0.94 * 1.4) / n);
  line(c, [[top.x, mid], [top.x + top.w, mid]], k.line, 1.5, [5, 6]);
  for (const [i, { z }] of things.entries()) {
    const color = [beam.red, beam.orange, beam.blue][i]!;
    const sharp = lens + behind(z);
    c.beginPath();
    c.moveTo(shown(z), mid);
    c.lineTo(lens, mid - open / 2);
    const end = (s: number) => mid + s * (open / 2) * ((sensor - sharp) / (sharp - lens));
    c.lineTo(sensor, end(1) );
    c.lineTo(sensor, end(-1));
    c.lineTo(lens, mid + open / 2);
    c.closePath();
    c.globalAlpha = 0.13;
    c.fillStyle = color;
    c.fill();
    c.globalAlpha = 1;
    for (const s of [-1, 1]) line(c, [[shown(z), mid], [lens, mid + (s * open) / 2], [sensor, end(-s)]], color, 2);
    circle(c, shown(z), mid, 7, color, k.surface, 2);
    write(c, ['cup', 'rover', 'cat'][i]!, shown(z), mid + 22, k.ink2, 13);
  }
  drawLens(c, lens, mid, top.h * 0.98, 16);
  for (const s of [-1, 1]) line(c, [[lens, mid + s * (open / 2 + 2)], [lens, mid + s * top.h * 0.52]], k.ink, 5);
  line(c, [[sensor, mid - top.h * 0.42], [sensor, mid + top.h * 0.42]], k.ink, 5);
  write(c, 'sensor', sensor - 8, mid - top.h * 0.42, k.ink2, 13, { align: 'right' });
  const frame = scene.fit(1.6, frameArea.x, frameArea.y, frameArea.w, frameArea.h);
  inside(c, frame, 10, () => show(c, cam.stacked(layers), frame.x, frame.y, frame.w, frame.h, { smooth: true }));
  return layers.slice(1).reverse().map((l) => (l.spot / size[0]) * 1456);
}

// ---------------------------------------------------------------- the street
let crowd: CanvasRenderingContext2D | undefined;
export function drawStreetFor(c: Ctx, a: Area, seconds: number, plate = false): void {
  if (!crowd) {
    const el = document.createElement('canvas');
    el.width = scene.stage.w;
    el.height = scene.stage.h;
    crowd = el.getContext('2d')!;
  }
  const layer = crowd;
  if (!plate) {
    onStage(c, a, () => {
      scene.drawStreet(c);
      scene.drawCrowd(c, seconds, layer);
    });
    return;
  }
  const light = scene.shoot(480, 300, (q) => {
    // A silver plate shows the street as in a mirror.
    q.translate(960, 0);
    q.scale(-1, 1);
    scene.drawStreet(q);
    scene.drawCrowd(q, seconds, layer);
  });
  show(c, silver(light), a.x, a.y, a.w, a.h, { smooth: true });
}
const silver = ({ w, h, rgb }: cam.Light, tint: readonly [number, number, number] = [1, 0.93, 0.8], hard = 1): cam.Light => {
  const out = new Float32Array(rgb.length);
  for (let i = 0; i < w * h; i++) {
    // The first plates saw blue light best, and hardly any red.
    const v = Math.min(1, (0.1 * rgb[i * 3]! + 0.3 * rgb[i * 3 + 1]! + 0.6 * rgb[i * 3 + 2]!) * 1.05) ** hard;
    for (let k = 0; k < 3; k++) out[i * 3 + k] = v * tint[k]!;
  }
  return { w, h, rgb: out };
};

// ---------------------------------------------------------------- light is rain
export interface RainView {
  /** Drops for each µm², and the size of a pixel in µm. */
  light: number;
  size: number;
}
export function drawRain(c: Ctx, a: Area, v: RainView, t: number, k: Colours): { mean: number; counts: number[] } {
  const mean = v.light * v.size * v.size;
  const shot = Math.floor(t / 1.4);
  const part = Math.min(1, ((t / 1.4) % 1) / 0.62);
  const random = mulberry(shot * 77 + 5);
  const n = 7;
  const counts = Array.from({ length: n }, () => cam.rain(mean, random));
  const [left, right] = halves(a.x, a.y, a.w, a.h, 0.56);
  const wide = (left.w / n) * (0.42 + 0.085 * v.size);
  const floor = left.y + left.h - 30;
  const deep = left.h * 0.36;
  const most = Math.max(12, mean * 1.7 + 4);
  const drops = Math.min(130, 8 + mean * n * 0.4);
  c.save();
  c.beginPath();
  c.rect(left.x, left.y, left.w, floor - left.y);
  c.clip();
  for (let i = 0; i < drops; i++) {
    const [px, speed, phase] = [random(), 0.8 + random() * 0.5, random()];
    const fall = (((t * speed) / 0.9 + phase) % 1) * (floor - left.y);
    circle(c, left.x + px * left.w, left.y + fall, 3.2, beam.sun);
  }
  c.restore();
  counts.forEach((count, i) => {
    const x = left.x + (left.w * (i + 0.5)) / n;
    drawBucket(c, x, floor, wide, deep, (count * part) / most, { steel: k.ink3 });
    if (part >= 1) write(c, String(count), x, floor + 17, k.ink, Math.min(17, left.w / 26));
  });
  // The same rain on a whole picture.
  const frame = scene.fit(1, right.x, right.y, right.w, right.h);
  const light = once('thing-cat-48', () => scene.shoot(48, 48, (q) => scene.drawThing(q, 'cat'), undefined, { w: 600, h: 600 }));
  const r = mulberry(shot + 11);
  const noisy: cam.Light = { ...light, rgb: light.rgb.map((q) => cam.rain(q * mean, r) / mean) };
  inside(c, frame, 10, () => show(c, noisy, frame.x, frame.y, frame.w, frame.h));
  return { mean, counts };
}

// ---------------------------------------------------------------- stripes and pixels
export interface MoireView {
  z: number;
  colour: boolean;
}
export const stripe = 0.008; // m, one white and one dark stripe
/** Returns the pairs of stripes in one pixel, and the number of pixels. */
export function drawMoire(c: Ctx, a: Area, { z, colour }: MoireView, k: Colours): { per: number; n: number } {
  const n = Math.round(a.w > 540 ? 48 : 32);
  const per = z / (1000 * stripe); // pairs of stripes in one pixel, with a focal length of 1000 pixels
  const cell = a.w / n;
  const gap = 34;
  const rows = Math.max(4, Math.round((a.h - 3 * gap) / 2 / cell));
  const tall = (a.h - 3 * gap) / 2;
  const y1 = a.y + gap;
  const dark = 0.05;
  const lightAt = (u: number) => (((u % 1) + 1) % 1 < 0.5 ? 1 : dark);
  write(c, 'The shirt, as it is', a.x, y1 - 14, k.ink2, 14, { align: 'left' });
  inside(c, { x: a.x, y: y1, w: a.w, h: tall }, 6, () => {
    c.fillStyle = '#ffffff';
    c.fillRect(a.x, y1, a.w, tall);
    c.fillStyle = '#22344c';
    for (let i = 0; i < n * per + 1; i++) c.fillRect(a.x + ((i + 0.5) / per) * cell, y1, (0.5 / per) * cell, tall);
  });
  c.globalAlpha = 0.5;
  for (let i = 1; i < n; i++) line(c, [[a.x + i * cell, y1 + tall + 3], [a.x + i * cell, y1 + tall + 9]], k.ink3, 1.5);
  c.globalAlpha = 1;
  const y2 = y1 + tall + gap + 8;
  write(c, colour ? 'What a colour sensor makes of it' : 'What the pixels count', a.x, y2 - 14, k.ink2, 14, { align: 'left' });
  // Every pixel averages the light on its whole width.
  const mean = Array.from({ length: n }, (_, i) => Array.from({ length: 64 }, (_, q) => lightAt((i + (q + 0.5) / 64) * per)).reduce((s, v) => s + v, 0) / 64);
  const light: cam.Light = { w: n, h: rows, rgb: Float32Array.from({ length: n * rows * 3 }, (_, i) => mean[Math.floor(i / 3) % n]!) };
  inside(c, { x: a.x, y: y2, w: a.w, h: tall }, 6, () => show(c, colour ? cam.develop(cam.expose(light, { light: 7000, bits: 12 })) : light, a.x, y2, a.w, tall));
  return { per, n };
}

// ---------------------------------------------------------------- out of the garage
export interface GarageView {
  /** Electrons that a well lit white wall in the yard frees. A pixel holds 10,000. */
  light: number;
  sun: number;
  merge: boolean;
}
export function drawGarageShot(c: Ctx, a: Area, v: GarageView, k: Colours): { burnt: number; lost: number } {
  const world = once(`garage-${v.sun}`, () => scene.shoot(240, 150, scene.drawGarage, scene.garageLight(v.sun)));
  const well = 10000;
  const take = (light: number, seed: number) => cam.expose(world, { light, well, read: 4, bits: 12, filters: false, random: mulberry(seed) });
  const top = 4095, zero = top / 16;
  const scale = cam.sensorEyes[0] + cam.sensorEyes[1] + cam.sensorEyes[2];
  const raw = take(v.light / scale, 3);
  const grid = raw.w * raw.h;
  let result: cam.Light;
  let [burnt, lost] = [0, 0];
  const level = (r: cam.Raw, i: number) => (r.n[i]! - zero) / (top - zero);
  const tint = (i: number, value: number, out: Float32Array) => {
    // One brightness for each pixel is measured. The colour is taken from the scene to keep the figure easy to read.
    const own = world.rgb[i * 3]! * cam.sensorEyes[0] + world.rgb[i * 3 + 1]! + world.rgb[i * 3 + 2]! * cam.sensorEyes[2];
    const full = level(raw, i) >= 0.999 && !v.merge;
    for (let q = 0; q < 3; q++) out[i * 3 + q] = full ? 1 : Math.max(0, value * (own ? (world.rgb[i * 3 + q]! * scale) / own : 1));
  };
  const out = new Float32Array(grid * 3);
  if (v.merge) {
    const steps = [1, 12, 144];
    const shots = steps.map((s, i) => take((v.light / scale) * s, 4 + i));
    for (let i = 0; i < grid; i++) {
      // Use the longest exposure that isn't full.
      let j = shots.length - 1;
      while (j > 0 && level(shots[j]!, i) > 0.95) j--;
      if (level(shots[j]!, i) > 0.999) burnt++;
      if (level(shots[j]!, i) * well < 12) lost++;
      const amount = Math.max(0, level(shots[j]!, i) / steps[j]!) * (well / v.light);
      // Squeeze a huge range into the small one of a screen.
      tint(i, Math.log1p(amount * v.sun * 3) / Math.log1p(v.sun * 3) , out);
    }
    for (let i = 0; i < out.length; i++) out[i] = out[i]! ** 1.15 * 0.8;
  } else for (let i = 0; i < grid; i++) {
    if (level(raw, i) >= 0.999) burnt++;
    if (level(raw, i) * well < 12) lost++;
    tint(i, level(raw, i), out);
  }
  result = { w: raw.w, h: raw.h, rgb: out };
  const frame = scene.fit(1.6, a.x, a.y, a.w, a.h * 0.72);
  inside(c, frame, 10, () => show(c, result, frame.x, frame.y, frame.w, frame.h, { smooth: true }));
  // How many pixels hold how much, from almost empty to full. Each step to the right is twice the light.
  const bars = Array.from({ length: 27 }, () => 0);
  for (let i = 0; i < grid; i++) bars[Math.max(0, Math.min(26, Math.round(26 + 2 * Math.log2(Math.max(1e-6, level(raw, i))))))]!++;
  const base = a.y + a.h - 20;
  const tall = a.h * 0.17;
  const step = Math.min(a.w, frame.w) / 27;
  const peak = Math.max(...bars.slice(1, 26), grid * 0.02);
  bars.forEach((n, i) => {
    const q = Math.min(1, n / peak) * tall;
    c.fillStyle = i === 26 ? k.bad : i === 0 ? k.ink3 : k.measure;
    c.fillRect(frame.x + i * step + 1, base - q, step - 2, q);
  });
  line(c, [[frame.x, base], [frame.x + 27 * step, base]], k.line, 2);
  write(c, 'empty', frame.x, base + 12, k.ink3, 13, { align: 'left' });
  write(c, v.merge ? 'the first of the three pictures' : 'how full the pixels are', frame.x + 13.5 * step, base + 12, k.ink3, 13);
  write(c, 'full', frame.x + 27 * step, base + 12, k.ink3, 13, { align: 'right' });
  return { burnt: burnt / grid, lost: lost / grid };
}

// ---------------------------------------------------------------- one pixel, one colour
export type BayerMode = 'numbers' | 'filters' | 'filled';
export interface BayerView {
  /** The middle of the magnifying glass, in pixels of the picture, and the chosen pixel. */
  at: [number, number];
  pick: [number, number];
  mode: BayerMode;
}
export const bayer = { w: 192, h: 120, cols: 12, rows: 10 } as const;
let deskRaw: cam.Raw | undefined;
export const deskPicture = (): cam.Raw => (deskRaw ??= cam.expose(once('desk', () => scene.shoot(bayer.w, bayer.h, scene.drawDesk)), { light: 7000, bits: 10, random: mulberry(2) }));
export const corner = ({ at }: Pick<BayerView, 'at'>): [number, number] => [Math.max(0, Math.min(bayer.w - bayer.cols, Math.round(at[0] - bayer.cols / 2))), Math.max(0, Math.min(bayer.h - bayer.rows, Math.round(at[1] - bayer.rows / 2)))];
export function bayerAreas(a: Area): { small: Area; big: Area } {
  const [left, right] = halves(a.x, a.y, a.w, a.h, a.w > 540 ? 0.46 : 0.4);
  return { small: scene.fit(1.6, left.x, left.y, left.w, left.h), big: scene.fit(bayer.cols / bayer.rows, right.x, right.y, right.w, right.h) };
}
const filterColour = ['#e5484d', '#2f9e63', '#2f8fe0'] as const;
export function drawBayer(c: Ctx, a: Area, v: BayerView, k: Colours): { own: 0 | 1 | 2; rgb: number[] } {
  const raw = deskPicture();
  const { small, big } = bayerAreas(a);
  const done = once('desk-done', () => cam.develop(raw));
  const [cx, cy] = corner(v);
  inside(c, small, 8, () => show(c, done, small.x, small.y, small.w, small.h));
  const q = small.w / bayer.w;
  border(c, { x: small.x + cx * q, y: small.y + cy * q, w: bayer.cols * q, h: bayer.rows * q }, k.signal, 3, 3);
  const cell = big.w / bayer.cols;
  const top = 2 ** raw.bits - 1;
  const zero = raw.black * top;
  for (let y = 0; y < bayer.rows; y++) for (let x = 0; x < bayer.cols; x++) {
    const [px, py] = [cx + x, cy + y];
    const n = raw.n[py * raw.w + px]!;
    const f = cam.filterAt(px, py);
    const [sx, sy] = [big.x + x * cell, big.y + y * cell];
    const share = Math.max(0, (n - zero) / (top - zero));
    if (v.mode === 'filled') {
      const i = (py * done.w + px) * 3;
      c.fillStyle = `rgb(${[0, 1, 2].map((q) => Math.round(cam.toScreen(done.rgb[i + q]!))).join(' ')})`;
    } else {
      const s = cam.toScreen(share) / 255;
      c.fillStyle = v.mode === 'numbers' ? `rgb(${Math.round(s * 255)} ${Math.round(s * 255)} ${Math.round(s * 255)})` : `color-mix(in srgb, ${filterColour[f]} ${Math.round(12 + s * 88)}%, #05090d)`;
    }
    c.fillRect(sx, sy, cell + 0.5, cell + 0.5);
    if (v.mode === 'numbers' && cell > 22) write(c, String(Math.round(n)), sx + cell / 2, sy + cell / 2, share > 0.2 ? '#10202f' : '#e9eff5', cell * 0.36);
  }
  const [px, py] = [Math.max(cx, Math.min(cx + bayer.cols - 1, v.pick[0])), Math.max(cy, Math.min(cy + bayer.rows - 1, v.pick[1]))];
  const own = cam.filterAt(px, py);
  for (const colour of [0, 1, 2] as const) if (colour !== own) for (const [hx, hy] of cam.helpers(px, py, colour)) {
    if (hx < cx || hy < cy || hx >= cx + bayer.cols || hy >= cy + bayer.rows) continue;
    circle(c, big.x + (hx - cx + 0.5) * cell, big.y + (hy - cy + 0.5) * cell, cell * 0.36, undefined, '#ffffff', 5);
    circle(c, big.x + (hx - cx + 0.5) * cell, big.y + (hy - cy + 0.5) * cell, cell * 0.36, undefined, filterColour[colour], 3);
  }
  border(c, { x: big.x + (px - cx) * cell, y: big.y + (py - cy) * cell, w: cell, h: cell }, '#ffffff', 6, 3);
  border(c, { x: big.x + (px - cx) * cell, y: big.y + (py - cy) * cell, w: cell, h: cell }, k.signal, 3, 3);
  const mean = (colour: 0 | 1 | 2) => {
    const list = cam.helpers(px, py, colour).filter(([x, y]) => x >= 0 && y >= 0 && x < raw.w && y < raw.h);
    return list.reduce((s, [x, y]) => s + raw.n[y * raw.w + x]!, 0) / Math.max(1, list.length);
  };
  return { own, rgb: [mean(0), mean(1), mean(2)] };
}

// ---------------------------------------------------------------- three plates, one colour picture
export interface PlatesView {
  lamps: readonly [number, number, number];
  /** How far the cat moves between two of the plates, in units of a stage of 600. */
  walk: number;
}
export function drawPlates(c: Ctx, a: Area, { lamps, walk }: PlatesView, k: Colours): void {
  const n = 150;
  const plates = [0, 1, 2].map((i) => scene.shoot(n, n, (q) => {
    q.fillStyle = '#86a8bd';
    q.fillRect(0, 0, 600, 600);
    q.fillStyle = '#7392a5';
    q.fillRect(0, 470, 600, 130);
    q.save();
    scene.drawDuck(q, 500, 560, 130);
    q.restore();
    scene.drawSittingCat(q, 260 + (i - 1) * walk, 540, 430);
  }, undefined, { w: 600, h: 600 }));
  const mixed: cam.Light = { w: n, h: n, rgb: new Float32Array(n * n * 3) };
  for (let i = 0; i < n * n; i++) for (let q = 0; q < 3; q++) mixed.rgb[i * 3 + q] = plates[q]!.rgb[i * 3 + q]! * lamps[q]!;
  const wide = a.w > 540;
  const big = wide ? scene.fit(1, a.x + a.w * 0.36, a.y, a.w * 0.64, a.h) : scene.fit(1, a.x, a.y + a.w * 0.36, a.w, a.h - a.w * 0.36);
  plates.forEach((p, q) => {
    const s = wide ? Math.min(a.h / 3 - 8, a.w * 0.3) : a.w / 3 - 8;
    const at = wide ? { x: a.x + (a.w * 0.36 - s) / 2, y: a.y + (q * a.h) / 3 + 2, w: s, h: s } : { x: a.x + q * (a.w / 3) + 4, y: a.y, w: s, h: s };
    const grey: cam.Light = { ...p, rgb: p.rgb.map((_, i) => p.rgb[i - (i % 3) + q]!) };
    inside(c, at, 8, () => show(c, grey, at.x, at.y, at.w, at.h, { smooth: true }));
    border(c, at, filterColour[q]!, 5, 8);
  });
  inside(c, big, 10, () => show(c, mixed, big.x, big.y, big.w, big.h, { smooth: true }));
  border(c, big, k.line, 2, 10);
}

// ---------------------------------------------------------------- the kitchen behind the sensor
export const lamps = { day: [1, 1, 1], bulb: [1.35, 0.8, 0.38], shade: [0.72, 0.95, 1.25] } as const;
export interface KitchenView {
  lamp: keyof typeof lamps;
  black: boolean;
  fill: boolean;
  white: boolean;
  gamma: boolean;
  sharpen: boolean;
}
export function drawKitchen(c: Ctx, a: Area, v: KitchenView): void {
  const world = once('desk-large', () => scene.shoot(288, 180, scene.drawDesk));
  const raw = cam.expose(world, { light: 6500, bits: 12, lamp: lamps[v.lamp], black: 1 / 12, random: mulberry(9) });
  const light = cam.develop(raw, { black: v.black, fill: v.fill, white: v.white && cam.greyWorld(raw), sharpen: v.sharpen ? 1.1 : 0 });
  // The automatic also sets the brightness: it makes the brightest hundredth of the picture almost white.
  const bright = Float32Array.from(light.rgb).sort()[Math.floor(light.rgb.length * 0.985)]!;
  const out = { ...light, rgb: light.rgb.map((q) => (q / bright) * 0.95) };
  const frame = scene.fit(1.6, a.x, a.y, a.w, a.h);
  inside(c, frame, 10, () => show(c, out, frame.x, frame.y, frame.w, frame.h, { gamma: v.gamma, smooth: v.fill }));
}

// ---------------------------------------------------------------- one street, eight cameras
export function drawEra(c: Ctx, a: Area, i: number): void {
  const frame = scene.fit(1.6, a.x, a.y, a.w, a.h);
  const { x, y, w, h } = frame;
  const world = (tw: number, th: number, seconds: number) => once(`era-${tw}-${seconds}`, () => scene.shoot(tw, th, (q) => drawStreetFor(q, { x: 0, y: 0, ...scene.stage }, seconds)));
  c.save();
  c.beginPath();
  c.roundRect(x, y, w, h, 10);
  c.clip();
  c.fillStyle = '#0b0f13';
  c.fillRect(x, y, w, h);
  if (i === 0) {
    const light = once('era0', () => {
      const l = cam.upsideDown(cam.discBlur(world(240, 150, 0.02), 4));
      return { ...l, rgb: l.rgb.map((v, q) => v * [0.42, 0.33, 0.24][q % 3]!) };
    });
    show(c, light, x, y, w, h, { smooth: true });
    const dark = c.createRadialGradient(x + w / 2, y + h / 2, h * 0.3, x + w / 2, y + h / 2, w * 0.6);
    dark.addColorStop(0, 'rgb(8 6 4 / 0)');
    dark.addColorStop(1, 'rgb(8 6 4 / 0.95)');
    c.fillStyle = dark;
    c.fillRect(x, y, w, h);
  } else if (i === 1) {
    const light = once('era1', () => {
      const l = cam.discBlur(silver(world(120, 75, 3000), [0.9, 0.86, 0.76], 1.5), 4);
      const r = mulberry(5);
      const grain = Array.from({ length: l.w * l.h }, () => (r() - 0.5) * 0.12);
      return { ...l, rgb: l.rgb.map((v, q) => v * 0.75 + grain[Math.floor(q / 3)]!) };
    });
    show(c, light, x, y, w, h, { smooth: true });
  } else if (i === 2) drawStreetFor(c, frame, 270, true);
  else if (i === 3) {
    const light = once('era3', () => {
      const three = [-150, 0, 150].map((shift) => scene.shoot(320, 200, (q) => {
        scene.drawStreet(q);
        q.translate(shift, 0);
        scene.drawCrowd(q, 0.01, crowdLayer());
      }));
      return { w: 320, h: 200, rgb: Float32Array.from(three[0]!.rgb, (_, q) => three[q % 3]!.rgb[q]! * [0.95, 0.82, 0.8][q % 3]! + 0.02) };
    });
    show(c, light, x, y, w, h, { smooth: true });
  } else if (i === 4 || i === 5) {
    const n = i === 4 ? 176 : 100;
    const light = once(`era${i}`, () => {
      const l = scene.shoot(n, n, (q) => {
        q.translate(-130, 0);
        drawStreetFor(q, { x: 0, y: 0, ...scene.stage }, 0.01);
      }, undefined, { w: 600, h: 600 });
      const out = new Float32Array(n * n * 3);
      for (let j = 0; j < n * n; j++) {
        const v = 0.25 * l.rgb[j * 3]! + 0.6 * l.rgb[j * 3 + 1]! + 0.15 * l.rgb[j * 3 + 2]!;
        out.fill(i === 4 ? (v > 0.42 ? 0.92 : 0.02) : v * (Math.floor(j / n) % 2 ? 0.86 : 1), j * 3, j * 3 + 3);
      }
      return { w: n, h: n, rgb: out };
    });
    show(c, light, x + (w - h) / 2, y, h, h);
  } else onStage(c, frame, () => {
    scene.drawStreet(c);
    scene.drawCrowd(c, 0.002, crowdLayer());
  });
  c.restore();
}
function crowdLayer(): Ctx {
  if (!crowd) drawStreetFor(document.createElement('canvas').getContext('2d')!, { x: 0, y: 0, w: 1, h: 1 }, 1);
  return crowd!;
}

// ---------------------------------------------------------------- sick pictures
export const illnesses = ['focus', 'motion', 'dark', 'burnt', 'green', 'stripes', 'flipped'] as const;
export type Illness = (typeof illnesses)[number];
export function drawSick(c: Ctx, a: Area, what: Illness): void {
  const frame = scene.fit(1.6, a.x, a.y, a.w, a.h);
  const light = once(`sick-${what}`, () => {
    const world = scene.shoot(320, 200, scene.drawDesk);
    const r = mulberry(8);
    if (what === 'focus') return cam.develop(cam.expose(cam.discBlur(world, 11), { light: 7000, bits: 12, random: r }));
    if (what === 'motion') return cam.develop(cam.expose(cam.smear(world, 17), { light: 7000, bits: 12, random: r }));
    if (what === 'dark') return cam.develop(cam.expose(world, { light: 45, well: 60, read: 4, bits: 12, random: r }));
    if (what === 'burnt') return cam.develop(cam.expose(world, { light: 26000, bits: 12, random: r }));
    if (what === 'green') return cam.develop(cam.expose(world, { light: 7000, bits: 12, random: r }), { white: false });
    if (what === 'stripes') return cam.develop(cam.expose(cam.coarser(scene.shoot(960, 600, scene.drawDesk), 150, 94), { light: 7000, bits: 12, random: r }));
    return cam.upsideDown(cam.develop(cam.expose(world, { light: 7000, bits: 12, random: r })));
  });
  inside(c, frame, 10, () => show(c, light, frame.x, frame.y, frame.w, frame.h, { smooth: what === 'focus' || what === 'motion' }));
}

// ---------------------------------------------------------------- the one formula
export const eye = { f: 1000, cx: 640, cy: 360, w: 1280, h: 720 } as const;
export interface Place {
  x: number;
  y: number;
  z: number;
}
/** Above: the ball and the camera from the top. Below: the picture, with an optional target to hit. */
export function drawProject(c: Ctx, a: Area, p: Place, k: Colours, target?: { u: number; v: number; r: number }): { u: number; v: number; r: number } {
  const at = cam.pixelOf(eye, p.x, p.y, p.z)!;
  const r = (eye.f * 0.15) / p.z; // a ball with a radius of 15 cm
  const [map, area] = halves(a.x, a.y, a.w, a.h, a.w > 540 ? 0.42 : 0.42);
  const frame = scene.fit(16 / 9, area.x, area.y, area.w, area.h);
  c.save();
  c.beginPath();
  c.rect(map.x, map.y, map.w, map.h);
  c.clip();
  const m = Math.min(map.h / 9.6, map.w / 7.4);
  const [ox, oy] = [map.x + map.w / 2, map.y + map.h - m * 0.9];
  c.lineWidth = 1;
  for (let i = -4; i <= 4; i++) line(c, [[ox + i * m, map.y], [ox + i * m, map.y + map.h]], k.line, 1);
  for (let i = 0; i <= 9; i++) line(c, [[map.x, oy - i * m], [map.x + map.w, oy - i * m]], k.line, 1);
  for (let i = 2; i <= 8; i += 2) write(c, `${i} m`, map.x + 6, oy - i * m - 9, k.ink3, 12, { align: 'left' });
  // What the camera can see.
  c.beginPath();
  c.moveTo(ox, oy);
  c.lineTo(ox - 0.64 * 9 * m, oy - 9 * m);
  c.lineTo(ox + 0.64 * 9 * m, oy - 9 * m);
  c.closePath();
  c.fillStyle = k.signal;
  c.globalAlpha = 0.09;
  c.fill();
  c.globalAlpha = 1;
  line(c, [[ox, oy], [ox + p.x * m, oy - p.z * m]], k.signal, 3);
  line(c, [[ox - 0.64 * 0.9 * m, oy - 0.9 * m], [ox + 0.64 * 0.9 * m, oy - 0.9 * m]], k.ink, 4);
  circle(c, ox + (p.x / p.z) * 0.9 * m, oy - 0.9 * m, 6, '#e5484d', k.surface, 2);
  c.fillStyle = k.ink;
  c.beginPath();
  c.roundRect(ox - m * 0.32, oy - m * 0.06, m * 0.64, m * 0.6, 5);
  c.fill();
  circle(c, ox + p.x * m, oy - p.z * m, Math.max(8, 0.2 * m), '#e5484d', '#ffffff', 2);
  c.restore();
  const s = frame.w / eye.w;
  inside(c, frame, 10, () => {
    c.fillStyle = '#a9d3ee';
    c.fillRect(frame.x, frame.y, frame.w, frame.h);
    c.fillStyle = '#93b96f';
    c.fillRect(frame.x, frame.y + frame.h / 2, frame.w, frame.h);
    line(c, [[frame.x + frame.w / 2, frame.y], [frame.x + frame.w / 2, frame.y + frame.h]], 'rgb(16 32 47 / 0.35)', 1.5, [6, 6]);
    line(c, [[frame.x, frame.y + frame.h / 2], [frame.x + frame.w, frame.y + frame.h / 2]], 'rgb(16 32 47 / 0.35)', 1.5, [6, 6]);
    if (target) circle(c, frame.x + target.u * s, frame.y + target.v * s, target.r * s + 4, undefined, '#10202f', 4);
    circle(c, frame.x + at.u * s, frame.y + at.v * s, Math.max(3, r * s), '#e5484d', '#ffffff', 2);
  });
  border(c, frame, k.ink, 4, 10);
  tag(c, `pixel (${Math.round(at.u)}, ${Math.round(at.v)})`, frame.x + frame.w / 2, frame.y + frame.h - 18, k, { size: 15 });
  return { u: at.u, v: at.v, r };
}

// ---------------------------------------------------------------- how many pixels do you need?
export function drawPixels(c: Ctx, a: Area, thing: Thing, n: number, k: Colours): void {
  const world = once(`thing-${thing}`, () => scene.shoot(192, 192, (q) => scene.drawThing(q, thing), undefined, { w: 600, h: 600 }));
  const frame = scene.fit(1, a.x, a.y, a.w, a.h);
  inside(c, frame, 10, () => show(c, n >= 192 ? world : cam.coarser(world, n, n), frame.x, frame.y, frame.w, frame.h));
  border(c, frame, k.line, 2, 10);
}

// ---------------------------------------------------------------- which grey shines like the stripes?
export function drawStripes(c: Ctx, a: Area, grey: number, cell = 2): void {
  // Half of the pixels is white, and half is black. On screen pixels, so that the eye can't separate them.
  const half = Math.round(a.w / 2);
  c.fillStyle = '#ffffff';
  c.fillRect(a.x, a.y, a.w, a.h);
  c.fillStyle = '#000000';
  for (let y = 0; y < a.h; y += cell * 2) c.fillRect(a.x, a.y + y, a.w, cell);
  c.fillStyle = `rgb(${grey} ${grey} ${grey})`;
  c.beginPath();
  c.arc(a.x + half, a.y + a.h / 2, Math.min(a.w * 0.3, a.h * 0.38), 0, 7);
  c.fill();
}

// ---------------------------------------------------------------- a camera for a job
export function drawSheet(c: Ctx, a: Area, camera: cam.Camera, job: cam.Job, v: cam.Verdict, k: Colours): void {
  const { size, need } = cam.jobs[job];
  const [left, right] = halves(a.x, a.y, a.w, a.h, 0.56);
  const frame = scene.fit(camera.w / camera.h, left.x, left.y, left.w, left.h - 24);
  const high = (v.width * camera.h) / camera.w;
  const part = Math.min(0.96, size / v.width);
  inside(c, frame, 8, () => {
    c.fillStyle = job === 'crack' ? '#5b8a96' : job === 'cat' ? '#33424f' : '#c9d5dc';
    c.fillRect(frame.x, frame.y, frame.w, frame.h);
    c.fillStyle = 'rgb(16 32 47 / 0.18)';
    c.fillRect(frame.x, frame.y + frame.h * 0.8, frame.w, frame.h);
    drawSubject(c, job, frame.x + frame.w / 2, frame.y + frame.h * 0.52, Math.max(job === 'gauge' ? 0.06 / v.width : job === 'crack' ? 0.05 / v.width : 0, part) * frame.w);
  });
  border(c, frame, k.ink, 4, 8);
  write(c, `${v.width.toFixed(v.width < 1 ? 2 : 1)} m wide, ${high.toFixed(high < 1 ? 2 : 1)} m high`, frame.x + frame.w / 2, frame.y + frame.h + 15, k.ink2, 14);
  // The same thing as the program gets it: with these pixels, this blur and this grain.
  const close = scene.fit(1, right.x, right.y, right.w, right.h - 24);
  const wide = job === 'gauge' || job === 'crack' ? 7 : 1.5; // of the size of the thing
  const n = Math.max(3, Math.min(110, Math.round(v.pixels * wide)));
  const world = once(`subject-${job}`, () => scene.shoot(220, 220, (q) => {
    q.fillStyle = job === 'crack' ? '#7fa9b3' : job === 'cat' ? '#86a8bd' : '#dfe6ea';
    q.fillRect(0, 0, 600, 600);
    drawSubject(q, job, 300, 300, job === 'gauge' ? 60 * 600 / 7 : job === 'crack' ? 100 * 600 / 7 : 400);
  }, undefined, { w: 600, h: 600 }));
  const small = cam.smear(cam.coarser(world, n, n), (v.blur * n) / Math.max(1, v.pixels * wide));
  const random = mulberry(3);
  const noisy = { ...small, rgb: small.rgb.map((q) => {
    const mean = q * v.electrons * 5;
    return (cam.rain(mean, random) + (random() + random() + random() - 1.5) * 6) / (v.electrons * 5);
  }) };
  inside(c, close, 8, () => show(c, noisy, close.x, close.y, close.w, close.h));
  border(c, close, v.good.pixels && v.good.blur && v.good.snr ? k.good : k.bad, 4, 8);
  write(c, `it needs ${need} pixels`, close.x + close.w / 2, close.y + close.h + 15, k.ink2, 14);
}
/** x, y is the middle of the thing. For a gauge and a crack, `w` is the width of the dial and of the wall. */
function drawSubject(c: Ctx, job: cam.Job, x: number, y: number, w: number): void {
  if (job === 'cat') scene.drawSittingCat(c, x, y + w * 0.55, w * 1.15);
  else if (job === 'tag') {
    const code = ['111111', '101001', '110101', '100111', '101001', '111111'];
    c.fillStyle = '#ffffff';
    c.fillRect(x - w * 0.62, y - w * 0.62, w * 1.24, w * 1.24);
    c.fillStyle = '#10202f';
    code.forEach((row, i) => [...row].forEach((v, j) => v === '1' && c.fillRect(x - w / 2 + (j * w) / 6, y - w / 2 + (i * w) / 6, w / 6 + 0.4, w / 6 + 0.4)));
  } else if (job === 'gauge') {
    circle(c, x, y, w / 2, '#ffffff', '#33424f', w * 0.06);
    for (let i = 0; i <= 10; i++) {
      const q = Math.PI * (0.75 + 0.15 * i);
      line(c, [[x + Math.cos(q) * w * 0.36, y + Math.sin(q) * w * 0.36], [x + Math.cos(q) * w * 0.42, y + Math.sin(q) * w * 0.42]], '#33424f', w * 0.012);
    }
    line(c, [[x, y], [x + w * 0.22, y - w * 0.3]], '#e5484d', w / 60);
    circle(c, x, y, w * 0.03, '#33424f');
  } else {
    c.fillStyle = '#a8c0c2';
    c.fillRect(x - w / 2, y - w / 2, w, w);
    line(c, [[x - w * 0.05, y - w / 2], [x + w * 0.02, y - w * 0.25], [x - w * 0.02, y - w * 0.02], [x + w * 0.03, y + w * 0.2], [x - w * 0.01, y + w / 2]], '#1c2b30', w / 100);
  }
}
