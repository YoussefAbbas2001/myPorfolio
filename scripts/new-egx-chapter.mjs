#!/usr/bin/env node
// Creates an EGX course chapter: one folder with the text and the practice file, in English and Arabic.
// Usage: npm run new:chapter "Chapter title in English"
// It starts as a draft, so the site lists it as "coming soon" until you remove `draft: true`.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const base = join('src', 'content', 'egx-guide');
const title = process.argv.slice(2).join(' ').trim();
const slug = title.toLowerCase().replace(/[’']/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
if (!slug) {
  console.error('Usage: npm run new:chapter "Chapter title in English"');
  process.exit(1);
}
const dir = join(base, slug);
if (existsSync(dir)) {
  console.error(`Already exists: ${dir}`);
  process.exit(1);
}

const numbers = readdirSync(base).map((d) => Number(readFileSync(join(base, d, 'index.en.mdx'), 'utf8').match(/^chapter: (\d+)/m)?.[1] ?? 0));
const chapter = Math.max(0, ...numbers) + 1;
const today = new Date().toISOString().slice(0, 10);

const copy = {
  en: {
    title,
    summary: 'One line for the list of chapters.',
    description: 'Two sentences under the title: what the reader will understand by the end.',
    objective: 'What the reader will be able to do',
    body: `## Start with a small story

Something from everyday life that the reader already knows.

<Check id="first-check" />

<Callout type="analogy">
A comparison with something from the kitchen, the street or the market.
</Callout>

<Takeaways>
- The one thing to remember.
</Takeaways>

## Check yourself

<Quiz />

<GlossaryList />`,
    q: 'A question about what they just read?',
    options: ['The right answer', 'A wrong answer'],
    why: 'Why it is right, in one sentence.',
  },
  ar: {
    title: 'عنوان الفصل',
    summary: 'سطر واحد في ليستة الفصول.',
    description: 'جملتين تحت العنوان: القارئ هيفهم إيه في الآخر.',
    objective: 'القارئ هيقدر يعمل إيه',
    body: `## ابدأ بحكاية صغيرة

حاجة من الحياة اليومية القارئ عارفها أصلًا.

<Check id="first-check" />

<Callout type="analogy">
تشبيه بحاجة من المطبخ أو الشارع أو السوق.
</Callout>

<Takeaways>
- الحاجة الواحدة اللي لازم يفتكرها.
</Takeaways>

## اختبر نفسك

<Quiz />

<GlossaryList />`,
    q: 'سؤال على اللي لسه قاريه؟',
    options: ['الإجابة الصح', 'إجابة غلط'],
    why: 'ليه دي الصح، في جملة واحدة.',
  },
};

const text = (c) => `---
title: ${JSON.stringify(c.title)}
summary: ${c.summary}
description: '${c.description}'
part: 4 # 1 to 4, the names are in src/data/egx-course.json
chapter: ${chapter}
icon: book
minutes: 15
objectives:
  - ${c.objective}
# presenter: # when a friend explains this chapter
#   name: Their name
#   link: https://…
# videos:
#   - title: Video title
#     url: https://www.youtube.com/watch?v=…
updated: ${today}
draft: true
---

${c.body}
`;

const question = (c, pad) => [`q: ${c.q}`, 'options:', ...c.options.map((o) => `  - ${o}`), 'correct: 1 # counting from 1, the same in both languages', `why: ${c.why}`].join(`\n${pad}`);
const practice = (c) => `# Words, games and quizzes. The other language needs the same number of everything, in the same order.
words: []
checks:
  - id: first-check
    ${question(c, '    ')}
quiz:
  - ${question(c, '    ')}
`;

mkdirSync(dir);
for (const [lang, c] of Object.entries(copy)) {
  writeFileSync(join(dir, `index.${lang}.mdx`), text(c));
  writeFileSync(join(dir, `practice.${lang}.yaml`), practice(c));
}
console.log(`Created ${dir} as chapter ${chapter} (draft).`);
console.log(`Run npm run dev and open http://localhost:4321/learn/egx/en/${slug}/`);
