/**
 * Fitness functions: automated checks that keep the architecture rules from quietly eroding.
 * See docs/architecture.md, "Guarding the design".
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../../', import.meta.url).pathname;
const files = (dir: string, ext: RegExp): string[] =>
  readdirSync(join(root, dir)).flatMap((name) => {
    const path = join(dir, name);
    return statSync(join(root, path)).isDirectory() ? files(path, ext) : ext.test(name) ? [path] : [];
  });
const taxonomy = JSON.parse(readFileSync(join(root, 'src/data/taxonomy.json'), 'utf8'));
const profile = JSON.parse(readFileSync(join(root, 'src/data/profile.json'), 'utf8'));

test('the admin editor dropdowns match src/data/taxonomy.json', () => {
  execFileSync(process.execPath, [join(root, 'scripts/sync-admin-config.mjs'), '--check'], { stdio: 'pipe' });
});

test('every book topic sits on a shelf that exists, and every shelf has a group and colours', () => {
  for (const [key, topic] of Object.entries<{ shelf: string }>(taxonomy.bookTopics)) {
    assert.ok(taxonomy.bookShelves[topic.shelf], `Topic "${key}" points to a missing shelf "${topic.shelf}"`);
  }
  for (const [key, shelf] of Object.entries<{ group: string; palette: string[] }>(taxonomy.bookShelves)) {
    assert.ok(taxonomy.bookShelfGroups[shelf.group], `Shelf "${key}" has an unknown group "${shelf.group}"`);
    assert.ok(shelf.palette.length > 0 && shelf.palette.every((c) => /^#[0-9a-f]{6}$/i.test(c)), `Shelf "${key}" needs hex colours`);
  }
});

test("code never hard-codes the owner's name: it comes from src/data/profile.json", () => {
  const code = [...files('src/components', /\.(astro|ts)$/), ...files('src/layouts', /\.astro$/), ...files('src/pages', /\.(astro|ts)$/), ...files('src/lib', /\.ts$/), ...files('src/utils', /\.ts$/)]
    // The EGX guide is a separate product with its own copy.
    .filter((f) => !f.includes('/egx'));
  const needles = [profile.name, ...profile.name.split(' ')].filter((n: string) => n.length > 3);
  for (const file of code) {
    const text = readFileSync(join(root, file), 'utf8');
    for (const n of needles) assert.ok(!text.includes(n), `${file} contains "${n}". Read it from site/profile instead.`);
  }
});

test('text uses the width of the page: no fixed side column after it', () => {
  // The admin dashboards are left out: their grids are rows of numbers, not pages.
  const pages = [...files('src/pages', /\.astro$/).filter((f) => !f.includes('/admin/')), ...files('src/components', /(Page|ProjectDetail)\.astro$/), ...files('src/styles', /\.css$/)];
  // Splits "14rem minmax(0, 1fr)" into its columns, leaving the spaces inside brackets alone.
  const columns = (value: string) => value.trim().split(/\s+(?![^(]*\))/);
  const fixed = (column: string) => /^(clamp\(|var\(|[\d.]+(rem|px|ch)|minmax\((?!0\b))/.test(column);
  for (const file of pages) {
    const text = readFileSync(join(root, file), 'utf8');
    const layouts = [...[...text.matchAll(/grid-template-columns:([^;]+);/g)].map((m) => m[1]!), ...[...text.matchAll(/grid-cols-\[([^\]]+)\]/g)].map((m) => m[1]!.replaceAll('_', ' '))];
    for (const layout of layouts) {
      if (/repeat\(|subgrid/.test(layout)) continue;
      const list = columns(layout);
      if (list.length > 1) assert.ok(!fixed(list.at(-1)!), `${file} has a fixed column after the text: "${layout.trim()}". See docs/architecture.md, "Page layout".`);
    }
  }
});

test('every course uses the look in teaching.css and brings no letters of its own', () => {
  const courses = files('src/layouts', /\.astro$/).filter((f) => /data-course=/.test(readFileSync(join(root, f), 'utf8')));
  assert.ok(courses.length > 0, 'No course layout found');
  for (const file of courses) {
    const text = readFileSync(join(root, file), 'utf8');
    assert.match(text, /import '@\/styles\/teaching\.css'/, `${file} does not import teaching.css. See docs/adr/0021-one-look-for-teaching.md.`);
    assert.match(text, /<html[^>]*\sdata-teaching[\s>]/, `${file} needs data-teaching on <html>`);
    assert.doesNotMatch(text, /@fontsource/, `${file} loads letters of its own`);
  }
  for (const file of files('src/styles', /\.css$/).filter((f) => !f.endsWith('teaching.css'))) {
    assert.doesNotMatch(readFileSync(join(root, file), 'utf8'), /@fontsource/, `${file} loads letters of its own`);
  }
  for (const file of [...files('src/pages/labs', /\.astro$/), ...files('src/pages/articles', /\.astro$/)]) {
    assert.match(readFileSync(join(root, file), 'utf8'), /\steaching[\s>]/, `${file} should pass \`teaching\` to its layout`);
  }
});

test('pure logic in src/lib does not import Astro, so it runs in tests and the browser', () => {
  for (const file of files('src/lib', /\.ts$/)) {
    const text = readFileSync(join(root, file), 'utf8');
    assert.ok(!/from ['"]astro(:|\/|['"])/.test(text), `${file} imports Astro`);
    assert.ok(!/from ['"]@\/(components|pages|layouts)/.test(text), `${file} imports UI code`);
  }
});
