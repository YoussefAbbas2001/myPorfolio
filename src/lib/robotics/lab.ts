/**
 * Runs the interactive figures. A figure is <Lab id="…"> around a canvas, sliders, choices and read-outs, plus one
 * call to `defineLab` with a function that draws a frame. This file handles everything else: sharp canvases, resizing,
 * light and dark colours, pausing off-screen, reduced motion, and telling the analytics that someone used the figure.
 */
import { emit, onLeave, onPageLoad, reducedMotion } from './browser';

const colourNames = ['bg', 'surface', 'raised', 'line', 'ink', 'ink-2', 'ink-3', 'signal', 'measure', 'good', 'bad'] as const;
type ColourName = 'bg' | 'surface' | 'raised' | 'line' | 'ink' | 'ink2' | 'ink3' | 'signal' | 'measure' | 'good' | 'bad';

export interface Frame {
  ctx: CanvasRenderingContext2D;
  /** Size in CSS pixels. */
  w: number;
  h: number;
  /** Slider values by name. */
  n: Record<string, number>;
  /** Chosen options by name. */
  s: Record<string, string>;
  /** Seconds since the figure started. Stays at `still` when motion is reduced. */
  t: number;
  c: Record<ColourName, string>;
  /** Write a value into <Out k="name">. A tone colours it. */
  out: (name: string, text: string, tone?: 'good' | 'bad' | '') => void;
  /** Draw text in the page's typeface. */
  text: (s: string, x: number, y: number, o?: { size?: number; color?: string; align?: CanvasTextAlign; weight?: number; base?: CanvasTextBaseline }) => void;
}
export interface Handle {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  redraw: () => void;
  /** Set a slider from code, as if it had been moved. */
  set: (name: string, value: number) => void;
  /** Mark the figure as used, for controls the runtime doesn't know about (dragging on the canvas). */
  used: () => void;
}
interface Options {
  /** Keep drawing while visible. Leave out for figures that only change when touched. */
  animate?: boolean;
  /** The moment shown when motion is reduced. */
  still?: number;
  setup?: (h: Handle) => void;
}

/** A slider's real value. Logarithmic sliders move 0 to 1000 and stand for `data-min` to `data-max`. */
function sliderValue(i: HTMLInputElement): number {
  if (!('log' in i.dataset)) return Number(i.value);
  const [min, max] = [Number(i.dataset.min), Number(i.dataset.max)];
  return min * (max / min) ** (Number(i.value) / 1000);
}
export function formatValue(value: number, digits: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: digits });
}

export function defineLab(id: string, draw: (f: Frame) => void, { animate = false, still = 0, setup }: Options = {}): void {
  onPageLoad(() => document.querySelectorAll<HTMLElement>(`[data-lab="${id}"]`).forEach((root) => start(root, id, draw, animate, still, setup)));
}

function start(root: HTMLElement, id: string, draw: (f: Frame) => void, animate: boolean, still: number, setup?: Options['setup']): void {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const outs = new Map([...root.querySelectorAll<HTMLElement>('[data-out]')].map((el) => [el.dataset.out!, el]));
  const n: Record<string, number> = {};
  const s: Record<string, string> = {};
  let c = {} as Frame['c'];
  let font = '';
  let w = 0;
  let h = 0;
  let t = still;
  let last = 0;
  let raf = 0;
  let visible = false;
  let touched = false;
  const calm = reducedMotion();

  const text: Frame['text'] = (str, x, y, { size = 14, color = c.ink2, align = 'left', weight = 500, base = 'alphabetic' } = {}) => {
    ctx.font = `${weight} ${size}px ${font}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = base;
    ctx.fillText(str, x, y);
  };
  const out: Frame['out'] = (name, str, tone = '') => {
    const el = outs.get(name);
    if (!el) return;
    if (el.textContent !== str) el.textContent = str;
    el.dataset.tone = tone;
  };
  const paint = () => {
    if (!w) return;
    ctx.clearRect(0, 0, w, h);
    ctx.globalAlpha = 1;
    ctx.setLineDash([]);
    ctx.lineWidth = 1.5;
    ctx.lineJoin = ctx.lineCap = 'round';
    draw({ ctx, w, h, n, s, t, c, out, text });
  };
  const loop = (now: number) => {
    t += Math.min(0.05, (now - last) / 1000);
    last = now;
    paint();
    raf = requestAnimationFrame(loop);
  };
  const run = () => {
    cancelAnimationFrame(raf);
    paint();
    if (animate && visible && !calm) {
      last = performance.now();
      raf = requestAnimationFrame(loop);
    }
  };
  const redraw = () => {
    if (!animate || calm || !visible) paint();
  };
  const theme = () => {
    const css = getComputedStyle(root);
    c = Object.fromEntries(colourNames.map((name) => [name.replace('-', ''), css.getPropertyValue(`--r-${name}`).trim()])) as Frame['c'];
    font = css.fontFamily;
    paint();
  };
  const used = () => {
    if (touched) return;
    touched = true;
    emit('figure', { id });
  };

  const sliders = [...root.querySelectorAll<HTMLInputElement>('input[data-k]')];
  const show = (i: HTMLInputElement) => {
    const value = sliderValue(i);
    n[i.dataset.k!] = value;
    const label = `${formatValue(value, Number(i.dataset.digits))}${i.dataset.unit}`;
    i.style.setProperty('--fill', `${((Number(i.value) - Number(i.min)) / (Number(i.max) - Number(i.min))) * 100}%`);
    i.setAttribute('aria-valuetext', label);
    i.closest('label')!.querySelector('output')!.textContent = label;
  };
  sliders.forEach((i) => {
    show(i);
    i.addEventListener('input', () => {
      show(i);
      used();
      redraw();
    });
  });
  const set: Handle['set'] = (name, value) => {
    const i = sliders.find((x) => x.dataset.k === name);
    if (!i) return;
    const [min, max] = [Number(i.dataset.min), Number(i.dataset.max)];
    i.value = String('log' in i.dataset ? (Math.log(value / min) / Math.log(max / min)) * 1000 : value);
    show(i);
  };
  root.querySelectorAll<HTMLElement>('[data-seg]').forEach((group) => {
    const buttons = [...group.querySelectorAll<HTMLButtonElement>('button')];
    s[group.dataset.seg!] = buttons.find((b) => b.getAttribute('aria-pressed') === 'true')?.value ?? '';
    buttons.forEach((b) =>
      b.addEventListener('click', () => {
        buttons.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        s[group.dataset.seg!] = b.value;
        used();
        root.dispatchEvent(new CustomEvent('choice', { detail: { name: group.dataset.seg, value: b.value } }));
        redraw();
      }),
    );
  });

  setup?.({ root, canvas, redraw, set, used });

  const size = new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    w = box.width;
    h = box.height;
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    run();
  });
  const sight = new IntersectionObserver(([e]) => {
    visible = !!e?.isIntersecting;
    run();
  });
  const mode = new MutationObserver(theme);
  theme();
  size.observe(canvas);
  sight.observe(canvas);
  mode.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  document.fonts?.ready.then(theme);
  onLeave(() => {
    cancelAnimationFrame(raf);
    size.disconnect();
    sight.disconnect();
    mode.disconnect();
  });
}

/** Load a picture's pixels, scaled to `width`. */
export async function loadPixels(src: string, width: number): Promise<ImageData> {
  const img = new Image();
  img.src = src;
  await img.decode();
  const canvas = document.createElement('canvas');
  canvas.width = Math.min(width, img.naturalWidth);
  canvas.height = Math.round((canvas.width * img.naturalHeight) / img.naturalWidth);
  const ctx = canvas.getContext('2d', { willReadFrequently: true })!;
  ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
  return ctx.getImageData(0, 0, canvas.width, canvas.height);
}

/** Draw an arrow with a small head at (x2, y2). */
export function arrow(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number, head = 8): void {
  const a = Math.atan2(y2 - y1, x2 - x1);
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.moveTo(x2 - head * Math.cos(a - 0.45), y2 - head * Math.sin(a - 0.45));
  ctx.lineTo(x2, y2);
  ctx.lineTo(x2 - head * Math.cos(a + 0.45), y2 - head * Math.sin(a + 0.45));
  ctx.stroke();
}

/** A measuring line with ticks at both ends. */
export function ruler(ctx: CanvasRenderingContext2D, x1: number, y1: number, x2: number, y2: number): void {
  const a = Math.atan2(y2 - y1, x2 - x1) + Math.PI / 2;
  const [dx, dy] = [Math.cos(a) * 5, Math.sin(a) * 5];
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.moveTo(x1 - dx, y1 - dy);
  ctx.lineTo(x1 + dx, y1 + dy);
  ctx.moveTo(x2 - dx, y2 - dy);
  ctx.lineTo(x2 + dx, y2 + dy);
  ctx.stroke();
}
