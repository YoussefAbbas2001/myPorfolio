/**
 * The numbers behind /learn/robotics/frame-and-materials: how much a plate bends, and when a robot tips over.
 * Lengths are in millimetres and masses in kilograms, unless a name says otherwise. The text and the video promise these results.
 */

/** Gravity, in m/s². */
export const g = 9.81;

/* ---------------------------------------------------------------- materials */

export interface Material {
  name: string;
  /** Resistance to bending, in GPa (Young's modulus). */
  stiff: number;
  /** Weight of one cubic centimetre, in grams. */
  dense: number;
}
/** From the data sheets that the lesson links. Real pieces differ by some percent, and plywood by more. */
export const materials = {
  alu: { name: 'Aluminium', stiff: 69, dense: 2.7 },
  carbon: { name: 'Carbon fibre', stiff: 46, dense: 1.52 },
  ply: { name: 'Birch plywood', stiff: 10, dense: 0.7 },
  pla: { name: 'Printed PLA', stiff: 2.2, dense: 1.24 },
  hdpe: { name: 'HDPE', stiff: 1.38, dense: 0.96 },
} as const satisfies Record<string, Material>;
export type MaterialKey = keyof typeof materials;
export const materialKeys = Object.keys(materials) as MaterialKey[];

/** The floor plate of the lesson's robot: it rests on its two ends, and the load sits in the middle. */
export const plate = { length: 300, width: 100, load: 2 } as const;

/** How hard a flat bar is to bend because of its shape, in mm⁴. */
export const flat = (width: number, thickness: number): number => (width * thickness ** 3) / 12;
/** How far the middle goes down, in mm. */
export function sag(material: Material, shape: number, { length, load }: { length: number; load: number } = plate): number {
  return (load * g * length ** 3) / (48 * material.stiff * 1000 * shape);
}
/** Weight of the plate, in grams. */
export const plateWeight = (m: Material, thickness: number): number => (plate.length * plate.width * thickness * m.dense) / 1000;
/** The thickness that makes a plate as heavy as an aluminium one. */
export const sameWeight = (m: Material, aluThickness: number): number => (aluThickness * materials.alu.dense) / m.dense;

/* ---------------------------------------------------------------- shapes */

export type Rect = [x: number, y: number, w: number, h: number];
export interface Shape {
  name: string;
  /** The cut end of the bar as boxes that don't overlap, in mm. y points down. */
  boxes: Rect[];
}
/** About 300 mm² of aluminium each, so all four weigh the same. */
export const shapes = {
  flat: { name: 'Flat strip', boxes: [[0, 0, 100, 3]] },
  edge: { name: 'On its edge', boxes: [[0, 0, 3, 100]] },
  channel: { name: 'Folded into a U', boxes: [[0, 0, 3, 25], [53, 0, 3, 25], [3, 22, 50, 3]] },
  tube: { name: 'Square tube', boxes: [[0, 0, 40, 2], [0, 38, 40, 2], [0, 2, 2, 36], [38, 2, 2, 36]] },
} as const satisfies Record<string, { name: string; boxes: readonly (readonly [number, number, number, number])[] }>;
export type ShapeKey = keyof typeof shapes;

export const area = (boxes: readonly (readonly [number, number, number, number])[]): number => boxes.reduce((sum, [, , w, h]) => sum + w * h, 0);
/** Resistance of any shape to bending up and down, in mm⁴: each box, plus how far it is from the common middle. */
export function inertia(boxes: readonly (readonly [number, number, number, number])[]): number {
  const middle = boxes.reduce((sum, [, y, w, h]) => sum + w * h * (y + h / 2), 0) / area(boxes);
  return boxes.reduce((sum, [, y, w, h]) => sum + flat(w, h) + w * h * (y + h / 2 - middle) ** 2, 0);
}

/* ---------------------------------------------------------------- printed layers */

/** Pull that a solid PLA print survives, in MPa: along its layers, and when the layers are pulled apart. */
export const layers = { along: 51, apart: 27 } as const;
/** The hook of the figure: the load hangs 50 mm from the wall. */
export const hook = { reach: 50, width: 10 } as const;
/** The load, in kg, that breaks a hook of this thickness. */
export const hookBreaks = (strength: number, thickness: number): number => (strength * hook.width * thickness ** 2) / 6 / hook.reach / g;

/* ---------------------------------------------------------------- centre of mass and tipping */

export interface Part {
  mass: number;
  /** Distance in front of the middle between the wheels. Behind it is negative. */
  x: number;
  /** Height above the floor. */
  y: number;
}
export interface Centre {
  mass: number;
  x: number;
  y: number;
}
/** The point where the whole weight seems to sit: the average place, where heavy parts count more. */
export function centre(parts: readonly Part[]): Centre {
  const mass = parts.reduce((sum, p) => sum + p.mass, 0);
  const mean = (key: 'x' | 'y') => (mass ? parts.reduce((sum, p) => sum + p.mass * p[key], 0) / mass : 0);
  return { mass, x: mean('x'), y: mean('y') };
}

/** Where the wheels touch the floor. */
export interface Feet {
  back: number;
  front: number;
}
export const degrees = (rad: number): number => (rad * 180) / Math.PI;

/** Where a plumb line from the centre of mass meets the floor. `ramp` in degrees, positive when the robot drives up. */
export const plumb = (c: Centre, ramp = 0): number => c.x - c.y * Math.tan((ramp * Math.PI) / 180);
/** Which way it falls, if it does. */
export function falls(c: Centre, feet: Feet, ramp = 0): 'forward' | 'back' | undefined {
  const at = plumb(c, ramp);
  return at > feet.front ? 'forward' : at < feet.back ? 'back' : undefined;
}
/** The steepest ramp it survives, in degrees, driving up and driving down. */
export function steepest(c: Centre, feet: Feet): { up: number; down: number } {
  return { up: degrees(Math.atan2(c.x - feet.back, c.y)), down: degrees(Math.atan2(feet.front - c.x, c.y)) };
}
/** The hardest braking, in m/s², before the back wheels leave the floor. */
export const hardestBrake = (c: Centre, feet: Feet): number => (g * (feet.front - c.x)) / c.y;

/** The robot of the lesson. The battery is the part that the reader moves. */
export const feet: Feet = { back: -80, front: 80 };
export const body: Part = { mass: 0.8, x: 0, y: 80 };
export const box: Part = { mass: 0.4, x: 200, y: 250 };
export const battery = { mass: 2, low: 85, high: 300, reach: 130 } as const;
export const withBattery = (x: number, y: number): Centre => centre([body, box, { mass: battery.mass, x, y }]);

export interface Moment {
  /** Seconds since the brakes. */
  t: number;
  /** Metres since the brakes. */
  x: number;
  /** How far it leans forward over its front wheels, in radians. */
  lean: number;
}
/** A lean from which nothing brings it back: it lies on its nose. */
export const onNose = 1.2;
/** How the mass is spread around its centre, in m². An estimate for a small robot. */
const spread = 0.01;
/** Brakes from `speed` (m/s) with `brake` (m/s²). It turns around its front wheels as soon as the push wins over its weight. */
export function brakeRun(c: Centre, speed: number, brake: number, support: Feet = feet): { moments: Moment[]; end: 'stands' | 'lifts' | 'falls' } {
  const dt = 1 / 480;
  const [d, h] = [(support.front - c.x) / 1000, c.y / 1000];
  const round = d * d + h * h + spread;
  const moments: Moment[] = [{ t: 0, x: 0, lean: 0 }];
  const stop = speed / brake;
  let [lean, turn, most] = [0, 0, 0];
  for (let i = 1; i * dt < 4; i++) {
    const t = i * dt;
    const push = t < stop ? brake : 0;
    const ahead = -d * Math.cos(lean) + h * Math.sin(lean);
    const up = h * Math.cos(lean) + d * Math.sin(lean);
    turn += ((push * up + g * ahead) / round) * dt;
    lean += turn * dt;
    if (lean <= 0) lean = turn = 0;
    most = Math.max(most, lean);
    const rolled = Math.min(t, stop);
    moments.push({ t, x: speed * rolled - (brake * rolled * rolled) / 2, lean: Math.min(onNose, lean) });
    if (lean >= onNose) return { moments, end: 'falls' };
    if (t > stop && lean === 0) break;
  }
  return { moments, end: most > 0.01 ? 'lifts' : 'stands' };
}
