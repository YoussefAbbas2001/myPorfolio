/**
 * Runs the interactive figures. A figure is <Lab id="…"> around a canvas with sliders, choices, buttons and results, plus one call to
 * `figure(id, draw)`. This file does the rest: sharp canvases, resizing, both themes, pointer position, pausing off-screen and reduced motion.
 */
import { emit, onLeave, onPageLoad, reducedMotion } from './browser.ts';

const names = ['bg', 'surface', 'raised', 'line', 'ink', 'ink-2', 'ink-3', 'mark', 'egp', 'usd', 'real', 'good', 'bad'] as const;
export type Colour = 'bg' | 'surface' | 'raised' | 'line' | 'ink' | 'ink2' | 'ink3' | 'mark' | 'egp' | 'usd' | 'real' | 'good' | 'bad';
export type Tone = 'good' | 'bad' | 'egp' | 'usd' | 'real' | 'mark' | '';

export interface Frame {
  ctx: CanvasRenderingContext2D;
  /** Size in CSS pixels. */
  w: number;
  h: number;
  /** Narrower than a small tablet: use fewer ticks and shorter labels. */
  small: boolean;
  /** Sliders by name. */
  n: Record<string, number>;
  /** Choices by name. */
  s: Record<string, string>;
  /** How often each button was pressed. Use it as the seed of new luck. */
  b: Record<string, number>;
  /** Seconds since the figure started. Stays at `still` when motion is reduced. */
  t: number;
  /** Where the pointer is on the canvas, or null. */
  p: { x: number; y: number; down: boolean } | null;
  c: Record<Colour, string>;
  out: (name: string, text: string, tone?: Tone) => void;
  text: (s: string, x: number, y: number, o?: TextStyle) => void;
}
export interface TextStyle {
  size?: number;
  color?: string;
  align?: CanvasTextAlign;
  weight?: number;
  base?: CanvasTextBaseline;
  /** Clears the space behind the letters, for labels on top of lines. */
  halo?: boolean;
  display?: boolean;
}
export interface Handle {
  root: HTMLElement;
  canvas: HTMLCanvasElement;
  redraw: () => void;
  set: (name: string, value: number) => void;
  used: () => void;
}
interface Options {
  /** Keep drawing while visible. Leave it out for figures that change only when touched. */
  animate?: boolean;
  still?: number;
  setup?: (h: Handle) => void;
}

export function formatValue(value: number, digits: number): string {
  return value.toLocaleString('en-US', { minimumFractionDigits: digits > 1 ? digits : 0, maximumFractionDigits: digits }).replace('-', '−');
}
/** A logarithmic slider moves 0 to 1000 and stands for `data-min` to `data-max`. */
function sliderValue(i: HTMLInputElement): number {
  if (!('log' in i.dataset)) return Number(i.value);
  const [min, max] = [Number(i.dataset.min), Number(i.dataset.max)];
  return min * (max / min) ** (Number(i.value) / 1000);
}

export function figure(id: string, draw: (f: Frame) => void, options: Options = {}): void {
  onPageLoad(() => document.querySelectorAll<HTMLElement>(`[data-lab="${id}"]`).forEach((root) => start(root, id, draw, options)));
}

function start(root: HTMLElement, id: string, draw: (f: Frame) => void, { animate = false, still = 0, setup }: Options): void {
  const canvas = root.querySelector('canvas')!;
  const ctx = canvas.getContext('2d')!;
  const outs = new Map([...root.querySelectorAll<HTMLElement>('[data-out]')].map((el) => [el.dataset.out!, el]));
  const [n, s, b]: [Frame['n'], Frame['s'], Frame['b']] = [{}, {}, {}];
  let c = {} as Frame['c'];
  let [font, display] = ['', ''];
  let [w, h, t, last, raf] = [0, 0, still, 0, 0];
  let p: Frame['p'] = null;
  let visible = false;
  let touched = false;
  const calm = reducedMotion();

  const text: Frame['text'] = (str, x, y, { size = 14, color = c.ink2, align = 'left', weight = 480, base = 'alphabetic', halo = false, display: big = false } = {}) => {
    ctx.save();
    ctx.setLineDash([]);
    ctx.font = `${weight} ${size}px ${big ? display : font}`;
    ctx.textAlign = align;
    ctx.textBaseline = base;
    if (halo) {
      ctx.lineWidth = 5;
      ctx.strokeStyle = c.surface;
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
    ctx.restore();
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
    draw({ ctx, w, h, small: w < 520, n, s, b, t, p, c, out, text });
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
    c = Object.fromEntries(names.map((name) => [name.replace('-', ''), css.getPropertyValue(`--d-${name}`).trim()])) as Frame['c'];
    font = css.fontFamily;
    display = css.getPropertyValue('--d-display');
    paint();
  };
  const used = () => {
    if (touched) return;
    touched = true;
    emit('figure', { id, title: root.querySelector('h3')?.textContent?.trim() });
  };

  const sliders = [...root.querySelectorAll<HTMLInputElement>('input[data-k]')];
  const show = (i: HTMLInputElement) => {
    const value = sliderValue(i);
    n[i.dataset.k!] = value;
    const label = `${i.dataset.before}${formatValue(value, Number(i.dataset.digits))}${i.dataset.unit}`;
    i.style.setProperty('--fill', `${((Number(i.value) - Number(i.min)) / (Number(i.max) - Number(i.min))) * 100}%`);
    i.setAttribute('aria-valuetext', label);
    i.closest('label')!.querySelector('output')!.textContent = label;
  };
  sliders.forEach((i) => {
    show(i);
    i.addEventListener('input', () => (show(i), used(), redraw()));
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
    const name = group.dataset.seg!;
    s[name] = buttons.find((x) => x.getAttribute('aria-pressed') === 'true')?.value ?? '';
    buttons.forEach((x) =>
      x.addEventListener('click', () => {
        buttons.forEach((y) => y.setAttribute('aria-pressed', String(x === y)));
        s[name] = x.value;
        used();
        root.dispatchEvent(new CustomEvent('choice', { detail: { name, value: x.value } }));
        redraw();
      }),
    );
  });
  root.querySelectorAll<HTMLButtonElement>('[data-btn]').forEach((x) => {
    const name = x.dataset.btn!;
    b[name] = 0;
    x.addEventListener('click', () => {
      b[name]!++;
      used();
      root.dispatchEvent(new CustomEvent('press', { detail: { name } }));
      redraw();
    });
  });

  // Hovering a mouse or dragging a finger sideways reads values off the drawing.
  const track = (e: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    p = { x: e.clientX - box.left, y: e.clientY - box.top, down: e.buttons > 0 };
    redraw();
  };
  canvas.addEventListener('pointermove', track);
  canvas.addEventListener('pointerdown', (e) => (track(e), used()));
  const away = () => ((p = null), redraw());
  canvas.addEventListener('pointerleave', away);
  canvas.addEventListener('pointercancel', away);

  setup?.({ root, canvas, redraw, set, used });

  const size = new ResizeObserver(() => {
    const box = canvas.getBoundingClientRect();
    const dpr = Math.min(2, devicePixelRatio || 1);
    [w, h] = [box.width, box.height];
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
