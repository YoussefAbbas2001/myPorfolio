/** The chapters of "EGX, in depth": everything the text names exists, and nothing that was prepared is forgotten. */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'yaml';
import { directNeeds, isClose, outlineProblems, practiceProblems, readingTime, standsOn, stepOf, type Practice } from '../../src/lib/depth/outline.ts';

const root = new URL('../../src/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, root), 'utf8');
const course = JSON.parse(read('data/egx-advanced.json')) as Record<'modules' | 'evidence' | 'maths', Record<string, object>> & Record<'facts' | 'library', { key: string; asOf?: string; source?: string }[]>;
const [facts, library] = [course.facts, course.library].map((list) => list.map((x) => x.key)) as [string[], string[]];
const slugs = readdirSync(new URL('content/egx-advanced/', root), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name);
interface Front {
  title: string;
  module: string;
  number: number;
  needs?: string[];
  maths?: string[];
  words?: { key: string }[];
  sources: { ref: string }[];
}
const chapters = slugs.map((slug) => {
  const text = read(`content/egx-advanced/${slug}/index.mdx`);
  const [, head, ...body] = text.split(/^---$/m);
  return { slug, front: parse(head!) as Front, body: body.join('---'), practice: parse(read(`content/egx-advanced/${slug}/practice.yaml`)) as Practice };
});
const pages = [...chapters.map((c) => ({ name: c.slug, body: c.body })), ...['toolkit', 'checkpoint'].map((name) => ({ name, body: read(`content/egx-advanced/${name}.mdx`) }))];
const words = chapters.flatMap((c) => (c.front.words ?? []).map((w) => w.key));
const uses = (body: string, pattern: RegExp) => [...body.matchAll(pattern)].map((m) => m[1]!);

test('the chapters follow each other, and no chapter needs a later one', () => {
  assert.deepEqual(outlineProblems(chapters.map((c) => ({ slug: c.slug, title: c.front.title, module: c.front.module, number: c.front.number, needs: c.front.needs ?? [] })), Object.keys(course.modules)), []);
});

test('the map knows what a chapter stands on', () => {
  const list = [{ slug: 'a', needs: [] }, { slug: 'b', needs: ['a'] }, { slug: 'c', needs: ['a', 'b'] }, { slug: 'd', needs: ['a'] }];
  assert.deepEqual(standsOn('c', list), ['a', 'b']);
  assert.deepEqual(directNeeds(list[2]!, list), ['b']);
  assert.deepEqual(list.map((c) => stepOf(c.slug, list)), [0, 1, 2, 1]);
});

test('reading time and close guesses are said correctly at the edges', () => {
  assert.deepEqual([20, 55, 80, 89, 135, 800].map(readingTime), ['about 20 minutes', 'about an hour', 'about an hour', 'about an hour', 'about 2 hours', 'about 13 hours']);
  assert.ok(isClose(0.55, 0.5, 0.05), 'a guess on the edge counts as close');
  assert.ok(!isClose(0.56, 0.5, 0.05));
});

test('a wrong answer number, an unknown chapter and a repeated id are reported', () => {
  const q = { id: 'a', q: '?', options: ['x', 'y'], correct: 1, why: '' };
  assert.match(practiceProblems({ checks: [{ ...q, correct: 3 }], quiz: [] }, [])[0]!, /"correct" is 3/);
  assert.match(practiceProblems({ checks: [{ ...q, from: 'nowhere' }], quiz: [] }, ['here'])[0]!, /not a chapter/);
  assert.match(practiceProblems({ checks: [q], quiz: [q] }, [])[0]!, /used twice/);
});

test('every new word has one home', () => {
  assert.deepEqual(words.filter((w, i) => words.indexOf(w) !== i), []);
});

for (const { slug, front, body, practice } of chapters) {
  test(`${slug}: questions, sources and mathematics exist, and its own words are used`, () => {
    assert.deepEqual(practiceProblems(practice, slugs), []);
    assert.ok(practice.quiz.length >= 5, 'a chapter ends with at least five questions');
    assert.deepEqual(uses(body, /<Check id="([^"]+)"/g).sort(), practice.checks.map((c) => c.id).sort());
    for (const { ref } of front.sources) assert.ok(library.includes(ref), `the library has no "${ref}"`);
    for (const m of front.maths ?? []) assert.ok(m in course.maths, `no maths topic "${m}"`);
    for (const { key } of front.words ?? []) assert.ok(body.includes(`<T k="${key}">`), `the word "${key}" is never used`);
    assert.match(body, /<Box kind="egypt"/, 'every chapter has an Egyptian case');
    assert.match(body, /<Box kind="try"/, 'every chapter has something to try');
  });
}

for (const { name, body } of pages) {
  test(`${name}: every figure, word, fact and mark in the text exists`, () => {
    for (const lab of uses(body, /<([A-Z]\w*Lab)\b/g)) assert.ok(existsSync(new URL(`components/depth/labs/${lab}.astro`, root)), `<${lab} /> does not exist`);
    for (const k of uses(body, /<T k="([^"]+)"/g)) assert.ok(words.includes(k), `no chapter has the word "${k}"`);
    for (const k of uses(body, /<F k="([^"]+)"/g)) assert.ok(facts.includes(k), `no fact "${k}"`);
    for (const k of uses(body, /<Evidence k="([^"]+)"/g)) assert.ok(k in course.evidence, `no mark "${k}"`);
  });
}

test('every figure is used on some page and has a name of its own', () => {
  const files = readdirSync(new URL('components/depth/labs/', root)).map((f) => f.replace('.astro', ''));
  const used = new Set(pages.flatMap((p) => uses(p.body, /<([A-Z]\w*Lab)\b/g)));
  assert.deepEqual(files.filter((f) => !used.has(f)), []);
  const ids = files.map((f) => read(`components/depth/labs/${f}.astro`).match(/<Lab id="([^"]+)"/)![1]!);
  assert.equal(new Set(ids).size, ids.length);
  files.forEach((f, i) => assert.match(read(`components/depth/labs/${f}.astro`), new RegExp(`figure\\(\\s*'${ids[i]}'`), `${f} never draws "${ids[i]}"`));
});

test('the toolkit explains every topic of mathematics once', () => {
  assert.deepEqual(uses(read('content/egx-advanced/toolkit.mdx'), /<Topic k="([^"]+)"/g), Object.keys(course.maths));
  assert.deepEqual(practiceProblems(parse(read('content/egx-advanced/toolkit.yaml')) as Practice, slugs), []);
});

test('every fact carries its date and source', () => {
  for (const fact of course.facts) assert.ok(fact.asOf && fact.source, `"${fact.key}" has no date or no source`);
  for (const keys of [facts, library]) assert.equal(new Set(keys).size, keys.length, 'two entries share a key');
});
