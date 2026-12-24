/**
 * The numbers behind /learn/robotics/from-requirements-to-parts: a small robot carries a cup of tea from the kitchen
 * to the sofa. A mission becomes a wheel speed and a turning force, and a list of parts passes it or not.
 * No DOM here, so it can be tested. The drawing is in mission-scene.ts.
 *
 * Two wheels are driven. Turning force (torque) is in kg·cm, the unit that motor shops use.
 */

export interface Mission {
  /** Metres from the kitchen to the sofa. */
  distance: number;
  /** Seconds that one trip may take. */
  time: number;
  /** Kilograms on the tray: the cup and the tea. */
  load: number;
  /** Height of the ramp for each metre of its length. 1/12 is the steepest that a wheelchair ramp may be. */
  slope: number;
  /** Hours of driving on one charge. */
  hours: number;
  /** Dollars for all parts together. */
  budget: number;
  /** Must it stop when something is in the way? */
  stops: boolean;
}
export const tea: Mission = { distance: 6, time: 20, load: 0.35, slope: 1 / 12, hours: 3, budget: 140, stops: true };

/* ---------------------------------------------------------------- parts, at 6 V. Prices are rounded, from December 2026 */

export interface Motor {
  name: string;
  /** Turns a minute with nothing to push. */
  rpm: number;
  /** kg·cm when it is blocked. */
  stall: number;
  /** Amperes with nothing to push, and when it is blocked. */
  free: number;
  blocked: number;
  /** Kilograms and dollars for one. */
  mass: number;
  price: number;
}
export const motors = {
  yellow: { name: 'Yellow plastic', rpm: 250, stall: 0.8, free: 0.16, blocked: 1.5, mass: 0.031, price: 3 },
  small: { name: 'Small metal', rpm: 210, stall: 2.4, free: 0.1, blocked: 1.6, mass: 0.01, price: 24 },
  big: { name: 'Big metal', rpm: 80, stall: 7.5, free: 0.1, blocked: 2, mass: 0.09, price: 30 },
} as const satisfies Record<string, Motor>;
export type MotorKey = keyof typeof motors;

export interface Battery {
  name: string;
  /** Ampere-hours. */
  capacity: number;
  mass: number;
  price: number;
}
export const batteries = {
  block: { name: '9 V block', capacity: 0.3, mass: 0.046, price: 5 },
  cells: { name: 'Five AA cells', capacity: 2, mass: 0.155, price: 20 },
  lead: { name: 'Lead battery', capacity: 4, mass: 0.85, price: 15 },
} as const satisfies Record<string, Battery>;
export type BatteryKey = keyof typeof batteries;

export const eyes = {
  none: { name: 'No eye', mass: 0, price: 0, amps: 0, sees: false },
  sound: { name: 'Distance sensor', mass: 0.01, price: 4, amps: 0.015, sees: true },
  laser: { name: 'Laser scanner', mass: 0.17, price: 100, amps: 0.4, sees: true },
} as const;
export type EyeKey = keyof typeof eyes;

/** What every list contains: frame, shell, tray and wheels, then the board with its driver and wires. */
export const base = { mass: 0.8 + 0.06, price: 25 + 35, amps: 0.1 } as const;
/** Across the wheel, in metres. */
export const wheel = 0.065;
/** Part of the weight that a small robot needs as push on a level floor with some carpet. */
export const rolling = 0.05;
/** A motor stays cool and quick up to this part of its blocked force. */
export const comfort = 0.25;
/** Part of a battery that is worth counting on. */
export const usable = 0.8;
const gravity = 9.81;
/** kg·cm in one newton metre. */
const kgcm = 100 / gravity;

/* ---------------------------------------------------------------- from the mission to the wheel */

/** The slope behind a slider in whole centimetres on each metre. The ramp of the lesson is 1 in 12, which it shows as 8. */
export const rampOf = (cm: number): number => (cm === 8 ? tea.slope : cm / 100);
/** Turns a minute that a wheel needs for this speed, in metres a second. */
export const turns = (speed: number, size = wheel): number => (speed / (Math.PI * size)) * 60;
/** kg·cm that each of the two wheels needs on a slope. */
export function force(mass: number, slope: number, size = wheel): number {
  const angle = Math.atan(slope);
  const push = mass * gravity * (Math.sin(angle) + rolling * Math.cos(angle));
  return (push / 2) * (size / 2) * kgcm;
}
/** Turns a minute of a motor while it gives this much. */
export const speedAt = (motor: Motor, load: number): number => Math.max(0, motor.rpm * (1 - load / motor.stall));
/** Amperes of a motor while it gives this much. */
export const ampsAt = (motor: Motor, load: number): number => motor.free + (motor.blocked - motor.free) * Math.min(1, load / motor.stall);
/** The job is a point, and a motor is an area. Is the point inside? */
export const fits = (motor: Motor, rpm: number, load: number): boolean => load <= motor.stall * comfort && rpm <= speedAt(motor, load);

/* ---------------------------------------------------------------- a list of parts */

export interface Parts {
  motor: MotorKey;
  battery: BatteryKey;
  eye: EyeKey;
}
/** In the order in which they are checked. */
export const promises = ['stops', 'time', 'ramp', 'evening', 'budget'] as const;
export type PromiseKey = (typeof promises)[number];

export interface Result {
  mass: number;
  price: number;
  /** What each wheel needs: turns a minute, and kg·cm on the ramp. */
  rpm: number;
  load: number;
  /** Seconds that the trip takes. The board slows a motor that is too fast. */
  time: number;
  hours: number;
  kept: Record<PromiseKey, boolean>;
  /** The promises it breaks. */
  broken: PromiseKey[];
}
export function check(mission: Mission, parts: Parts): Result {
  const motor = motors[parts.motor];
  const battery = batteries[parts.battery];
  const eye = eyes[parts.eye];
  const mass = base.mass + mission.load + 2 * motor.mass + battery.mass + eye.mass;
  const price = base.price + 2 * motor.price + battery.price + eye.price;
  const rpm = turns(mission.distance / mission.time);
  const load = force(mass, mission.slope);
  const reached = Math.min(rpm, speedAt(motor, load));
  const time = reached > 0 ? (mission.time * rpm) / reached : Infinity;
  // Most of a trip is level floor, so that is what empties the battery.
  const hours = (battery.capacity * usable) / (base.amps + eye.amps + 2 * ampsAt(motor, force(mass, 0)));
  const kept: Result['kept'] = {
    stops: eye.sees || !mission.stops,
    time: time <= mission.time * 1.001,
    ramp: load <= motor.stall * comfort,
    evening: hours >= mission.hours,
    budget: price <= mission.budget,
  };
  return { mass, price, rpm, load, time, hours, kept, broken: promises.filter((p) => !kept[p]) };
}

/** Every motor with every battery. */
export function survivors(mission: Mission, eye: EyeKey): { parts: Parts; result: Result }[] {
  return (Object.keys(motors) as MotorKey[]).flatMap((motor) =>
    (Object.keys(batteries) as BatteryKey[]).map((battery) => {
      const parts = { motor, battery, eye };
      return { parts, result: check(mission, parts) };
    }),
  );
}

/* ---------------------------------------------------------------- a bigger battery */

/** Kilograms that one more ampere-hour of AA cells adds. */
export const packMass = batteries.cells.mass / batteries.cells.capacity;
/** The robot with the small metal motors and any number of AA cells. */
export function withBattery(capacity: number): { mass: number; hours: number; weightless: number; load: number; fine: boolean } {
  const motor = motors.small;
  const empty = base.mass + tea.load + 2 * motor.mass + eyes.sound.mass;
  const mass = empty + capacity * packMass;
  const last = (m: number) => (capacity * usable) / (base.amps + eyes.sound.amps + 2 * ampsAt(motor, force(m, 0)));
  const load = force(mass, tea.slope);
  return { mass, hours: last(mass), weightless: last(empty), load, fine: load <= motor.stall * comfort };
}
