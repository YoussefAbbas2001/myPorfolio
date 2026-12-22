import { getCollection, type CollectionEntry } from 'astro:content';
import type { PublicationStatus } from '@/config/site';
import { partialDateStart } from './dates';

export type Publication = CollectionEntry<'publications'>;

const order: Record<PublicationStatus, number> = { published: 0, accepted: 1, submitted: 2, progress: 3 };

/** Published papers first (newest on top), then accepted, under review and in progress. */
export async function getPublications(): Promise<Publication[]> {
  const items = await getCollection('publications', ({ data }) => import.meta.env.DEV || !data.draft);
  const time = (p: Publication) => (p.data.published ? partialDateStart(p.data.published).getTime() : 0);
  return items.sort((a, b) => order[a.data.status] - order[b.data.status] || time(b) - time(a) || a.data.title.localeCompare(b.data.title));
}
