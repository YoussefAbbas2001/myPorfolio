/**
 * A very small video codec for the packet loss figure. It really predicts: each block is a piece of the last picture, moved, plus the
 * difference. So when a packet is missing, the damage travels through the pictures by itself, as in H.264.
 * Pictures are RGBA bytes, like the canvas gives them.
 */
export interface Clip {
  w: number;
  h: number;
  block: number;
}
export interface Received {
  /** What the decoder shows. */
  picture: Uint8ClampedArray<ArrayBuffer>;
  /** The share of blocks that look clearly wrong. */
  hurt: number;
}
/** Which blocks arrive, and which are sent whole instead of as a change. */
export interface Plan {
  lost: (row: number, column: number) => boolean;
  whole: (row: number, column: number) => boolean;
}

/** How far the block at x, y has moved since the last picture: tries the places around `guess`. */
export function findMotion(now: Uint8ClampedArray, before: Uint8ClampedArray, { w, h, block }: Clip, x: number, y: number, guess: readonly [number, number], reach = 2): { dx: number; dy: number; error: number } {
  let best = { dx: 0, dy: 0, error: Infinity };
  const bw = Math.min(block, w - x);
  const bh = Math.min(block, h - y);
  const tryAt = (dx: number, dy: number) => {
    if (x + dx < 0 || y + dy < 0 || x + dx + bw > w || y + dy + bh > h) return;
    let error = 0;
    for (let j = 0; j < bh; j += 2) {
      for (let i = 0; i < bw; i += 2) {
        const a = ((y + j) * w + x + i) * 4;
        const b = ((y + dy + j) * w + x + dx + i) * 4;
        error += Math.abs(now[a]! - before[b]!) + Math.abs(now[a + 1]! - before[b + 1]!) + Math.abs(now[a + 2]! - before[b + 2]!);
      }
      if (error >= best.error) return;
    }
    best = { dx, dy, error };
  };
  tryAt(0, 0);
  for (let j = -reach; j <= reach; j++) for (let i = -reach; i <= reach; i++) tryAt(guess[0] + i, guess[1] + j);
  return best;
}

/** Decode one picture. `sent` and `sentBefore` are the camera's pictures, `shownBefore` is what the decoder had. */
export function decode(sent: Uint8ClampedArray, sentBefore: Uint8ClampedArray, shownBefore: Uint8ClampedArray, clip: Clip, plan: Plan, guess: readonly [number, number]): Received {
  const { w, h, block } = clip;
  const picture = new Uint8ClampedArray(sent.length);
  let bad = 0;
  let count = 0;
  for (let y = 0, row = 0; y < h; y += block, row++) {
    for (let x = 0, column = 0; x < w; x += block, column++) {
      count++;
      const lost = plan.lost(row, column);
      const whole = plan.whole(row, column);
      const m = lost || whole ? { dx: 0, dy: 0 } : findMotion(sent, sentBefore, clip, x, y, guess);
      let error = 0;
      let pixels = 0;
      for (let j = y; j < Math.min(h, y + block); j++) {
        for (let i = x; i < Math.min(w, x + block); i++) {
          const at = (j * w + i) * 4;
          const from = ((j + m.dy) * w + i + m.dx) * 4;
          for (let k = 0; k < 3; k++) {
            // Lost: keep the old piece. Whole: take it as sent. Else: the old piece, moved, plus the difference.
            const v = lost ? shownBefore[at + k]! : whole ? sent[at + k]! : shownBefore[from + k]! + sent[at + k]! - sentBefore[from + k]!;
            picture[at + k] = v;
            error += Math.abs(picture[at + k]! - sent[at + k]!);
          }
          picture[at + 3] = 255;
          pixels++;
        }
      }
      if (error / pixels > 24) bad++;
    }
  }
  return { picture, hurt: bad / count };
}
