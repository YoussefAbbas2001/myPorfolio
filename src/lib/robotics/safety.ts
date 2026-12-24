/**
 * The rules behind /learn/robotics/working-safely: the first power-on, the stop switch and lithium cells.
 * No DOM here, so it can be tested. The drawing is in safety-scene.ts.
 */

/* ---------------------------------------------------------------- the first power-on */

/** Mistakes that you only find out about once the robot is on. */
export const surprises = ['program', 'motor', 'swapped', 'hot'] as const;
export type Surprise = (typeof surprises)[number];

export interface Start {
  place: 'table' | 'floor' | 'box';
  before: 'straight' | 'check';
  hand: 'robot' | 'switch' | 'phone';
}
export const starts: Start[] = (['table', 'floor', 'box'] as const).flatMap((place) =>
  (['straight', 'check'] as const).flatMap((before) => (['robot', 'switch', 'phone'] as const).map((hand) => ({ place, before, hand }))),
);

export type Ending = 'falls' | 'runs' | 'fingers' | 'smoke' | 'burnt' | 'found' | 'spins' | 'saved';
export const goodEndings: readonly Ending[] = ['found', 'spins', 'saved'];

/** What happens when a robot with this mistake is switched on in this way. */
export function switchOn({ place, before, hand }: Start, surprise: Surprise): Ending {
  // A meter finds swapped wires before there is any power. Nothing else does.
  if (surprise === 'swapped') return before === 'check' ? 'found' : 'smoke';
  // A wire that gets hot under load gives you a few seconds. Only a hand on the switch uses them.
  if (surprise === 'hot') return hand === 'switch' ? 'saved' : 'burnt';
  // Now the wheels turn at once: the old program starts, or a motor runs the wrong way.
  if (hand === 'robot') return 'fingers';
  if (place === 'box') return 'spins';
  // The switch is on the robot, and the robot has left.
  return place === 'table' ? 'falls' : 'runs';
}
export const survives = (start: Start): Surprise[] => surprises.filter((s) => goodEndings.includes(switchOn(start, s)));

/* ---------------------------------------------------------------- the stop switch */

/** From the place where it goes wild to the edge of the table, in metres. */
export const runway = 1.2;
/** How quickly the rolling robot slows down without power, in metres a second, every second. An estimate for small wheels. */
export const slowing = 2;

/** Metres from the moment it goes wild until it stands still. `reaction` is in seconds. */
export const stopDistance = (speed: number, reaction: number): number => speed * reaction + speed ** 2 / (2 * slowing);

/** Where the robot is, `t` seconds after it went wild. `pressed` is when the stop was hit, if it was and if that did something. */
export function wildAt(speed: number, t: number, pressed?: number): number {
  if (pressed === undefined || t <= pressed) return speed * t;
  const rolling = Math.min(t - pressed, speed / slowing);
  return speed * pressed + speed * rolling - (slowing * rolling ** 2) / 2;
}

/* ---------------------------------------------------------------- one lithium cell, 3.7 V kind (li-ion and LiPo) */

export const cell = { empty: 3, low: 3.5, storeFrom: 3.7, storeTo: 3.9, full: 4.2 } as const;
export type CellState = 'harmed' | 'low' | 'fine' | 'store' | 'full' | 'over';
/** `volts` is measured at rest, with nothing running. */
export function cellState(volts: number): CellState {
  const v = Math.round(volts * 100) / 100;
  if (v < cell.empty) return 'harmed';
  if (v < cell.low) return 'low';
  if (v > cell.full) return 'over';
  if (v >= cell.storeFrom && v <= cell.storeTo) return 'store';
  return v > 4.1 ? 'full' : 'fine';
}

/* ---------------------------------------------------------------- the battery desk */

export const verdicts = ['use', 'charge', 'store', 'retire', 'leave'] as const;
export type Verdict = (typeof verdicts)[number];
export interface Pack {
  id: string;
  /** Volts of each cell, for the drawing. */
  volts: number;
  look?: 'puffy' | 'dented' | 'smoking';
  story: string;
  verdict: Verdict;
  why: string;
}
export const packs: Pack[] = [
  { id: 'low', volts: 3.45, story: 'Cool, smooth, and nearly empty after a good drive. You have the whole evening at your desk.', verdict: 'charge', why: 'Low is normal, and you are there to watch. Use the charger that is made for it, on a tile or a stone.' },
  { id: 'puffy', volts: 3.8, look: 'puffy', story: 'It still drives the robot, but it has become as round as a pillow. It is cool and quiet.', verdict: 'retire', why: 'The gas inside comes from a cell that is breaking. Never charge it again, and never make a hole to let the gas out.' },
  { id: 'today', volts: 4.0, story: 'Cool and smooth. You want to drive in ten minutes.', verdict: 'use', why: 'Nothing is wrong with it. A healthy battery is a safe one.' },
  { id: 'smoking', volts: 4.2, look: 'smoking', story: 'It is on the charger. It hisses, and there is a little smoke.', verdict: 'leave', why: 'A fire can start in seconds, and the smoke is poisonous. Take everybody out, close the door, call the fire service. Things can be bought again.' },
  { id: 'holiday', volts: 4.2, story: 'Freshly charged. But the next drive is in three weeks.', verdict: 'store', why: 'Full cells age quickly and hold the most energy. Bring them to about 3.8 V each. Many LiPo chargers have a "storage" program for that.' },
  { id: 'fell', volts: 3.9, look: 'dented', story: 'The robot fell down the stairs. One corner of the battery is pressed in. It still works.', verdict: 'retire', why: 'Only a thin film keeps the layers inside apart. If they touch, it can burn, even hours later. "It still works" proves nothing.' },
  { id: 'forgotten', volts: 2.4, story: 'You forgot to switch the robot off last week. The meter shows 2.4 V for each cell.', verdict: 'retire', why: 'Below 3 V a cell is harmed inside, and charging it can make it fail. Don\'t trick the charger into waking it up.' },
];
