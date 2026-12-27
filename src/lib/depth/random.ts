/** Repeatable random numbers, so a figure can show the same "luck" again until the reader asks for new luck. */
export type Random = () => number;

/** A small generator (mulberry32). The same seed always gives the same numbers between 0 and 1. */
export function seeded(seed: number): Random {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
/** A draw from the bell curve with mean 0 and standard deviation 1. */
export function normal(rnd: Random): number {
  return Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd());
}
/** A Student-t draw scaled to standard deviation 1. Needs more than 2 degrees of freedom. */
export function studentT(rnd: Random, df: number): number {
  let chi = 0;
  for (let i = 0; i < df; i++) chi += normal(rnd) ** 2;
  return (normal(rnd) / Math.sqrt(chi / df)) * Math.sqrt((df - 2) / df);
}
export const times = <T>(n: number, make: (i: number) => T): T[] => Array.from({ length: n }, (_, i) => make(i));
