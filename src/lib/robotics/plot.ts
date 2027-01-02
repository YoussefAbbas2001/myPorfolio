/** Small line charts inside an interactive figure (lab.ts): axes, lines, dots, bands and a legend. */
import type { Frame } from './lab';

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}
interface Axes {
  /** Where to draw, in CSS pixels, including room for the numbers. */
  box: Box;
  x: [number, number];
  y: [number, number];
  xTicks?: number[];
  yTicks?: number[];
  /** Written after the last number: " s", " m". */
  xUnit?: string;
  yUnit?: string;
  /** Equal steps to the right multiply. */
  xLog?: boolean;
  /** The same upwards. Needs its own yTicks. */
  yLog?: boolean;
}
interface LineStyle {
  color: string;
  width?: number;
  dash?: number[];
  alpha?: number;
  /** Steps instead of slopes, for a value that is held until the next one. */
  steps?: boolean;
}

/** About `count` round numbers between a and b. */
export function ticks(a: number, b: number, count = 5): number[] {
  const rough = (b - a) / count;
  const power = 10 ** Math.floor(Math.log10(rough));
  const step = [1, 2, 5, 10].map((m) => m * power).find((s) => s >= rough * 0.99)!;
  const first = Math.ceil(a / step - 1e-9);
  return Array.from({ length: Math.floor(b / step + 1e-9) - first + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
}

export function plot({ ctx, c, text }: Frame, { box, x, y, xTicks = ticks(...x, box.w < 420 ? 4 : 6), yTicks = ticks(...y, box.h < 150 ? 2 : 4), xUnit = '', yUnit = '', xLog = false, yLog = false }: Axes) {
  const inner = { x: box.x + 40, y: box.y + 8, w: box.w - 54, h: box.h - 34 };
  const part = (v: number) => (xLog ? Math.log(v / x[0]) / Math.log(x[1] / x[0]) : (v - x[0]) / (x[1] - x[0]));
  const X = (v: number) => inner.x + part(v) * inner.w;
  const high = (v: number) => (yLog ? Math.log(v / y[0]) / Math.log(y[1] / y[0]) : (v - y[0]) / (y[1] - y[0]));
  const Y = (v: number) => inner.y + inner.h - high(v) * inner.h;
  const label = (v: number) => String(v).replace('-', '−');

  ctx.save();
  ctx.lineWidth = 1;
  ctx.strokeStyle = c.line;
  for (const v of yTicks) {
    ctx.globalAlpha = 0.7;
    ctx.beginPath();
    ctx.moveTo(inner.x, Y(v));
    ctx.lineTo(inner.x + inner.w, Y(v));
    ctx.stroke();
    ctx.globalAlpha = 1;
    text(label(v) + (v === yTicks.at(-1) ? yUnit : ''), inner.x - 7, Y(v), { align: 'right', base: 'middle', size: 12.5, color: c.ink3 });
  }
  for (const v of xTicks) text(label(v) + (v === xTicks.at(-1) ? xUnit : ''), X(v) + (v === x[1] && xUnit ? 12 : 0), inner.y + inner.h + 18, { align: v === x[1] && xUnit ? 'right' : 'center', size: 12.5, color: c.ink3 });
  ctx.restore();

  /** Everything drawn by `paint` stays inside the axes. */
  const clipped = (paint: () => void) => {
    ctx.save();
    ctx.beginPath();
    ctx.rect(inner.x - 4, inner.y - 6, inner.w + 8, inner.h + 12);
    ctx.clip();
    paint();
    ctx.restore();
  };
  return {
    X,
    Y,
    inner,
    /** One value per `dt`, starting at `from`. A NaN leaves a gap. */
    line(values: readonly number[], dt: number, { color, width = 2.5, dash = [], alpha = 1, steps = false }: LineStyle, from = x[0]) {
      clipped(() => {
        ctx.strokeStyle = color;
        ctx.lineWidth = width;
        ctx.globalAlpha = alpha;
        ctx.setLineDash(dash);
        ctx.beginPath();
        let pen = false;
        values.forEach((v, i) => {
          if (Number.isNaN(v)) return void (pen = false);
          const at = X(from + i * dt);
          if (pen && steps) ctx.lineTo(at, Y(values[i - 1]!));
          if (pen) ctx.lineTo(at, Y(v));
          else ctx.moveTo(at, Y(v));
          pen = true;
        });
        ctx.stroke();
      });
    },
    dots(values: readonly number[], dt: number, color: string, r = 2.2, alpha = 0.75, from = x[0]) {
      clipped(() => {
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha;
        values.forEach((v, i) => {
          if (Number.isNaN(v)) return;
          ctx.beginPath();
          ctx.arc(X(from + i * dt), Y(v), r, 0, Math.PI * 2);
          ctx.fill();
        });
      });
    },
    /** The area between two lines. */
    band(low: readonly number[], high: readonly number[], dt: number, color: string, alpha = 0.18) {
      clipped(() => {
        ctx.fillStyle = color;
        ctx.globalAlpha = alpha;
        ctx.beginPath();
        high.forEach((v, i) => ctx.lineTo(X(x[0] + i * dt), Y(v)));
        for (let i = low.length - 1; i >= 0; i--) ctx.lineTo(X(x[0] + i * dt), Y(low[i]!));
        ctx.closePath();
        ctx.fill();
      });
    },
  };
}

export type Mark = 'line' | 'dash' | 'dots' | 'band';
/** Names the lines, from the top left, on as many rows as it needs. Returns the height it used. */
export function legend({ ctx, w, c, text }: Frame, items: [string, string, Mark][], x = 14, y = 12, right = w - 10): number {
  let at = x;
  let row = y;
  for (const [name, color, mark] of items) {
    ctx.font = ctx.font.replace(/^\d+ [\d.]+px/, '500 14px');
    const width = 30 + ctx.measureText(name).width;
    if (at > x && at + width > right) {
      at = x;
      row += 22;
    }
    ctx.save();
    ctx.strokeStyle = ctx.fillStyle = color;
    ctx.lineWidth = 3;
    ctx.beginPath();
    if (mark === 'dots') {
      for (const dx of [4, 11, 18]) {
        ctx.moveTo(at + dx + 2.5, row + 6);
        ctx.arc(at + dx, row + 6, 2.5, 0, Math.PI * 2);
      }
      ctx.fill();
    } else if (mark === 'band') {
      ctx.globalAlpha = 0.3;
      ctx.fillRect(at, row, 22, 12);
    } else {
      ctx.setLineDash(mark === 'dash' ? [5, 5] : []);
      ctx.moveTo(at + 1, row + 6);
      ctx.lineTo(at + 21, row + 6);
      ctx.stroke();
    }
    ctx.restore();
    text(name, at + 28, row + 7, { base: 'middle', color: c.ink2 });
    at += width + 18;
  }
  return row + 22;
}

/** Remembers the last result, so an animated figure doesn't filter the same signal again in every frame. */
export function latest<T>(): (key: string, make: () => T) => T {
  let last: string | undefined;
  let value: T;
  return (key, make) => {
    if (key !== last) {
      value = make();
      last = key;
    }
    return value;
  };
}
