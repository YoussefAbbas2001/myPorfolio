/**
 * The pictures of the compression topic: a small workshop as a robot's camera sees it, with things that are easy and hard to
 * compress. It is drawn, so everybody may use it, and every measurement on the page can be repeated with the same scene.
 */
import { random } from './filters.ts';
import { plane, shrink, toRgba, toYcc, type Picture, type Plane } from './compression.ts';

export interface Shot {
  /** Seconds. */
  t: number;
  /** The camera turns, so everything moves. */
  pan?: boolean;
  /** Dust in front of the camera, 0 to 1. It is new in every frame, so there is nothing to copy. */
  dust?: number;
  /** Shaking pixels of a camera in the dark, 0 to 1. */
  noise?: number;
}
/** The scene is designed on 640 × 360, and the wall is wider so that the camera can turn. */
const [W, H, WALL] = [640, 360, 900];
type Ctx = CanvasRenderingContext2D;

const canvasOf = (w: number, h: number): [HTMLCanvasElement, Ctx] => {
  const el = document.createElement('canvas');
  [el.width, el.height] = [w, h];
  return [el, el.getContext('2d', { willReadFrequently: true })!];
};
const box = (c: Ctx, x: number, y: number, w: number, h: number, fill: string, r = 0) => {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
};
const disc = (c: Ctx, x: number, y: number, r: number, fill: string) => {
  c.fillStyle = fill;
  c.beginPath();
  c.arc(x, y, r, 0, Math.PI * 2);
  c.fill();
};

/** Everything that stands still. Drawn once for every size. */
const walls = new Map<number, HTMLCanvasElement>();
function wall(k: number): HTMLCanvasElement {
  const done = walls.get(k);
  if (done) return done;
  const [el, c] = canvasOf(Math.round(WALL * k), Math.round(H * k));
  const rnd = random(7).uniform;
  c.scale(k, k);
  const paint = c.createLinearGradient(0, 0, WALL, 0);
  ['#8fa9b0', '#c6d3cf', '#9fb6ba', '#7793a0'].forEach((v, i) => paint.addColorStop(i / 3, v));
  c.fillStyle = paint;
  c.fillRect(0, 0, WALL, 250);
  // Bricks, a little different from each other.
  for (let row = 0; row < 17; row++) {
    for (let i = -1; i < 26; i++) {
      c.fillStyle = `rgb(${rnd() > 0.5 ? '255 255 255' : '20 40 50'} / ${0.02 + 0.07 * rnd()})`;
      c.fillRect(i * 36 + (row % 2) * 18 + 1, row * 15 + 1, 34, 13);
    }
  }
  // The floor: planks with grain.
  box(c, 0, 250, WALL, 110, '#9c6a3f');
  for (let i = 0; i < 40; i++) {
    const [x, y] = [((i * 173) % WALL) - 40, 252 + Math.floor(i / 7) * 18];
    c.fillStyle = `hsl(${24 + 8 * rnd()} ${38 + 10 * rnd()}% ${38 + 12 * rnd()}%)`;
    c.fillRect(x, y, 150, 17);
  }
  for (let i = 0; i < 1500; i++) {
    const y = 250 + 110 * rnd();
    c.fillStyle = `rgb(40 20 5 / ${0.05 + 0.14 * rnd()})`;
    c.fillRect(WALL * rnd(), y, 12 + 50 * rnd(), 0.8);
  }
  box(c, 0, 244, WALL, 8, '#e8e2d4');

  // A poster with large and small print.
  box(c, 62, 34, 128, 158, '#f7f3e8', 3);
  box(c, 62, 34, 128, 40, '#c8372d', 3);
  c.textAlign = 'center';
  c.fillStyle = '#fff';
  c.font = '700 21px sans-serif';
  c.fillText('ROBOT 7', 126, 61);
  c.fillStyle = '#1c2730';
  ['MIND THE CABLE', 'Keep the lens clean', 'Charge below 45 °C', 'Serial 4082-731-95', 'Call the lab: ext. 316'].forEach((s, i) => {
    c.font = `${i ? 500 : 700} ${[14, 11.5, 10, 8.5, 7][i]}px sans-serif`;
    c.fillText(s, 126, [98, 117, 134, 149, 162][i]!);
  });
  for (let i = 0; i < 30; i++) c.fillRect(82 + i * 3, 170, rnd() > 0.5 ? 2 : 1, 14);

  // A gauge.
  disc(c, 254, 86, 38, '#2b3640');
  disc(c, 254, 86, 33, '#fbfaf5');
  c.strokeStyle = '#1c2730';
  for (let i = 0; i <= 20; i++) {
    const a = Math.PI * (0.75 + (1.5 * i) / 20);
    c.lineWidth = i % 5 ? 0.8 : 2;
    c.beginPath();
    c.moveTo(254 + 30 * Math.cos(a), 86 + 30 * Math.sin(a));
    c.lineTo(254 + (i % 5 ? 26 : 23) * Math.cos(a), 86 + (i % 5 ? 26 : 23) * Math.sin(a));
    c.stroke();
  }
  c.fillStyle = '#1c2730';
  c.font = '600 8px sans-serif';
  c.fillText('bar', 254, 108);

  // Thin wires in strong colours.
  ['#e01f2d', '#1746d1', '#12a150', '#f2b705', '#d11fae'].forEach((v, i) => {
    c.strokeStyle = v;
    c.lineWidth = 1.5;
    c.beginPath();
    c.moveTo(318 + i * 5, 0);
    c.bezierCurveTo(318 + i * 5, 90, 350 + i * 7, 60 + i * 5, 332 + i * 8, 150);
    c.stroke();
  });
  box(c, 322, 148, 54, 32, '#39454f', 3);
  for (let i = 0; i < 5; i++) disc(c, 332 + i * 8.5, 172, 2.4, i % 2 ? '#51d88a' : '#ffb020');

  // Shelves with boxes and books.
  for (const y of [84, 152, 220]) {
    box(c, 420, y, 200, 7, '#6b4a2f');
    let x = 426;
    while (x < 604) {
      const [w, h] = [8 + 22 * rnd(), 24 + 28 * rnd()];
      if (x + w > 616) break;
      const hue = [8, 28, 46, 140, 205, 265][Math.floor(6 * rnd())]!;
      box(c, x, y - h, w, h, `hsl(${hue} ${45 + 30 * rnd()}% ${32 + 28 * rnd()}%)`, 1.5);
      if (w > 14) box(c, x + 3, y - h + 5, w - 6, 7, '#f4efe2');
      x += w + 1.5 + 5 * rnd();
    }
  }
  // A window with a tree full of leaves.
  box(c, 664, 26, 170, 150, '#f4f1e9', 4);
  const sky = c.createLinearGradient(0, 34, 0, 168);
  sky.addColorStop(0, '#5fa8e8');
  sky.addColorStop(1, '#dcefff');
  c.fillStyle = sky;
  c.fillRect(672, 34, 154, 134);
  c.save();
  c.beginPath();
  c.rect(672, 34, 154, 134);
  c.clip();
  box(c, 748, 90, 9, 80, '#5b432c');
  for (let i = 0; i < 620; i++) {
    const [a, r] = [Math.PI * 2 * rnd(), 48 * Math.sqrt(rnd())];
    disc(c, 752 + r * 1.15 * Math.cos(a), 88 + r * 0.8 * Math.sin(a), 1.5 + 2.6 * rnd(), `hsl(${88 + 40 * rnd()} ${40 + 25 * rnd()}% ${18 + 34 * rnd()}%)`);
  }
  c.restore();
  box(c, 746, 26, 6, 150, '#f4f1e9');
  walls.set(k, el);
  return el;
}

/** The orange robot from the side. `x` is its middle, in scene units. */
function robot(c: Ctx, x: number, y: number, t: number): void {
  c.save();
  c.translate(x, y);
  c.fillStyle = 'rgb(30 15 5 / 0.35)';
  c.beginPath();
  c.ellipse(0, 41, 62, 7, 0, 0, Math.PI * 2);
  c.fill();
  box(c, -52, -24, 104, 48, '#ff6b1a', 14);
  box(c, -52, 8, 104, 16, '#d94f08', 8);
  box(c, 8, -16, 38, 24, '#13212c', 9);
  disc(c, 28, -4, 8, '#5db2f7');
  disc(c, 31, -7, 2.6, '#fff');
  box(c, -40, -14, 34, 13, '#fff', 3);
  c.fillStyle = '#13212c';
  c.font = '700 10px sans-serif';
  c.textAlign = 'center';
  c.fillText('R-07', -23, -4);
  c.strokeStyle = '#13212c';
  c.lineWidth = 2.5;
  c.beginPath();
  c.moveTo(-28, -24);
  c.lineTo(-34, -46);
  c.stroke();
  disc(c, -34, -48, 4, Math.sin(t * 9) > 0 ? '#ff3b30' : '#7a1f1a');
  for (const wx of [-30, 30]) {
    disc(c, wx, 25, 17, '#1b2530');
    disc(c, wx, 25, 8, '#c9d3db');
    c.strokeStyle = '#1b2530';
    c.lineWidth = 2;
    for (let i = 0; i < 3; i++) {
      const a = x / 17 + (i * Math.PI) / 3;
      c.beginPath();
      c.moveTo(wx - 8 * Math.cos(a), 25 - 8 * Math.sin(a));
      c.lineTo(wx + 8 * Math.cos(a), 25 + 8 * Math.sin(a));
      c.stroke();
    }
  }
  c.restore();
}

/** Where the robot and the camera are. The robot drives there and back, slowing down before it turns. */
const sway = (t: number, seconds: number) => (1 - Math.cos((t * 2 * Math.PI) / seconds)) / 2;

/** Draw one frame into a canvas of any size with the shape of 16 : 9. */
export function drawShot(c: Ctx, w: number, h: number, { t, pan = false, dust = 0, noise = 0 }: Shot): void {
  const k = w / W;
  const shift = pan ? 250 * sway(t, 9) : 0;
  const back = wall(Math.round(k * 100) / 100);
  c.save();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.imageSmoothingQuality = 'high';
  c.drawImage(back, 0, 0, back.width, back.height, -Math.round(shift * k), 0, Math.round(WALL * k), Math.round(H * k));
  c.setTransform(k, 0, 0, k, -Math.round(shift * k), 0);
  // The needle shakes.
  const a = Math.PI * (1.35 + 0.22 * Math.sin(t * 1.3) + 0.02 * Math.sin(t * 23));
  c.strokeStyle = '#d3202a';
  c.lineWidth = 2;
  c.beginPath();
  c.moveTo(254, 86);
  c.lineTo(254 + 25 * Math.cos(a), 86 + 25 * Math.sin(a));
  c.stroke();
  disc(c, 254, 86, 4, '#1c2730');
  // A ball that bounces, and the robot.
  const hop = Math.abs(Math.sin(t * 2.6));
  disc(c, 560, 318 - 74 * hop, 15, '#e5484d');
  disc(c, 555, 313 - 74 * hop, 4, '#ffb3b0');
  robot(c, 110 + 400 * sway(t, 8), 284, t);
  if (dust) {
    c.setTransform(k, 0, 0, k, 0, 0);
    const rnd = random(1 + Math.round(t * 30)).uniform;
    for (let i = 0; i < 700 * dust; i++) disc(c, W * rnd(), H * rnd(), 0.6 + 2.4 * rnd() ** 3, `rgb(245 240 225 / ${0.25 + 0.6 * rnd()})`);
  }
  c.restore();
  if (noise) {
    const px = c.getImageData(0, 0, w, h);
    const rnd = random(99 + Math.round(t * 30)).uniform;
    for (let i = 0; i < px.data.length; i += 4) {
      const v = (rnd() + rnd() + rnd() - 1.5) * 52 * noise;
      px.data[i]! += v;
      px.data[i + 1]! += v;
      px.data[i + 2]! += v;
    }
    c.putImageData(px, 0, 0);
  }
}

/** Films the scene into planes for the encoder. Colour comes in 4:2:0. */
export function camera(w: number, h: number): (shot: Shot) => Picture {
  const [, c] = canvasOf(w, h);
  return (shot) => {
    drawShot(c, w, h, shot);
    const full = toYcc(c.getImageData(0, 0, w, h).data, w, h);
    return { y: full.y, cb: shrink(full.cb, 2, 2), cr: shrink(full.cr, 2, 2) };
  };
}

/** A canvas for pixels that were calculated, to be drawn at any size. */
export function screen(): { show: (p: Picture) => HTMLCanvasElement; grey: (p: Plane) => HTMLCanvasElement; el: HTMLCanvasElement } {
  const [el, c] = canvasOf(1, 1);
  const show = (p: Picture) => {
    [el.width, el.height] = [p.y.w, p.y.h];
    const px = new ImageData(p.y.w, p.y.h);
    toRgba(p, px.data);
    c.putImageData(px, 0, 0);
    return el;
  };
  return { el, show, grey: (p) => show({ y: p, cb: plane(1, 1, 128), cr: plane(1, 1, 128) }) };
}
