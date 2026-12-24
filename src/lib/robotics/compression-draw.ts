/** Small drawing helpers that the figures of the compression topic share. */
import type { Frame } from './lab';
import type { Box } from './plot';

/** Splits the drawing into `parts` next to each other, or below each other when it is narrow. */
export function panes(w: number, h: number, parts: number, { gap = 14, pad = 12, top = 0, narrow = 520 } = {}): Box[] {
  const stacked = w < narrow;
  const [bw, bh] = stacked ? [w - 2 * pad, (h - top - 2 * pad - gap * (parts - 1)) / parts] : [(w - 2 * pad - gap * (parts - 1)) / parts, h - top - 2 * pad];
  return Array.from({ length: parts }, (_, i) => ({ x: pad + (stacked ? 0 : i * (bw + gap)), y: top + pad + (stacked ? i * (bh + gap) : 0), w: bw, h: bh }));
}
/** The largest box with this shape in the middle of another one. */
export function fit({ x, y, w, h }: Box, ratio: number): Box {
  const [fw, fh] = w / h > ratio ? [h * ratio, h] : [w, w / ratio];
  return { x: x + (w - fw) / 2, y: y + (h - fh) / 2, w: fw, h: fh };
}
/** The same part of a picture in another shape: as large as before, around the same middle, and inside w × h. */
export function reshape(from: Box, ratio: number, w: number, h: number): Box {
  const tall = Math.min(h, w / ratio, Math.sqrt((from.w * from.h) / ratio));
  const wide = tall * ratio;
  const put = (middle: number, size: number, room: number) => Math.max(0, Math.min(room - size, middle - size / 2));
  return { x: put(from.x + from.w / 2, wide, w), y: put(from.y + from.h / 2, tall, h), w: wide, h: tall };
}
/** A part of a small picture, enlarged so that you can see its pixels. */
export function enlarge({ ctx }: Frame, img: CanvasImageSource, from: Box, to: Box, smooth = false): void {
  ctx.save();
  ctx.imageSmoothingEnabled = smooth;
  ctx.drawImage(img, from.x, from.y, from.w, from.h, to.x, to.y, to.w, to.h);
  ctx.restore();
}
/** A name on a picture, readable on anything. */
export function tag({ ctx, text }: Frame, s: string, x: number, y: number, align: 'left' | 'right' = 'left', size = 14): void {
  text('', 0, 0, { size, weight: 650 });
  const width = ctx.measureText(s).width + 14;
  ctx.fillStyle = 'rgb(10 20 30 / 0.8)';
  ctx.beginPath();
  ctx.roundRect(align === 'left' ? x : x - width, y, width, size + 10, 5);
  ctx.fill();
  text(s, align === 'left' ? x + 7 : x - 7, y + (size + 11) / 2, { size, weight: 650, color: '#fff', align, base: 'middle' });
}
/** Squares with a number in each, coloured by `fill`. */
export function numbers({ ctx, text, c }: Frame, box: Box, n: number, values: ArrayLike<number>, fill: (v: number, i: number) => string, ink: (v: number, i: number) => string = () => c.ink): void {
  const s = Math.min(box.w, box.h) / n;
  for (let i = 0; i < n * n; i++) {
    const [x, y] = [box.x + (i % n) * s, box.y + Math.floor(i / n) * s];
    ctx.fillStyle = fill(values[i]!, i);
    ctx.fillRect(x + 0.5, y + 0.5, s - 1, s - 1);
    if (s >= 19) text(String(Math.round(values[i]!) || 0).replace('-', '−'), x + s / 2, y + s / 2 + 0.5, { align: 'center', base: 'middle', size: Math.min(13, s * 0.42), weight: 600, color: ink(values[i]!, i) });
  }
}
export const greyOf = (v: number): string => `rgb(${v} ${v} ${v})`;
export const inkOn = (v: number): string => (v > 128 ? '#10202f' : '#ffffff');
/** From nothing to a lot: see-through to orange to red. */
export const heat = (u: number): string => `rgb(${u > 0.5 ? 235 - 60 * (u - 0.5) : 255} ${Math.round(190 - 165 * Math.min(1, u))} ${Math.round(60 - 40 * u)} / ${Math.min(0.9, 0.08 + 0.9 * u)})`;
/** 1530 as "1.5 kB". */
export const bytes = (bits: number): string => {
  const b = bits / 8;
  return b < 1000 ? `${Math.round(b)} B` : `${(b / 1000).toFixed(b < 10_000 ? 1 : 0)} kB`;
};
export const mbps = (v: number): string => (v >= 1000 ? `${(v / 1000).toFixed(2)} Gb/s` : `${v < 10 ? v.toFixed(v < 1 ? 2 : 1) : Math.round(v)} Mb/s`);
