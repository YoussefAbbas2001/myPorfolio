/** Charts inside a figure (figure.ts): axes, lines, areas, bars, dots, marks, and reading a value under the pointer. */
import type { Frame } from './figure.ts';

export type Point = readonly [number, number];
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Axes {
  /** Where to draw, including room for the numbers. The whole canvas when left out. */
  box?: Box;
  x: readonly [number, number];
  y: readonly [number, number];
  xLog?: boolean;
  yLog?: boolean;
  xTicks?: readonly number[];
  yTicks?: readonly number[];
  xFmt?: (v: number) => string;
  yFmt?: (v: number) => string;
  /** What the axis measures, written at its end. */
  xName?: string;
  yName?: string;
  /** Room for the numbers on the left. */
  left?: number;
  /** Room for labels at the right end of lines. */
  right?: number;
  noY?: boolean;
}
interface LineStyle {
  color: string;
  width?: number;
  dash?: number[];
  alpha?: number;
  steps?: boolean;
}

/** About `count` round numbers between a and b. */
export function ticks(a: number, b: number, count = 5): number[] {
  const rough = (b - a) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * power).find((v) => v >= rough * 0.99)!;
  const first = Math.ceil(a / step - 1e-9);
  return Array.from({ length: Math.floor(b / step + 1e-9) - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
}
/** Numbers for a scale where equal steps multiply: 1, 2, 5, 10… */
export function logTicks(a: number, b: number): number[] {
  const out: number[] = [];
  for (let e = Math.floor(Math.log10(a)); 10 ** e <= b; e++) for (const m of [1, 2, 5]) if (m * 10 ** e >= a * 0.999 && m * 10 ** e <= b * 1.001) out.push(m * 10 ** e);
  return out;
}
export const minus = (s: string): string => s.replace('-', '−');
export const num = (v: number, digits = 0): string => minus(v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits }));
/** 0.123 becomes 12.3% */
export const pct = (v: number, digits = 1): string => (Number.isFinite(v) ? `${num(v * 100, digits)}%` : '∞');
export const signed = (v: number, digits = 1): string => (v > 0 ? '+' : '') + pct(v, digits);

export function chart(f: Frame, a: Axes) {
  const { ctx, c, text, small } = f;
  const box = a.box ?? { x: 0, y: 0, w: f.w, h: f.h };
  const left = a.noY ? 14 : (a.left ?? 46);
  const inner = { x: box.x + left, y: box.y + (a.yName ? 30 : 14), w: box.w - left - (a.right ?? 16), h: box.h - (a.yName ? 30 : 14) - (a.xName ? 48 : 30) };
  const part = (v: number, [lo, hi]: readonly [number, number], log?: boolean) => (log ? Math.log(v / lo) / Math.log(hi / lo) : (v - lo) / (hi - lo));
  const X = (v: number) => inner.x + part(v, a.x, a.xLog) * inner.w;
  const Y = (v: number) => inner.y + inner.h - part(v, a.y, a.yLog) * inner.h;
  const xAt = (px: number) => (a.xLog ? a.x[0] * (a.x[1] / a.x[0]) ** ((px - inner.x) / inner.w) : a.x[0] + ((px - inner.x) / inner.w) * (a.x[1] - a.x[0]));
  const yAt = (py: number) => (a.yLog ? a.y[0] * (a.y[1] / a.y[0]) ** ((inner.y + inner.h - py) / inner.h) : a.y[0] + ((inner.y + inner.h - py) / inner.h) * (a.y[1] - a.y[0]));
  const plain = (v: number) => minus(String(Number(v.toPrecision(6))));
  const [xf, yf] = [a.xFmt ?? plain, a.yFmt ?? plain];

  ctx.save();
  ctx.lineWidth = 1;
  ctx.strokeStyle = c.line;
  if (!a.noY)
    for (const v of a.yTicks ?? (a.yLog ? logTicks(...(a.y as [number, number])) : ticks(a.y[0], a.y[1], inner.h < 150 ? 3 : 5))) {
      ctx.globalAlpha = v === 0 ? 1 : 0.55;
      ctx.beginPath();
      ctx.moveTo(inner.x, Y(v));
      ctx.lineTo(inner.x + inner.w, Y(v));
      ctx.stroke();
      ctx.globalAlpha = 1;
      text(yf(v), inner.x - 8, Y(v), { align: 'right', base: 'middle', size: 12.5, color: c.ink3 });
    }
  for (const v of a.xTicks ?? (a.xLog ? logTicks(...(a.x as [number, number])) : ticks(a.x[0], a.x[1], small ? 4 : 7))) text(xf(v), X(v), inner.y + inner.h + 19, { align: 'center', size: 12.5, color: c.ink3 });
  if (a.xName) text(a.xName, inner.x + inner.w / 2, inner.y + inner.h + 41, { align: 'center', size: 13, color: c.ink2 });
  if (a.yName) text(a.yName, box.x + 6, box.y + 15, { size: 13, color: c.ink2 });
  ctx.restore();

  const clipped = (paint: () => void) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(inner.x - 3, inner.y - 6, inner.w + 6, inner.h + 9);
    ctx.clip();
    paint();
    ctx.restore();
  };
  const trace = (pts: readonly Point[], steps?: boolean) => {
    let pen = false;
    pts.forEach(([x, y], i) => {
      if (!Number.isFinite(y)) return void (pen = false);
      if (pen && steps) ctx.lineTo(X(x), Y(pts[i - 1]![1]));
      if (pen) ctx.lineTo(X(x), Y(y));
      else ctx.moveTo(X(x), Y(y));
      pen = true;
    });
  };
  const api = {
    X,
    Y,
    xAt,
    yAt,
    inner,
    clipped,
    line(pts: readonly Point[], { color, width = 2.25, dash = [], alpha = 1, steps }: LineStyle) {
      clipped(() => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.globalAlpha = alpha;
        ctx.setLineDash(dash);
        ctx.beginPath();
        trace(pts, steps);
        ctx.stroke();
      });
    },
    /** Fills between a line and `base`, or between two lines. */
    area(pts: readonly Point[], base: number | readonly Point[], color: string, alpha = 0.16) {
      if (!pts.length) return;
      clipped(() => {
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        pts.forEach(([x, y]) => ctx.lineTo(X(x), Y(y)));
        if (typeof base === 'number') {
          ctx.lineTo(X(pts.at(-1)![0]), Y(base));
          ctx.lineTo(X(pts[0]![0]), Y(base));
        } else [...base].reverse().forEach(([x, y]) => ctx.lineTo(X(x), Y(y)));
        ctx.closePath();
        ctx.fill();
      });
    },
    dots(pts: readonly Point[], color: string, r = 3, alpha = 0.6) {
      clipped(() => {
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha;
        for (const [x, y] of pts) {
          ctx.beginPath();
          ctx.arc(X(x), Y(y), r, 0, Math.PI * 2);
          ctx.fill();
        }
      });
    },
    /** Bars from `from`, each `width` wide, in units of the x axis. */
    bars(values: readonly number[], from: number, width: number, color: string | ((i: number) => string), alpha = 1, gap = 1) {
      clipped(() => {
        ctx.globalAlpha = alpha;
        values.forEach((v, i) => {
          if (!v) return;
          ctx.fillStyle = typeof color === 'string' ? color : color(i);
          const [x0, x1] = [X(from + i * width), X(from + (i + 1) * width)];
          const [y0, y1] = [Y(a.yLog ? a.y[0] : Math.max(a.y[0], 0)), Y(v)];
          ctx.fillRect(x0 + gap / 2, Math.min(y0, y1), Math.max(1, x1 - x0 - gap), Math.abs(y1 - y0));
        });
      });
    },
    /** A dashed level with a name. */
    level(y: number, name: string, color = c.ink3, side: 'left' | 'right' = 'right') {
      if (y < Math.min(...a.y) || y > Math.max(...a.y)) return;
      clipped(() => {
        ctx.strokeStyle = color;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(inner.x, Y(y));
        ctx.lineTo(inner.x + inner.w, Y(y));
        ctx.stroke();
      });
      text(name, side === 'right' ? inner.x + inner.w - 4 : inner.x + 6, Y(y) - 7, { align: side, size: 13, color, weight: 600, halo: true });
    },
    /** A dashed upright with a name at the top. */
    mark(x: number, name: string, color = c.ink3, row = 0) {
      clipped(() => {
        ctx.strokeStyle = color;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(X(x), inner.y);
        ctx.lineTo(X(x), inner.y + inner.h);
        ctx.stroke();
      });
      const right = X(x) > inner.x + inner.w * 0.6;
      text(name, X(x) + (right ? -7 : 7), inner.y + 11 + row * 18, { align: right ? 'right' : 'left', size: 13, color, weight: 600, halo: true });
    },
    /** A dot with a ring, for the point that matters. */
    pin(x: number, y: number, color: string, name = '', o: { dx?: number; dy?: number; align?: CanvasTextAlign } = {}) {
      ctx.beginPath();
      ctx.arc(X(x), Y(y), 5.5, 0, Math.PI * 2);
      ctx.fillStyle = color;
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = c.surface;
      ctx.stroke();
      ctx.lineWidth = 1.5;
      if (name) text(name, X(x) + (o.dx ?? 10), Y(y) + (o.dy ?? 4), { color, weight: 650, size: 13.5, halo: true, align: o.align });
    },
    /** Where the pointer is, in units of the chart, if it is inside. */
    pointer(): { x: number; y: number } | null {
      const { p } = f;
      if (!p || p.x < inner.x - 8 || p.x > inner.x + inner.w + 8 || p.y < inner.y - 12 || p.y > inner.y + inner.h + 24) return null;
      return { x: xAt(Math.min(inner.x + inner.w, Math.max(inner.x, p.x))), y: yAt(p.y) };
    },
    /** A line under the pointer and a small box of values beside it. */
    reader(x: number, title: string, rows: readonly (readonly [string, string, string])[]) {
      ctx.save();
      ctx.strokeStyle = c.ink3;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(X(x), inner.y);
      ctx.lineTo(X(x), inner.y + inner.h);
      ctx.stroke();
      ctx.font = `600 13px ${getComputedStyle(ctx.canvas).fontFamily}`;
      const wide = Math.max(ctx.measureText(title).width, ...rows.map((r) => ctx.measureText(`${r[0]}   ${r[1]}`).width)) + 26;
      const high = 30 + rows.length * 19;
      const bx = X(x) + 12 + wide > inner.x + inner.w ? X(x) - 12 - wide : X(x) + 12;
      const by = inner.y + 4;
      ctx.fillStyle = c.surface;
      ctx.strokeStyle = c.line;
      ctx.beginPath();
      ctx.roundRect(bx, by, wide, high, 6);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
      text(title, bx + 12, by + 20, { size: 13, weight: 650, color: c.ink });
      rows.forEach(([name, value, color], i) => {
        text(name, bx + 12, by + 40 + i * 19, { size: 13, color });
        text(value, bx + wide - 12, by + 40 + i * 19, { size: 13, color: c.ink, weight: 650, align: 'right' });
      });
    },
  };
  return api;
}
export type Chart = ReturnType<typeof chart>;

/** Names the colours in a row from the top left, on as many rows as needed. Returns the height it used. */
export function legend({ ctx, w, c, text }: Frame, items: readonly (readonly [string, string, ('line' | 'dash' | 'dot' | 'block')?])[], x = 14, y = 16): number {
  let [at, row] = [x, y];
  ctx.save();
  ctx.font = `500 13px ${getComputedStyle(ctx.canvas).fontFamily}`;
  for (const [name, color, mark = 'line'] of items) {
    const wide = ctx.measureText(name).width + 44;
    if (at + wide > w && at > x) [at, row] = [x, row + 21];
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = 2.5;
    ctx.setLineDash(mark === 'dash' ? [4, 4] : []);
    ctx.beginPath();
    if (mark === 'dot') ctx.arc(at + 8, row, 4.5, 0, Math.PI * 2);
    else if (mark === 'block') ctx.rect(at + 2, row - 5, 12, 10);
    else {
      ctx.moveTo(at, row);
      ctx.lineTo(at + 18, row);
    }
    if (mark === 'dot' || mark === 'block') ctx.fill();
    else ctx.stroke();
    text(name, at + 25, row, { size: 13, base: 'middle', color: c.ink2 });
    at += wide;
  }
  ctx.restore();
  return row - y + 21;
}
