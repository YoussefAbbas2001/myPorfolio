/**
 * Choosing a sensor: the shape of the catalogue in src/data/robotics-sensors.json, and the matrix that goes from a
 * requirement to the sensors that can do it. First the walls (the place, the range, the price, what blinds it), then
 * the wishes, which are weighed. A sensor that breaks a wall is out, however good its other marks are.
 */
export const families = {
  touch: 'Touch and force',
  angle: 'Position and angle',
  motion: 'Motion and heading',
  distance: 'Distance',
  vision: 'Vision',
  place: 'Place in the world',
  water: 'Under water',
  around: 'The world around',
  sound: 'Sound and vibration',
  body: 'The robot itself',
} as const;
export type Family = keyof typeof families;

export const places = { ground: 'On the ground', water: 'Under water', air: 'In the air' } as const;
export type Place = keyof typeof places;

/** 1 is under 10 dollars, 2 under 50, 3 under 500, 4 under 3,000, 5 is more. */
export const costs = ['under $10', 'under $50', 'under $500', 'under $3,000', 'more than $3,000'] as const;
export const cost = (tier: number): string => costs[tier - 1]!;

export const marks = { exact: 'Exact', fast: 'Fast', light: 'Small and low power', tough: 'Tough', easy: 'Easy to use', cheap: 'Cheap' } as const;
export type Mark = keyof typeof marks;
export type Weights = Record<Mark, number>;

/** What makes a sensor blind. The sensor says "has no eyes for it", the job says "that is what I have here". */
export const troubles = {
  dark: ['Darkness', 'is blind in the dark'],
  sun: ['Strong sun', 'is dazzled by the sun'],
  fog: ['Fog, smoke, cloudy water', 'can\'t see through it'],
  glass: ['Glass', 'looks through glass, or gets lost in it'],
  soft: ['Curtains and soft things', 'gets no echo from soft things'],
  steel: ['Steel and motors nearby', 'is pulled off by magnets and steel'],
  shake: ['Shaking, speeding up', 'can\'t tell shaking from tilting'],
  indoor: ['Under a roof', 'has no satellites there'],
  setup: ['Nothing may be put up', 'needs beacons or marks in the place'],
  small: ['A small pool with hard walls', 'drowns in its own echoes there'],
  long: ['Hours without help', 'drifts away over hours'],
  slip: ['Wheels that slip', 'counts turns, not the way'],
  start: ['Must know at switch-on', 'counts from zero after each start'],
  wet: ['Rain or moisture', 'is fooled by moisture'],
} as const;
export type Trouble = keyof typeof troubles;

export interface Sensor {
  id: string;
  name: string;
  family: Family;
  /** 1 is a first project, 3 is a specialist's tool. */
  level: 1 | 2 | 3;
  sends: 'active' | 'passive';
  touch: 'contact' | 'remote';
  about: 'self' | 'world';
  where: Place[];
  measures: string;
  principle: string;
  how: string;
  range: string;
  step: string;
  error: string;
  rate: string;
  cost: number;
  bus: string;
  parts: string;
  ros: string;
  good: string;
  bad: string;
  fails: string;
  fix: string;
  not: string;
  instead: string[];
  /** For each quantity: the smallest and the largest value it can tell, in SI units. */
  can: Record<string, [number, number]>;
  stoppedBy: string[];
  scores: Record<Exclude<Mark, 'cheap'>, number>;
}

/** What a robot may have to know. Names a key of `Sensor.can`. */
export const quantities = {
  near: ['Distance to things', 'm'],
  map: ['A map of the place', 'm'],
  contact: ['Touch, or something very close', 'm'],
  angle: ['Angle of a joint', 'rad'],
  roll: ['Way of a wheel or over the floor', 'm'],
  tilt: ['Tilt', 'rad'],
  heading: ['Heading', 'rad'],
  spin: ['Turning speed', 'rad/s'],
  ground: ['Speed over the ground', 'm/s'],
  place: ['Place in the world', 'm'],
  height: ['Height', 'm'],
  depth: ['Depth', 'm'],
  force: ['Force', 'N'],
  load: ['Motor current', 'A'],
  image: ['A picture', 'm'],
  warm: ['Temperature', '°C'],
} as const;
export type Quantity = keyof typeof quantities;

export interface Job {
  need: Quantity;
  /** The smallest and the largest value that matter. */
  from: number;
  to: number;
  where: Place;
  troubles: Trouble[];
  /** The highest price step. */
  budget: number;
  weights: Weights;
}

/** Why a sensor is out, in words that follow its name. Null if it can do the job. */
export function wall(s: Sensor, job: Job): string | null {
  const range = s.can[job.need];
  if (!range) return 'measures something else';
  if (!s.where.includes(job.where)) return { ground: 'needs water around it', water: 'doesn\'t work under water', air: 'is not made for the air' }[job.where];
  const trouble = job.troubles.find((t) => s.stoppedBy.includes(t));
  if (trouble) return troubles[trouble][1];
  if (range[1] < job.to) return job.need === 'near' || job.need === 'map' ? `reaches ${range[1]} m at most` : 'ends too early';
  if (range[0] > job.from) return job.need === 'near' || job.need === 'map' ? `is blind below ${range[0]} m` : 'is too coarse';
  if (s.cost > job.budget) return `costs ${cost(s.cost)}`;
  return null;
}

/** 0 to 100: the marks from 1 to 5, weighed by what matters for the job. */
export function score(s: Sensor, weights: Weights): number {
  let sum = 0;
  let total = 0;
  for (const mark of Object.keys(marks) as Mark[]) {
    const value = mark === 'cheap' ? 6 - s.cost : s.scores[mark];
    sum += weights[mark] * (value - 1) * 25;
    total += weights[mark];
  }
  return total ? sum / total : 0;
}

export interface Verdict {
  left: { sensor: Sensor; score: number }[];
  /** Right quantity, but something stops it. */
  out: { sensor: Sensor; why: string }[];
}
export function decide(sensors: readonly Sensor[], job: Job): Verdict {
  const left: Verdict['left'] = [];
  const out: Verdict['out'] = [];
  for (const sensor of sensors) {
    const why = wall(sensor, job);
    if (!why) left.push({ sensor, score: score(sensor, job.weights) });
    else if (sensor.can[job.need]) out.push({ sensor, why });
  }
  left.sort((a, b) => b.score - a.score);
  return { left, out };
}

/** The mark that speaks most for a sensor, and the one that speaks most against it, in this job. */
export function reasons(s: Sensor, weights: Weights): { pro: Mark; con: Mark } {
  const list = (Object.keys(marks) as Mark[]).filter((m) => weights[m] > 0);
  const value = (m: Mark) => ((m === 'cheap' ? 6 - s.cost : s.scores[m]) - 3) * weights[m];
  const sorted = list.sort((a, b) => value(b) - value(a));
  return { pro: sorted[0] ?? 'easy', con: sorted.at(-1) ?? 'cheap' };
}

const w = (exact: number, fast: number, light: number, tough: number, easy: number, cheap: number): Weights => ({ exact, fast, light, tough, easy, cheap });
export const jobs: Record<string, { name: string; job: Job; hint: string }> = {
  bump: { name: 'Don\'t hit the sofa', hint: 'A sofa is soft and swallows sound. Which sensor doesn\'t care?', job: { need: 'near', from: 0.15, to: 2, where: 'ground', troubles: ['soft'], budget: 3, weights: w(2, 3, 2, 2, 4, 4) } },
  glass: { name: 'Notice a glass door', hint: 'Light goes through. Sound doesn\'t.', job: { need: 'near', from: 0.2, to: 2, where: 'ground', troubles: ['glass'], budget: 3, weights: w(2, 3, 2, 2, 4, 4) } },
  map: { name: 'Map a flat', hint: 'Now raise the budget by one step, and see who comes in.', job: { need: 'map', from: 0.3, to: 8, where: 'ground', troubles: ['dark'], budget: 3, weights: w(4, 3, 2, 2, 3, 3) } },
  wheel: { name: 'Drive exactly 1 metre', hint: 'Then switch on "Wheels that slip".', job: { need: 'roll', from: 0.01, to: 1, where: 'ground', troubles: [], budget: 3, weights: w(4, 4, 2, 3, 3, 4) } },
  joint: { name: 'Angle of an arm joint', hint: 'Switch "Must know at switch-on" off, and see who wins then.', job: { need: 'angle', from: 0.01, to: 3, where: 'ground', troubles: ['start'], budget: 3, weights: w(5, 3, 3, 3, 3, 2) } },
  course: { name: 'Hold a course for an hour', hint: 'No satellites, motors everywhere. This one is expensive. Take the hour away, and it becomes cheap.', job: { need: 'heading', from: 0.02, to: 6.28, where: 'water', troubles: ['long', 'steel'], budget: 5, weights: w(5, 2, 2, 3, 3, 2) } },
  field: { name: 'Mow a football field', hint: 'Raise the smallest step from 5 cm to 3 m, and the cheap one is back.', job: { need: 'place', from: 0.05, to: 200, where: 'ground', troubles: [], budget: 4, weights: w(5, 2, 2, 3, 3, 3) } },
  depth: { name: 'Hold a depth of 20 m', hint: 'Here is one clear answer, for the price of a good dinner. Not every choice is hard.', job: { need: 'depth', from: 0.05, to: 20, where: 'water', troubles: [], budget: 3, weights: w(4, 4, 2, 4, 4, 3) } },
  seabed: { name: 'Speed over the seabed', hint: 'Switch on the cloudy water, and look at the cameras.', job: { need: 'ground', from: 0.01, to: 1.5, where: 'water', troubles: [], budget: 5, weights: w(5, 4, 2, 3, 3, 2) } },
  murky: { name: 'Find a wall in brown water', hint: 'Now give it only 500 dollars.', job: { need: 'near', from: 0.8, to: 20, where: 'water', troubles: ['fog'], budget: 5, weights: w(3, 2, 2, 3, 3, 3) } },
  egg: { name: 'Hold an egg', hint: 'An egg needs a few newtons. Does it have to be exact, or only gentle?', job: { need: 'force', from: 0.3, to: 15, where: 'ground', troubles: [], budget: 3, weights: w(3, 3, 5, 2, 3, 4) } },
  jam: { name: 'Notice a blocked motor', hint: 'You may own this sensor already.', job: { need: 'load', from: 0.1, to: 20, where: 'ground', troubles: [], budget: 2, weights: w(2, 4, 3, 3, 4, 5) } },
  hover: { name: 'Hover in a hall', hint: 'A drone has no wheels to count. What moves under it?', job: { need: 'ground', from: 0.05, to: 3, where: 'air', troubles: ['indoor'], budget: 3, weights: w(2, 3, 5, 2, 5, 4) } },
  smoke: { name: 'Find a person in smoke', hint: 'Eyes are no use here. What do people send out all the time?', job: { need: 'image', from: 0.5, to: 15, where: 'ground', troubles: ['fog', 'dark'], budget: 4, weights: w(3, 2, 2, 3, 3, 2) } },
};
export const jobIds = Object.keys(jobs);

/** Suites: what a whole robot has to know, and the sensors that are on the shelf for it. Prices are rounded, in dollars. */
export interface Part {
  id: string;
  name: string;
  price: number;
  /** Watts. */
  power: number;
  does: string[];
}
export interface Mission {
  name: string;
  story: string;
  budget: number;
  power: number;
  needs: Record<string, string>;
  parts: Part[];
}
export const missions: Record<'rover' | 'diver', Mission> = {
  rover: {
    name: 'Rover: parcels in an office',
    story: 'An office with glass doors, table legs and people. It drives at 0.5 m/s, and finds its way back alone.',
    budget: 400,
    power: 12,
    needs: { way: 'How far it went', turn: 'Where it looks', map: 'Where the walls are', glass: 'Glass doors', touch: 'The last chance', high: 'Table tops', power: 'When to go home' },
    parts: [
      { id: 'enc', name: 'Two encoders', price: 20, power: 0.1, does: ['way'] },
      { id: 'imu', name: 'IMU', price: 30, power: 0.05, does: ['turn'] },
      { id: 'lidar2', name: '2D LiDAR', price: 100, power: 2.5, does: ['map'] },
      { id: 'lidar3', name: '3D LiDAR', price: 750, power: 6.5, does: ['map', 'high'] },
      { id: 'depth', name: 'Depth camera', price: 330, power: 3.5, does: ['map', 'high'] },
      { id: 'tof', name: 'Three ToF chips, looking up', price: 45, power: 0.2, does: ['high'] },
      { id: 'ultra', name: 'Four ultrasonic sensors', price: 16, power: 0.3, does: ['glass'] },
      { id: 'bump', name: 'Bumper with two switches', price: 5, power: 0, does: ['touch'] },
      { id: 'gps', name: 'Satellite receiver', price: 25, power: 0.2, does: [] },
      { id: 'batt', name: 'Battery gauge', price: 8, power: 0, does: ['power'] },
    ],
  },
  diver: {
    name: 'Diver: inspect a harbour wall',
    story: 'Brown water, 25 m deep, steel in the wall. You see half a metre. A pilot sits at the other end of the cable.',
    budget: 12500,
    power: 25,
    needs: { depth: 'How deep it is', tilt: 'Which way is up', see: 'Cracks, from close by', wall: 'The wall, through brown water', speed: 'How it moves along the wall', leak: 'Water inside', power: 'When to come up' },
    parts: [
      { id: 'depth', name: 'Depth sensor', price: 85, power: 0.02, does: ['depth'] },
      { id: 'imu', name: 'IMU', price: 30, power: 0.05, does: ['tilt'] },
      { id: 'cam', name: 'Camera and two lights', price: 450, power: 6, does: ['see'] },
      { id: 'ping', name: 'Echo sounder', price: 460, power: 0.5, does: [] },
      { id: 'scan', name: 'Scanning sonar', price: 2850, power: 5, does: ['wall'] },
      { id: 'multi', name: 'Imaging sonar', price: 20000, power: 30, does: ['wall'] },
      { id: 'dvl', name: 'DVL', price: 8710, power: 4, does: ['speed'] },
      { id: 'lidar2', name: '2D LiDAR', price: 100, power: 2.5, does: [] },
      { id: 'gps', name: 'Satellite receiver', price: 25, power: 0.2, does: [] },
      { id: 'leak', name: 'Leak sensor', price: 35, power: 0, does: ['leak'] },
      { id: 'batt', name: 'Battery gauge', price: 40, power: 0, does: ['power'] },
    ],
  },
};
export function suite(mission: Mission, chosen: readonly string[]) {
  const parts = mission.parts.filter((p) => chosen.includes(p.id));
  const price = parts.reduce((a, p) => a + p.price, 0);
  const power = parts.reduce((a, p) => a + p.power, 0);
  const missing = Object.keys(mission.needs).filter((n) => !parts.some((p) => p.does.includes(n)));
  return { price, power, missing, idle: parts.filter((p) => !p.does.length), works: !missing.length && price <= mission.budget && power <= mission.power };
}
