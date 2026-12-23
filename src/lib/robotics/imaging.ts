/** Small image operations for the interactive figures. Images are RGBA bytes, like the canvas gives them. */

export const grey = (r: number, g: number, b: number): number => 0.299 * r + 0.587 * g + 0.114 * b;

/** OpenCV's ranges: hue 0 to 179, saturation and value 0 to 255. */
export function rgbToHsv(r: number, g: number, b: number): [number, number, number] {
  const max = Math.max(r, g, b);
  const d = max - Math.min(r, g, b);
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
  }
  return [((h * 30) + 180) % 180, max ? (d / max) * 255 : 0, max];
}

/** Hue is a circle, so a range may pass through 0: from 170 to 10 is red. */
export const hueBetween = (h: number, from: number, to: number): boolean => (from <= to ? h >= from && h <= to : h >= from || h <= to);

/** Convolve a grey image with a square kernel. Edge pixels repeat outwards. */
export function convolve(src: Float32Array, w: number, h: number, kernel: number[]): Float32Array<ArrayBuffer> {
  const n = Math.sqrt(kernel.length);
  const r = (n - 1) / 2;
  const out = new Float32Array(src.length);
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      let sum = 0;
      for (let j = 0; j < n; j++) {
        const yy = Math.min(h - 1, Math.max(0, y + j - r));
        for (let i = 0; i < n; i++) {
          const xx = Math.min(w - 1, Math.max(0, x + i - r));
          sum += src[yy * w + xx]! * kernel[j * n + i]!;
        }
      }
      out[y * w + x] = sum;
    }
  }
  return out;
}

/** 3 × 3 kernels, named as the figure shows them. `abs`: the result has negative values, so its size is what matters. */
export const kernels = {
  identity: { k: [0, 0, 0, 0, 1, 0, 0, 0, 0], abs: false },
  blur: { k: Array.from({ length: 9 }, () => 1 / 9), abs: false },
  sharpen: { k: [0, -1, 0, -1, 5, -1, 0, -1, 0], abs: false },
  sobelX: { k: [-1, 0, 1, -2, 0, 2, -1, 0, 1], abs: true },
  sobelY: { k: [-1, -2, -1, 0, 0, 0, 1, 2, 1], abs: true },
  laplacian: { k: [0, 1, 0, 1, -4, 1, 0, 1, 0], abs: true },
} as const;
export type KernelName = keyof typeof kernels;
