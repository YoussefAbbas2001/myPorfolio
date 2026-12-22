import assert from 'node:assert/strict';
import { test } from 'node:test';
import { withoutBlankFields } from '../../src/lib/content/blank-fields.ts';

test('fields the admin editor saves empty count as missing', () => {
  assert.deepEqual(
    withoutBlankFields({ title: 'T', started: '', rating: null, why: '  ', links: { website: '', publisher: 'https://x.y' } }),
    { title: 'T', links: { publisher: 'https://x.y' } },
  );
});

test('real values stay as they are', () => {
  const date = new Date('2026-12-22');
  const entry = { progress: 0, draft: false, tags: [], date, takeaways: [{ title: 'A', text: 'B' }] };
  assert.deepEqual(withoutBlankFields(entry), entry);
  assert.equal((withoutBlankFields(entry) as typeof entry).date, date);
});
