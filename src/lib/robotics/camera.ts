/**
 * How light becomes a picture: the hole, the lens, the pixels and the kitchen behind them.
 * Pure maths, shared by the figures of "How a camera makes a picture", the video and the tests.
 * A `Light` holds real amounts of light: 1 is a white sheet, and a lamp may be 50. Screens need `toScreen`.
 */
export interface Light {
  w: number;
  h: number;
  /** Red, green, blue, red, … in amounts of light, not in screen numbers. */
  rgb: Float32Array<ArrayBuffer>;
}
type Random = () => number;
const clamp = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v));

// ---------------------------------------------------------------- light and screen numbers (sRGB)
export const toLight = (v: number): number => (v <= 10.31475 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
export const toScreen = (l: number): number => (l <= 0.0031308 ? Math.max(0, l) * 12.92 : 1.055 * Math.min(1, l) ** (1 / 2.4) - 0.055) * 255;
const lightOf = Float32Array.from({ length: 256 }, (_, v) => toLight(v));

export function lightFrom({ data, width, height }: { data: Uint8ClampedArray; width: number; height: number }, strength: (x: number, y: number) => number = () => 1): Light {
  const rgb = new Float32Array(width * height * 3);
  for (let y = 0, i = 0; y < height; y++) for (let x = 0; x < width; x++, i++) {
    const s = strength(x / width, y / height);
    for (let k = 0; k < 3; k++) rgb[i * 3 + k] = lightOf[data[i * 4 + k]!]! * s;
  }
  return { w: width, h: height, rgb };
}
/** RGBA bytes for a screen. `gamma: false` shows the bare amounts of light, as a beginner's program would. */
export function bytesOf({ w, h, rgb }: Light, gamma = true): Uint8ClampedArray<ArrayBuffer> {
  const out = new Uint8ClampedArray(w * h * 4);
  for (let i = 0; i < w * h; i++) {
    for (let k = 0; k < 3; k++) out[i * 4 + k] = gamma ? toScreen(rgb[i * 3 + k]!) : rgb[i * 3 + k]! * 255;
    out[i * 4 + 3] = 255;
  }
  return out;
}
/** Every row and column the other way round, as light lands on the sensor. */
export function upsideDown({ w, h, rgb }: Light): Light {
  const out = new Float32Array(rgb.length);
  for (let i = 0; i < w * h; i++) for (let k = 0; k < 3; k++) out[i * 3 + k] = rgb[(w * h - 1 - i) * 3 + k]!;
  return { w, h, rgb: out };
}

// ---------------------------------------------------------------- the hole
const wave = 0.00055; // green light, in mm
/** Width in mm of the spot that one far point makes behind a hole. Light spreads when the hole is tiny. */
export function holeSpot(hole: number, depth: number, distance = Infinity): { shadow: number; spread: number; total: number } {
  const shadow = hole * (1 + depth / distance);
  const spread = (2.44 * wave * depth) / hole;
  return { shadow, spread, total: Math.hypot(shadow, spread) };
}
export const bestHole = (depth: number): number => Math.sqrt(2.44 * wave * depth);

// ---------------------------------------------------------------- the lens. f and the sensor in mm, distances in mm
export const sharpAt = (f: number, z: number): number => (f * z) / (z - f);
/** Width in mm of the spot on the sensor from a point at `z`, when the lens is focused at `focus`. */
export const lensSpot = (f: number, n: number, focus: number, z: number): number => ((f / n) * f * Math.abs(z - focus)) / (z * (focus - f));

/** Spread every point into a disc of `size` pixels (diameter). This is what being out of focus really does. */
export function discBlur({ w, h, rgb }: Light, size: number): Light {
  const r = size / 2;
  if (r < 0.6) return { w, h, rgb };
  const out = new Float32Array(rgb.length);
  const rows: [number, number][] = [];
  let area = 0;
  for (let dy = -Math.floor(r); dy <= r; dy++) {
    const half = Math.sqrt(r * r - dy * dy);
    rows.push([dy, Math.round(half)]);
    area += 2 * Math.round(half) + 1;
  }
  const sums = new Float64Array((w + 1) * h * 3);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) for (let k = 0; k < 3; k++)
    sums[(y * (w + 1) + x + 1) * 3 + k] = sums[(y * (w + 1) + x) * 3 + k]! + rgb[(y * w + x) * 3 + k]!;
  for (let y = 0; y < h; y++) for (const [dy, half] of rows) {
    const row = clamp(y + dy, 0, h - 1) * (w + 1);
    for (let x = 0; x < w; x++) {
      const [a, b] = [x - half, x + half + 1];
      const [from, to] = [Math.max(0, a), Math.min(w, b)];
      for (let k = 0; k < 3; k++) {
        const first = sums[(row + 1) * 3 + k]!, last = sums[(row + w) * 3 + k]! - sums[(row + w - 1) * 3 + k]!;
        // Beyond the edge, the picture goes on with its last pixel.
        out[(y * w + x) * 3 + k]! += (sums[(row + to) * 3 + k]! - sums[(row + from) * 3 + k]! + (from - a) * first + (b - to) * last) / area;
      }
    }
  }
  return { w, h, rgb: out };
}

/** The scene moves sideways by `size` pixels while the shutter is open. */
export function smear({ w, h, rgb }: Light, size: number): Light {
  const n = Math.max(1, Math.round(size));
  const out = new Float32Array(rgb.length);
  for (let y = 0; y < h; y++) for (let k = 0; k < 3; k++) {
    const at = (x: number) => rgb[(y * w + clamp(x, 0, w - 1)) * 3 + k]!;
    let sum = 0;
    for (let x = 0; x < n; x++) sum += at(x - (n >> 1));
    for (let x = 0; x < w; x++) {
      out[(y * w + x) * 3 + k] = sum / n;
      sum += at(x - (n >> 1) + n) - at(x - (n >> 1));
    }
  }
  return { w, h, rgb: out };
}
/** Pictures that lie behind each other, the far one first. Each has its own blur, and `cover` says where it hides the ones behind it. */
export function stacked(layers: readonly { light: Light; cover: Light }[]): Light {
  const { w, h } = layers[0]!.light;
  const rgb = new Float32Array(w * h * 3);
  for (const { light, cover } of layers) for (let i = 0; i < rgb.length; i++) rgb[i] = rgb[i]! * (1 - cover.rgb[i]!) + light.rgb[i]!;
  return { w, h, rgb };
}

// ---------------------------------------------------------------- the picture of a point
export interface Pinhole {
  /** Focal length in pixels, and the pixel where the camera looks straight ahead. */
  f: number;
  cx: number;
  cy: number;
}
/** x to the right, y down, z ahead, in metres. Undefined behind the camera. */
export const pixelOf = ({ f, cx, cy }: Pinhole, x: number, y: number, z: number): { u: number; v: number } | undefined => (z > 0 ? { u: cx + (f * x) / z, v: cy + (f * y) / z } : undefined);

// ---------------------------------------------------------------- counting light
/** How many drops fall when `mean` are expected. Small numbers are counted one by one. */
export function rain(mean: number, random: Random): number {
  if (mean <= 0) return 0;
  if (mean > 40) return Math.max(0, Math.round(mean + Math.sqrt(mean) * Math.sqrt(-2 * Math.log(random() || 1e-9)) * Math.cos(2 * Math.PI * random())));
  const stop = Math.exp(-mean);
  let [count, p] = [0, random()];
  while (p > stop) {
    p *= random();
    count++;
  }
  return count;
}
/** Signal divided by noise, for a pixel that has collected `electrons`. */
export const signalToNoise = (electrons: number, read = 0): number => (electrons > 0 ? electrons / Math.sqrt(electrons + read * read) : 0);
/** Times between the brightest and the darkest thing that one picture can hold. */
export const dynamicRange = (well: number, read: number): { times: number; stops: number; db: number } => ({ times: well / read, stops: Math.log2(well / read), db: 20 * Math.log10(well / read) });

/** Under which filter does a pixel sit? 0 red, 1 green, 2 blue. The pattern is RGGB. */
export const filterAt = (x: number, y: number): 0 | 1 | 2 => (y % 2 === 0 ? (x % 2 === 0 ? 0 : 1) : x % 2 === 0 ? 1 : 2);
/** How much of red, green and blue light a typical sensor turns into electrons, compared with green. */
export const sensorEyes = [0.5, 1, 0.62] as const;

export interface Sensor {
  /** Electrons that a white sheet frees in a green pixel during the exposure. */
  light: number;
  /** Electrons that fit into a pixel. */
  well?: number;
  /** Electrons of noise from reading the pixel. */
  read?: number;
  bits?: number;
  gain?: number;
  /** A filter over each pixel. Without it, every pixel counts all the light. */
  filters?: boolean;
  /** The colour of the lamp. */
  lamp?: readonly [number, number, number];
  /** The number that stands for no light at all, as a share of the largest one. */
  black?: number;
  random?: Random;
}
export interface Raw {
  w: number;
  h: number;
  bits: number;
  black: number;
  filters: boolean;
  /** One number for each pixel, from 0 to 2^bits − 1. */
  n: Float32Array<ArrayBuffer>;
}
/** Take a picture: light, electrons, a full well, noise, and a whole number at the end. */
export function expose({ w, h, rgb }: Light, { light, well = 8000, read = 3, bits = 10, gain = 1, filters = true, lamp = [1, 1, 1], black = 1 / 16, random }: Sensor): Raw {
  const n = new Float32Array(w * h);
  const top = 2 ** bits - 1;
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) {
    const at = (k: number) => rgb[i * 3 + k]! * lamp[k]! * sensorEyes[k]!;
    const k = filterAt(x, y);
    const mean = light * (filters ? at(k) : at(0) + at(1) + at(2));
    const caught = Math.min(well, random ? rain(mean, random) : mean);
    const noise = random && read ? read * Math.sqrt(-2 * Math.log(random() || 1e-9)) * Math.cos(2 * Math.PI * random()) : 0;
    n[i] = clamp(Math.round(((caught + noise) * gain * (1 - black) * top) / well + black * top), 0, top);
  }
  return { w, h, bits, black, filters, n };
}

/** The neighbours that fill in a missing colour. Returns the places and the colour of each. */
export function helpers(x: number, y: number, colour: 0 | 1 | 2): [number, number][] {
  const own = filterAt(x, y);
  if (own === colour) return [[x, y]];
  const around: [number, number][] = own !== 1 && colour !== 1 ? [[-1, -1], [1, -1], [-1, 1], [1, 1]] : [[0, -1], [-1, 0], [1, 0], [0, 1]];
  return around.filter(([dx, dy]) => filterAt(Math.abs(x + dx), Math.abs(y + dy)) === colour).map(([dx, dy]) => [x + dx, y + dy]);
}

export interface Kitchen {
  black?: boolean;
  /** Fill in the missing colours. Without it, a pixel shows only its own. */
  fill?: boolean;
  /** Multiply red and blue until white is white. */
  white?: readonly [number, number, number] | false;
  gamma?: boolean;
  sharpen?: number;
}
/** Turn raw numbers into light again, and into something for the screen: the steps of every camera's image processor. */
export function develop(raw: Raw, { black = true, fill = true, white = [1 / sensorEyes[0], 1, 1 / sensorEyes[2]], sharpen = 0 }: Kitchen = {}): Light {
  const { w, h, n } = raw;
  const top = 2 ** raw.bits - 1;
  const zero = raw.black * top;
  const value = (x: number, y: number) => {
    const v = n[clamp(y, 0, h - 1) * w + clamp(x, 0, w - 1)]!;
    return black ? Math.max(0, v - zero) / (top - zero) : v / top;
  };
  const rgb = new Float32Array(w * h * 3);
  for (let y = 0, i = 0; y < h; y++) for (let x = 0; x < w; x++, i++) for (const k of [0, 1, 2] as const) {
    let v: number;
    if (!raw.filters) v = value(x, y);
    else if (filterAt(x, y) === k) v = value(x, y);
    else if (!fill) v = 0;
    else {
      // At the border, a neighbour outside is replaced by the one on the other side.
      const list = helpers(x, y, k);
      v = list.reduce((sum, [a, b]) => sum + value(a < 0 ? 1 : a >= w ? w - 2 : a, b < 0 ? 1 : b >= h ? h - 2 : b), 0) / list.length;
    }
    rgb[i * 3 + k] = Math.min(1, v * (white && raw.filters ? white[k] : 1));
  }
  if (sharpen) {
    const old = rgb.slice();
    for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) for (let k = 0; k < 3; k++) {
      const i = (y * w + x) * 3 + k;
      const mean = (old[i - 3]! + old[i + 3]! + old[i - w * 3]! + old[i + w * 3]!) / 4;
      rgb[i] = clamp(old[i]! + sharpen * (old[i]! - mean));
    }
  }
  return { w, h, rgb };
}
/** The three factors that make something grey really grey: the "grey world" guess of a simple automatic. */
export function greyWorld(raw: Raw): [number, number, number] {
  const sum = [0, 0, 0], count = [0, 0, 0];
  const top = 2 ** raw.bits - 1;
  raw.n.forEach((v, i) => {
    if (v >= top) return;
    const k = filterAt(i % raw.w, Math.floor(i / raw.w));
    sum[k]! += v - raw.black * top;
    count[k]!++;
  });
  const [r, g, b] = sum.map((s, k) => s / Math.max(1, count[k]!));
  return [g! / r!, 1, g! / b!];
}

// ---------------------------------------------------------------- pixels
/** Average the light of a picture into fewer, larger pixels. */
export function coarser({ w, h, rgb }: Light, nw: number, nh: number): Light {
  const out = new Float32Array(nw * nh * 3);
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
    const [x0, x1] = [Math.floor((x * w) / nw), Math.max(Math.floor((x * w) / nw) + 1, Math.floor(((x + 1) * w) / nw))];
    const [y0, y1] = [Math.floor((y * h) / nh), Math.max(Math.floor((y * h) / nh) + 1, Math.floor(((y + 1) * h) / nh))];
    for (let k = 0; k < 3; k++) {
      let sum = 0;
      for (let b = y0; b < y1; b++) for (let a = x0; a < x1; a++) sum += rgb[(b * w + a) * 3 + k]!;
      out[(y * nw + x) * 3 + k] = sum / ((x1 - x0) * (y1 - y0));
    }
  }
  return { w: nw, h: nh, rgb: out };
}
/** Stripes with `perPixel` pairs of black and white in one pixel: how many pairs does the picture show? Above 0.5, it lies. */
export const seenStripes = (perPixel: number): number => Math.abs(perPixel - Math.round(perPixel));

// ---------------------------------------------------------------- a sensor from its datasheet
export interface Camera {
  name: string;
  chip: string;
  w: number;
  h: number;
  /** Size of a pixel in µm. */
  pixel: number;
  shutter: 'global' | 'rolling';
}
export const cameras: readonly Camera[] = [
  { name: 'Camera Module 3', chip: 'IMX708', w: 4608, h: 2592, pixel: 1.4, shutter: 'rolling' },
  { name: 'HQ Camera', chip: 'IMX477', w: 4056, h: 3040, pixel: 1.55, shutter: 'rolling' },
  { name: 'Global Shutter Camera', chip: 'IMX296', w: 1456, h: 1088, pixel: 3.45, shutter: 'global' },
];
/** Green photons on one µm² of the sensor, from a white sheet. One lux is about 4,000 photons per second on each µm². */
export const photonsPerArea = (lux: number, seconds: number, n: number): number => (lux * 4000 * seconds * 0.8) / (4 * n * n);

/** Green electrons in one pixel of a camera, from a thing that throws back a fifth of the light. */
export const electronsIn = (pixel: number, lux: number, seconds: number, n: number): number => photonsPerArea(lux, seconds, n) * pixel * pixel * 0.2 * 0.6;

/** Jobs for a camera: how large the thing is, how far, how fast it crosses the view, and how many pixels a program needs on it. */
export const jobs = {
  tag: { name: 'Read a tag', story: 'The rover drives past a tag of 10 cm, 3 m away, at 1 m/s. The hall is lit with 300 lux.', size: 0.1, z: 3, speed: 1, lux: 300, need: 30 },
  cat: { name: 'Find the cat', story: 'It is evening, 15 lux. A cat of 30 cm sneaks through the room, 4 m away, at 0.2 m/s.', size: 0.3, z: 4, speed: 0.2, lux: 15, need: 40 },
  gauge: { name: 'Read a gauge', story: 'The rover stands still in front of a gauge, 4 m away. The needle is 1 mm wide, and there are 500 lux.', size: 0.001, z: 4, speed: 0, lux: 500, need: 3 },
  crack: { name: 'See a crack', story: 'The diver looks for cracks of 0.5 mm in a wall, 40 cm away. It drifts at 0.1 m/s, and its own lamps give 400 lux.', size: 0.0005, z: 0.4, speed: 0.1, lux: 400, need: 2 },
} as const;
export type Job = keyof typeof jobs;
export interface Verdict {
  pixels: number;
  blur: number;
  electrons: number;
  snr: number;
  /** Width of the view at the thing, in metres. */
  width: number;
  good: { pixels: boolean; blur: boolean; snr: boolean };
}
/** f in mm, exposure in s. The lens is at f/2. */
export function tryCamera(c: Camera, job: Job, f: number, seconds: number): Verdict {
  const { size, z, speed, lux, need } = jobs[job];
  const fx = (f * 1000) / c.pixel;
  const pixels = (size * fx) / z;
  const blur = (speed * seconds * fx) / z;
  const electrons = electronsIn(c.pixel, lux, seconds, 2);
  const snr = signalToNoise(electrons, 3);
  // Blur hurts when it eats the detail that the program needs.
  return { pixels, blur, electrons, snr, width: (c.w * z) / fx, good: { pixels: pixels >= need, blur: blur <= Math.max(1, (pixels / need) * 1), snr: snr >= 8 } };
}
