/** The admin editor (public/admin/config.yml) reaches every file with words in it, and what it writes stays valid. */
import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { parse } from 'yaml';
import { iconSet } from '../../src/config/icon-set.ts';
import { levels } from '../../src/lib/depth/outline.ts';
import { families, places, quantities, troubles } from '../../src/lib/robotics/sensors.ts';

const root = new URL('../../', import.meta.url).pathname;
const read = (path: string) => readFileSync(join(root, path), 'utf8');
const json = (name: string) => JSON.parse(read(`src/data/${name}.json`));

interface Field {
  name: string;
  widget?: string;
  include?: string;
  options?: (string | { value: string | number })[];
  fields?: Field[];
  field_groups?: { fields: Field[] }[];
}
interface File extends Field {
  file: string;
}
interface Collection extends Field {
  folder?: string;
  path?: string;
  extension?: string;
  files?: File[];
  companion_files?: { path: string; extension: string }[];
}
interface Config {
  fieldsets: Record<string, Field[]>;
  collection_groups: { name: string; label: string; collections?: Collection[]; singletons?: File[] }[];
}
const config = parse(read('public/admin/config.yml'), { maxAliasCount: -1 }) as Config;
const collections = config.collection_groups.flatMap((g) => g.collections ?? []);
const files = [...config.collection_groups.flatMap((g) => g.singletons ?? []), ...collections.flatMap((c) => c.files ?? [])];
const inside = (f: Field): Field[] => [...(f.fields ?? []), ...(f.field_groups ?? []).flatMap((g) => g.fields)].flatMap((x) => (x.include ? config.fieldsets[x.include]! : [x]));
/** The field at a path such as "sensors.where" in a file or collection. */
const field = (owner: Field, path: string): Field => path.split('.').reduce((at, name) => inside(at).find((f) => f.name === name)!, owner);
const values = (f: Field) => f.options!.map((o) => String(typeof o === 'object' ? o.value : o)).sort();
const file = (path: string) => files.find((f) => f.file === path)!;
const walk = (dir: string): string[] => readdirSync(join(root, dir)).flatMap((n) => (statSync(join(root, dir, n)).isDirectory() ? walk(join(dir, n)) : [join(dir, n)]));

/** Files that are made by a script or measured on a picture. Nobody edits them by hand. */
const notForEditing = ['src/data/egx-advanced-market.json', 'src/data/hero.json'];

test('every data and content file can be reached from the editor', () => {
  const patterns = collections.flatMap((c) =>
    c.folder ? [{ path: c.path ?? '{{slug}}', extension: c.extension! }, ...(c.companion_files ?? [])].map((f) => new RegExp(`^${c.folder}/${f.path.replace('{{slug}}', '[^/]+')}(\\.(en|ar))?\\.${f.extension}$`)) : [],
  );
  const all = [...walk('src/data'), ...walk('src/content')].filter((f) => /\.(json|mdx?|yaml)$/.test(f));
  const lost = all.filter((f) => !notForEditing.includes(f) && !files.some((x) => x.file === f) && !patterns.some((p) => p.test(f)));
  assert.deepEqual(lost, [], 'Add these to public/admin/config.yml');
  for (const f of files) assert.ok(existsSync(join(root, f.file)), `${f.file} does not exist`);
});

test('each course has one group, and no name is used twice', () => {
  for (const [group, folder] of [['teaching-egx', 'egx-'], ['teaching-robotics', 'robotics/']] as const) {
    const owners = config.collection_groups.filter((g) => g.collections?.some((c) => c.folder?.includes(`src/content/${folder}`)));
    assert.deepEqual(owners.map((g) => g.name), [group]);
  }
  for (const names of [collections.map((c) => c.name), config.collection_groups.flatMap((g) => g.singletons ?? []).map((f) => f.name)]) assert.equal(new Set(names).size, names.length);
});

test('every field in the data is in the editor, so nothing is invisible', () => {
  const missing = (data: unknown, owner: Field, at: string): string[] => {
    if (Array.isArray(data)) return data.flatMap((x) => (x && typeof x === 'object' ? missing(x, owner, at) : []));
    return Object.entries(data as object).flatMap(([key, value]) => {
      const f = inside(owner).find((x) => x.name === key);
      if (!f) return [`${at}.${key}`];
      return value && typeof value === 'object' && f.widget !== 'relation' && (f.fields || !Array.isArray(value)) ? missing(value, f, `${at}.${key}`) : [];
    });
  };
  for (const f of files.filter((x) => x.file.endsWith('.json'))) assert.deepEqual([...new Set(missing(JSON.parse(read(f.file)), f, f.file))], []);
});

test('the choices in the editor are the ones the code knows', () => {
  const depth = collections.find((c) => c.name === 'egx-depth')!;
  const taxonomy = json('taxonomy');
  assert.deepEqual(values(field(depth, 'module')), Object.keys(json('egx-advanced').modules).sort());
  assert.deepEqual(values(field(depth, 'maths')), Object.keys(json('egx-advanced').maths).sort());
  assert.deepEqual(values(field(depth, 'level')), Object.keys(levels).sort());
  for (const [name, key] of [['books', 'bookStatuses'], ['courses', 'courseStatuses'], ['papers', 'paperStatuses'], ['publications', 'publicationStatuses']] as const)
    assert.deepEqual(values(field(collections.find((c) => c.name === name)!, 'status')), Object.keys(taxonomy[key]).sort());
  const sensors = file('src/data/robotics-sensors.json');
  assert.deepEqual(values(field(sensors, 'sensors.family')), Object.keys(families).sort());
  assert.deepEqual(values(field(sensors, 'sensors.where')), Object.keys(places).sort());
  const can = inside(field(sensors, 'sensors.can')).map((f) => f.name);
  for (const k of Object.keys(quantities)) assert.ok(can.includes(k), k);
  for (const k of Object.keys(troubles)) assert.ok(values(field(sensors, 'sensors.stoppedBy')).includes(k), k);
  assert.deepEqual(values(config.fieldsets.icon![0]!), Object.keys(iconSet).sort());
});

test('categories, shelves and topics have keys of their own and an icon that exists', () => {
  const taxonomy = json('taxonomy');
  for (const list of ['projectCategories', 'bookShelves', 'bookTopics']) {
    const items = taxonomy[list] as { key: string; icon: string }[];
    assert.equal(new Set(items.map((i) => i.key)).size, items.length, `${list} uses a key twice`);
    for (const i of items) assert.ok(i.icon in iconSet, `${list}: "${i.key}" names an unknown icon "${i.icon}"`);
  }
});
