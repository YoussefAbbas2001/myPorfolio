#!/usr/bin/env node
// Creates a new project, lab, article, book, course, paper or publication folder with a ready-to-edit index.mdx.
// Usage:
//   npm run new:project "My project title"
//   npm run new:lab "My lab or tutorial title"
//   npm run new:article "My article title"
//   npm run new:book "Book title"
//   npm run new:course "Course title"
//   npm run new:paper "Paper title"
//   npm run new:publication "Title of your own paper"
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const [kind, ...words] = process.argv.slice(2);
const title = words.join(' ').trim();
if (!['project', 'lab', 'article', 'book', 'course', 'paper', 'publication'].includes(kind) || !title) {
  console.error('Usage: npm run new:project "Title"  |  npm run new:lab "Title"  |  npm run new:article "Title"  |  npm run new:book "Title"  |  npm run new:course "Title"  |  npm run new:paper "Title"  |  npm run new:publication "Title"');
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
category: ai # ai | robotics | video | simulation | embedded | networking | finance | tools
stack: [Python]
role: What you did
type: Personal / Freelance / Competition / Company
period: ${new Date().getFullYear()}
date: ${today}
# cover: ./cover.webp            # put cover.webp in this folder (16:9 looks best)
# coverAlt: What the cover shows
featured: false
main: false                      # true lists it before the other projects and shows it on About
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
  lab: projectTemplate.replace('type: Personal / Freelance / Competition / Company', 'type: Workshop / Tutorial / Course notes').replace(/featured: false\nmain: false.*\n/, ''),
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
  book: `---
title: ${JSON.stringify(title)}
# subtitle: The subtitle on the cover
authors: [Author Name]
# published: ${new Date().getFullYear()}          # year this edition came out
# edition: 2nd edition
# publisher: Publisher
# pages: 300
# format: print            # print | ebook | audiobook | online
topic: architecture        # a key from bookTopics in src/data/taxonomy.json (it decides the shelf)
tags: []
status: reading            # reading | finished | reference | paused | want
started: ${today.slice(0, 7)}          # YYYY, YYYY-MM or YYYY-MM-DD
# finished: ${today}
# chapters: 12             # how many chapters the book has
# chaptersRead: 1-4        # which ones you've read: 1-4, or [1-3, 7, 9-11] for a reference book; or a count: 4
# unit: chapter            # what is counted: chapter, item, pattern, lesson…
# chapterTitles: []        # optional chapter names, shown as a chapter map on the book's page
# progress: 10             # percent read, only for books without chapter numbers
# rating: 4                # 1 to 5
# isbn: '9780000000000'     # then run: npm run book:cover <folder-name>
# cover: ./cover.webp      # the published cover; a drawn "Placeholder cover" is shown until then
# color: "#1d3a5c"         # background of the designed cover
brief: Two or three sentences about what the book covers (shown on the card and at the top of the page).
takeaways:
  - title: A lesson
    text: One or two sentences on what you learned and why it matters.
# why: Why you picked this book.
# audience: Who you'd recommend it to.
# related: [/projects/some-project]   # your projects, labs, articles or robotics topics connected to the book
links: {}
#   website: https://...
#   publisher: https://...
#   notes: https://github.com/...     # your code or notes from the book
draft: true
---

## My notes

Anything longer: chapter notes, quotes you wrote down, what you'd do differently.
`,
  course: `---
title: ${JSON.stringify(title)}
provider: Coursera         # platform, university or channel
instructors: []
# url: https://...
topic: ai                  # a key from bookTopics in src/data/taxonomy.json
status: watching           # watching | finished | paused | want
started: ${today.slice(0, 7)}          # YYYY, YYYY-MM or YYYY-MM-DD
# finished: ${today}
# lessons: 24              # how many lessons there are…
# lessonsWatched: 6        # …and how many you've watched
# unit: lesson             # lesson, lecture, week, module…
# rating: 4                # 1 to 5
brief: Two or three sentences about what the course covers.
takeaways: []              # - { title: A lesson, text: Why it matters. }
# certificate: /certificates/...
# notes: https://github.com/...
draft: true
---
`,
  paper: `---
title: ${JSON.stringify(title)}
authors: [Author Name]
year: ${new Date().getFullYear()}
# venue: NeurIPS
topic: ai                  # a key from bookTopics in src/data/taxonomy.json
status: read               # reading | read | want
read: ${today.slice(0, 7)}             # when you read it
# rating: 4                # 1 to 5
# cover: ./cover.webp      # a picture of the first page
brief: Two or three sentences about what the paper does.
# verdict: Your opinion in one sentence, shown on the card.
strengths: []
weaknesses: []
links: {}
#   paper: https://arxiv.org/abs/...
#   code: https://github.com/...
draft: true
---

## My review

What the idea is, what convinced you, what didn't, and where you would use it.
`,
  publication: `---
title: ${JSON.stringify(title)}
status: progress           # progress | submitted | accepted | published
authors: []                # in order, once your co-authors agree to be named
# affiliation: Department, University
# venue: Conference or journal      # needed once published
# published: ${today.slice(0, 7)}                # needed once published
topic: ai                  # a key from bookTopics in src/data/taxonomy.json
tags: []
brief: Two or three sentences about the research.
# abstract: The full abstract.
links: {}
#   paper: https://doi.org/...
#   preprint: https://arxiv.org/abs/...
draft: true
---
`,
};

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'index.mdx'), templates[kind]);
console.log(`Created ${dir}/index.mdx
Put its images in the same folder. It goes live at /${kind}s/${slug} once draft is false.`);
