import { test } from 'node:test';
import assert from 'node:assert/strict';
import { eventPath, parseEventPath, slugPart, type LearnEvent } from '../../src/lib/learning/events.ts';

const samples: [LearnEvent, string][] = [
  [{ course: 'egx', unit: 'meet-the-egx', kind: 'read', percent: 50 }, 'learn/egx/meet-the-egx/read/50'],
  [{ course: 'egx', unit: 'meet-the-egx', kind: 'quiz', item: 'q3', outcome: 'right' }, 'learn/egx/meet-the-egx/quiz/q3/right'],
  [{ course: 'egx', unit: 'final-quiz', kind: 'quiz', item: 'meet-the-egx.q3', outcome: 'wrong' }, 'learn/egx/final-quiz/quiz/meet-the-egx.q3/wrong'],
  [{ course: 'robotics', unit: 'choosing-a-camera', kind: 'check', item: 'rolling-shutter', outcome: 'right' }, 'learn/robotics/choosing-a-camera/check/rolling-shutter/right'],
  [{ course: 'egx', unit: 'x', kind: 'game', item: 'sort-1', outcome: 'wrong' }, 'learn/egx/x/game/sort-1/wrong'],
  [{ course: 'egx', unit: 'x', kind: 'score', score: 4, total: 5 }, 'learn/egx/x/score/4-of-5'],
  [{ course: 'egx', unit: 'x', kind: 'start' }, 'learn/egx/x/start'],
  [{ course: 'egx', unit: 'x', kind: 'retry' }, 'learn/egx/x/retry'],
  [{ course: 'egx', unit: 'x', kind: 'done' }, 'learn/egx/x/done'],
  [{ course: 'egx', unit: 'x', kind: 'figure', item: 'price-lab' }, 'learn/egx/x/figure/price-lab'],
];

test('every event has a path, and the path reads back into the same event', () => {
  for (const [event, path] of samples) {
    assert.equal(eventPath(event), path);
    assert.deepEqual(parseEventPath(path), event);
    assert.deepEqual(parseEventPath(`/${path}`), event, 'a leading slash is fine');
  }
});

test('ids are made safe for a path', () => {
  assert.equal(slugPart('  Rolling Shutter vs Global!  '), 'rolling-shutter-vs-global');
  assert.equal(eventPath({ course: 'egx', unit: 'x', kind: 'figure', item: 'How a price is made' }), 'learn/egx/x/figure/how-a-price-is-made');
});

test('anything else is not an event', () => {
  for (const p of ['/learn/egx/en/meet-the-egx', 'learn/egx/x', 'learn/egx/x/read/60', 'learn/egx/x/quiz/q1/maybe', 'learn/egx/x/score/4of5', 'download-cv', 'learn/egx/x/done/extra']) {
    assert.equal(parseEventPath(p), null, p);
  }
});
