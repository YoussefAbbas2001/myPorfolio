import { test } from 'node:test';
import assert from 'node:assert/strict';
import { cairoClock, sessionStatus } from '../../src/lib/egx/market-hours.ts';

// December: Cairo is UTC+2. July: Egypt's summer time, UTC+3.

test('reads Cairo time, including summer time', () => {
  const winter = cairoClock(new Date('2026-12-20T08:00:00Z'));
  assert.deepEqual([winter.weekday, winter.hour, winter.minute], [0, 10, 0]); // Sunday 10:00
  const summer = cairoClock(new Date('2026-07-12T08:00:00Z'));
  assert.deepEqual([summer.weekday, summer.hour], [0, 11]); // Sunday 11:00
});

test('open during the Sunday session', () => {
  const s = sessionStatus(new Date('2026-12-20T09:00:00Z')); // Sun 11:00 Cairo
  assert.equal(s.open, true);
  assert.equal(s.minutesUntilChange, 210); // closes at 14:30
});

test('closed before the open on a trading day', () => {
  const s = sessionStatus(new Date('2026-12-21T06:30:00Z')); // Mon 08:30 Cairo
  assert.equal(s.open, false);
  assert.equal(s.minutesUntilChange, 90);
});

test('the session ends at 14:30', () => {
  assert.equal(sessionStatus(new Date('2026-12-20T12:29:00Z')).open, true); // 14:29
  assert.equal(sessionStatus(new Date('2026-12-20T12:30:00Z')).open, false); // 14:30
});

test('after Thursday close the next open is Sunday 10:00', () => {
  const s = sessionStatus(new Date('2026-12-24T13:00:00Z')); // Thu 15:00 Cairo
  assert.equal(s.open, false);
  // Thu 15:00 -> Sun 10:00 = 9 h + Fri + Sat + 10 h = 67 h
  assert.equal(s.minutesUntilChange, 67 * 60);
});

test('closed on Friday and Saturday', () => {
  assert.equal(sessionStatus(new Date('2026-12-25T09:00:00Z')).open, false); // Fri 11:00
  assert.equal(sessionStatus(new Date('2026-12-26T09:00:00Z')).open, false); // Sat 11:00
});
