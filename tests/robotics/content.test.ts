import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'yaml';
import { practiceProblems, type Practice } from '../../src/lib/robotics/practice.ts';
import { robotParts } from '../../src/lib/robotics/outline.ts';

const base = new URL('../../src/content/robotics/', import.meta.url);
const read = (path: string) => readFileSync(new URL(path, base), 'utf8');
const topics = readdirSync(new URL('topics/', base));
const practiceOf = (slug: string): Practice => ({ checks: [], quiz: [], ...parse(read(`topics/${slug}/practice.yaml`)) });

test('a wrong answer number and a repeated id are reported', () => {
  const q = { id: 'a', q: '?', options: ['x', 'y'], correct: 3, why: '' };
  assert.match(practiceProblems({ checks: [q], quiz: [] })[0]!, /"correct" is 3/);
  assert.match(practiceProblems({ checks: [{ ...q, correct: 1 }], quiz: [{ ...q, correct: 2 }] })[0]!, /"a" is used twice/);
});

for (const slug of topics) {
  test(`${slug}: every question, picture and figure in the text exists, and none is forgotten`, () => {
    const text = read(`topics/${slug}/index.mdx`);
    const front = parse(text.split('---')[1]!) as { images?: { key: string; src: string; trainingRobot?: boolean }[] };
    const practice = practiceOf(slug);
    assert.deepEqual(practiceProblems(practice), []);
    assert.ok(practice.quiz.length > 0, 'the quiz is empty');

    const shown = [...text.matchAll(/<Check id="([^"]+)"/g)].map((m) => m[1]!).sort();
    assert.deepEqual(shown, practice.checks.map((c) => c.id).sort());

    // What is left when the training team's robots are hidden (src/data/robotics-guide.json).
    const without = text.split(/^---$/m).slice(2).join('---').replace(/<TrainingRobots>[\s\S]*?<\/TrainingRobots>/g, '');
    assert.doesNotMatch(without, /mark1/i, 'text about Mark1 belongs inside <TrainingRobots>');
    for (const { key, src, trainingRobot } of front.images ?? []) {
      assert.ok(existsSync(new URL(`topics/${slug}/${src}`, base)), `${src} is missing`);
      assert.ok(text.includes(`"${key}"`), `the picture "${key}" is never shown`);
      assert.equal(!without.includes(`"${key}"`), trainingRobot ?? false, `the picture "${key}" needs both trainingRobot and <TrainingRobots>, or neither`);
    }
    for (const m of text.matchAll(/<([A-Z]\w*Lab)\b/g)) {
      assert.ok(existsSync(new URL(`../../components/robotics/labs/${m[1]}.astro`, base)), `<${m[1]} /> does not exist`);
    }
  });
}

test('/admin offers exactly the robot parts that the code knows', () => {
  const config = parse(readFileSync(new URL('../../public/admin/config.yml', import.meta.url), 'utf8'));
  const modules = config.collection_groups.flatMap((g: { collections?: object[] }) => g.collections ?? []).find((c: { name: string }) => c.name === 'robotics-modules');
  const part = modules.fields.find((f: { name: string }) => f.name === 'part');
  assert.deepEqual(part.options.map((o: { value: string }) => o.value), [...robotParts]);
});

test('the picture of every card belongs to a topic, and no topic has two', () => {
  const pictures = readdirSync(new URL('thumbs/', base)).map((f) => f.replace(/\.\w+$/, ''));
  assert.ok(pictures.includes('_default'), 'a topic without a picture needs _default.svg');
  assert.equal(new Set(pictures).size, pictures.length, 'a topic has two pictures');
  const listed = readdirSync(new URL('modules/', base)).flatMap((f) => (parse(read(`modules/${f}`)) as { topics: { slug: string }[] }).topics.map((t) => t.slug));
  assert.deepEqual(pictures.filter((p) => p !== '_default' && !listed.includes(p)), []);
});
