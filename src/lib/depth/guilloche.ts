/**
 * The fine line patterns printed on banknotes are curves with an equation. These draw the ones on the pages of
 * "EGX, in depth": a small wheel rolling inside a big one (a hypotrochoid), and the waves around it.
 */
export interface Wheel {
  /** Whole-number radii: the ring and the wheel inside it. Their common divisor decides how soon the curve closes. */
  ring: number;
  wheel: number;
  /** Where the pen sits on the wheel: 0 is its centre, 1 its edge. */
  pen: number;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
/** How many times the wheel goes round before the curve meets itself. */
export const turns = ({ ring, wheel }: Wheel): number => wheel / gcd(ring, wheel);
/** How many petals the finished curve has. */
export const petals = ({ ring, wheel }: Wheel): number => ring / gcd(ring, wheel);

export function point({ ring, wheel, pen }: Wheel, angle: number): [number, number] {
  const gap = ring - wheel;
  const reach = gap + pen * wheel;
  const spin = (gap / wheel) * angle;
  return [(gap * Math.cos(angle) + pen * wheel * Math.cos(spin)) / reach, (gap * Math.sin(angle) - pen * wheel * Math.sin(spin)) / reach];
}
/** The closed curve as an SVG path that fits a circle of radius `size` around the origin. */
export function rosette(w: Wheel, size = 100, detail = 26): string {
  const rounds = turns(w);
  const n = Math.min(2600, Math.max(240, Math.round(petals(w) * detail)));
  let d = '';
  for (let i = 0; i < n; i++) {
    const [x, y] = point(w, (i / n) * rounds * Math.PI * 2);
    d += `${i ? 'L' : 'M'}${(x * size).toFixed(1)} ${(y * size).toFixed(1)}`;
  }
  return `${d}Z`;
}
/** Bands of shifted waves across a strip, as on the edge of a note. */
export function waves(width: number, height: number, lines: number, periods: number, seed: number): string {
  let d = '';
  for (let l = 0; l < lines; l++) {
    const phase = (l / lines) * Math.PI * 2;
    for (let i = 0; i <= 120; i++) {
      const u = i / 120;
      const swell = 0.35 + 0.65 * Math.sin(Math.PI * u * (1 + (seed % 3))) ** 2;
      const y = height / 2 + (height / 2) * 0.94 * swell * Math.sin(u * Math.PI * 2 * periods + phase);
      d += `${i ? 'L' : 'M'}${(u * width).toFixed(1)} ${y.toFixed(1)}`;
    }
  }
  return d;
}
/** Every chapter has its own pattern, so a page can be told from another at a glance. */
export function chapterWheel(n: number): Wheel {
  const wheels: [number, number, number][] = [[24, 7, 0.9], [36, 11, 0.8], [30, 13, 0.95], [40, 9, 0.7], [42, 17, 0.9], [32, 5, 1], [45, 19, 0.75], [50, 21, 0.9], [28, 9, 1.1], [48, 13, 0.85], [54, 23, 0.8], [34, 15, 0.95], [44, 7, 1.2], [60, 17, 0.9]];
  const [ring, wheel, pen] = wheels[(n - 1) % wheels.length]!;
  return { ring, wheel, pen };
}
