/** The plans behind the figures of /learn/robotics/breaking-down-a-problem. The text of that page promises these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as f from '../../src/lib/robotics/flowchart.ts';

const orderings = <T,>(list: readonly T[]): T[][] => (list.length < 2 ? [[...list]] : list.flatMap((x, i) => orderings([...list.slice(0, i), ...list.slice(i + 1)]).map((rest) => [x, ...rest])));
const endOf = (...list: f.Order[]) => f.ending(f.obeyAll(list));

test('of all the ways to order the five commands, exactly one brings the cup', () => {
  const good = orderings(f.orders).filter((list) => endOf(...list) === 'cup');
  assert.deepEqual(good, [['drive', 'lower', 'close', 'lift', 'back']]);
});

test('every wrong plan fails in its own way', () => {
  assert.equal(endOf('drive', 'close', 'lift', 'back'), 'air');
  assert.equal(endOf('drive', 'back'), 'open');
  assert.equal(endOf('drive', 'lower', 'close', 'lift'), 'away');
  assert.equal(endOf('lower', 'drive'), 'knocked');
  assert.equal(endOf('drive', 'lower', 'close', 'back'), 'knocked');
  assert.equal(endOf('close'), 'home');
});

test('cutting every big piece ends with small ones only', () => {
  let plan = [f.task];
  let cuts = 0;
  for (let big = plan.find(f.tooBig); big; big = plan.find(f.tooBig)) {
    plan = f.cut(plan, big);
    cuts++;
  }
  assert.equal(cuts, f.cutsNeeded);
  assert.equal(cuts, 4);
  assert.equal(plan.length, 9);
  for (const id of plan) assert.ok(f.pieces[id]!.by, `${id} says what does it`);
});

const oneQuestion: f.Chart = { first: 'wall', ifNo: 'forward', second: 'none', ifYes: 'turnRight', otherwise: 'turnRight' };
const twoQuestions: f.Chart = { ...oneQuestion, second: 'right', otherwise: 'turnLeft' };
const names = Object.keys(f.mazes) as f.MazeName[];
const ends = (chart: f.Chart) => names.map((name) => f.run(f.mazes[name], chart).end);

test('one question gets through the first room and is lost in the second', () => {
  assert.deepEqual(ends(oneQuestion).slice(0, 2), ['table', 'lost']);
  assert.equal(f.run(f.mazes.right, { ...oneQuestion, otherwise: 'forward' }).end, 'bumped');
});

test('a second question gets through all four rooms, and no chart does it without one', () => {
  assert.deepEqual(ends(twoQuestions), ['table', 'table', 'table', 'table']);
  const questions = ['wall', 'right', 'left'] as const;
  const actions = ['forward', 'turnRight', 'turnLeft'] as const;
  for (const first of questions) for (const ifNo of actions) for (const otherwise of actions) {
    const chart: f.Chart = { first, ifNo, second: 'none', ifYes: 'forward', otherwise };
    assert.ok(ends(chart).some((end) => end !== 'table'), JSON.stringify(chart));
  }
});

test('a run lights up only shapes that exist, and the program has a line for each of them', () => {
  for (const chart of [oneQuestion, twoQuestions]) {
    const lines = new Set(f.program(chart).map((line) => line.shape));
    for (const { path } of f.run(f.mazes.deadEnd, chart).rounds) for (const shape of path) assert.ok(lines.has(shape), shape);
  }
});

test('checking saves the cup, and a limit saves the robot from trying for ever', () => {
  const end = (care: f.Care) => (['nothing', 'slips', 'empty'] as const).map((s) => f.fetch(care, s).end);
  assert.deepEqual(end('trust'), ['cup', 'air', 'air']);
  assert.deepEqual(end('again'), ['cup', 'cup', 'stuck']);
  assert.deepEqual(end('three'), ['cup', 'cup', 'told']);
  assert.equal(f.fetch('three', 'slips').tries, 2);
  assert.equal(f.fetch('three', 'empty').tries, 3);
});
