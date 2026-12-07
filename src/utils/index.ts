import { getCollection, type CollectionEntry } from 'astro:content';

/** Prefix an internal path with the configured base (needed for GitHub Pages sub-paths). */
export function url(path = '/'): string {
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  const base = import.meta.env.BASE_URL.replace(/\/$/, '');
  const clean = path.startsWith('/') ? path : `/${path}`;
  return `${base}${clean}` || '/';
}

export function formatDate(date: Date, style: 'long' | 'short' = 'long'): string {
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: style === 'long' ? 'long' : 'short',
    day: 'numeric',
    timeZone: 'UTC',
  });
}

export function readingTime(text: string): number {
  const words = text.replace(/```[\s\S]*?```/g, ' ').split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.round(words / 220));
}

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

const isPublished = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;

export async function getProjects(): Promise<CollectionEntry<'projects'>[]> {
  const items = await getCollection('projects', isPublished);
  return items.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getArticles(): Promise<CollectionEntry<'articles'>[]> {
  const items = await getCollection('articles', isPublished);
  return items.sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export function getTags(articles: CollectionEntry<'articles'>[]): { tag: string; slug: string; count: number }[] {
  const counts = new Map<string, number>();
  for (const a of articles) for (const t of a.data.tags) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, slug: slugify(tag), count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag));
}
