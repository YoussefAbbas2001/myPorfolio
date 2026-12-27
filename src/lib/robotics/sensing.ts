/** The physics and the maths behind the sensor figures. SI units, angles in radians, unless a name says otherwise. */

/** Speed of sound in air, in m/s. */
export const soundInAir = (celsius: number): number => 331.3 * Math.sqrt(1 + celsius / 273.15);

/** Speed of sound in water, in m/s: Medwin's simple formula. Salt in g/kg, 0 to 45. Good to about 1 m/s down to 1000 m. */
export const soundInWater = (celsius: number, salt: number, depth = 0): number =>
  1449.2 + 4.6 * celsius - 0.055 * celsius ** 2 + 0.00029 * celsius ** 3 + (1.34 - 0.01 * celsius) * (salt - 35) + 0.016 * depth;

export const lightSpeed = 299_792_458;
export const waves = { sound: 343, water: 1480, light: lightSpeed } as const;
/** There and back. */
export const echoTime = (distance: number, speed: number): number => (2 * distance) / speed;
export const echoDistance = (time: number, speed: number): number => (speed * time) / 2;

/** The frequency you believe to see when `f` is sampled `rate` times a second. */
export function aliasOf(f: number, rate: number): number {
  return Math.abs(f - rate * Math.round(f / rate));
}

/** The step of a converter, and the value it gives. */
export const adcStep = (reference: number, bits: number): number => reference / 2 ** bits;
export const adc = (volts: number, reference: number, bits: number): number => Math.max(0, Math.min(2 ** bits - 1, Math.floor(volts / adcStep(reference, bits))));

export interface Character {
  /** Reading for a true 1. */
  gain: number;
  offset: number;
  /** Bend in the middle of the range, as a part of the range. */
  curve: number;
  /** Half the width of the gap between the way up and the way down. */
  gap: number;
  /** It says nothing below this. */
  dead: number;
  /** It never says more than this. */
  full: number;
}
/** What a sensor answers for a true value from 0 to 1. `way` is 1 when the value rises, −1 when it falls. */
export function answer(x: number, s: Character, way: 1 | -1 = 1): number {
  if (x < s.dead) return Math.min(s.full, Math.max(0, s.offset));
  const y = s.offset + s.gain * (x + s.curve * 4 * x * (1 - x)) - way * s.gap * 4 * x * (1 - x);
  return Math.max(0, Math.min(s.full, y));
}

/** Points on a thing of `width` at `distance`, for a beam every `step` degrees. */
export const pointsOn = (width: number, distance: number, stepDegrees: number): number => (2 * Math.atan(width / 2 / distance)) / ((stepDegrees * Math.PI) / 180);

/** Water column to depth. Pressures in pascals. */
export const depthOf = (pressure: number, surface: number, density: number): number => (pressure - surface) / (density * 9.81);
export const pressureAt = (depth: number, surface: number, density: number): number => surface + density * 9.81 * depth;

/** Two independent sensors, joined by trusting each as much as it deserves. */
export function join(a: number, sigmaA: number, b: number, sigmaB: number): { value: number; sigma: number; trustA: number } {
  const [wa, wb] = [1 / sigmaA ** 2, 1 / sigmaB ** 2];
  return { value: (a * wa + b * wb) / (wa + wb), sigma: Math.sqrt(1 / (wa + wb)), trustA: wa / (wa + wb) };
}

/** Two points of a straight line give its gain and its offset. */
export function twoPoint(raw: readonly [number, number], truth: readonly [number, number]): { gain: number; offset: number } {
  const gain = (truth[1] - truth[0]) / (raw[1] - raw[0]);
  return { gain, offset: truth[0] - gain * raw[0] };
}

/** Best straight line through many points, and what is left over. */
export function fitLine(x: readonly number[], y: readonly number[]): { gain: number; offset: number; rms: number } {
  const n = x.length;
  const mx = x.reduce((a, v) => a + v, 0) / n;
  const my = y.reduce((a, v) => a + v, 0) / n;
  let [xy, xx] = [0, 0];
  for (let i = 0; i < n; i++) {
    xy += (x[i]! - mx) * (y[i]! - my);
    xx += (x[i]! - mx) ** 2;
  }
  const gain = xy / xx;
  const offset = my - gain * mx;
  const rms = Math.sqrt(x.reduce((a, v, i) => a + (y[i]! - gain * v - offset) ** 2, 0) / n);
  return { gain, offset, rms };
}

/** How far off the place is after t seconds. */
export const drifts = {
  /** A constant mistake in the acceleration, counted together twice. */
  accelerometer: (t: number, milliG: number) => (0.5 * milliG * 9.81 * t ** 2) / 1000,
  /** A part of the way that was driven. */
  counting: (t: number, speed: number, part: number) => speed * t * part,
  /** A place from outside: always the same. */
  outside: (_: number, sigma: number) => sigma,
} as const;

/** Wires between a sensor and the computer: bits a second, bits for one byte on the wire, bytes around each message. */
export const buses = {
  uart: { name: 'UART', speed: 115_200, perByte: 10, extra: 2, wires: 2, reach: 'a few metres' },
  i2c: { name: 'I²C', speed: 400_000, perByte: 9, extra: 3, wires: 2, reach: 'about 0.5 m' },
  spi: { name: 'SPI', speed: 10_000_000, perByte: 8, extra: 1, wires: 4, reach: 'about 0.2 m' },
  can: { name: 'CAN', speed: 1_000_000, perByte: 14, extra: 0, wires: 2, reach: '40 m' },
  rs485: { name: 'RS-485', speed: 1_000_000, perByte: 10, extra: 4, wires: 2, reach: 'about 100 m, up to 1.2 km when slow' },
  usb: { name: 'USB 3', speed: 5_000_000_000, perByte: 10, extra: 40, wires: 9, reach: '3 m' },
  eth: { name: 'Gigabit Ethernet', speed: 1_000_000_000, perByte: 8, extra: 66, wires: 8, reach: '100 m' },
} as const;
export type BusKey = keyof typeof buses;
/** How much of the wire one sensor fills. 1 is full. */
export const busLoad = (key: BusKey, bytes: number, rate: number): number => {
  const b = buses[key];
  const packets = key === 'can' ? Math.ceil(bytes / 8) : key === 'eth' ? Math.ceil(bytes / 1472) : key === 'usb' ? Math.ceil(bytes / 1024) : 1;
  // A classic CAN frame has 47 bits around its data, and up to a fifth more for stuffing.
  const bits = key === 'can' ? packets * 47 * 1.2 + bytes * 8 * 1.2 : (bytes + packets * b.extra) * b.perByte;
  return (bits * rate) / b.speed;
};
