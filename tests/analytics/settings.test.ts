import { test } from 'node:test';
import assert from 'node:assert/strict';
import { goatcounterEndpoint } from '../../src/lib/analytics/settings.ts';

test('accepts the code, the address or the whole snippet', () => {
  const want = 'https://youssefabbas.goatcounter.com';
  assert.equal(goatcounterEndpoint('youssefabbas'), want);
  assert.equal(goatcounterEndpoint('https://youssefabbas.goatcounter.com/count'), want);
  assert.equal(goatcounterEndpoint('<script data-goatcounter="https://youssefabbas.goatcounter.com/count"\n    async src="//gc.zgo.at/count.js"></script>'), want);
});

test('empty or unreadable values turn analytics off, and a self-hosted address wins', () => {
  assert.equal(goatcounterEndpoint(''), null);
  assert.equal(goatcounterEndpoint('not a code!'), null);
  assert.equal(goatcounterEndpoint('abc', 'https://stats.example.com/count'), 'https://stats.example.com');
});
