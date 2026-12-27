#!/usr/bin/env node
// Starts a chapter of "EGX, in depth" as a draft: the text and its questions, in one folder.
// Usage: npm run new:depth "Chapter title"
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const base = join('src', 'content', 'egx-advanced');
const title = process.argv.slice(2).join(' ').trim();
const slug = title.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
if (!slug) {
  console.error('Usage: npm run new:depth "Chapter title"');
  process.exit(1);
}
const dir = join(base, slug);
if (existsSync(dir)) {
  console.error(`Already exists: ${dir}`);
  process.exit(1);
}
const folders = readdirSync(base, { withFileTypes: true }).filter((d) => d.isDirectory());
const numbers = folders.map((d) => Number(readFileSync(join(base, d.name, 'index.mdx'), 'utf8').match(/^number: (\d+)/m)?.[1] ?? 0));

mkdirSync(dir);
writeFileSync(
  join(dir, 'index.mdx'),
  `---
title: ${JSON.stringify(title)}
question: The puzzle that opens the chapter?
summary: One line for the list of chapters.
module: D
number: ${Math.max(0, ...numbers) + 1}
level: I
minutes: 50
goals:
  - What the reader will be able to do
  - A second thing
  - A third thing
needs: []
maths: []
words:
  - { key: example-word, term: Example, ar: مثال, def: 'What it means, in one sentence.' }
sources:
  - { ref: bodie, primary: true, why: 'Why it is worth opening.' }
updated: ${new Date().toISOString().slice(0, 10)}
draft: true
---

## The answer first

Solve the puzzle in plain words. Then derive it.

<Check id="first" />
`,
);
writeFileSync(
  join(dir, 'practice.yaml'),
  `checks:
  - { id: first, q: 'A question about what they just read?', options: ['The right answer', 'A wrong answer'], correct: 1, why: 'Why it is right, in one sentence.' }
quiz:
  - { id: q1, q: 'A question for the end?', options: ['A wrong answer', 'The right answer'], correct: 2, why: 'Why it is right, in one sentence.' }
`,
);
console.log(`Created ${dir}/ as a draft. See it at http://localhost:4321/learn/egx/advanced/${slug}/`);
