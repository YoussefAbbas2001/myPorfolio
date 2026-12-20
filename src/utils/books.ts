import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { bookTopics, type BookStatus } from '@/config/site';
import { daysBetween, formatPartialDate, partialDateStart } from './dates';

export type Book = CollectionEntry<'books'>;

const statusOrder: Record<BookStatus, number> = { reading: 0, paused: 1, finished: 2, want: 3 };

/** The date a book is sorted and grouped by: when I finished it, else when I started it. */
export function bookDate(book: Book): string | undefined {
  return book.data.finished ?? book.data.started;
}

/** Reading now first, then finished books newest first, then the wish list. */
export async function getBooks(): Promise<Book[]> {
  const items = await getCollection('books', ({ data }) => import.meta.env.DEV || !data.draft);
  return items.sort((a, b) => {
    const byStatus = statusOrder[a.data.status] - statusOrder[b.data.status];
    if (byStatus) return byStatus;
    const da = bookDate(a);
    const db = bookDate(b);
    if (da && db) return partialDateStart(db).getTime() - partialDateStart(da).getTime();
    if (da || db) return da ? -1 : 1;
    return a.data.title.localeCompare(b.data.title);
  });
}

export interface ShelfStats {
  read: number;
  pages: number;
  reading: number;
  topics: number;
  thisYear: number;
}

export function shelfStats(books: Book[], now = new Date()): ShelfStats {
  const finished = books.filter((b) => b.data.status === 'finished');
  const year = String(now.getUTCFullYear());
  return {
    read: finished.length,
    // Pages of finished books, plus the part read of books in progress.
    pages: Math.round(
      books.reduce((sum, b) => {
        const pages = b.data.pages ?? 0;
        if (b.data.status === 'finished') return sum + pages;
        if (b.data.status === 'reading' && b.data.progress) return sum + (pages * b.data.progress) / 100;
        return sum;
      }, 0),
    ),
    reading: books.filter((b) => b.data.status === 'reading').length,
    topics: new Set(books.map((b) => b.data.topic)).size,
    thisYear: finished.filter((b) => b.data.finished?.startsWith(year)).length,
  };
}

/** "Read May 2022", "Reading since 2026", "Read in 12 days" pieces for a book. */
export function readingSummary(book: Book): { label: string; when?: string; days?: number } {
  const { status, started, finished } = book.data;
  const days = started && finished ? (daysBetween(started, finished) ?? undefined) : undefined;
  switch (status) {
    case 'finished':
      return { label: 'Read', when: finished ? formatPartialDate(finished) : undefined, days };
    case 'reading':
      return { label: 'Reading now', when: started ? `since ${formatPartialDate(started)}` : undefined };
    case 'paused':
      return { label: 'Paused', when: started ? `started ${formatPartialDate(started)}` : undefined };
    default:
      return { label: 'Want to read' };
  }
}

export const topicLabel = (book: Book) => bookTopics[book.data.topic];

/** Deep, readable colours per topic for designed covers; each book picks one from its slug, or sets `color`. */
const coverPalettes: Record<keyof typeof bookTopics, string[]> = {
  architecture: ['#1d3a5c', '#24466e', '#1b3550'],
  ai: ['#0f4f44', '#134a52', '#173f35'],
  programming: ['#3a2d63', '#45285a', '#2f2a55'],
  robotics: ['#5b2c12', '#4d2a18', '#622f0f'],
  finance: ['#4c3b05', '#3f3510', '#57430a'],
  math: ['#4a1f33', '#3f2140', '#55203a'],
  growth: ['#2c4a1f', '#29421d', '#35511f'],
  other: ['#33363d', '#2e3238', '#3a3d44'],
};

export function coverColor(book: Book): string {
  if (book.data.color) return book.data.color;
  const palette = coverPalettes[book.data.topic];
  const hash = [...book.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11);
  return palette[hash % palette.length]!;
}

export interface RelatedLink {
  href: string;
  title: string;
  summary: string;
  kind: string;
}

/** Turn "/labs/ml-from-scratch" into a link card. A path that doesn't exist fails the build. */
export async function resolveRelated(book: Book): Promise<RelatedLink[]> {
  const kinds = { projects: 'Project', labs: 'Lab', articles: 'Article' } as const;
  return Promise.all(
    book.data.related.map(async (path) => {
      const [, collection, id] = path.split('/') as ['', keyof typeof kinds, string];
      const entry = await getEntry(collection, id);
      if (!entry) throw new Error(`Book "${book.id}" links to ${path}, which doesn't exist`);
      const data = entry.data as { title: string; summary?: string; description?: string };
      return { href: path, title: data.title, summary: data.summary ?? data.description ?? '', kind: kinds[collection] };
    }),
  );
}
