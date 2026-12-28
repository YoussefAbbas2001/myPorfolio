/** Drawings that explain the inside of a camera, for the figures and for the video. Colours that depend on light and dark come from outside. */
import { drawMug } from './camera-scene';
type Ctx = CanvasRenderingContext2D;
export const beam = { sun: '#ffc94d', red: '#e5484d', green: '#2f9e63', blue: '#2f8fe0', orange: '#ff6b1a' } as const;
export interface Paint {
  ink: string;
  line: string;
  face: string;
  quiet: string;
}
export function circle(c: Ctx, x: number, y: number, r: number, fill?: string, stroke?: string, wide = 3): void {
  c.beginPath();
  c.arc(x, y, Math.max(0, r), 0, Math.PI * 2);
  if (fill) {
    c.fillStyle = fill;
    c.fill();
  }
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = wide;
    c.stroke();
  }
}
export function line(c: Ctx, points: readonly (readonly [number, number])[], color: string, wide = 3, dash: number[] = []): void {
  c.save();
  c.beginPath();
  points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.strokeStyle = color;
  c.lineWidth = wide;
  c.lineCap = c.lineJoin = 'round';
  c.setLineDash(dash);
  c.stroke();
  c.restore();
}
/** A glass lens from the side. */
export function drawLens(c: Ctx, x: number, y: number, h: number, wide = h * 0.16, fill = 'rgb(93 178 247 / 0.45)', edge = '#2f7fb8'): void {
  c.beginPath();
  c.moveTo(x, y - h / 2);
  c.quadraticCurveTo(x + wide, y, x, y + h / 2);
  c.quadraticCurveTo(x - wide, y, x, y - h / 2);
  c.closePath();
  c.fillStyle = fill;
  c.fill();
  c.strokeStyle = edge;
  c.lineWidth = Math.max(1.5, h * 0.02);
  c.stroke();
}
/** A pixel as a bucket. `full` from 0 to 1. x, y is the middle of its bottom. */
export function drawBucket(c: Ctx, x: number, y: number, w: number, h: number, full: number, { water = '#5db2f7', steel = '#9db0bf', lid }: { water?: string; steel?: string; lid?: string } = {}): void {
  const side = (k: number) => (w / 2) * (0.78 + 0.22 * k);
  const level = Math.max(0, Math.min(1, full));
  if (level > 0) {
    c.beginPath();
    c.moveTo(x - side(0), y);
    c.lineTo(x - side(level), y - h * level);
    c.lineTo(x + side(level), y - h * level);
    c.lineTo(x + side(0), y);
    c.fillStyle = water;
    c.fill();
  }
  line(c, [[x - side(1), y - h], [x - side(0), y], [x + side(0), y], [x + side(1), y - h]], steel, Math.max(2, w * 0.07));
  if (lid) {
    c.fillStyle = lid;
    c.fillRect(x - side(1) - w * 0.05, y - h - w * 0.2, 2 * side(1) + w * 0.1, w * 0.14);
  }
}

export const stations = [
  { name: 'Sun', what: 'The sun sends out light. It has many colours, and together they look white.', lost: 'Nothing yet.' },
  { name: 'Thing', what: 'The light hits a cup. The paint swallows blue and green and throws red back, to all sides.', lost: 'Most of the light. We never see the cup, only the light that it throws back.' },
  { name: 'Lens', what: 'The lens gathers the light of each point and brings it together on the sensor, upside down.', lost: 'The distance. A small cup nearby and a large one far away look the same.' },
  { name: 'Shutter', what: 'The shutter lets the light in for a short time.', lost: 'Time. All that happens in between is mixed into one picture.' },
  { name: 'Filter', what: 'Each pixel wears a filter: red, green or blue.', lost: 'Two of three colours, at every pixel.' },
  { name: 'Pixel', what: 'The pixel is a bucket. Light frees electrons, and they collect in it.', lost: 'Everything smaller than the pixel, and all that runs over the edge.' },
  { name: 'Number', what: 'The bucket is measured, and its level becomes a whole number.', lost: 'Small steps. And some noise comes along.' },
  { name: 'Picture', what: 'A small kitchen fills in the colours, turns white into white and makes the picture bright enough for your eyes.', lost: 'The honest amounts of light. The numbers now please people, not robots.' },
] as const;

/** One of the eight small pictures, inside a circle of radius r around 0, 0. */
export function drawStation(c: Ctx, i: number, r: number, t = 0): void {
  c.save();
  c.scale(r / 100, r / 100);
  c.beginPath();
  c.arc(0, 0, 97, 0, 7);
  c.clip();
  c.fillStyle = ['#1d4e7a', '#dcefe6', '#14202c', '#ffe1c9', '#14202c', '#dbeafb', '#14202c', '#ffffff'][i]!;
  c.fillRect(-100, -100, 200, 200);
  if (i === 0) {
    for (let k = 0; k < 12; k++) {
      const a = (k * Math.PI) / 6 + t * 0.2;
      line(c, [[Math.cos(a) * 58, Math.sin(a) * 58], [Math.cos(a) * 80, Math.sin(a) * 80]], beam.sun, 9);
    }
    circle(c, 0, 0, 46, beam.sun);
  } else if (i === 1) {
    c.fillStyle = '#c79a68';
    c.fillRect(-100, 52, 200, 60);
    drawMug(c, -10, 62, 106);
  } else if (i === 2) {
    for (const [a, color] of [[-1, beam.red], [1, beam.sun]] as const) for (const k of [-46, 0, 46]) line(c, [[-100, a * 52], [0, k], [84, -a * 34]], color, 4);
    drawLens(c, 0, 0, 132, 30, 'rgb(140 205 255 / 0.55)', '#bfe2ff');
    line(c, [[84, -60], [84, 60]], '#ffffff', 8);
  } else if (i === 3) {
    circle(c, 0, 8, 58, '#ffffff', '#ff6b1a', 11);
    c.fillStyle = '#ff6b1a';
    c.fillRect(-11, -78, 22, 18);
    const a = (t % 2) * Math.PI - Math.PI / 2;
    line(c, [[0, 8], [Math.cos(a) * 40, 8 + Math.sin(a) * 40]], '#10202f', 9);
  } else if (i === 4) {
    for (let y = 0; y < 4; y++) for (let x = 0; x < 4; x++) {
      c.fillStyle = [[beam.red, beam.green], [beam.green, beam.blue]][y % 2]![x % 2]!;
      c.beginPath();
      c.roundRect(-78 + x * 40, -78 + y * 40, 36, 36, 6);
      c.fill();
    }
  } else if (i === 5) {
    for (let k = 0; k < 6; k++) circle(c, -30 + ((k * 37) % 62), -96 + ((k * 31 + t * 130) % 110), 6, beam.sun);
    drawBucket(c, 0, 70, 104, 92, 0.62, { steel: '#42566a' });
  } else if (i === 6) {
    c.fillStyle = '#7ff0b0';
    c.font = '700 74px "Atkinson Hyperlegible Mono Variable", monospace';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    c.fillText('619', 0, 6);
  } else {
    c.fillStyle = '#d8e6ee';
    c.fillRect(-100, -100, 200, 200);
    c.fillStyle = '#c79a68';
    c.fillRect(-100, 46, 200, 60);
    drawMug(c, -10, 60, 106);
    line(c, [[-70, -44], [-70, -70], [-44, -70]], '#ff6b1a', 7);
    line(c, [[70, -44], [70, -70], [44, -70]], '#ff6b1a', 7);
  }
  c.restore();
}
/** All stations on a path. `at` runs from 1 to 8. */
export function drawStations(c: Ctx, w: number, h: number, at: number, p: Paint, t = 0, font = '"Atkinson Hyperlegible Next Variable", sans-serif'): void {
  const r = Math.min(w / 9.4, h / 6.6);
  // Two rows, the second one from right to left, so that the way never jumps.
  const place = (i: number): [number, number] => [w * (0.13 + 0.2467 * (i < 4 ? i : 7 - i)), h * (i < 4 ? 0.24 : 0.7)];
  const points = stations.map((_, i) => place(i));
  line(c, points, p.line, r * 0.16);
  const k = Math.min(6, Math.floor(at - 1));
  const part = at - 1 - k;
  const head: [number, number] = [0, 1].map((q) => points[k]![q]! + (points[k + 1]![q]! - points[k]![q]!) * part) as [number, number];
  line(c, [...points.slice(0, k + 1), head], beam.sun, r * 0.16);
  stations.forEach((s, i) => {
    const [x, y] = points[i]!;
    const near = Math.max(0, 1 - Math.abs(at - 1 - i) * 1.6);
    const reached = i <= at - 1 + 0.02;
    c.save();
    c.translate(x, y);
    c.globalAlpha = reached ? 1 : 0.4;
    circle(c, 0, 0, r * (1.07 + 0.12 * near), near > 0.3 ? beam.orange : p.line);
    drawStation(c, i, r * (1 + 0.1 * near), t);
    c.fillStyle = near > 0.3 ? p.ink : p.quiet;
    c.font = `700 ${Math.max(13, r * 0.36)}px ${font}`;
    c.textAlign = 'center';
    c.globalAlpha = 1;
    c.fillText(s.name, 0, r * 1.7);
    c.restore();
  });
  circle(c, head[0], head[1] - r * 1.12, r * 0.13, beam.sun, '#ffffff', 2);
}

/** A dark box with a hole or a lens on the left, and the light of a tree that falls through it. */
export function drawBox(c: Ctx, x: number, y: number, w: number, h: number, { hole, lens = false, ink, wall = '#1b2a36' }: { hole: number; lens?: boolean; ink: string; wall?: string }): void {
  const mid = y + h / 2;
  const [front, back] = [x + w * 0.52, x + w * 0.94];
  const open = Math.max(2, hole);
  const tree = x + w * 0.13;
  const tall = h * 0.3;
  c.save();
  c.beginPath();
  c.roundRect(front, y + h * 0.08, back - front + 6, h * 0.84, 8);
  c.fillStyle = wall;
  c.fill();
  // The tree: a red top and a blue foot, so that you can see which light goes where.
  c.fillStyle = '#8a5d3b';
  c.fillRect(tree - 5, mid - tall * 0.2, 10, tall * 1.2);
  circle(c, tree, mid - tall * 0.5, tall * 0.42, '#3d9152');
  const ends = [[mid - tall, beam.red], [mid + tall, beam.blue]] as const;
  for (const [from, color] of ends) {
    const hit = (edge: number) => (lens ? mid - ((from - mid) * (back - front)) / (front - tree) : edge + ((edge - from) * (back - front)) / (front - tree));
    const [a, b] = [mid - open / 2, mid + open / 2];
    c.beginPath();
    c.moveTo(tree, from);
    c.lineTo(front, a);
    c.lineTo(back, hit(a));
    c.lineTo(back, hit(b));
    c.lineTo(front, b);
    c.closePath();
    c.fillStyle = color;
    c.globalAlpha = 0.4;
    c.fill();
    c.globalAlpha = 1;
    line(c, [[back, hit(a)], [back, hit(b)]], color, 7);
    circle(c, tree, from, 7, color, '#ffffff', 2);
  }
  // The front wall with its opening.
  line(c, [[front, y + h * 0.08], [front, mid - open / 2]], ink, 6);
  line(c, [[front, mid + open / 2], [front, y + h * 0.92]], ink, 6);
  if (lens) drawLens(c, front, mid, open * 1.15 + 14, 14);
  c.restore();
}
