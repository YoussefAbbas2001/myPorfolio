/** Checks on the menus and the book covers, so a rename or a bad image fails before it's published. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { iconSet } from '../../src/config/icon-set.ts';

const root = new URL('../../', import.meta.url).pathname;
const read = (path: string) => readFileSync(join(root, path), 'utf8');

interface Link {
  label: string;
  href: string;
  icon?: string;
  description?: string;
  collection?: string;
  section?: string;
}
const items: (Link | { label: string; children: Link[] })[] = JSON.parse(read('src/data/navigation.json')).items;
const links = items.flatMap((i) => ('children' in i ? i.children : [i]));

test('every menu link leads to a page that exists', () => {
  for (const { href } of links) {
    const path = href === '/' ? '' : href;
    assert.ok(existsSync(join(root, `src/pages${path}/index.astro`)) || existsSync(join(root, `src/pages${path}.astro`)), `No page for ${href}`);
  }
});

test('every section is reachable from the menu', () => {
  for (const href of ['/about', '/projects', '/publications', '/labs', '/articles', '/books', '/courses', '/papers', '/learn/egx']) assert.equal(links.filter((l) => l.href === href).length, 1, `${href} should be in the menu once`);
});

test('the EGX courses share one menu entry under Investing', () => {
  const egx = links.filter((l) => l.href.startsWith('/learn/egx'));
  assert.deepEqual(egx.map((l) => [l.href, l.section]), [['/learn/egx', 'Investing']]);
});

test('every dropdown link has a description, a known icon and a real collection', () => {
  const dropdownLinks = items.flatMap((i) => ('children' in i ? i.children : []));
  for (const c of dropdownLinks) {
    assert.ok(c.description, `${c.label} has no description`);
    assert.ok(c.icon && c.icon in iconSet, `${c.label} has an unknown icon "${c.icon}"`);
    if (c.collection) assert.match(read('src/content.config.ts'), new RegExp(`export const collections = .*\\b${c.collection}\\b`));
  }
});

test('every icon named in the data and offered in the admin exists', () => {
  const inData = ['navigation', 'skills', 'interests', 'experience', 'certificates'].flatMap((f) => [...read(`src/data/${f}.json`).matchAll(/"icon": "([^"]*)"/g)].map((m) => [m[1]!, `${f}.json`]));
  const inAdmin = [...read('public/admin/config.yml').matchAll(/label: Icon\b[\s\S]*?options: \[([^\]]+)\]/g)].flatMap((m) => m[1]!.split(', ').map((name) => [name, 'config.yml']));
  assert.ok(inData.length > 20 && inAdmin.length > 20);
  for (const [name, file] of [...inData, ...inAdmin]) assert.ok(name! in iconSet, `${file} names an unknown icon "${name}"`);
  // An icon in use but missing from the editor's list would be lost on the next save there.
  const offered = new Set(inAdmin.map(([name]) => name));
  for (const [name, file] of inData) if (file !== 'navigation.json') assert.ok(offered.has(name), `The admin doesn't offer "${name}", used in ${file}`);
});

test('book covers are local files with a credited source, and ISBN-13 check digits are right', () => {
  const dir = 'src/content/books';
  for (const slug of readdirSync(join(root, dir))) {
    const text = read(`${dir}/${slug}/index.mdx`);
    const field = (name: string) => text.match(new RegExp(`^${name}:\\s*['"]?([^'"\\n]+)`, 'm'))?.[1]?.trim();
    const cover = field('cover');
    if (cover?.startsWith('./')) {
      assert.ok(existsSync(join(root, dir, slug, cover)), `${slug}: ${cover} is missing`);
      assert.ok(field('coverSource'), `${slug}: say where the cover came from in coverSource`);
    }
    const isbn = field('isbn')?.replace(/-/g, '');
    if (isbn?.length === 13) {
      const sum = [...isbn].reduce((s, d, i) => s + Number(d) * (i % 2 ? 3 : 1), 0);
      assert.equal(sum % 10, 0, `${slug}: ISBN ${isbn} has a typo`);
    }
  }
});
