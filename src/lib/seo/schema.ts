/**
 * schema.org data for search engines, as plain objects (rendered by components/SEO.astro).
 *
 * Every page describes the same person under one id (`<home>#person`), so search engines can tell
 * that the site, its articles and the linked profiles all belong to them.
 */
export type Node = Record<string, unknown>;

const personId = (home: string) => `${home}#person`;
const siteId = (home: string) => `${home}#website`;

/** Wrap nodes in one document. Falsy entries are skipped, so callers can write `condition && node`. */
export function graph(nodes: (Node | false)[]): Node {
  return { '@context': 'https://schema.org', '@graph': nodes.filter(Boolean) };
}

export interface PersonInput {
  home: string;
  name: string;
  alternateNames: string[];
  role: string;
  description: string;
  image: string;
  sameAs: string[];
  /** "City, Country" */
  location: string;
  worksFor?: { name: string; url?: string };
  alumniOf?: { name: string; url?: string };
  knowsAbout: string[];
}

export function personSchema(p: PersonInput): Node {
  const [city, country] = p.location.split(',').map((s) => s.trim());
  return {
    '@type': 'Person',
    '@id': personId(p.home),
    name: p.name,
    ...(p.alternateNames.length > 0 && { alternateName: p.alternateNames }),
    jobTitle: p.role,
    description: p.description,
    url: p.home,
    image: p.image,
    sameAs: p.sameAs.filter(Boolean),
    address: { '@type': 'PostalAddress', addressLocality: city, ...(country && { addressCountry: country }) },
    ...(p.worksFor && { worksFor: { '@type': 'Organization', ...p.worksFor } }),
    ...(p.alumniOf && { alumniOf: { '@type': 'CollegeOrUniversity', ...p.alumniOf } }),
    ...(p.knowsAbout.length > 0 && { knowsAbout: p.knowsAbout }),
  };
}

export function webSiteSchema(s: { home: string; name: string; alternateNames: string[]; description: string }): Node {
  return {
    '@type': 'WebSite',
    '@id': siteId(s.home),
    url: s.home,
    name: s.name,
    ...(s.alternateNames.length > 0 && { alternateName: s.alternateNames }),
    description: s.description,
    publisher: { '@id': personId(s.home) },
  };
}

/** A page whose subject is the site's owner. */
export function profilePageSchema(p: { home: string; url: string; name: string; lang: string }): Node {
  return {
    '@type': 'ProfilePage',
    '@id': `${p.url}#profile`,
    url: p.url,
    name: p.name,
    inLanguage: p.lang,
    isPartOf: { '@id': siteId(p.home) },
    mainEntity: { '@id': personId(p.home) },
  };
}

export interface ArticleInput {
  home: string;
  url: string;
  author: string;
  headline: string;
  description: string;
  image: string;
  published?: Date;
  modified?: Date;
  tags: string[];
}

export function articleSchema(a: ArticleInput): Node {
  return {
    '@type': 'BlogPosting',
    headline: a.headline,
    description: a.description,
    image: a.image,
    datePublished: a.published?.toISOString(),
    dateModified: (a.modified ?? a.published)?.toISOString(),
    author: { '@type': 'Person', '@id': personId(a.home), name: a.author, url: a.home },
    mainEntityOfPage: a.url,
    ...(a.tags.length > 0 && { keywords: a.tags.join(', ') }),
  };
}

export function breadcrumbSchema(items: { name: string; url: string }[]): Node {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, i) => ({ '@type': 'ListItem', position: i + 1, name: item.name, item: item.url })),
  };
}
