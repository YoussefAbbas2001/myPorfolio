#!/usr/bin/env node
// Starts writing a topic of the robotics reference: creates its folder with the text and the questions.
// Usage: npm run new:topic <slug>                                a topic that a module already lists as planned
//        npm run new:topic <slug> -- <module> "Title of the topic"   a topic that no module lists yet
// The title, summary and videos move from the module file into the topic, so they live in one place.
// It starts as a draft: visible in npm run dev, and still "planned" on the live site.
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseDocument, stringify } from 'yaml';

const base = join('src', 'content', 'robotics');
const [slug, moduleSlug, ...words] = process.argv.slice(2);
const stop = (message) => {
  console.error(message);
  process.exit(1);
};
if (!slug || !/^[a-z0-9-]+$/.test(slug)) stop('Usage: npm run new:topic <slug>, for example pid-control');
const dir = join(base, 'topics', slug);
if (existsSync(dir)) stop(`Already exists: ${dir}`);

const files = readdirSync(join(base, 'modules')).filter((f) => f.endsWith('.yaml'));
if (files.includes(`${slug}.yaml`)) stop(`"${slug}" is the address of a module. Pick another one.`);
const modules = files.map((f) => ({ name: f.replace('.yaml', ''), path: join(base, 'modules', f), doc: parseDocument(readFileSync(join(base, 'modules', f), 'utf8')) }));

let home;
let planned;
for (const m of modules) {
  const topics = m.doc.get('topics');
  const i = topics.items.findIndex((t) => t.get('slug') === slug);
  if (i < 0) continue;
  home = m;
  planned = topics.items[i].toJSON();
  // The section stays: it is about the module, not about the topic.
  topics.items[i] = m.doc.createNode({ slug, ...(planned.section ? { section: planned.section } : {}) });
}
if (!home) {
  home = modules.find((m) => m.name === moduleSlug);
  if (!home || !words.length) {
    stop(`No module lists "${slug}". Add its module and title:\n  npm run new:topic ${slug} -- <module> "Title"\nModules: ${modules.map((m) => m.name).join(', ')}`);
  }
  planned = { title: words.join(' ') };
  // A module with sections needs one for every topic. Start in the last one, and move it by hand.
  const section = home.doc.toJSON().sections?.at(-1)?.id;
  home.doc.get('topics').add(home.doc.createNode({ slug, ...(section ? { section } : {}) }));
  if (section) console.log(`Put it in the section "${section}". To change that, edit ${home.path}`);
}

const front = {
  title: planned.title ?? slug,
  summary: planned.summary ?? 'One or two sentences: what this topic is about.',
  minutes: 10,
  updated: new Date().toISOString().slice(0, 10),
  goals: ['What the reader can do afterwards'],
  ...(planned.video ? { video: planned.video } : {}),
  ...(planned.videos?.length ? { videos: planned.videos } : {}),
  sources: [],
  draft: true,
};
const text = `---
${stringify(front, { lineWidth: 0 })}---

## Start with the problem

What goes wrong on a real robot without this?

<Check id="first-check" />

<Rule title="Remember">
The one thing to take away.
</Rule>
`;
const question = (id) => ({ id, q: 'A question about what they just read?', options: ['The right answer', 'A wrong answer'], correct: 1, why: 'Why it is right, in one sentence.' });

mkdirSync(dir, { recursive: true });
writeFileSync(join(dir, 'index.mdx'), text);
writeFileSync(join(dir, 'practice.yaml'), stringify({ checks: [question('first-check')], quiz: [question('first-question')] }, { lineWidth: 0 }));
writeFileSync(home.path, home.doc.toString({ lineWidth: 0 }));
console.log(`Created ${dir} in the module "${home.name}" (draft).`);
console.log(`Run npm run dev and open http://localhost:4321/learn/robotics/${slug}/`);
