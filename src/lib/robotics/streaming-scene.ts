/**
 * A drawn camera picture for the streaming figures: a robot drives through a warehouse. The colours are fixed, because it is a video
 * and not a part of the page. The same place always looks the same, so an old picture can be drawn next to a new one.
 */
export interface View {
  /** Metres driven. */
  z: number;
  /** Where the robot looks: -1 is left and 1 is right. */
  turn?: number;
  /** Written into the picture, top left. */
  label?: string;
}
const crates = ['#d98a3d', '#4d8fc7', '#cf5b4a', '#5fa56b', '#b9975a', '#8a78b8'];
const depth = 26;

export function cameraView(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, { z, turn = 0, label }: View): void {
  ctx.save();
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  ctx.clip();
  const cx = x + w / 2 - turn * w * 0.35;
  const cy = y + h * 0.42;
  /** A point in the hall: metres to the side, metres above the floor, metres ahead. */
  const at = (side: number, up: number, ahead: number): [number, number] => {
    const k = (h * 0.95) / Math.max(0.25, ahead);
    return [cx + side * k, cy + (1.25 - up) * k];
  };
  const shape = (color: string, ...points: [number, number][]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach((p) => ctx.lineTo(...p));
    ctx.closePath();
    ctx.fill();
  };
  ctx.fillStyle = '#27313a';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = '#7f8a90';
  ctx.fillRect(x, cy, w, h);
  shape('#98a2a6', at(-2.3, 0, 0.3), at(2.3, 0, 0.3), at(2.3, 0, depth), at(-2.3, 0, depth));
  // The yellow lines that such robots follow.
  for (const side of [-1.9, 1.9]) shape('#e8c33c', at(side - 0.08, 0, 0.3), at(side + 0.08, 0, 0.3), at(side + 0.08, 0, depth), at(side - 0.08, 0, depth));
  for (let i = Math.ceil((z + 0.4) / 2); i * 2 < z + depth; i++) {
    const a = i * 2 - z;
    shape('#dfe5e6', at(-0.07, 0, a), at(0.07, 0, a), at(0.07, 0, a + 0.9), at(-0.07, 0, a + 0.9));
  }
  // Shelves, from far to near.
  for (let i = Math.floor((z + depth) / 3); i * 3 > z - 2.6; i--) {
    const near = Math.max(0.35, i * 3 - z);
    const far = i * 3 + 2.6 - z;
    if (far <= 0.4) continue;
    for (const s of [-1, 1]) {
      const [inner, outer] = [2.6 * s, 4.2 * s];
      for (const level of [0, 1.35]) {
        const color = crates[(((i * 5 + level * 2 + (s > 0 ? 3 : 0)) | 0) % crates.length + crates.length) % crates.length]!;
        shape(color, at(inner, level + 0.12, near), at(inner, level + 1.1, near), at(inner, level + 1.1, far), at(inner, level + 0.12, far));
        if (i * 3 - z > 0.35) {
          shape(`color-mix(in srgb, ${color} 72%, black)`, at(inner, level + 0.12, near), at(outer, level + 0.12, near), at(outer, level + 1.1, near), at(inner, level + 1.1, near));
        }
        shape('#38485a', at(inner, level, near), at(inner, level + 0.12, near), at(inner, level + 0.12, far), at(inner, level, far));
      }
      shape('#2f3d4d', at(inner, 0, near), at(inner + 0.12 * s, 0, near), at(inner + 0.12 * s, 2.9, near), at(inner, 2.9, near));
    }
  }
  // Lamps under the roof.
  for (let i = Math.floor((z + depth) / 5); i * 5 > z + 1; i--) {
    const a = i * 5 - z;
    shape('#fff6d8', at(-0.8, 4.2, a), at(0.8, 4.2, a), at(0.8, 4.2, a + 0.7), at(-0.8, 4.2, a + 0.7));
  }
  if (label) {
    ctx.font = `700 ${Math.max(11, h * 0.075)}px ui-monospace, monospace`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    const pad = h * 0.03;
    ctx.fillStyle = '#000a';
    ctx.fillRect(x + pad, y + pad, ctx.measureText(label).width + pad * 3, Math.max(11, h * 0.075) + pad * 2);
    ctx.fillStyle = '#fff';
    ctx.fillText(label, x + pad * 2.4, y + pad * 2.1);
  }
  ctx.restore();
}

/** A filled box with round corners. */
export function box(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, color: string, r = 6): void {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

/** Cuts a text into lines that fit, with the font that is set now. */
export function lines(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const out: string[] = [''];
  for (const word of text.split(' ')) {
    const longer = `${out.at(-1)} ${word}`.trim();
    if (ctx.measureText(longer).width > width && out.at(-1)) out.push(word);
    else out[out.length - 1] = longer;
  }
  return out;
}
