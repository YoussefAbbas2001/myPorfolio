import { getCollection, type CollectionEntry } from 'astro:content';
import type { ImageMetadata } from 'astro';
import { byMainThenNewest } from '@/lib/content/work-order';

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

/** Projects in the order the site lists them: the main ones first, then the rest, each newest first. */
export async function getProjects(): Promise<CollectionEntry<'projects'>[]> {
  const items = await getCollection('projects', isPublished);
  return items.sort(byMainThenNewest);
}

export type WorkEntry = CollectionEntry<'projects'> | CollectionEntry<'labs'>;

export async function getLabs(): Promise<CollectionEntry<'labs'>[]> {
  const items = await getCollection('labs', isPublished);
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

/** An image from content frontmatter: a file next to the entry (optimized by Astro), a /public path or a URL. */
export type ImageRef = string | ImageMetadata;

/** A plain URL for an image reference, e.g. for <img src> or social previews. */
export function imageSrc(image: ImageRef): string {
  return typeof image === 'string' ? url(image) : image.src;
}

/** Turn a YouTube watch/short link into an embeddable URL. Other URLs are returned unchanged. */
export function toEmbedUrl(link: string): string {
  const u = new URL(link);
  if (u.hostname.endsWith('youtu.be')) return `https://www.youtube-nocookie.com/embed/${u.pathname.slice(1)}`;
  if (u.hostname.includes('youtube.com') && u.pathname === '/watch') {
    const id = u.searchParams.get('v');
    const list = u.searchParams.get('list');
    return `https://www.youtube-nocookie.com/embed/${id}${list ? `?list=${list}` : ''}`;
  }
  return link.replace('www.youtube.com/embed', 'www.youtube-nocookie.com/embed');
}
