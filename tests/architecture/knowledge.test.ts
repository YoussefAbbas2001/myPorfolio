/** Checks on the Knowledge menu and the book covers, so a rename or a bad image fails before it's published. */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('../../', import.meta.url).pathname;
const read = (path: string) => readFileSync(join(root, path), 'utf8');

interface Link {
  label: string;
  href: string;
  icon?: string;
  description?: string;
  collection?: string;
}
const items: (Link | { label: string; children: Link[] })[] = JSON.parse(read('src/data/navigation.json')).items;
const links = items.flatMap((i) => ('children' in i ? i.children : [i]));

test('every menu link leads to a page that exists', () => {
  for (const { href } of links) {
    const path = href === '/' ? '' : href;
    assert.ok(existsSync(join(root, `src/pages${path}/index.astro`)) || existsSync(join(root, `src/pages${path}.astro`)), `No page for ${href}`);
  }
});

test('Knowledge holds labs, articles, books and the EGX guide, each with an icon and a description', () => {
  const group = items.find((i) => i.label === 'Knowledge');
  assert.ok(group && 'children' in group);
  for (const href of ['/labs', '/articles', '/books', '/learn/egx']) assert.ok(group.children.some((c) => c.href === href), `${href} is missing`);
  const icons = read('src/components/Icon.astro');
  for (const c of group.children) {
    assert.ok(c.description, `${c.label} has no description`);
    assert.ok(c.icon && new RegExp(`^  ${c.icon}:`, 'm').test(icons), `${c.label} has an unknown icon "${c.icon}"`);
    if (c.collection) assert.match(read('src/content.config.ts'), new RegExp(`export const collections = .*\\b${c.collection}\\b`));
  }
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
