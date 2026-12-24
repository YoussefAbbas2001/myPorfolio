/**
 * The numbers behind /learn/robotics/anatomy-of-a-robot: one command on its way from the joystick to the floor,
 * what a motor asks for, and robots with one broken part.
 * No DOM here, so it can be tested. The drawing is in anatomy-scene.ts.
 *
 * The motor is a common yellow gear motor at 6 V, measured by Adafruit (product 3777):
 * 250 turns a minute and 160 mA with nothing to push, 1.5 A when it is blocked, gears of 1 to 48.
 */
export const motor = { rpm: 250, gears: 48, free: 0.16, stall: 1.5, volts: 6 } as const;
/** What a pin of the board and one side of the TB6612FNG driver can give for a long time, in amperes. */
export const limit = { pin: 0.02, driver: 1.2 } as const;
/** Across the wheel, in metres. */
export const wheelSize = 0.065;
/** Below this part of full power the motor hums but doesn't turn. About right for a small gear motor. */
export const stuck = 0.2;

export interface Command {
  /** What the board sends on: 0 to 255. */
  number: number;
  /** The same number as the radio sends it: eight ones and zeros. */
  bits: string;
  /** Part of the time that the pulse is on, 0 to 1. */
  duty: number;
  /** Turns a minute of the motor itself, and of the wheel behind the gears. */
  motorRpm: number;
  wheelRpm: number;
  /** Metres a second over the floor. */
  speed: number;
}
/** One push of the stick, 0 to 1, in every shape it takes. The speeds are for a motor with nothing to push. */
export function command(push: number): Command {
  const number = Math.round(Math.min(1, Math.max(0, push)) * 255);
  const duty = number / 255;
  const wheelRpm = duty < stuck ? 0 : motor.rpm * duty;
  return {
    number,
    bits: number.toString(2).padStart(8, '0'),
    duty,
    motorRpm: wheelRpm * motor.gears,
    wheelRpm,
    speed: (wheelRpm / 60) * Math.PI * wheelSize,
  };
}

/** Amperes that the motor asks for. `load` is 0 for a wheel in the air and 1 for a wheel that is blocked. */
export const asks = (load: number): number => motor.free + (motor.stall - motor.free) * load;

/* ---------------------------------------------------------------- the robot doctor */

/** Where a reader can test, in the order of the command. */
export const tests = ['hears', 'pulse', 'power', 'out', 'spins'] as const;
export type Test = (typeof tests)[number];
export const faults = ['radio', 'signal', 'supply', 'asleep', 'wire', 'gears'] as const;
export type Fault = (typeof faults)[number];

/** The first test that each fault spoils. Power has its own line, so it only fails when the supply is cut. */
const spoils: Record<Fault, Test[]> = {
  radio: ['hears', 'pulse', 'out', 'spins'],
  signal: ['pulse', 'out', 'spins'],
  supply: ['power', 'out', 'spins'],
  asleep: ['out', 'spins'],
  wire: ['spins'],
  gears: [],
};
/** Is everything fine at this place? */
export const passes = (fault: Fault, test: Test): boolean => !spoils[fault].includes(test);

/** The faults that agree with every test done so far. */
export const suspects = (fault: Fault, done: readonly Test[]): Fault[] => faults.filter((f) => done.every((t) => passes(f, t) === passes(fault, t)));

/** The first test done so far that rules out this guess. */
export const contradiction = (fault: Fault, guess: Fault, done: readonly Test[]): Test | undefined => done.find((t) => passes(guess, t) !== passes(fault, t));
