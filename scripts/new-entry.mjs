#!/usr/bin/env node
// Creates a new project or article folder with a ready-to-edit index.mdx.
// Usage:
//   npm run new:project "My project title"
//   npm run new:lab "My lab or tutorial title"
//   npm run new:article "My article title"
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [kind, ...words] = process.argv.slice(2);
const title = words.join(' ').trim();
if (!['project', 'lab', 'article'].includes(kind) || !title) {
  console.error('Usage: npm run new:project "Title"  |  npm run new:lab "Title"  |  npm run new:article "Title"');
  process.exit(1);
}

const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const dir = join('src', 'content', `${kind}s`, slug);
if (existsSync(dir)) {
  console.error(`Already exists: ${dir}`);
  process.exit(1);
}
const today = new Date().toISOString().slice(0, 10);

const projectTemplate = `---
title: ${JSON.stringify(title)}
summary: One or two sentences shown on the project card (max 220 characters).
category: ai # ai | robotics | video | simulation | embedded | tools
stack: [Python]
role: What you did
type: Personal / Freelance / Competition / Company
period: ${new Date().getFullYear()}
date: ${today}
# cover: ./cover.webp            # put cover.webp in this folder (16:9 looks best)
# coverAlt: What the cover shows
featured: false
draft: true
links: {}
#   repo: https://github.com/...
#   demo: https://...
# video: https://www.youtube.com/watch?v=...   # shown at the top
# videos:                                      # shown in a Videos section
#   - title: Demo run
#     url: https://www.youtube.com/watch?v=...
# gallery:                                     # photos in this folder
#   - src: ./photo-1.webp
#     caption: What it shows
highlights:
  - A key result or feature
---

## Overview

What the project is and why it matters.

## What I built

- ...

## Results

- ...
`;

const templates = {
  project: projectTemplate,
  lab: projectTemplate.replace('type: Personal / Freelance / Competition / Company', 'type: Workshop / Tutorial / Course notes').replace('featured: false\n', ''),
  article: `---
title: ${JSON.stringify(title)}
description: One or two sentences that summarize the article (shown in lists and link previews).
date: ${today}
tags: []
draft: true
# cover: ./cover.webp
---

Start writing here. Put images in this folder and use them like this:

![What the image shows](./my-image.webp)

Set \`draft: false\` when it's ready to publish.
`,
};

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'index.mdx'), templates[kind]);
console.log(`Created ${dir}/index.mdx
Put its images in the same folder. It goes live at /${kind}s/${slug} once draft is false.`);
