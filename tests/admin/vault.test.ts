import { test } from 'node:test';
import assert from 'node:assert/strict';
import { open, seal } from '../../public/admin/vault.js';

// Few rounds keep the tests fast; the real file uses 600,000.
const ROUNDS = 1_000;
const TOKEN = 'github_pat_example_not_real';

test('the right username and password unlock the token', async () => {
  const vault = await seal(TOKEN, 'youssef', 'correct horse battery staple', ROUNDS);
  const out = await open(vault, 'youssef', 'correct horse battery staple');
  assert.equal(out.token, TOKEN);
  assert.equal(out.username, 'youssef');
});

test('the username is not case sensitive, the password is', async () => {
  const vault = await seal(TOKEN, 'Youssef', 'Secret-Password-1', ROUNDS);
  assert.equal((await open(vault, ' youssef ', 'Secret-Password-1')).token, TOKEN);
  await assert.rejects(open(vault, 'youssef', 'secret-password-1'), /Wrong username or password/);
});

test('a wrong username or password is rejected', async () => {
  const vault = await seal(TOKEN, 'youssef', 'right password', ROUNDS);
  await assert.rejects(open(vault, 'someone', 'right password'), /Wrong username or password/);
  await assert.rejects(open(vault, 'youssef', 'wrong password'), /Wrong username or password/);
});

test('the saved file never contains the token or the password', async () => {
  const vault = await seal(TOKEN, 'youssef', 'right password', ROUNDS);
  const text = JSON.stringify(vault);
  assert.ok(!text.includes(TOKEN));
  assert.ok(!text.includes('right password'));
  const again = await seal(TOKEN, 'youssef', 'right password', ROUNDS);
  assert.notEqual(again.data, vault.data, 'random salt and IV make every file different');
});

test('extra secrets, such as the analytics key, travel inside the encrypted payload', async () => {
  const vault = await seal(TOKEN, 'youssef', 'right password', ROUNDS, { analytics: { token: 'gc_read_only' } });
  assert.ok(!JSON.stringify(vault).includes('gc_read_only'));
  const out = await open(vault, 'youssef', 'right password');
  assert.equal(out.analytics.token, 'gc_read_only');
  assert.equal(out.token, TOKEN);
});
