import { getCollection, type CollectionEntry } from 'astro:content';
import type { CourseStatus, PaperStatus } from '@/config/site';
import { readingProgress, type ReadingProgress } from '@/lib/books/progress';
import { formatPartialDate, partialDateStart } from './dates';

/** Courses and papers: the two smaller Knowledge collections next to books. */
export type Course = CollectionEntry<'courses'>;
export type Paper = CollectionEntry<'papers'>;

const courseOrder: Record<CourseStatus, number> = { watching: 0, paused: 1, finished: 2, want: 3 };
const paperOrder: Record<PaperStatus, number> = { reading: 0, read: 1, want: 2 };

const isPublished = ({ data }: { data: { draft: boolean } }) => import.meta.env.DEV || !data.draft;
const time = (date?: string) => (date ? partialDateStart(date).getTime() : 0);

/** Watching now first, then paused, completed (newest first) and the wish list. */
export async function getCourses(): Promise<Course[]> {
  const items = await getCollection('courses', isPublished);
  return items.sort(
    (a, b) =>
      courseOrder[a.data.status] - courseOrder[b.data.status] ||
      time(b.data.finished ?? b.data.started) - time(a.data.finished ?? a.data.started) ||
      a.data.title.localeCompare(b.data.title),
  );
}

/** Reading now first, then reviewed papers (most recently read first) and the wish list. */
export async function getPapers(): Promise<Paper[]> {
  const items = await getCollection('papers', isPublished);
  return items.sort(
    (a, b) => paperOrder[a.data.status] - paperOrder[b.data.status] || time(b.data.read) - time(a.data.read) || b.data.year - a.data.year,
  );
}

/** Lessons watched, using the same maths as book chapters. */
export const courseProgress = ({ data }: Course): ReadingProgress =>
  readingProgress({ status: data.status, chapters: data.lessons, chaptersRead: data.lessonsWatched, unit: data.unit });

/** "Completed 2024", "Since May 2026", or nothing when there are no dates. */
export function courseWhen({ data }: Course): string | undefined {
  if (data.finished) return `Completed ${formatPartialDate(data.finished)}`;
  if (data.started) return `Since ${formatPartialDate(data.started)}`;
  return undefined;
}
