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

/** The section a page belongs to, if its menu group is signed in the footer (see `signed` in navigation.json). */
export function signedSection(pathname: string): NavLink | undefined {
  const path = pathname.replace(import.meta.env.BASE_URL.replace(/\/$/, ''), '');
  return nav.flatMap((item) => ('children' in item && item.signed ? item.children : [])).find(({ href }) => path === href || path.startsWith(`${href}/`));
}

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
