/**
 * The small worlds that the camera figures photograph, and the way from a drawing to amounts of light and back.
 * Every world is drawn on a stage of 960 × 600, so the site and the video can use it at any size.
 */
import type { Thing } from './camera-cases';
import { bytesOf, lightFrom, type Light } from './camera';
import { drawDiver, drawRover } from './crew';
type Ctx = CanvasRenderingContext2D;
export const stage = { w: 960, h: 600 } as const;
const ink = '#10202f';

// ---------------------------------------------------------------- drawing to light, and light to the page
const sheet = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const el = document.createElement('canvas');
  el.width = w;
  el.height = h;
  return [el, el.getContext('2d', { willReadFrequently: true })!];
};
/** Photograph a drawing. `strength` makes parts of it brighter than white, like the sun behind a door. */
export function shoot(w: number, h: number, draw: (c: Ctx) => void, strength?: (x: number, y: number) => number, view: { w: number; h: number } = stage): Light {
  const [, c] = sheet(w, h);
  c.scale(w / view.w, h / view.h);
  draw(c);
  return lightFrom(c.getImageData(0, 0, w, h), strength);
}
/** A buffer that puts light onto a canvas. Pixels stay sharp squares unless `smooth`. */
export function projector() {
  const [el, c] = sheet(1, 1);
  return (ctx: Ctx, light: Light, x: number, y: number, w: number, h: number, { gamma = true, smooth = false } = {}): void => {
    if (el.width !== light.w || el.height !== light.h) {
      el.width = light.w;
      el.height = light.h;
    }
    c.putImageData(new ImageData(bytesOf(light, gamma), light.w, light.h), 0, 0);
    ctx.save();
    ctx.imageSmoothingEnabled = smooth;
    ctx.drawImage(el, x, y, w, h);
    ctx.restore();
  };
}
/** Where a picture of this shape fits into a frame. */
export function fit(ratio: number, x: number, y: number, w: number, h: number): { x: number; y: number; w: number; h: number } {
  const wide = Math.min(w, h * ratio);
  return { x: x + (w - wide) / 2, y: y + (h - wide / ratio) / 2, w: wide, h: wide / ratio };
}

// ---------------------------------------------------------------- shapes
function box(c: Ctx, x: number, y: number, w: number, h: number, r: number | number[], fill: string) {
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fillStyle = fill;
  c.fill();
}
function disc(c: Ctx, x: number, y: number, rx: number, ry: number, fill: string, turn = 0) {
  c.beginPath();
  c.ellipse(x, y, rx, ry, turn, 0, Math.PI * 2);
  c.fillStyle = fill;
  c.fill();
}
function shape(c: Ctx, points: readonly (readonly [number, number])[], fill: string) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.closePath();
  c.fillStyle = fill;
  c.fill();
}
function stroke(c: Ctx, points: readonly (readonly [number, number])[], color: string, wide: number) {
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color;
  c.lineWidth = wide;
  c.lineCap = c.lineJoin = 'round';
  c.stroke();
}
const placed = (c: Ctx, x: number, y: number, s: number, paint: () => void, flip = false) => {
  c.save();
  c.translate(x, y);
  c.scale(flip ? -s : s, s);
  paint();
  c.restore();
};

/** A friendly dinosaur that looks to the left. x, y is the floor between its feet, h its height. */
export function drawDino(c: Ctx, x: number, y: number, h: number, { color = '#3fae6a', dark = '#2b8850', belly = '#d8efb0' } = {}): void {
  placed(c, x, y, h / 200, () => {
    c.beginPath(); // the tail and the back
    c.moveTo(4, -112);
    c.bezierCurveTo(50, -112, 58, -52, 142, -22);
    c.bezierCurveTo(100, -8, 64, -16, 40, -30);
    c.lineTo(-30, -34);
    c.bezierCurveTo(-54, -70, -40, -120, -34, -140);
    c.closePath();
    c.fillStyle = color;
    c.fill();
    for (const [a, b] of [[26, -114], [48, -92], [64, -68], [86, -50]] as const) shape(c, [[a - 13, b + 6], [a + 10, b - 18], [a + 12, b + 14]], '#ff8a3d');
    disc(c, -16, -72, 20, 42, belly, 0.1);
    box(c, -36, -40, 28, 40, [8, 8, 4, 4], dark);
    box(c, 6, -44, 30, 44, [12, 12, 4, 4], dark);
    box(c, -48, -10, 38, 10, 5, dark);
    box(c, -6, -10, 42, 10, 5, dark);
    box(c, -100, -200, 104, 66, [30, 34, 26, 18], color); // the head
    box(c, -94, -148, 76, 18, [4, 4, 12, 12], dark);
    for (let i = 0; i < 5; i++) shape(c, [[-88 + i * 14, -148], [-76 + i * 14, -148], [-82 + i * 14, -137]], '#ffffff');
    disc(c, -44, -176, 11, 12, '#ffffff');
    disc(c, -47, -175, 6, 7, ink);
    disc(c, -90, -182, 3.5, 3, dark);
    stroke(c, [[-34, -104], [-58, -98], [-66, -106]], dark, 9);
  });
}
/** A sitting cat that looks at you. x, y is the floor, h its height. */
export function drawSittingCat(c: Ctx, x: number, y: number, h: number, { coat = '#f0a04b', dark = '#c97726', cream = '#fff0dc' } = {}): void {
  placed(c, x, y, h / 200, () => {
    c.beginPath();
    c.moveTo(42, -10);
    c.bezierCurveTo(104, -6, 104, -72, 78, -84);
    c.strokeStyle = dark;
    c.lineWidth = 17;
    c.lineCap = 'round';
    c.stroke();
    disc(c, 0, -52, 56, 54, coat);
    disc(c, 0, -44, 27, 40, cream);
    shape(c, [[-48, -150], [-46, -200], [-10, -176]], coat);
    shape(c, [[48, -150], [46, -200], [10, -176]], coat);
    shape(c, [[-40, -164], [-40, -186], [-22, -174]], '#f7b7b0');
    shape(c, [[40, -164], [40, -186], [22, -174]], '#f7b7b0');
    disc(c, 0, -134, 54, 46, coat);
    for (const k of [-14, 0, 14]) stroke(c, [[k, -178], [k * 0.8, -160]], dark, 7);
    for (const s of [-1, 1]) {
      disc(c, s * 21, -138, 10, 12, '#2f7d4f');
      disc(c, s * 21, -138, 4, 11, ink);
      disc(c, s * 21 - 3, -143, 3, 3, '#ffffff');
      stroke(c, [[s * 30, -118], [s * 66, -124]], '#ffffff', 2.5);
      stroke(c, [[s * 30, -112], [s * 64, -108]], '#ffffff', 2.5);
      disc(c, s * 22, -8, 20, 11, cream);
    }
    disc(c, 0, -116, 21, 13, cream);
    shape(c, [[-7, -124], [7, -124], [0, -115]], '#d9596a');
  });
}
export function drawMug(c: Ctx, x: number, y: number, h: number, color = '#e5484d'): void {
  placed(c, x, y, h / 100, () => {
    c.beginPath();
    c.ellipse(44, -52, 25, 27, 0, 0, 7);
    c.strokeStyle = color;
    c.lineWidth = 13;
    c.stroke();
    box(c, -46, -100, 92, 100, [6, 6, 20, 20], color);
    box(c, -46, -64, 92, 22, 0, '#ffffff');
    box(c, -36, -92, 11, 78, 6, 'rgb(255 255 255 / 0.35)');
    disc(c, 0, -99, 46, 8, '#7c2024');
  });
}
export function drawDuck(c: Ctx, x: number, y: number, h: number): void {
  placed(c, x, y, h / 150, () => {
    disc(c, 8, -44, 74, 46, '#ffd23f');
    shape(c, [[60, -70], [102, -92], [80, -30]], '#ffd23f');
    disc(c, -34, -106, 42, 40, '#ffd23f');
    shape(c, [[-68, -112], [-108, -98], [-68, -88]], '#ff8a1f');
    disc(c, -46, -114, 7, 8, ink);
    disc(c, 22, -48, 38, 22, '#f0b81f', -0.2);
  });
}
export function drawStop(c: Ctx, x: number, y: number, r: number): void {
  const ring = (k: number) => Array.from({ length: 8 }, (_, i): [number, number] => [x + k * Math.cos(Math.PI / 8 + (i * Math.PI) / 4), y + k * Math.sin(Math.PI / 8 + (i * Math.PI) / 4)]);
  shape(c, ring(r), '#ffffff');
  shape(c, ring(r * 0.93), '#c92a2a');
  c.fillStyle = '#ffffff';
  c.font = `800 ${r * 0.62}px Arial, sans-serif`;
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillText('STOP', x, y + r * 0.04);
}

// ---------------------------------------------------------------- the desk: colours, stripes, small print
export const chart = ['#7a5140', '#c69179', '#5b7a9e', '#5c6e40', '#8682b4', '#5dc0ac', '#e07b2c', '#46589f', '#c85562', '#60386d', '#a3c13c', '#e7a627'] as const;
const greys = ['#f4f4f2', '#cbcccb', '#a2a4a3', '#7a7b7b', '#555656', '#333435'] as const;
export function drawDesk(c: Ctx): void {
  c.fillStyle = '#cdd6dc';
  c.fillRect(0, 0, 960, 600);
  c.fillStyle = '#b9c4cc';
  c.fillRect(0, 398, 960, 12);
  c.fillStyle = '#b98a5c';
  c.fillRect(0, 410, 960, 190);
  c.fillStyle = '#d4a877';
  c.fillRect(0, 410, 960, 16);
  box(c, 366, 60, 268, 214, 10, '#1d2a35'); // the colour chart
  chart.forEach((color, i) => box(c, 380 + (i % 4) * 61, 74 + Math.floor(i / 4) * 47, 55, 41, 3, color));
  greys.forEach((color, i) => box(c, 380 + i * 40.6, 219, 36, 41, 3, color));
  // A shirt on a hanger with fine stripes, which every camera dislikes.
  stroke(c, [[790, 62], [790, 84]], '#5c6f82', 6);
  c.save();
  c.beginPath();
  for (const [i, [x, y]] of ([[740, 84], [840, 84], [920, 128], [890, 180], [862, 164], [862, 330], [718, 330], [718, 164], [690, 180], [660, 128]] as const).entries()) if (i) c.lineTo(x, y); else c.moveTo(x, y);
  c.closePath();
  c.fillStyle = '#ffffff';
  c.fill();
  c.clip();
  c.fillStyle = '#2b3d57';
  for (let x = 650; x < 930; x += 8) c.fillRect(x, 80, 4, 260);
  c.restore();
  disc(c, 170, 556, 118, 18, 'rgb(60 36 16 / 0.35)');
  drawRover(c, 170, 548, 1.55, { h: 0.9, t: 0, look: [0.35, 0.1], lamps: [1, 1, 1], shadow: false });
  drawMug(c, 392, 548, 118);
  drawSittingCat(c, 590, 556, 220);
  drawDuck(c, 800, 552, 120);
}

// ---------------------------------------------------------------- the garage: a dark room with the sun outside
export const door = { x: 0.52, y: 0.1, w: 0.36, h: 0.68 } as const;
export function drawGarage(c: Ctx): void {
  c.fillStyle = '#7d868d';
  c.fillRect(0, 0, 960, 600);
  c.fillStyle = '#6a7177';
  c.fillRect(0, 468, 960, 132);
  for (let y = 60; y < 460; y += 58) for (let x = (y / 58) % 2 ? -40 : 0; x < 960; x += 96) {
    c.strokeStyle = '#737c83';
    c.lineWidth = 3;
    c.strokeRect(x, y, 96, 58);
  }
  const d = { x: door.x * 960, y: door.y * 600, w: door.w * 960, h: door.h * 600 };
  box(c, d.x - 14, d.y - 14, d.w + 28, d.h + 14, 6, '#4d555b');
  c.save();
  c.beginPath();
  c.rect(d.x, d.y, d.w, d.h);
  c.clip();
  c.fillStyle = '#8cc8f2';
  c.fillRect(d.x, d.y, d.w, d.h);
  disc(c, d.x + 70, d.y + 70, 52, 20, '#ffffff');
  disc(c, d.x + 108, d.y + 58, 44, 22, '#ffffff');
  c.fillStyle = '#7dbb58';
  c.fillRect(d.x, d.y + 270, d.w, 200);
  box(c, d.x + 254, d.y + 130, 22, 160, 4, '#8a5d3b');
  disc(c, d.x + 266, d.y + 116, 66, 60, '#3d9152');
  stroke(c, [[d.x + 116, d.y + 190], [d.x + 116, d.y + 330]], '#6b747b', 9);
  drawStop(c, d.x + 116, d.y + 168, 56);
  drawDuck(c, d.x + 222, d.y + 356, 60);
  c.restore();
  for (const [i, y] of [150, 270].entries()) {
    box(c, 40, y, 300, 14, 3, '#5a4630');
    (i ? ['#c8553d', '#4f7cac', '#d9a441', '#6b9080'] : ['#6b9080', '#d9a441', '#9a6fb0', '#c8553d']).forEach((color, k) => box(c, 56 + k * 70, y - 62 + (k % 2) * 14, 54, 62 - (k % 2) * 14, 4, color));
  }
  drawRover(c, 150, 566, 0.95, { h: 0.35, look: [0.7, 0], shadow: false });
  drawSittingCat(c, 362, 566, 150);
}
/** Light in the garage, compared with a white wall that is well lit: the yard is `sun` times brighter than the room. */
export const garageLight = (sun: number) => (x: number, y: number): number => (x > door.x && x < door.x + door.w && y > door.y && y < door.y + door.h ? 1 : 1 / sun);

// ---------------------------------------------------------------- the street of 1838
export interface Walker {
  /** Where it is at the middle of the exposure, and its speed, in units of the stage per second. One metre is 46 units. */
  x: number;
  y: number;
  v: number;
  kind: 'person' | 'coach' | 'dog';
  color?: string;
  size?: number;
}
export const walkers: readonly Walker[] = [
  { x: 520, y: 476, v: 64, kind: 'person', color: '#7a3b52' },
  { x: 610, y: 486, v: -58, kind: 'person', color: '#34546e' },
  { x: 790, y: 468, v: 70, kind: 'person', color: '#4d6b3c' },
  { x: 860, y: 500, v: -62, kind: 'person', color: '#8a5a2b' },
  { x: 420, y: 540, v: 160, kind: 'coach' },
  { x: 700, y: 560, v: -110, kind: 'dog' },
];
function drawPerson(c: Ctx, x: number, y: number, s: number, color: string, { hat = true, step = 0, lift = false } = {}): void {
  placed(c, x, y, s, () => {
    stroke(c, [[0, -44], [-9 * step - 3, 0]], '#2b2f36', 9);
    stroke(c, lift ? [[2, -44], [22, -34], [22, -14]] : [[0, -44], [9 * step + 3, 0]], '#2b2f36', 9);
    box(c, -14, -92, 28, 54, [12, 12, 4, 4], color);
    disc(c, 0, -102, 10, 11, '#e2b48f');
    if (hat) {
      box(c, -15, -113, 30, 5, 2, '#22262c');
      box(c, -10, -130, 20, 20, 3, '#22262c');
    }
  });
}
function drawWalker(c: Ctx, w: Walker, x: number): void {
  const step = Math.sin(x / 9);
  if (w.kind === 'person') drawPerson(c, x, w.y, w.size ?? 0.86, w.color!, { step });
  else if (w.kind === 'dog') placed(c, x, w.y, 0.8, () => {
    box(c, -26, -38, 52, 20, 10, '#9a6a3c');
    disc(c, 32, -44, 13, 11, '#9a6a3c');
    stroke(c, [[-24, -34], [-40, -52]], '#9a6a3c', 6);
    for (const a of [-20, 20]) stroke(c, [[a, -22], [a + 8 * step, 0]], '#7d532c', 6);
  }, w.v < 0);
  else placed(c, x, w.y, 1, () => {
    box(c, -90, -96, 92, 58, [18, 10, 14, 14], '#6b1f2a');
    box(c, -76, -86, 28, 26, 4, '#cfe3ee');
    box(c, -40, -86, 28, 26, 4, '#cfe3ee');
    for (const a of [-68, -14]) {
      disc(c, a, -22, 23, 23, '#2b2f36');
      disc(c, a, -22, 16, 16, '#c9b38a');
    }
    disc(c, 72, -54, 40, 19, '#5a4334');
    stroke(c, [[100, -62], [122, -92]], '#5a4334', 17);
    disc(c, 131, -96, 16, 9, '#5a4334', 0.4);
    for (const a of [44, 54, 92, 102]) stroke(c, [[a, -44], [a + 7 * step * (a % 4 ? 1 : -1), 0]], '#4a362a', 7);
    stroke(c, [[0, -50], [40, -54]], '#2b2f36', 4);
  });
}
export function drawStreet(c: Ctx): void {
  const sky = c.createLinearGradient(0, 0, 0, 300);
  sky.addColorStop(0, '#a9d3ee');
  sky.addColorStop(1, '#eaf3f2');
  c.fillStyle = sky;
  c.fillRect(0, 0, 960, 600);
  const house = (x: number, w: number, top: number, wall: string, roof: string) => {
    shape(c, [[x, top], [x + 16, top - 44], [x + w - 16, top - 44], [x + w, top]], roof);
    for (const k of [0.25, 0.7]) box(c, x + w * k, top - 70, 13, 34, 2, '#a8654c');
    box(c, x, top, w, 450 - top, 0, wall);
    for (let y = top + 18; y < 370; y += 50) for (let a = x + 16; a < x + w - 24; a += 38) {
      box(c, a, y, 20, 31, 2, '#56697a');
      box(c, a - 2, y + 31, 24, 4, 0, '#fbf6ea');
    }
    box(c, x, 388, w, 62, 0, '#7a5a44');
    for (let a = x + 8; a < x + w - 30; a += 46) box(c, a, 398, 34, 52, 2, '#3b4752');
  };
  house(0, 178, 176, '#e6d5b4', '#5d6b78');
  house(178, 150, 138, '#d8c09a', '#4d5a66');
  house(328, 206, 196, '#efe2c6', '#5d6b78');
  house(534, 160, 152, '#dcc7a2', '#53606c');
  house(694, 266, 184, '#e9d8b8', '#5d6b78');
  c.fillStyle = '#cdbf9f';
  c.fillRect(0, 450, 960, 150);
  c.fillStyle = '#b9aa88';
  c.fillRect(0, 512, 960, 60);
  for (const x of [60, 300, 460, 640, 910]) {
    box(c, x - 5, 366, 10, 98, 3, '#6b4f38');
    disc(c, x, 340, 44, 50, '#5f8f4e');
    disc(c, x - 14, 322, 20, 18, '#79a963');
  }
  // The man who has his boots polished stands still, and so does the boy who does it.
  box(c, 196, 478, 26, 14, 3, '#6b4f38');
  drawPerson(c, 180, 492, 0.86, '#2f3a4a', { lift: true });
  placed(c, 222, 492, 0.86, () => {
    stroke(c, [[6, -20], [16, 0], [-2, 0]], '#2b2f36', 9);
    box(c, -8, -56, 26, 38, [12, 8, 4, 4], '#a3482f');
    disc(c, -2, -64, 10, 10, '#e2b48f');
    stroke(c, [[0, -44], [-12, -26]], '#e2b48f', 7);
  });
}
/** Everybody who moves, during an exposure of `seconds`. Whoever is only there for a part of it leaves only a part of themselves. */
export function drawCrowd(c: Ctx, seconds: number, layer: Ctx): void {
  const steps = 24;
  const size = layer.canvas;
  for (const w of walkers) {
    const way = Math.abs(w.v) * seconds;
    const shown = Math.min(way, 1300);
    const strength = way > 0 ? shown / way : 1;
    if (strength < 0.012) continue;
    const n = way < 3 ? 1 : steps;
    layer.setTransform(1, 0, 0, 1, 0, 0);
    layer.clearRect(0, 0, size.width, size.height);
    layer.setTransform(size.width / stage.w, 0, 0, size.height / stage.h, 0, 0);
    // "lighter" adds the pictures up, which is what the plate in the camera does.
    layer.globalCompositeOperation = 'lighter';
    layer.globalAlpha = 1 / n;
    for (let i = 0; i < n; i++) stampOnce(layer, w, w.x + (n > 1 ? (i + 0.5) / n - 0.5 : 0) * shown * Math.sign(w.v));
    layer.globalAlpha = 1;
    layer.globalCompositeOperation = 'source-over';
    c.save();
    c.globalAlpha *= strength;
    c.drawImage(size, 0, 0, stage.w, stage.h);
    c.restore();
  }
}
const stamps = new Map<Walker, HTMLCanvasElement>();
/** Each figure is one flat stamp, so that its own overlapping parts aren't added up. */
function stampOnce(c: Ctx, w: Walker, x: number): void {
  let el = stamps.get(w);
  if (!el) {
    const [canvas, own] = sheet(600, 320);
    own.scale(2, 2);
    own.translate(150, 150 - w.y);
    drawWalker(own, w, 0);
    stamps.set(w, (el = canvas));
  }
  c.drawImage(el, x - 150, w.y - 150, 300, 160);
}

// ---------------------------------------------------------------- one thing to recognise, on a stage of 600 × 600
export function drawThing(c: Ctx, thing: Thing): void {
  c.fillStyle = { cat: '#86a8bd', cup: '#d9cdb4', rover: '#9cc3b1', diver: '#2f7f9e', stop: '#a9d3ee', duck: '#8cc6d8', dino: '#e6d3a8' }[thing];
  c.fillRect(0, 0, 600, 600);
  c.fillStyle = 'rgb(16 32 47 / 0.14)';
  if (thing !== 'diver' && thing !== 'stop') c.fillRect(0, 470, 600, 130);
  if (thing === 'cat') drawSittingCat(c, 290, 540, 460);
  else if (thing === 'cup') drawMug(c, 280, 510, 380);
  else if (thing === 'rover') drawRover(c, 300, 530, 2, { h: 1.1, look: [0.2, 0.1] });
  else if (thing === 'diver') drawDiver(c, 300, 310, 1.9, { h: 1.0, tether: false });
  else if (thing === 'stop') {
    box(c, 288, 300, 24, 300, 0, '#7b868f');
    drawStop(c, 300, 250, 200);
  } else if (thing === 'duck') drawDuck(c, 310, 500, 340);
  else drawDino(c, 280, 530, 440);
}
