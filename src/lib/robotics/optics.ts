/**
 * The maths of cameras, shared by the interactive figures and their tests.
 * Lengths on the sensor are in mm, distances in the scene in m, times in s, unless a name says otherwise.
 */
const deg = 180 / Math.PI;

/** Angle of view, in degrees, of a lens with focal length `f` over a sensor side `s` (both mm). */
export const fieldOfView = (s: number, f: number): number => 2 * Math.atan(s / (2 * f)) * deg;

/** Width of the scene seen at distance `z`. */
export const sceneWidth = (s: number, f: number, z: number): number => (s * z) / f;

/** Focal length (mm) that makes a scene `width` wide fill the sensor at distance `z`. */
export const focalFor = (s: number, width: number, z: number): number => (s * z) / width;

/** Focal length in pixels: what calibration returns as fx. */
export const focalPixels = (f: number, pixelUm: number): number => (f * 1000) / pixelUm;

/** How many pixels something `size` wide covers at distance `z`. */
export const pixelsOn = (size: number, fPx: number, z: number): number => (size * fPx) / z;

/** Motion blur in pixels, for something crossing the view at `speed` m/s. */
export const blurPixels = (speed: number, exposure: number, fPx: number, z: number): number => pixelsOn(speed * exposure, fPx, z);

/** How far the last row leans behind the first with a rolling shutter, in pixels. */
export const rollingSkew = (speed: number, readout: number, fPx: number, z: number): number => pixelsOn(speed * readout, fPx, z);

/** Distance beyond which everything is sharp when focused there. f in mm, circle of confusion in µm. Returns m. */
export const hyperfocal = (f: number, n: number, cocUm: number): number => ((f * f) / (n * (cocUm / 1000)) + f) / 1000;

/** Nearest and farthest sharp distance (m) when the lens is focused at `z` m. */
export function depthOfField(f: number, n: number, cocUm: number, z: number): { near: number; far: number } {
  const h = hyperfocal(f, n, cocUm);
  const fm = f / 1000;
  return { near: (z * (h - fm)) / (h + z - 2 * fm), far: z >= h ? Infinity : (z * (h - fm)) / (h - z) };
}

/** Raw video data rate in MB/s (1 MB = 10^6 bytes). */
export const dataRate = (w: number, h: number, fps: number, bitsPerPixel: number): number => (w * h * fps * bitsPerPixel) / 8 / 1e6;

/** Shift between the left and right image, in pixels, of a point at depth `z`. */
export const disparity = (fPx: number, baseline: number, z: number): number => (fPx * baseline) / z;

/** Depth error (m) at depth `z` when the match is off by `err` pixels. */
export const depthError = (fPx: number, baseline: number, z: number, err: number): number => (z * z * err) / (fPx * baseline);

/** Radial distortion: where a point at normalised radius (x, y) really lands. */
export function distort(x: number, y: number, k1: number, k2: number): [number, number] {
  const r2 = x * x + y * y;
  const s = 1 + k1 * r2 + k2 * r2 * r2;
  return [x * s, y * s];
}

/** Share of light left after `metres` of water, for an absorption of `a` per metre. */
export const lightLeft = (a: number, metres: number): number => Math.exp(-a * metres);

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
/** Overlap of two boxes divided by the area they cover together: 0 is apart, 1 is identical. */
export function iou(a: Box, b: Box): number {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  if (w <= 0 || h <= 0) return 0;
  return (w * h) / (a.w * a.h + b.w * b.h - w * h);
}

export interface Detection {
  score: number;
  /** Is there really an object here? */
  real: boolean;
}
/** Precision and recall when every detection scoring at least `threshold` is kept. */
export function precisionRecall(all: Detection[], threshold: number, missed = 0): { tp: number; fp: number; fn: number; precision: number; recall: number } {
  const kept = all.filter((d) => d.score >= threshold);
  const tp = kept.filter((d) => d.real).length;
  const fp = kept.length - tp;
  const fn = all.filter((d) => d.real).length - tp + missed;
  return { tp, fp, fn, precision: kept.length ? tp / kept.length : 1, recall: tp + fn ? tp / (tp + fn) : 1 };
}

/** Rotate a point by yaw (about y) then pitch (about x), degrees, in camera axes: x right, y down, z forward. */
export function rotate([x, y, z]: [number, number, number], yaw: number, pitch: number): [number, number, number] {
  const a = yaw / deg;
  const b = pitch / deg;
  const x1 = x * Math.cos(a) + z * Math.sin(a);
  const z1 = -x * Math.sin(a) + z * Math.cos(a);
  return [x1, y * Math.cos(b) - z1 * Math.sin(b), y * Math.sin(b) + z1 * Math.cos(b)];
}
