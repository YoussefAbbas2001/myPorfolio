import { test } from 'node:test';
import assert from 'node:assert/strict';
import { matchesQuery, searchText } from '../../src/lib/books/search.ts';

const book = searchText(['Technical Analysis of the Financial Markets', 'John J. Murphy', undefined, 'Stock market & investing', 1999, 'The z-Transform', "Bayes' Theorem", 'Effective C++']);

test('finds words in any order, across title, author and shelf', () => {
  assert.ok(matchesQuery(book, 'murphy technical'));
  assert.ok(matchesQuery(book, '  INVESTING 1999 '));
  assert.ok(!matchesQuery(book, 'murphy python'));
});

test('ignores accents and punctuation, but keeps C++', () => {
  assert.ok(matchesQuery(searchText(['Henri Poincaré']), 'poincare'));
  assert.ok(matchesQuery(book, 'z transform'));
  assert.ok(matchesQuery(book, 'bayes theorem'));
  assert.ok(matchesQuery(book, 'c++'));
  assert.ok(!matchesQuery(searchText(['C How to Program']), 'c++'));
});

test('an empty query matches every book', () => {
  assert.ok(matchesQuery(book, ''));
  assert.ok(matchesQuery(book, ' - '));
});
