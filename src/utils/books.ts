import { getCollection, getEntry, type CollectionEntry } from 'astro:content';
import { bookShelves, bookTopicInfo, bookTopics, type BookShelf, type BookStatus } from '@/config/site';
import { readingProgress, type ReadingProgress } from '@/lib/books/progress';
import { daysBetween, formatPartialDate, partialDateStart } from './dates';

export type Book = CollectionEntry<'books'>;

const statusOrder: Record<BookStatus, number> = { reading: 0, reference: 1, paused: 2, finished: 3, want: 4 };

/** The shelf (broad category) a book sits on, from its topic. */
export const shelfOf = (book: Book): BookShelf => bookTopicInfo[book.data.topic].shelf;
export const shelfLabel = (book: Book) => bookShelves[shelfOf(book)].label;

/** Technical books lead the bookshelf; the rest sit in a quieter list under them. Set by the shelf's group in taxonomy.json. */
export const isTechBook = (book: Book) => bookShelves[shelfOf(book)].group === 'tech';

/** Chapter-based progress (or the percent, for books without chapters). */
export const progressOf = (book: Book): ReadingProgress => readingProgress(book.data);

/** Books whose progress is worth showing: started but not finished. */
export const showsProgress = (book: Book) =>
  ['reading', 'reference', 'paused'].includes(book.data.status) && progressOf(book).source !== 'none';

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
  shelves: number;
  chapters: number;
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
        if (b.data.status === 'want') return sum;
        return sum + ((b.data.pages ?? 0) * progressOf(b).percent) / 100;
      }, 0),
    ),
    reading: books.filter((b) => b.data.status === 'reading').length,
    topics: new Set(books.map((b) => b.data.topic)).size,
    shelves: new Set(books.filter((b) => b.data.status !== 'want').map(shelfOf)).size,
    // Chapters read in books that count them.
    chapters: books.reduce((sum, b) => sum + (progressOf(b).source === 'chapters' ? progressOf(b).read : 0), 0),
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
    case 'reference':
      return { label: 'Reference', when: started ? `since ${formatPartialDate(started)}` : undefined };
    default:
      return { label: 'Want to read' };
  }
}

export const topicLabel = (book: Book) => bookTopics[book.data.topic];

/** Designed covers take a colour from their shelf's palette (src/data/taxonomy.json), picked by slug, unless the book sets `color`. */
export function coverColor(book: Book): string {
  if (book.data.color) return book.data.color;
  const palette = bookShelves[shelfOf(book)].palette;
  const hash = [...book.id].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 11);
  return palette[hash % palette.length] ?? '#33363d';
}

export interface RelatedLink {
  href: string;
  title: string;
  summary: string;
  kind: 'Project' | 'Lab' | 'Article' | 'Interactive guide';
}

/** Turn "/labs/ml-from-scratch" into a link card. A path that doesn't exist fails the build. */
export async function resolveRelated(entry: { id: string; data: { related: string[] } }): Promise<RelatedLink[]> {
  const kinds = {
    projects: ['projects', 'Project'],
    labs: ['labs', 'Lab'],
    articles: ['articles', 'Article'],
    'learn/robotics': ['roboticsTopics', 'Interactive guide'],
  } as const;
  return Promise.all(
    entry.data.related.map(async (path) => {
      const at = path.lastIndexOf('/');
      const [collection, kind] = kinds[path.slice(1, at) as keyof typeof kinds];
      const target = await getEntry(collection, path.slice(at + 1));
      if (!target) throw new Error(`"${entry.id}" links to ${path}, which doesn't exist`);
      const data = target.data as { title: string; summary?: string; description?: string };
      return { href: path, title: data.title, summary: data.summary ?? data.description ?? '', kind };
    }),
  );
}
