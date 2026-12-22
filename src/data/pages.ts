import data from './pages.json';
import { site } from '@/config/site';

export type PageKey = keyof typeof data;

export interface PageCopy {
  title: string;
  description: string;
  eyebrow?: string;
  heading?: string;
  intro?: string;
}

/**
 * Text for a section page (Projects, Labs, Articles, Books…). The words live in pages.json so a new owner
 * can rewrite them without touching page code. "{name}" becomes the owner's name; pass more values in `vars`.
 */
export function pageCopy(key: PageKey, vars: Record<string, string> = {}): PageCopy {
  const fill = (text: string) => text.replace(/\{(\w+)\}/g, (m, k: string) => (k === 'name' ? site.name : (vars[k] ?? m)));
  const copy = data[key] as PageCopy;
  return Object.fromEntries(Object.entries(copy).map(([k, v]) => [k, fill(v as string)])) as unknown as PageCopy;
}

/** The title of a section page by its URL segment ("projects" → "Projects"), or undefined if there is no such section. */
export function pageTitle(segment: string): string | undefined {
  return Object.hasOwn(data, segment) ? pageCopy(segment as PageKey).title : undefined;
}
