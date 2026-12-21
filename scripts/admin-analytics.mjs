#!/usr/bin/env node
// Adds (or replaces) the read-only GoatCounter API key inside public/admin/credentials.json,
// so signing in at /admin also unlocks /admin/analytics on any browser.
//
//   npm run admin:analytics
//
// It asks for your admin username and password (to open the file), keeps the GitHub token as it is,
// and seals the file again with the new key. Commit the updated file afterwards.
// Get a key at https://<your-code>.goatcounter.com/user/api with only "Read statistics" ticked.
import { readFileSync, writeFileSync } from 'node:fs';
import { stdin, stdout } from 'node:process';
import { createInterface } from 'node:readline';
import { open, seal } from '../public/admin/vault.js';

const FILE = 'public/admin/credentials.json';

function ask(question, { hidden = false } = {}) {
  return new Promise((resolve) => {
    const rl = createInterface({ input: stdin, output: stdout, terminal: true });
    if (hidden) {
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

let vault;
try {
  vault = JSON.parse(readFileSync(FILE, 'utf8'));
} catch {
  console.error(`No ${FILE} yet. Run npm run admin:setup first.`);
  process.exit(1);
}

const username = await ask('Admin username: ');
const password = await ask('Admin password: ', { hidden: true });
console.log('Opening the credentials file...');
let payload;
try {
  payload = await open(vault, username, password);
} catch (e) {
  console.error(e.message);
  process.exit(1);
}

const key = await ask('GoatCounter API key (empty removes it): ', { hidden: true });
const { token, username: _name, ...rest } = payload;
if (key) rest.analytics = { token: key };
else delete rest.analytics;

console.log('Encrypting (takes a second)...');
writeFileSync(FILE, `${JSON.stringify(await seal(token, username, password, vault.iterations, rest), null, 2)}\n`);
console.log(`Saved ${FILE} ${key ? 'with' : 'without'} the analytics key. Commit and push it.`);
