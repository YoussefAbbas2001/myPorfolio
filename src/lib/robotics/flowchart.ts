/**
 * What happens in the figures of /learn/robotics/breaking-down-a-problem: a robot that takes every word literally,
 * a task that is cut until it is small, a flowchart that drives through rooms, and a plan that meets a surprise.
 * No DOM here, so it can be tested. The drawing is in fetch-scene.ts and in the figures.
 */

/* ---------------------------------------------------------------- one order after another */

export const orders = ['drive', 'lower', 'close', 'lift', 'back'] as const;
export type Order = (typeof orders)[number];

/** One moment of the robot that fetches the cup, seen from the side. */
export interface Moment {
  /** 0 is next to you, 1 is at the table. */
  at: 0 | 1;
  arm: 'up' | 'down';
  hand: 'open' | 'closed';
  cup: 'table' | 'hand' | 'floor' | 'none';
}
export const begin: Moment = { at: 0, arm: 'up', hand: 'open', cup: 'table' };

export type Ending =
  /** The cup is with you. */
  | 'cup'
  /** It came back with a closed, empty hand. */
  | 'air'
  /** It came back and never tried to hold anything. */
  | 'open'
  /** It never came back. */
  | 'away'
  /** It never left. */
  | 'home'
  /** It pushed the cup off the table. */
  | 'knocked';

/** The robot after one order. It does exactly that and nothing else. */
export function obey(now: Moment, order: Order): Moment {
  switch (order) {
    case 'drive':
      // A low arm sweeps the cup off the table on its way in.
      return { ...now, at: 1, cup: now.at === 0 && now.arm === 'down' && now.cup === 'table' ? 'floor' : now.cup };
    case 'lower':
      return { ...now, arm: 'down' };
    case 'close':
      return { ...now, hand: 'closed', cup: now.at === 1 && now.arm === 'down' && now.hand === 'open' && now.cup === 'table' ? 'hand' : now.cup };
    case 'lift':
      return { ...now, arm: 'up' };
    case 'back':
      // Pulled away while it is still down, the cup catches the edge of the table and falls.
      return { ...now, at: 0, cup: now.at === 1 && now.arm === 'down' && now.cup === 'hand' ? 'floor' : now.cup };
  }
}
/** Every moment of a list of orders, the first one included. */
export const obeyAll = (list: readonly Order[]): Moment[] => list.reduce<Moment[]>((all, order) => [...all, obey(all.at(-1)!, order)], [begin]);

export function ending(moments: readonly Moment[]): Ending {
  const last = moments.at(-1)!;
  if (last.cup === 'floor') return 'knocked';
  if (last.at === 1) return 'away';
  if (last.cup === 'hand') return 'cup';
  if (!moments.some((m) => m.at === 1)) return 'home';
  return last.hand === 'closed' ? 'air' : 'open';
}

/* ---------------------------------------------------------------- cutting a task */

export interface Piece {
  text: string;
  /** What it falls into. A piece without parts is small enough. */
  parts?: string[];
  /** For a small piece: the one thing that does it. */
  by?: string;
}
export const task = 'bring';
export const pieces: Record<string, Piece> = {
  bring: { text: 'Bring me the cup', parts: ['go', 'pick', 'return'] },
  go: { text: 'Go to the table', parts: ['there', 'wall', 'forward', 'turn'] },
  there: { text: 'Am I at the table?', by: 'One question for the eye' },
  wall: { text: 'Is there a wall ahead?', by: 'One question for the distance sensor' },
  forward: { text: 'Go one step forward', by: 'One move of both wheels' },
  turn: { text: 'Turn', by: 'One move of both wheels, in opposite directions' },
  pick: { text: 'Pick up the cup', parts: ['lower', 'close', 'lift'] },
  lower: { text: 'Lower the arm', by: 'One move of the arm motor' },
  close: { text: 'Close the hand', by: 'One move of the hand motor' },
  lift: { text: 'Lift the arm', by: 'One move of the arm motor' },
  return: { text: 'Come back', parts: ['around', 'again'] },
  around: { text: 'Turn around', by: 'One move of both wheels' },
  again: { text: 'Go to the sofa', by: 'You have already solved this one. It is "Go to the table" with another goal, so use the same steps again' },
};
export const tooBig = (id: string): boolean => !!pieces[id]!.parts;
/** The plan with one piece replaced by its parts, in the same place. */
export const cut = (plan: readonly string[], id: string): string[] => plan.flatMap((p) => (p === id ? (pieces[p]!.parts ?? [p]) : [p]));
/** Pieces that have to be cut before everything is small. */
export const cutsNeeded = Object.keys(pieces).filter(tooBig).length;

/* ---------------------------------------------------------------- a flowchart that drives */

export type Question = 'wall' | 'right' | 'left';
export type Action = 'forward' | 'turnRight' | 'turnLeft';
/** The parts of the chart that the reader chooses. The first question, "at the table?", is always there. */
export interface Chart {
  first: Question;
  /** When the answer to the first question is no. */
  ifNo: Action;
  /** Asked when the first answer is yes. */
  second: Question | 'none';
  /** When the answer to the second question is yes. */
  ifYes: Action;
  /** When it is no, or when there is no second question. */
  otherwise: Action;
}
/** The shapes of the chart, which light up while it runs. */
export type Shape = 'table' | 'stop' | keyof Chart;

/** 0 looks right, then clockwise: down, left, up. */
export type Heading = 0 | 1 | 2 | 3;
export interface Spot {
  x: number;
  y: number;
  heading: Heading;
}
export interface Maze {
  w: number;
  h: number;
  start: Spot;
  table: { x: number; y: number };
  wall: (x: number, y: number) => boolean;
}
/** Reads a room: # is a wall, T the table, and one of > v < ^ the robot and where it looks. */
export function readMaze(rows: readonly string[]): Maze {
  const find = (signs: string) => {
    for (const [y, row] of rows.entries()) for (const [x, sign] of [...row].entries()) if (signs.includes(sign)) return { x, y, sign };
    throw new Error(`No ${signs} in the room`);
  };
  const robot = find('>v<^');
  const { x, y } = find('T');
  return {
    w: rows[0]!.length,
    h: rows.length,
    start: { x: robot.x, y: robot.y, heading: '>v<^'.indexOf(robot.sign) as Heading },
    table: { x, y },
    wall: (px, py) => (rows[py]?.[px] ?? '#') === '#',
  };
}
export const mazes = {
  right: readMaze(['#######', '#>...##', '####.##', '####T##', '#######']),
  left: readMaze(['#######', '####T##', '####.##', '#>...##', '#######']),
  zigzag: readMaze(['#######', '###..T#', '###.###', '#>..###', '#######']),
  deadEnd: readMaze(['#######', '#T....#', '#####.#', '#<....#', '#######']),
} as const;
export type MazeName = keyof typeof mazes;

const turned = (h: Heading, by: number): Heading => ((h + by + 4) % 4) as Heading;
const ahead = ({ x, y, heading }: Spot): { x: number; y: number } => ({ x: x + [1, 0, -1, 0][heading]!, y: y + [0, 1, 0, -1][heading]! });
/** The square that a question looks at. */
export const looksAt = (at: Spot, q: Question): { x: number; y: number } => ahead({ ...at, heading: turned(at.heading, q === 'wall' ? 0 : q === 'right' ? 1 : -1) });
export function answer(maze: Maze, at: Spot, q: Question): boolean {
  const { x, y } = looksAt(at, q);
  return q === 'wall' ? maze.wall(x, y) : !maze.wall(x, y);
}

export interface Round {
  /** The shapes it passes on its way through the chart, in order. */
  path: Shape[];
  /** Where it is after this round. */
  to: Spot;
  end?: 'table' | 'bumped';
}
/** Once from the top of the chart to its bottom. */
export function round(maze: Maze, at: Spot, chart: Chart): Round {
  if (at.x === maze.table.x && at.y === maze.table.y) return { path: ['table', 'stop'], to: at, end: 'table' };
  const path: Shape[] = ['table', 'first'];
  let shape: 'ifNo' | 'ifYes' | 'otherwise' = 'ifNo';
  if (answer(maze, at, chart.first)) {
    shape = 'otherwise';
    if (chart.second !== 'none') {
      path.push('second');
      if (answer(maze, at, chart.second)) shape = 'ifYes';
    }
  }
  path.push(shape);
  const action = chart[shape];
  if (action !== 'forward') return { path, to: { ...at, heading: turned(at.heading, action === 'turnRight' ? 1 : -1) } };
  const next = ahead(at);
  return maze.wall(next.x, next.y) ? { path, to: at, end: 'bumped' } : { path, to: { ...at, ...next } };
}

export interface Run {
  rounds: Round[];
  /** `lost`: it is back in a place where it has been, looking the same way, so it will go round for ever. */
  end: 'table' | 'bumped' | 'lost';
}
export function run(maze: Maze, chart: Chart): Run {
  const been = new Set<string>();
  const rounds: Round[] = [];
  for (let at = maze.start; ; at = rounds.at(-1)!.to) {
    const key = `${at.x},${at.y},${at.heading}`;
    if (been.has(key)) return { rounds, end: 'lost' };
    been.add(key);
    const next = round(maze, at, chart);
    rounds.push(next);
    if (next.end) return { rounds, end: next.end };
  }
}

const asked: Record<Question, string> = { wall: 'wallAhead()', right: 'rightIsFree()', left: 'leftIsFree()' };
const done: Record<Action, string> = { forward: 'goForward();', turnRight: 'turnRight();', turnLeft: 'turnLeft();' };
/** The same chart as a program. Each line names the shape that it came from. */
export function program(chart: Chart): { shape?: Shape; code: string }[] {
  const yes =
    chart.second === 'none'
      ? [{ shape: 'otherwise' as const, code: `    ${done[chart.otherwise]}` }]
      : [
          { shape: 'second' as const, code: `    if (${asked[chart.second]}) {` },
          { shape: 'ifYes' as const, code: `      ${done[chart.ifYes]}` },
          { code: '    } else {' },
          { shape: 'otherwise' as const, code: `      ${done[chart.otherwise]}` },
          { code: '    }' },
        ];
  return [
    { shape: 'table', code: 'while (!atTable()) {' },
    { shape: 'first', code: `  if (${asked[chart.first]}) {` },
    ...yes,
    { code: '  } else {' },
    { shape: 'ifNo', code: `    ${done[chart.ifNo]}` },
    { code: '  }' },
    { code: '}' },
    { shape: 'stop', code: 'stop();' },
  ];
}

/* ---------------------------------------------------------------- did it work? */

/** What the plan does after it lifts the arm. */
export type Care = 'trust' | 'again' | 'three';
export type Surprise = 'nothing' | 'slips' | 'empty';
export interface Fetch {
  moments: Moment[];
  /** Before which moments the robot asks "do I have it?", with the answer. */
  asks: Map<number, boolean>;
  tries: number;
  /** `told`: no cup, but it came back and said so. `stuck`: it would try for ever. */
  end: 'cup' | 'air' | 'told' | 'stuck';
}
/** How often a robot that never gives up is shown trying. */
const patience = 6;
export function fetch(care: Care, surprise: Surprise): Fetch {
  const moments: Moment[] = [{ ...begin, cup: surprise === 'empty' ? 'none' : 'table' }];
  const asks: Fetch['asks'] = new Map();
  const add = (over: Partial<Moment>) => moments.push({ ...moments.at(-1)!, ...over });
  const go = (order: Order) => moments.push(obey(moments.at(-1)!, order));
  go('drive');
  for (let tries = 1; ; tries++) {
    go('lower');
    go('close');
    go('lift');
    // The first time, the cup slides out of its hand and back onto the table.
    if (surprise === 'slips' && tries === 1) add({ cup: 'table' });
    const has = moments.at(-1)!.cup === 'hand';
    if (care !== 'trust') asks.set(moments.length, has);
    const enough = has || care === 'trust' || (care === 'three' && tries === 3);
    if (enough) {
      go('back');
      return { moments, asks, tries, end: has ? 'cup' : care === 'trust' ? 'air' : 'told' };
    }
    if (tries === patience) return { moments, asks, tries, end: 'stuck' };
    add({ hand: 'open' });
  }
}
