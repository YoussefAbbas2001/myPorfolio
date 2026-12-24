/** The robot behind the figures of /learn/robotics/anatomy-of-a-robot. The text of that page promises these results. */
import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as a from '../../src/lib/robotics/anatomy.ts';

test('a push of 60% has the shapes that the text names', () => {
  const c = a.command(0.6);
  assert.equal(c.number, 153);
  assert.equal(c.bits, '10011001');
  assert.equal(Math.round(c.motorRpm), 7200);
  assert.equal(Math.round(c.wheelRpm), 150);
  assert.ok(Math.abs(c.speed - 0.51) < 0.005);
});

test('a push stays between nothing and everything, and a tiny one does not turn the motor', () => {
  assert.equal(a.command(-1).number, 0);
  assert.equal(a.command(2).number, 255);
  assert.equal(a.command(0.1).speed, 0);
  assert.ok(a.command(0.1).number > 0);
});

test('a motor always asks for more than a pin can give, and a blocked one for more than the driver can', () => {
  assert.equal(a.asks(0) / a.limit.pin, 8);
  assert.equal(a.asks(1) / a.limit.pin, 75);
  assert.ok(a.asks(0.5) < a.limit.driver);
  assert.ok(a.asks(1) > a.limit.driver);
});

test('all five tests together always find the one broken part', () => {
  for (const f of a.faults) assert.deepEqual(a.suspects(f, a.tests), [f]);
});

test('starting in the middle finds every fault in three tests or fewer', () => {
  const search = (fault: a.Fault): number => {
    const done: a.Test[] = ['out'];
    while (a.suspects(fault, done).length > 1) {
      // Take the test that splits what is left most evenly.
      const left = a.suspects(fault, done);
      const uneven = (t: a.Test) => Math.abs(left.filter((f) => a.passes(f, t)).length - left.length / 2);
      done.push(a.tests.filter((t) => !done.includes(t)).sort((x, y) => uneven(x) - uneven(y))[0]!);
    }
    return done.length;
  };
  for (const f of a.faults) assert.ok(search(f) <= 3, f);
});

test('a wrong guess is ruled out by a test, and a right one never is', () => {
  assert.equal(a.contradiction('wire', 'radio', ['out']), 'out');
  assert.equal(a.contradiction('wire', 'gears', ['out']), undefined);
  for (const f of a.faults) assert.equal(a.contradiction(f, f, a.tests), undefined);
});
