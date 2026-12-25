import assert from 'node:assert/strict';
import { test } from 'node:test';
import { byMainThenNewest } from '../../src/lib/content/work-order.ts';

const work = (id: string, main: boolean, date: string) => ({ id, data: { main, date: new Date(date) } });

test('main work comes first, even when other work is newer', () => {
  const list = [work('new-side', false, '2026-12-10'), work('old-main', true, '2023-06-15'), work('old-side', false, '2023-04-27'), work('new-main', true, '2026-12-01')];
  assert.deepEqual(list.sort(byMainThenNewest).map((w) => w.id), ['new-main', 'old-main', 'new-side', 'old-side']);
});
