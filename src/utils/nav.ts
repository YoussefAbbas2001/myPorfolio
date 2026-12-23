import { getCollection, type CollectionKey } from 'astro:content';
import { nav, type NavItem, type NavLink } from '@/config/site';

/** Looked up once per collection, because the header asks on every page. */
const lookups = new Map<string, Promise<boolean>>();
const lookUp = async (collection: string) =>
  (await getCollection(collection as CollectionKey, ({ data }) => import.meta.env.DEV || !('draft' in data && data.draft))).length > 0;

function hasEntries(collection: string): Promise<boolean> {
  // The dev server keeps running while entries are added, so only a build remembers the answer.
  if (import.meta.env.DEV) return lookUp(collection);
  if (!lookups.has(collection)) lookups.set(collection, lookUp(collection));
  return lookups.get(collection)!;
}

const isVisible = async (link: NavLink) => !link.collection || hasEntries(link.collection);

/** The main menu without links to collections that have nothing published yet (see `collection` in navigation.json). */
export async function visibleNav(): Promise<NavItem[]> {
  return Promise.all(
    nav.map(async (item) => {
      if (!('children' in item)) return item;
      const shown = await Promise.all(item.children.map(isVisible));
      return { ...item, children: item.children.filter((_, i) => shown[i]) };
    }),
  );
}
