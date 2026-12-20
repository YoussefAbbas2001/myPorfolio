/**
 * A tiny, deterministic "crowd" model for the Price Lab figure.
 *
 * Not a market model: it only shows the core idea of Chapter 1, that the price moves toward
 * whichever side is more eager (more buyers -> up, more sellers -> down), plus random noise.
 */

/** Seeded pseudo-random numbers in [0, 1) (mulberry32). Same seed, same sequence. */
export function createRng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** A standard normal sample from two uniform samples (Box–Muller). */
export function gaussian(rng: () => number): number {
  const u = Math.max(rng(), 1e-12);
  const v = rng();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

export interface SimParams {
  /** How strongly pressure moves the price per tick (as a fraction of the price). */
  drift: number;
  /** Size of the random wiggle per tick (as a fraction of the price). */
  noise: number;
  /** Smallest price step. */
  tick: number;
  /** The price never goes below this. */
  floor: number;
}

export const defaultParams: SimParams = { drift: 0.006, noise: 0.004, tick: 0.01, floor: 0.01 };

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Round to the nearest price step, avoiding binary float noise (12.300000000000001). */
export function roundToTick(price: number, tick: number): number {
  const decimals = Math.max(0, Math.ceil(-Math.log10(tick)));
  return Number((Math.round(price / tick) * tick).toFixed(decimals));
}

/**
 * Next price after one tick.
 * @param pressure -1 (only sellers) … 0 (balanced) … +1 (only buyers)
 * @param shock    a standard normal sample (use gaussian(rng))
 */
export function nextPrice(price: number, pressure: number, shock: number, params: SimParams = defaultParams): number {
  const p = clamp(pressure, -1, 1);
  const factor = Math.exp(params.drift * p + params.noise * shock);
  return Math.max(params.floor, roundToTick(price * factor, params.tick));
}

/** A news event: a push on the crowd's mood that fades out, optionally in two phases (a pump, then a dump). */
export interface MarketEvent {
  id: string;
  /** Extra pressure for each phase, in order. */
  phases: { pressure: number; ticks: number }[];
}

/** Extra pressure an event adds `elapsed` ticks after it started (0 when it is over). */
export function eventPressure(event: MarketEvent, elapsed: number): number {
  let start = 0;
  for (const phase of event.phases) {
    if (elapsed < start + phase.ticks) {
      // Fade linearly inside the phase so moves look natural instead of stepping.
      const progress = (elapsed - start) / phase.ticks;
      return phase.pressure * (1 - 0.5 * progress);
    }
    start += phase.ticks;
  }
  return 0;
}

export function eventLength(event: MarketEvent): number {
  return event.phases.reduce((sum, p) => sum + p.ticks, 0);
}

/** The events offered in the Price Lab. Strings live in the component's copy. */
export const labEvents: MarketEvent[] = [
  { id: 'profits', phases: [{ pressure: 0.85, ticks: 16 }] },
  { id: 'branches', phases: [{ pressure: 0.45, ticks: 14 }] },
  { id: 'rumor', phases: [{ pressure: 1, ticks: 8 }, { pressure: -1, ticks: 12 }] },
  { id: 'rates', phases: [{ pressure: -0.55, ticks: 16 }] },
  { id: 'crash', phases: [{ pressure: -0.9, ticks: 14 }] },
];
