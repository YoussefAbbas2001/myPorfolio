import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chapterProblem, formatChapterList, parseChapterSpec, pluralize, readingProgress } from '../../src/lib/books/progress.ts';

test('reads ranges, lists and mixes, sorted and without duplicates', () => {
  assert.deepEqual(parseChapterSpec('1-4'), [1, 2, 3, 4]);
  assert.deepEqual(parseChapterSpec('3, 1-2, 2'), [1, 2, 3]);
  assert.deepEqual(parseChapterSpec(['1-3', 7, '9 – 10']), [1, 2, 3, 7, 9, 10]);
  assert.equal(parseChapterSpec(5), null); // a plain count
});

test('rejects specs it cannot read or that go past the last chapter', () => {
  assert.throws(() => parseChapterSpec('one'), /not a chapter/);
  assert.throws(() => parseChapterSpec('5-2'), /not a valid range/);
  assert.throws(() => parseChapterSpec('0'), /not a valid range/);
  assert.throws(() => parseChapterSpec('1-14', 13), /past the last chapter/);
  assert.throws(() => parseChapterSpec(14, 13), /14 chapters read/);
});

test('a range gives the percent and which chapters', () => {
  const p = readingProgress({ status: 'reading', chapters: 13, chaptersRead: '1-10' });
  assert.equal(p.percent, 77);
  assert.equal(p.read, 10);
  assert.equal(p.label, '10 of 13 chapters');
  assert.deepEqual(p.positions, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
});

test('a count works with any unit', () => {
  const p = readingProgress({ status: 'reading', chapters: 23, chaptersRead: 16, unit: 'pattern' });
  assert.equal(p.percent, 70);
  assert.equal(p.positions, null);
  assert.equal(p.label, '16 of 23 patterns');
  assert.equal(readingProgress({ status: 'reading', chapters: 9, chaptersReadCount: 3 }).percent, 33);
});

test('chapter titles set the total', () => {
  const p = readingProgress({ status: 'reading', chapterTitles: ['a', 'b', 'c', 'd'], chaptersRead: [2, 4] });
  assert.equal(p.total, 4);
  assert.equal(p.percent, 50);
});

test('falls back to percent, then to the status', () => {
  assert.equal(readingProgress({ status: 'reading', progress: 40 }).source, 'percent');
  assert.equal(readingProgress({ status: 'finished' }).percent, 100);
  assert.equal(readingProgress({ status: 'want' }).source, 'none');
  // An empty field from the editor doesn't count as chapter data.
  assert.equal(readingProgress({ status: 'reading', chapters: 10, chaptersRead: '', progress: 20 }).percent, 20);
});

test('explains bad chapter data', () => {
  assert.match(chapterProblem({ status: 'reading', chaptersRead: '1-3' })!, /Set "chapters"/);
  assert.match(chapterProblem({ status: 'reading', chapters: 3, chapterTitles: ['a'], chaptersRead: 1 })!, /lists 1/);
  assert.equal(chapterProblem({ status: 'reading', chapters: 3, chaptersRead: '1-3' }), null);
});

test('formats chapter lists and plurals', () => {
  assert.equal(formatChapterList([1, 2, 3, 7, 9, 10]), '1–3, 7, 9–10');
  assert.equal(pluralize('chapter'), 'chapters');
  assert.equal(pluralize('summary'), 'summaries');
  assert.equal(pluralize('box'), 'boxes');
});
