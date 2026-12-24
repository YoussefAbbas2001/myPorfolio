/**
 * The ideas inside a video codec, each small enough to read: colour planes, guessing a block from its neighbours or from the
 * last frame, the cosine transform, rounding, and packing. `encodeFrame` puts them together into a small working encoder.
 * It is a teaching codec. The step sizes are those of H.264, but the bitstream is its own and packs less tightly.
 * No DOM here, so it can be tested. The pictures come from compression-scene.ts.
 */

/** One channel of a picture, row by row. */
export interface Plane {
  w: number;
  h: number;
  d: Float32Array;
}
/** Brightness, and two colour differences. The colour planes may be smaller. */
export interface Picture {
  y: Plane;
  cb: Plane;
  cr: Plane;
}
export const plane = (w: number, h: number, fill = 0): Plane => ({ w, h, d: new Float32Array(w * h).fill(fill) });
export const copy = (p: Plane): Plane => ({ ...p, d: p.d.slice() });
const clamp = (v: number, low = 0, high = 255): number => (v < low ? low : v > high ? high : v);

// ---------------------------------------------------------------- Counting bits

/** Megabits per second of video that nobody compressed. */
export const rawMbps = (w: number, h: number, bitsPerPixel: number, fps: number): number => (w * h * bitsPerPixel * fps) / 1e6;
/** Gigabytes in one hour at so many Mb/s. */
export const gbPerHour = (mbps: number): number => (mbps * 3600) / 8 / 1000;

// ---------------------------------------------------------------- Colour

/** RGBA bytes into full-size Y, Cb and Cr. These are the numbers of BT.601 in full range, which JPEG uses too. */
export function toYcc(px: Uint8ClampedArray | Uint8Array, w: number, h: number): Picture {
  const [y, cb, cr] = [plane(w, h), plane(w, h), plane(w, h)];
  for (let i = 0; i < w * h; i++) {
    const [r, g, b] = [px[i * 4]!, px[i * 4 + 1]!, px[i * 4 + 2]!];
    y.d[i] = 0.299 * r + 0.587 * g + 0.114 * b;
    cb.d[i] = 128 - 0.168736 * r - 0.331264 * g + 0.5 * b;
    cr.d[i] = 128 + 0.5 * r - 0.418688 * g - 0.081312 * b;
  }
  return { y, cb, cr };
}

/** Back to RGBA. Smaller planes are stretched by repeating their samples. */
export function toRgba({ y, cb, cr }: Picture, out: Uint8ClampedArray): void {
  const { w, h } = y;
  const at = (p: Plane, i: number, j: number) => p.d[Math.floor((j * p.h) / h) * p.w + Math.floor((i * p.w) / w)]!;
  const same = cb.w === w && cb.h === h;
  for (let j = 0, k = 0; j < h; j++) {
    for (let i = 0; i < w; i++, k++) {
      const l = y.d[k]!;
      const b = (same ? cb.d[k]! : at(cb, i, j)) - 128;
      const r = (same ? cr.d[k]! : at(cr, i, j)) - 128;
      out[k * 4] = l + 1.402 * r;
      out[k * 4 + 1] = l - 0.344136 * b - 0.714136 * r;
      out[k * 4 + 2] = l + 1.772 * b;
      out[k * 4 + 3] = 255;
    }
  }
}

/** Keep one sample for every fx × fy pixels: their average. */
export function shrink(p: Plane, fx: number, fy: number): Plane {
  const out = plane(Math.ceil(p.w / fx), Math.ceil(p.h / fy));
  for (let j = 0; j < out.h; j++) {
    for (let i = 0; i < out.w; i++) {
      let [sum, n] = [0, 0];
      for (let y = j * fy; y < Math.min(p.h, (j + 1) * fy); y++) for (let x = i * fx; x < Math.min(p.w, (i + 1) * fx); x++, n++) sum += p.d[y * p.w + x]!;
      out.d[j * out.w + i] = sum / n;
    }
  }
  return out;
}

/** The ways to share colour between pixels: how many share one sample, across and down. */
export const chroma = { '4:4:4': [1, 1], '4:2:2': [2, 1], '4:2:0': [2, 2] } as const;
export type Chroma = keyof typeof chroma;
/** Bits for one pixel at 8 bits a sample. */
export const bitsPerPixel = (c: Chroma, depth = 8): number => depth * (1 + 2 / (chroma[c][0] * chroma[c][1]));

// ---------------------------------------------------------------- Transform and rounding

const N = 8;
/** wave[u][x]: how strong wave u is at pixel x. */
const wave = Array.from({ length: N }, (_, u) => Float64Array.from({ length: N }, (_, x) => Math.sqrt((u ? 2 : 1) / N) * Math.cos(((2 * x + 1) * u * Math.PI) / (2 * N))));
const flat = Float64Array.from(wave.flatMap((r) => [...r]));
const half = new Float64Array(64);

/** 64 pixels into 64 waves: how much of each pattern is in the block. */
export function dct(src: ArrayLike<number>, out: Float64Array = new Float64Array(64)): Float64Array {
  for (let y = 0; y < N; y++) {
    for (let u = 0; u < N; u++) {
      let s = 0;
      for (let x = 0; x < N; x++) s += src[y * N + x]! * flat[u * N + x]!;
      half[y * N + u] = s;
    }
  }
  for (let u = 0; u < N; u++) {
    for (let v = 0; v < N; v++) {
      let s = 0;
      for (let y = 0; y < N; y++) s += half[y * N + u]! * flat[v * N + y]!;
      out[v * N + u] = s;
    }
  }
  return out;
}
/** The way back. Nothing is lost here. */
export function idct(src: ArrayLike<number>, out: Float64Array = new Float64Array(64)): Float64Array {
  for (let v = 0; v < N; v++) {
    for (let x = 0; x < N; x++) {
      let s = 0;
      for (let u = 0; u < N; u++) s += src[v * N + u]! * flat[u * N + x]!;
      half[v * N + x] = s;
    }
  }
  for (let x = 0; x < N; x++) {
    for (let y = 0; y < N; y++) {
      let s = 0;
      for (let v = 0; v < N; v++) s += half[v * N + x]! * flat[v * N + y]!;
      out[y * N + x] = s;
    }
  }
  return out;
}

/** The step of H.264 and H.265 for a QP from 0 to 51. Every 6 more doubles it. */
export const stepOf = (qp: number): number => 0.625 * 2 ** (qp / 6);
/** Divide by the step and round. `round` below 0.5 pushes small values to zero, as real encoders do. */
export const quantize = (v: number, step: number, round = 0.5): number => Math.sign(v) * Math.floor(Math.abs(v) / step + round) || 0;

/** The order that visits slow waves first and fast ones last. */
export const zigzag: readonly number[] = Array.from({ length: 64 }, (_, i) => i).sort((a, b) => {
  const [ya, xa, yb, xb] = [a >> 3, a & 7, b >> 3, b & 7];
  const [da, db] = [xa + ya, xb + yb];
  return da - db || (da % 2 ? ya - yb : xa - xb);
});

// ---------------------------------------------------------------- Packing

/** Exponential-Golomb: small numbers get short codes. 0 is "1", 1 is "010", 2 is "011", 3 is "00100". */
export function golomb(n: number): string {
  const b = (n + 1).toString(2);
  return '0'.repeat(b.length - 1) + b;
}
/** Signed numbers take turns: 0, 1, −1, 2, −2. */
export const signed = (v: number): number => (v > 0 ? 2 * v - 1 : 2 * Math.abs(v));
const golombBits = (n: number): number => 2 * Math.floor(Math.log2(n + 1)) + 1;

export interface Packed {
  /** Zeros skipped before the value. */
  run: number;
  value: number;
  code: string;
}
/** A block in zigzag order as pairs of "skip so many zeros, then this value". */
export function pack(levels: ArrayLike<number>): Packed[] {
  const out: Packed[] = [];
  let run = 0;
  for (const i of zigzag) {
    const v = levels[i]!;
    if (!v) run++;
    else {
      out.push({ run, value: v, code: golomb(run) + golomb(signed(v) - 1) });
      run = 0;
    }
  }
  return out;
}
/** How many bits `pack` needs, with the number of pairs in front. */
export function packedBits(levels: ArrayLike<number>): number {
  let [bits, run, pairs] = [0, 0, 0];
  for (const i of zigzag) {
    const v = levels[i]!;
    if (!v) run++;
    else {
      bits += golombBits(run) + golombBits(signed(v) - 1);
      run = 0;
      pairs++;
    }
  }
  return bits + golombBits(pairs);
}

/** The least bits a symbol can cost on average, when it comes up this often (Shannon). */
export const entropy = (counts: readonly number[]): number => {
  const all = counts.reduce((a, b) => a + b, 0);
  return counts.reduce((s, c) => (c ? s - (c / all) * Math.log2(c / all) : s), 0);
};
/** Huffman's codes: join the two rarest again and again, and read the branches back. */
export function huffman(counts: readonly number[]): string[] {
  const codes = counts.map(() => '');
  let nodes = counts.map((count, i) => ({ count, members: [i] })).filter((n) => n.count > 0);
  if (nodes.length === 1) codes[nodes[0]!.members[0]!] = '0';
  while (nodes.length > 1) {
    nodes = nodes.sort((a, b) => b.count - a.count);
    const [b, a] = [nodes.pop()!, nodes.pop()!];
    a.members.forEach((m) => (codes[m] = `0${codes[m]}`));
    b.members.forEach((m) => (codes[m] = `1${codes[m]}`));
    nodes.push({ count: a.count + b.count, members: [...a.members, ...b.members] });
  }
  return codes;
}

// ---------------------------------------------------------------- Guessing from neighbours (intra)

export const intraModes = ['Down', 'Right', 'Average', 'Down-left', 'Down-right', 'Down, a bit right', 'Right, a bit down', 'Down, a bit left', 'Right, a bit up'] as const;
/**
 * The nine guesses that H.264 has for a 4 × 4 block. `up` has 8 pixels above (4 of them above and to the right), `left` has 4,
 * and `corner` is the one between them.
 */
export function guess4(mode: number, up: ArrayLike<number>, left: ArrayLike<number>, corner: number): number[] {
  /** One line around the block: left from the bottom to the top, the corner, then up from left to right. */
  const edge = (k: number): number => (k < 0 ? left[-k - 1]! : k === 0 ? corner : up[Math.min(7, k - 1)]!);
  const two = (a: number, b: number) => (edge(a) + edge(b)) / 2;
  const three = (k: number) => (edge(k - 1) + 2 * edge(k) + edge(k + 1)) / 4;
  const L = (k: number) => left[Math.min(3, k)]!;
  const at = (x: number, y: number): number => {
    switch (mode) {
      case 0:
        return up[x]!;
      case 1:
        return left[y]!;
      case 2:
        return (up[0]! + up[1]! + up[2]! + up[3]! + left[0]! + left[1]! + left[2]! + left[3]!) / 8;
      case 3:
        return x + y === 6 ? (up[6]! + 3 * up[7]!) / 4 : three(x + y + 2);
      case 4:
        return three(x - y);
      case 5: {
        const z = 2 * x - y;
        if (z >= 0) return z % 2 ? three(x - (y >> 1)) : two(x - (y >> 1), x - (y >> 1) + 1);
        return z === -1 ? three(0) : three(-(y - 1));
      }
      case 6: {
        const z = 2 * y - x;
        if (z >= 0) return z % 2 ? three(-(y - (x >> 1))) : two(-(y - (x >> 1)), -(y - (x >> 1)) - 1);
        return z === -1 ? three(0) : three(x - 1);
      }
      case 7: {
        const k = x + (y >> 1) + 1;
        return y % 2 ? three(k + 1) : two(k, k + 1);
      }
      default: {
        const z = x + 2 * y;
        if (z > 5) return left[3]!;
        if (z === 5) return (left[2]! + 3 * left[3]!) / 4;
        const k = y + (x >> 1);
        return z % 2 ? (L(k) + 2 * L(k + 1) + L(k + 2)) / 4 : (L(k) + L(k + 1)) / 2;
      }
    }
  };
  return Array.from({ length: 16 }, (_, i) => at(i % 4, i >> 2));
}
/** Sum of absolute differences: how wrong a guess is. */
export const sad = (a: ArrayLike<number>, b: ArrayLike<number>): number => {
  let s = 0;
  for (let i = 0; i < a.length; i++) s += Math.abs(a[i]! - b[i]!);
  return s;
};

// ---------------------------------------------------------------- Guessing from the last frame (inter)

/** How wrong it is to take the block at (x + dx, y + dy) of the last frame for the block at (x, y). Stops early above `best`. */
export function blockError(now: Plane, last: Plane, x: number, y: number, size: number, dx: number, dy: number, best = Infinity): number {
  if (x + dx < 0 || y + dy < 0 || x + dx + size > last.w || y + dy + size > last.h) return Infinity;
  let s = 0;
  for (let j = 0; j < size; j++) {
    let a = (y + j) * now.w + x;
    let b = (y + dy + j) * last.w + x + dx;
    for (let i = 0; i < size; i++, a++, b++) s += Math.abs(now.d[a]! - last.d[b]!);
    if (s >= best) return s;
  }
  return s;
}
export interface Motion {
  dx: number;
  dy: number;
  error: number;
  /** How many places it compared. */
  tried: number;
}
/** Compare every place in the window. Sure, and slow. */
export function searchAll(now: Plane, last: Plane, x: number, y: number, size: number, range: number): Motion {
  const best: Motion = { dx: 0, dy: 0, error: blockError(now, last, x, y, size, 0, 0), tried: 1 };
  for (let dy = -range; dy <= range; dy++) {
    for (let dx = -range; dx <= range; dx++) {
      if (!dx && !dy) continue;
      best.tried++;
      const e = blockError(now, last, x, y, size, dx, dy, best.error);
      if (e < best.error) Object.assign(best, { dx, dy, error: e });
    }
  }
  return best;
}
const steps = [8, 4, 2, 1].map((s) => [[s, 0], [-s, 0], [0, s], [0, -s]] as const);
/** Walk downhill in a diamond, from the best of a few likely places. Fast, and it can end in the wrong valley. */
export function searchDiamond(now: Plane, last: Plane, x: number, y: number, size: number, range: number, hints: readonly (readonly [number, number])[] = []): Motion {
  const best: Motion = { dx: 0, dy: 0, error: blockError(now, last, x, y, size, 0, 0), tried: 1 };
  const look = (dx: number, dy: number): boolean => {
    if (Math.abs(dx) > range || Math.abs(dy) > range) return false;
    best.tried++;
    // A vector costs bits too, so a far one has to be clearly better.
    const e = blockError(now, last, x, y, size, dx, dy, best.error) + (dx || dy ? 4 : 0);
    if (e >= best.error) return false;
    Object.assign(best, { dx, dy, error: e });
    return true;
  };
  hints.forEach(([dx, dy]) => look(dx, dy));
  for (const ring of steps) for (let again = true, n = 0; again && n < 8; n++) {
    const { dx, dy } = best;
    again = ring.map(([a, b]) => look(dx + a, dy + b)).some(Boolean);
  }
  return best;
}

// ---------------------------------------------------------------- The small encoder

export interface Tools {
  qp: number;
  /** Guess from the last frame. Without it, every frame is a photo of its own, as in MJPEG. */
  inter: boolean;
  /** Look for where a block moved. Without it, it can only copy from the same place. */
  motion: boolean;
  /** Guess from neighbours. */
  intra: boolean;
  /** Smooth the edges of the blocks. */
  deblock: boolean;
}
export type Kind = 'skip' | 'inter' | 'intra';
export interface Coded {
  type: 'I' | 'P';
  bits: number;
  /** Per macroblock of 16 × 16, row by row. */
  blocks: { kind: Kind; dx: number; dy: number; bits: number }[];
  decoded: Picture;
  /** What it guessed, before the correction. */
  guess: Plane;
  /** What the guess got wrong, around 128. This is what it has to send. */
  rest: Plane;
}
const MB = 16;

/** The error in one 8 × 8 block: transform, round, count the bits, and put the decoder's result into `out`. */
function codeBlock(src: Plane, pred: Float64Array, out: Plane, x: number, y: number, step: number, round: number): number {
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) diff[j * N + i] = src.d[(y + j) * src.w + x + i]! - pred[j * N + i]!;
  dct(diff, freq);
  let any = false;
  for (let i = 0; i < 64; i++) {
    const q = quantize(freq[i]!, step, round);
    level[i] = q;
    if (q) any = true;
  }
  if (any) {
    for (let i = 0; i < 64; i++) freq[i] = level[i]! * step;
    idct(freq, diff);
  } else diff.fill(0);
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) out.d[(y + j) * out.w + x + i] = clamp(pred[j * N + i]! + diff[j * N + i]!);
  return any ? packedBits(level) : 1;
}
const [diff, freq, level, pred8] = [new Float64Array(64), new Float64Array(64), new Float64Array(64), new Float64Array(64)];

/** Guess an 8 × 8 block from the decoded pixels around it: copy down, copy right, or the average. */
function guess8(src: Plane, out: Plane, x: number, y: number, on: boolean): number {
  if (!on) return pred8.fill(128), 0;
  const up = (i: number) => out.d[(y - 1) * out.w + x + i]!;
  const left = (j: number) => out.d[(y + j) * out.w + x - 1]!;
  let [sum, n] = [0, 0];
  for (let i = 0; i < N; i++) {
    if (y) (sum += up(i)), n++;
    if (x) (sum += left(i)), n++;
  }
  const mean = n ? sum / n : 128;
  const cost = [0, 0, 0];
  for (let j = 0; j < N; j++) {
    for (let i = 0; i < N; i++) {
      const v = src.d[(y + j) * src.w + x + i]!;
      cost[0]! += Math.abs(v - mean);
      cost[1]! += y ? Math.abs(v - up(i)) : 999;
      cost[2]! += x ? Math.abs(v - left(j)) : 999;
    }
  }
  const mode = cost.indexOf(Math.min(...cost));
  for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) pred8[j * N + i] = mode === 0 ? mean : mode === 1 ? up(i) : left(j);
  return 2;
}
const fromLast = (last: Plane, x: number, y: number, dx: number, dy: number): void => {
  for (let j = 0; j < N; j++) {
    const row = clamp(y + dy + j, 0, last.h - 1) * last.w;
    for (let i = 0; i < N; i++) pred8[j * N + i] = last.d[row + clamp(x + dx + i, 0, last.w - 1)]!;
  }
};

/** Smooth the step between two blocks, but leave a real edge alone. */
function deblockPlane(p: Plane, qp: number): void {
  const limit = stepOf(qp) * 0.9;
  const side = (a: number, by: number) => {
    const [p1, p0, q0, q1] = [p.d[a - 2 * by]!, p.d[a - by]!, p.d[a]!, p.d[a + by]!];
    if (Math.abs(p0 - q0) >= limit || Math.abs(p1 - p0) >= limit / 3 || Math.abs(q1 - q0) >= limit / 3) return;
    p.d[a - 2 * by] = (3 * p1 + p0) / 4;
    p.d[a - by] = (p1 + 2 * p0 + q0) / 4;
    p.d[a] = (p0 + 2 * q0 + q1) / 4;
    p.d[a + by] = (3 * q1 + q0) / 4;
  };
  for (let y = 0; y < p.h; y++) for (let x = N; x < p.w; x += N) side(y * p.w + x, 1);
  for (let y = N; y < p.h; y += N) for (let x = 0; x < p.w; x++) side(y * p.w + x, p.w);
}

/**
 * Encode one frame, and decode it the way the other side will. `last` is the previous decoded frame. Leave it out for an I-frame.
 * Width and height must be multiples of 16, and the colour planes half as large in both directions (4:2:0).
 */
export function encodeFrame(src: Picture, last: Picture | undefined, { qp, inter, motion, intra, deblock }: Tools): Coded {
  const { w, h } = src.y;
  const use = inter ? last : undefined;
  const step = stepOf(qp);
  // Colour is rounded a little less, because its blocks cover four times the area.
  const colourStep = stepOf(Math.min(qp, 0.6 * qp + 13));
  const decoded: Picture = { y: plane(w, h), cb: plane(src.cb.w, src.cb.h), cr: plane(src.cr.w, src.cr.h) };
  const [guess, rest] = [plane(w, h), plane(w, h)];
  const blocks: Coded['blocks'] = [];
  const cols = w / MB;
  let bits = 0;
  const note = (x: number, y: number) => {
    for (let j = 0; j < N; j++) for (let i = 0; i < N; i++) guess.d[(y + j) * w + x + i] = pred8[j * N + i]!;
  };
  for (let y = 0; y < h; y += MB) {
    for (let x = 0; x < w; x += MB) {
      const at = blocks.length;
      const near = [blocks[at - 1], blocks[at - cols], blocks[at - cols + 1]].filter((b) => b).map((b) => [b!.dx, b!.dy] as const);
      let kind: Kind = 'intra';
      let [dx, dy, mine] = [0, 0, 0];
      if (use) {
        const m = motion ? searchDiamond(src.y, use.y, x, y, MB, 24, near) : { dx: 0, dy: 0, error: blockError(src.y, use.y, x, y, MB, 0, 0) };
        // How far the block is from its own average: about what guessing from neighbours would leave.
        let mean = 0;
        for (let j = 0; j < MB; j++) for (let i = 0; i < MB; i++) mean += src.y.d[(y + j) * w + x + i]! / (MB * MB);
        let own = 0;
        for (let j = 0; j < MB; j++) for (let i = 0; i < MB; i++) own += Math.abs(src.y.d[(y + j) * w + x + i]! - mean);
        if (m.error <= own + 300) {
          kind = 'inter';
          [dx, dy] = [m.dx, m.dy];
          const [px, py] = near[0] ?? [0, 0];
          mine += golombBits(signed(dx - px)) + golombBits(signed(dy - py));
        }
      }
      let coded = 0;
      for (let k = 0; k < 4; k++) {
        const [bx, by] = [x + (k & 1) * N, y + (k >> 1) * N];
        if (kind === 'inter') fromLast(use!.y, bx, by, dx, dy);
        else mine += guess8(src.y, decoded.y, bx, by, intra);
        note(bx, by);
        const b = codeBlock(src.y, pred8, decoded.y, bx, by, step, kind === 'inter' ? 1 / 6 : 1 / 3);
        coded += b - 1;
        mine += b;
      }
      for (const c of ['cb', 'cr'] as const) {
        if (kind === 'inter') fromLast(use![c], x / 2, y / 2, Math.round(dx / 2), Math.round(dy / 2));
        else mine += guess8(src[c], decoded[c], x / 2, y / 2, intra);
        const b = codeBlock(src[c], pred8, decoded[c], x / 2, y / 2, colourStep, kind === 'inter' ? 1 / 6 : 1 / 3);
        coded += b - 1;
        mine += b;
      }
      const [px, py] = near[0] ?? [0, 0];
      if (kind === 'inter' && !coded && dx === px && dy === py) {
        // Nothing to say about this block: "same as before" costs next to nothing.
        kind = 'skip';
        mine = 0.2;
      } else mine += 2;
      bits += mine;
      blocks.push({ kind, dx, dy, bits: mine });
    }
  }
  for (let i = 0; i < w * h; i++) rest.d[i] = clamp(128 + src.y.d[i]! - guess.d[i]!);
  if (deblock) [decoded.y, decoded.cb, decoded.cr].forEach((p, i) => deblockPlane(p, i ? Math.min(qp, 0.6 * qp + 13) : qp));
  return { type: use ? 'P' : 'I', bits: Math.round(bits), blocks, decoded, guess, rest };
}

// ---------------------------------------------------------------- Quality

export const mse = (a: Plane, b: Plane): number => {
  let s = 0;
  for (let i = 0; i < a.d.length; i++) s += (a.d[i]! - b.d[i]!) ** 2;
  return s / a.d.length;
};
/** Peak signal-to-noise ratio in dB. Higher is closer to the original. */
export const psnr = (a: Plane, b: Plane): number => {
  const e = mse(a, b);
  return e ? 10 * Math.log10(255 ** 2 / e) : Infinity;
};
/** Structural similarity over 8 × 8 windows, 4 pixels apart. 1 is identical. */
export function ssim(a: Plane, b: Plane): number {
  const [c1, c2] = [(0.01 * 255) ** 2, (0.03 * 255) ** 2];
  let [sum, n] = [0, 0];
  for (let y = 0; y + 8 <= a.h; y += 4) {
    for (let x = 0; x + 8 <= a.w; x += 4, n++) {
      let [sa, sb, aa, bb, ab] = [0, 0, 0, 0, 0];
      for (let j = 0; j < 8; j++) {
        for (let i = 0, k = (y + j) * a.w + x; i < 8; i++, k++) {
          const [p, q] = [a.d[k]!, b.d[k]!];
          sa += p;
          sb += q;
          aa += p * p;
          bb += q * q;
          ab += p * q;
        }
      }
      const [ma, mb] = [sa / 64, sb / 64];
      const [va, vb, cov] = [aa / 64 - ma * ma, bb / 64 - mb * mb, ab / 64 - ma * mb];
      sum += ((2 * ma * mb + c1) * (2 * cov + c2)) / ((ma * ma + mb * mb + c1) * (va + vb + c2));
    }
  }
  return sum / n;
}

// ---------------------------------------------------------------- Frames that need each other

export interface GopFrame {
  type: 'I' | 'P' | 'B';
  /** The frames it copies from, by their place on the screen. */
  needs: number[];
  /** Its place in the file. A B-frame comes after the later frame that it needs. */
  order: number;
}
/** Frames in the order of the screen. `gop` is the distance from one I-frame to the next, `b` the B-frames in a row. */
export function gopFrames(count: number, gop: number, b: number): GopFrame[] {
  const out: GopFrame[] = [];
  for (let i = 0; i < count; i++) {
    const inGop = i % gop;
    if (!inGop) out.push({ type: 'I', needs: [], order: 0 });
    else if (inGop % (b + 1) === 0 || inGop === gop - 1 || i === count - 1) out.push({ type: 'P', needs: [], order: 0 });
    else out.push({ type: 'B', needs: [], order: 0 });
  }
  out.forEach((f, i) => {
    if (f.type === 'I') return;
    const before = out.findLastIndex((g, j) => j < i && g.type !== 'B');
    f.needs = [before];
    if (f.type === 'B') f.needs.push(out.findIndex((g, j) => j > i && g.type !== 'B'));
  });
  let order = 0;
  const waiting: number[] = [];
  out.forEach((f, i) => {
    if (f.type === 'B') return void waiting.push(i);
    f.order = order++;
    waiting.splice(0).forEach((j) => (out[j]!.order = order++));
  });
  return out;
}
/** Every frame that is wrong when frame `lost` never arrives. */
export function damaged(frames: readonly GopFrame[], lost: number): Set<number> {
  const bad = new Set([lost]);
  for (let grew = true; grew; ) {
    grew = false;
    frames.forEach((f, i) => {
      if (!bad.has(i) && f.needs.some((n) => bad.has(n))) grew = !!bad.add(i);
    });
  }
  return bad;
}

// ---------------------------------------------------------------- Bits against a cable

/** What waits in front of a link: seconds of delay after each frame, when the link carries `mbps`. `bits` are the frame sizes. */
export function queueDelay(bits: readonly number[], mbps: number, fps: number): number[] {
  let waiting = 0;
  return bits.map((b) => {
    waiting = Math.max(0, waiting + b - (mbps * 1e6) / fps);
    return waiting / (mbps * 1e6);
  });
}

/** One measured encode: megabits per second, and how good it looks. */
export type Point = readonly [mbps: number, quality: number];
/** The bitrate that a codec needs for a quality, between its measured points. NaN outside of them. */
export function bitrateFor(curve: readonly Point[], quality: number): number {
  const p = [...curve].sort((a, b) => a[1] - b[1]);
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1]!, p[i]!];
    if (quality < a[1] || quality > b[1]) continue;
    const u = b[1] === a[1] ? 0 : (quality - a[1]) / (b[1] - a[1]);
    return Math.exp(Math.log(a[0]) * (1 - u) + Math.log(b[0]) * u);
  }
  return NaN;
}
/** The quality at a bitrate, between the measured points. NaN outside of them. */
export function qualityAt(curve: readonly Point[], mbps: number): number {
  const p = [...curve].sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < p.length; i++) {
    const [a, b] = [p[i - 1]!, p[i]!];
    if (mbps < a[0] || mbps > b[0]) continue;
    return a[1] + ((b[1] - a[1]) * Math.log(mbps / a[0])) / Math.log(b[0] / a[0]);
  }
  return NaN;
}
/** How many percent more or fewer bits `test` needs than `anchor`, averaged over the qualities both reach (the BD-rate). */
export function bdRate(anchor: readonly Point[], test: readonly Point[]): number {
  const q = (c: readonly Point[]) => c.map((p) => p[1]);
  const [low, high] = [Math.max(Math.min(...q(anchor)), Math.min(...q(test))), Math.min(Math.max(...q(anchor)), Math.max(...q(test)))];
  let [sum, n] = [0, 0];
  for (let i = 0; i <= 100; i++) {
    const at = low + ((high - low) * i) / 100;
    const r = Math.log(bitrateFor(test, at) / bitrateFor(anchor, at));
    if (Number.isFinite(r)) (sum += r), n++;
  }
  return n ? (Math.exp(sum / n) - 1) * 100 : NaN;
}

// ---------------------------------------------------------------- Will it play?

/** H.264 levels: name, macroblocks a second, macroblocks in a frame, and the most kb/s in the Main profile (Table A-1). */
export const levels = [
  ['1', 1485, 99, 64], ['1.1', 3000, 396, 192], ['1.2', 6000, 396, 384], ['1.3', 11880, 396, 768], ['2', 11880, 396, 2000], ['2.1', 19800, 792, 4000], ['2.2', 20250, 1620, 4000],
  ['3', 40500, 1620, 10000], ['3.1', 108000, 3600, 14000], ['3.2', 216000, 5120, 20000], ['4', 245760, 8192, 20000], ['4.1', 245760, 8192, 50000], ['4.2', 522240, 8704, 50000],
  ['5', 589824, 22080, 135000], ['5.1', 983040, 36864, 240000], ['5.2', 2073600, 36864, 240000], ['6', 4177920, 139264, 240000], ['6.1', 8355840, 139264, 480000], ['6.2', 16711680, 139264, 800000],
] as const;
/** The lowest H.264 level that allows this stream, or undefined. The High profiles may use 1.25 times the bitrate of the table. */
export function levelFor(w: number, h: number, fps: number, mbps: number, high = true): string | undefined {
  const [cols, rows] = [Math.ceil(w / 16), Math.ceil(h / 16)];
  const frame = cols * rows;
  return levels.find(([, rate, size, kbps]) => frame <= size && frame * fps <= rate && Math.max(cols, rows) <= Math.sqrt(8 * size) && mbps * 1000 <= kbps * (high ? 1.25 : 1))?.[0];
}
/** The three bytes that a browser wants to know: profile, constraints and level, as in avc1.640028. */
export const avcString = (profile: 'baseline' | 'main' | 'high', level: string): string => `avc1.${{ baseline: '42E0', main: '4D40', high: '6400' }[profile]}${Math.round(Number(level) * 10).toString(16).toUpperCase().padStart(2, '0')}`;

// ---------------------------------------------------------------- What a computer needs from a picture

/** Corners: places that look different in every direction (Harris). The strongest `most`, at least `apart` pixels from each other. */
export function corners(p: Plane, most = 120, apart = 7, least = 2e4): [number, number][] {
  const { w, h, d } = p;
  const [xx, yy, xy] = [new Float32Array(w * h), new Float32Array(w * h), new Float32Array(w * h)];
  for (let y = 1; y < h - 1; y++) {
    for (let x = 1; x < w - 1; x++) {
      const i = y * w + x;
      const gx = (d[i + 1]! - d[i - 1]!) / 2;
      const gy = (d[i + w]! - d[i - w]!) / 2;
      xx[i] = gx * gx;
      yy[i] = gy * gy;
      xy[i] = gx * gy;
    }
  }
  const found: [number, number, number][] = [];
  for (let y = 4; y < h - 4; y++) {
    for (let x = 4; x < w - 4; x++) {
      let [a, b, c] = [0, 0, 0];
      for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) (a += xx[(y + j) * w + x + i]!), (b += yy[(y + j) * w + x + i]!), (c += xy[(y + j) * w + x + i]!);
      const r = a * b - c * c - 0.05 * (a + b) ** 2;
      if (r > least * 100) found.push([r, x, y]);
    }
  }
  found.sort((p, q) => q[0] - p[0]);
  const keep: [number, number][] = [];
  for (const [, x, y] of found) {
    if (keep.length >= most) break;
    if (keep.every(([a, b]) => Math.hypot(a - x, b - y) >= apart)) keep.push([x, y]);
  }
  return keep;
}
/** Which of `before` still has a partner within `within` pixels in `after`. */
export const survivors = (before: readonly (readonly [number, number])[], after: readonly (readonly [number, number])[], within = 1.5): boolean[] =>
  before.map(([x, y]) => after.some(([a, b]) => Math.hypot(a - x, b - y) <= within));
