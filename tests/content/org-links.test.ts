import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { parse } from 'yaml';
import { findOrganization, linkOrganizations, mainPage, orgPages, type Organization } from '../../src/lib/content/org-links.ts';

const orgs: Organization[] = [
  { id: 'acme', names: ['Acme Oil & Gas', 'Acme'], website: 'https://acme.example', facebook: 'https://facebook.com/acme' },
  { id: 'team', names: ['Team X', 'فريق إكس'], linkedin: 'https://linkedin.com/company/team-x' },
  { id: 'penguin', names: ['Penguin'], website: 'https://penguin.example', fieldsOnly: true },
];
const a = (href: string, text: string) => `<a class="org-link" href="${href}" target="_blank" rel="noopener">${text}</a>`;
const acme = (text: string) => a('https://acme.example', text);
const once = (html: string) => linkOrganizations(`<main data-orgs="once">${html}</main>`, orgs).slice('<main data-orgs="once">'.length, -'</main>'.length);

test('the first mention is linked, in the longest form of the name', () => {
  assert.equal(once('<p>At Acme Oil &amp; Gas. Acme again.</p>'), `<p>At ${acme('Acme Oil &amp; Gas')}. Acme again.</p>`);
});

test('without a website, the name links to a social page', () => {
  assert.equal(once('<p>Team X</p>'), `<p>${a('https://linkedin.com/company/team-x', 'Team X')}</p>`);
});

test('Arabic names are linked, and parts of longer words are not', () => {
  assert.equal(once('<p>مع فريق إكس.</p>'), `<p>مع ${a('https://linkedin.com/company/team-x', 'فريق إكس')}.</p>`);
  assert.equal(once('<p>Acme2 and Acmeology</p>'), '<p>Acme2 and Acmeology</p>');
});

test('links, headings, buttons, code, scripts and attributes stay as they are', () => {
  for (const html of ['<a href="/x"><b>Acme</b></a>', '<h2>Acme</h2>', '<button>Acme</button>', '<code>Acme</code>', '<script>"Acme"</script>', '<img alt="Acme > Team X">', '<!-- Acme -->'])
    assert.equal(once(html), html);
});

test('nothing happens outside data-orgs or inside "off"', () => {
  assert.equal(linkOrganizations('<p>Acme</p>', orgs), '<p>Acme</p>');
  assert.equal(once('<div data-orgs="off"><p>Acme</p></div><p>Acme</p>'), `<div data-orgs="off"><p>Acme</p></div><p>${acme('Acme')}</p>`);
});

test('"each" links every mention, and names that are ordinary words', () => {
  assert.equal(once('<p>Penguin</p><p data-orgs="each">Acme, Acme, Penguin</p>'), `<p>Penguin</p><p data-orgs="each">${acme('Acme')}, ${acme('Acme')}, ${a('https://penguin.example', 'Penguin')}</p>`);
});

test('void tags and end tags left out do not confuse the nesting', () => {
  assert.equal(once('<h3>Hi<br></h3><ul><li>One<li>Two</ul><p>Acme</p>'), `<h3>Hi<br></h3><ul><li>One<li>Two</ul><p>${acme('Acme')}</p>`);
});

const root = new URL('../../', import.meta.url);
const json = (path: string) => JSON.parse(readFileSync(new URL(path, root), 'utf8'));
const list: { items: Organization[]; withoutPage: string[] } = json('src/data/organizations.json');

test('every organization has a name, a page, and a name of its own', () => {
  const names = list.items.flatMap((o) => o.names);
  assert.equal(new Set(names).size, names.length, 'Two organizations share a name');
  for (const org of list.items) {
    assert.ok(org.names.length > 0 && mainPage(org), `"${org.id}" needs a name and a page`);
    for (const page of orgPages) if (org[page]) assert.match(org[page], /^https:\/\//, `"${org.id}" ${page}`);
  }
});

test('every employer, school, issuer, course provider and publisher is in organizations.json', () => {
  const field = (collection: string, key: string) =>
    readdirSync(new URL(`src/content/${collection}`, root)).map((slug) => {
      const text = readFileSync(new URL(`src/content/${collection}/${slug}/index.mdx`, root), 'utf8');
      return parse(text.split(/^---$/m)[1]!)[key] as string | undefined;
    });
  const experience = json('src/data/experience.json');
  const certificates: { items: { issuer: string }[] }[] = json('src/data/certificates.json').groups;
  const used = [
    ...experience.items.map((e: { org: string }) => e.org),
    experience.education.school,
    ...certificates.flatMap((g) => g.items.map((c) => c.issuer)),
    ...field('courses', 'provider'),
    ...field('books', 'publisher'),
  ].flatMap((value: string | undefined) => value?.split(/ · | & (?=DeepLearning)/) ?? []);
  for (const name of used.filter(Boolean))
    assert.ok(findOrganization(list.items, name) || list.withoutPage.includes(name), `Add "${name}" to src/data/organizations.json with its official page, or to "withoutPage" if it has none`);
});
