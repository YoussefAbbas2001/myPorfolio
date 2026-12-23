import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { parityProblems, practiceProblems, type Practice } from '../../src/lib/egx/practice.ts';

const make = (over: Partial<Practice> = {}): Practice => ({
  words: [{ key: 'share', term: 'share', def: 'a piece' }],
  myths: [],
  checks: [{ id: 'a', q: '?', options: ['x', 'y'], correct: 1, why: '' }],
  sorts: [{ id: 'b', title: '', boxes: ['1', '2'], items: [{ text: 'i', box: 2, why: '' }] }],
  orders: [{ id: 'c', title: '', steps: ['1', '2', '3'] }],
  quiz: [{ q: '?', options: ['x', 'y', 'z'], correct: 3, why: '' }],
  ...over,
});

test('a good practice file has no problems, and matches itself', () => {
  assert.deepEqual(practiceProblems(make()), []);
  assert.deepEqual(parityProblems(make(), make()), []);
});

test('an answer or a box that does not exist is reported', () => {
  const quiz = [{ q: '?', options: ['x', 'y'], correct: 3, why: '' }];
  assert.match(practiceProblems(make({ quiz }))[0]!, /quiz question 1/);
  const sorts = [{ id: 'b', title: '', boxes: ['1', '2'], items: [{ text: 'i', box: 3, why: '' }] }];
  assert.match(practiceProblems(make({ sorts }))[0]!, /sort game "b"/);
});

test('repeated ids and word keys are reported', () => {
  const orders = [{ id: 'a', title: '', steps: ['1', '2', '3'] }];
  assert.match(practiceProblems(make({ orders }))[0]!, /"a" is used twice/);
  const w = { key: 'k', term: '', def: '' };
  assert.match(practiceProblems(make({ words: [w, w] }))[0]!, /"k" is used twice/);
});

test('languages with different right answers do not match', () => {
  const other = make({ quiz: [{ q: '؟', options: ['x', 'y', 'z'], correct: 1, why: '' }] });
  assert.match(parityProblems(make(), other)[0]!, /quiz/);
});

test('every chapter folder has its text and practice file in both languages', () => {
  const base = new URL('../../src/content/egx-guide/', import.meta.url);
  for (const slug of readdirSync(base)) {
    for (const file of ['index.en.mdx', 'index.ar.mdx', 'practice.en.yaml', 'practice.ar.yaml']) {
      assert.ok(existsSync(new URL(`${slug}/${file}`, base)), `${slug}/${file} is missing`);
    }
  }
});
