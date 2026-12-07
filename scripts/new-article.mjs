#!/usr/bin/env node
// Usage: npm run new:article "My article title"
import { existsSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const title = process.argv.slice(2).join(' ').trim();
if (!title) {
  console.error('Usage: npm run new:article "My article title"');
  process.exit(1);
}
const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const file = join('src', 'content', 'articles', `${slug}.mdx`);
if (existsSync(file)) {
  console.error(`Already exists: ${file}`);
  process.exit(1);
}
const today = new Date().toISOString().slice(0, 10);
writeFileSync(
  file,
  `---
title: ${JSON.stringify(title)}
description: One or two sentences that summarize the article (shown in lists and link previews).
date: ${today}
tags: []
draft: true
---

Start writing here. Set \`draft: false\` when it's ready to publish.
`,
);
console.log(`Created ${file}\nIt will be live at /articles/${slug} once draft is false.`);
