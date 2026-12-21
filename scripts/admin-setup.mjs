#!/usr/bin/env node
// Sets up the admin login (username + password) for /admin.
//
//   npm run admin:setup
//
// It asks for a GitHub token that can edit this repo, a username and a password (and, optionally, a
// read-only GoatCounter API key for /admin/analytics), then writes public/admin/credentials.json:
// the tokens encrypted with your username and password.
// To add or change only the analytics key later, run: npm run admin:analytics
// Commit that file. Run this again any time to change the password or replace the token.
import { writeFileSync } from 'node:fs';
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline';
import { seal } from '../public/admin/vault.js';

const OUT = 'public/admin/credentials.json';

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: stdin, output: stdout, terminal: true });
    if (hidden) {
      // Print the question but echo nothing while typing.
      rl._writeToOutput = (text) => {
        if (text.includes(question)) stdout.write(question);
      };
    }
    rl.question(question, (answer) => {
      rl.close();
      if (hidden) stdout.write('\n');
      resolve(answer.trim());
    });
  });
}

console.log(`
Portfolio admin setup
---------------------
1. Create a GitHub token: https://github.com/settings/personal-access-tokens/new
   Repository access: Only select repositories -> myPorfolio
   Permissions: Contents -> Read and write
2. Paste it below, then choose your admin username and password.
`);

const token = await ask('GitHub token: ', { hidden: true });
if (!/^(github_pat_|ghp_)/.test(token)) {
  console.error('That does not look like a GitHub token (it should start with github_pat_ or ghp_).');
  process.exit(1);
}
const username = await ask('Admin username: ');
if (!username) {
  console.error('A username is required.');
  process.exit(1);
}
const password = await ask('Admin password (12+ characters): ', { hidden: true });
if (password.length < 12) {
  console.error('Use at least 12 characters. A few random words work well.');
  process.exit(1);
}
const again = await ask('Repeat the password: ', { hidden: true });
if (again !== password) {
  console.error('The passwords do not match.');
  process.exit(1);
}

const analyticsKey = await ask('GoatCounter API key for /admin/analytics (optional, press Enter to skip): ', { hidden: true });

console.log('Encrypting (takes a second)...');
const vault = await seal(token, username, password, undefined, analyticsKey ? { analytics: { token: analyticsKey } } : {});
writeFileSync(OUT, `${JSON.stringify(vault, null, 2)}\n`);
console.log(`
Saved ${OUT}. It holds only the encrypted token, never your password.
Commit and push it, then sign in at /admin with "${username}" and your password.`);
