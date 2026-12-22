#!/usr/bin/env node
// Copies the categories, book topics and statuses from src/data/taxonomy.json into the admin editor's
// dropdowns in public/admin/config.yml, so the two can never disagree.
//
//   npm run admin:sync          rewrite the generated blocks
//   npm run admin:sync -- --check   exit 1 if they are out of date (used by the tests)
//
// The blocks sit between "# @generated <name>" and "# @end generated" comments. Edit taxonomy.json, never the block.
import { readFileSync, writeFileSync } from 'node:fs';

const CONFIG = new URL('../public/admin/config.yml', import.meta.url);
const taxonomy = JSON.parse(readFileSync(new URL('../src/data/taxonomy.json', import.meta.url), 'utf8'));

const yamlString = (s) => (/^[\w &+().-]+$/.test(s) && !/^\s|\s$/.test(s) ? s : JSON.stringify(s));
const sources = {
  projectCategories: Object.entries(taxonomy.projectCategories).map(([value, label]) => ({ value, label })),
  bookStatuses: Object.entries(taxonomy.bookStatuses).map(([value, label]) => ({ value, label })),
  courseStatuses: Object.entries(taxonomy.courseStatuses).map(([value, label]) => ({ value, label })),
  paperStatuses: Object.entries(taxonomy.paperStatuses).map(([value, label]) => ({ value, label })),
  publicationStatuses: Object.entries(taxonomy.publicationStatuses).map(([value, label]) => ({ value, label })),
  bookTopics: Object.entries(taxonomy.bookTopics).map(([value, t]) => ({
    value,
    label: `${taxonomy.bookShelves[t.shelf]?.label ?? t.shelf} › ${t.label}`,
  })),
};

export function generate(text) {
  return text.replace(/^(\s*)# @generated (\w+)([^\n]*)\n[\s\S]*?^\s*# @end generated$/gm, (_m, indent, name, rest) => {
    const options = sources[name];
    if (!options) throw new Error(`Unknown generated block "${name}" in config.yml`);
    const lines = options.map((o) => `${indent}  - { label: ${yamlString(o.label)}, value: ${o.value} }`);
    return [`${indent}# @generated ${name}${rest}`, `${indent}options:`, ...lines, `${indent}# @end generated`].join('\n');
  });
}

const current = readFileSync(CONFIG, 'utf8');
const next = generate(current);
if (process.argv.includes('--check')) {
  if (next !== current) {
    console.error('public/admin/config.yml is out of date with src/data/taxonomy.json. Run: npm run admin:sync');
    process.exit(1);
  }
  console.log('Admin config is in sync with the taxonomy.');
} else {
  writeFileSync(CONFIG, next);
  console.log(next === current ? 'Admin config was already in sync.' : 'Updated public/admin/config.yml from src/data/taxonomy.json.');
}
