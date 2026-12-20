import { test } from 'node:test';
import assert from 'node:assert/strict';
import { daysBetween, formatPartialDate, normalizePartialDate, parsePartialDate, partialDateStart } from '../../src/utils/dates.ts';

test('accepts a year, a month or a day, from YAML numbers, dates and text', () => {
  assert.equal(normalizePartialDate(2022), '2022');
  assert.equal(normalizePartialDate('2022-05'), '2022-05');
  assert.equal(normalizePartialDate('2022-05-14'), '2022-05-14');
  assert.equal(normalizePartialDate(new Date('2022-05-14T00:00:00Z')), '2022-05-14');
});

test('rejects anything else', () => {
  for (const bad of ['22', '2022-13', '2022-02-30', 'May 2022', '', null, undefined, new Date('nope')]) {
    assert.equal(normalizePartialDate(bad), null, String(bad));
  }
  assert.equal(parsePartialDate('2024-02-29')?.day, 29); // leap year
  assert.equal(parsePartialDate('2023-02-29'), null);
});

test('formats each precision', () => {
  assert.equal(formatPartialDate('2022'), '2022');
  assert.equal(formatPartialDate('2022-05'), 'May 2022');
  assert.equal(formatPartialDate('2022-05-14'), 'May 14, 2022');
});

test('sorts by the start of the period', () => {
  assert.ok(partialDateStart('2022') < partialDateStart('2022-05'));
  assert.ok(partialDateStart('2022-05') < partialDateStart('2022-05-14'));
});

test('reading time only for full dates', () => {
  assert.equal(daysBetween('2022-05-01', '2022-05-01'), 1);
  assert.equal(daysBetween('2022-05-01', '2022-05-31'), 31);
  assert.equal(daysBetween('2022-05', '2022-06'), null);
  assert.equal(daysBetween('2022-06-01', '2022-05-01'), null);
});
