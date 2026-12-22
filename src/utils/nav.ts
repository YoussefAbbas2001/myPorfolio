import { getCollection, type CollectionKey } from 'astro:content';
import { nav, type NavItem, type NavLink } from '@/config/site';

const hasEntries = async (collection: string) =>
  (await getCollection(collection as CollectionKey, ({ data }) => import.meta.env.DEV || !data.draft)).length > 0;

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
