import { test } from 'node:test';
import assert from 'node:assert/strict';
import { articleSchema, breadcrumbSchema, graph, personSchema, profilePageSchema, webSiteSchema } from '../../src/lib/seo/schema.ts';

const home = 'https://example.com/';
const person = personSchema({
  home,
  name: 'Jane Doe',
  alternateNames: ['جين دو'],
  role: 'Engineer',
  description: 'An engineer.',
  image: `${home}jane.webp`,
  sameAs: ['https://github.com/jane', ''],
  location: 'Alexandria, Egypt',
  knowsAbout: [],
});

test('every node points to the same person', () => {
  const id = person['@id'];
  assert.deepEqual(webSiteSchema({ home, name: 'Jane Doe', alternateNames: [], description: '' }).publisher, { '@id': id });
  assert.deepEqual(profilePageSchema({ home, url: `${home}about/`, name: 'About', lang: 'en' }).mainEntity, { '@id': id });
  const article = articleSchema({ home, url: `${home}a/`, author: 'Jane Doe', headline: 'A', description: '', image: '', tags: [] });
  assert.equal((article.author as Record<string, unknown>)['@id'], id);
  const credited = articleSchema({ home, url: `${home}a/`, author: 'Jane Doe', headline: 'A', description: '', image: '', tags: [], credit: 'Written by X' });
  assert.ok(!('author' in credited), 'the owner is not named as the author of a text somebody else wrote');
  assert.equal((credited.maintainer as Record<string, unknown>)['@id'], id);
});

test('the location is split into city and country, and empty values are left out', () => {
  assert.deepEqual(person.address, { '@type': 'PostalAddress', addressLocality: 'Alexandria', addressCountry: 'Egypt' });
  assert.deepEqual(person.sameAs, ['https://github.com/jane']);
  assert.ok(!('worksFor' in person) && !('knowsAbout' in person));
});

test('graph skips false entries and breadcrumbs are numbered from 1', () => {
  const crumbs = breadcrumbSchema([{ name: 'Home', url: home }, { name: 'Projects', url: `${home}projects/` }]);
  assert.equal((graph([false, crumbs])['@graph'] as unknown[]).length, 1);
  assert.deepEqual((crumbs.itemListElement as { position: number }[]).map((i) => i.position), [1, 2]);
});
