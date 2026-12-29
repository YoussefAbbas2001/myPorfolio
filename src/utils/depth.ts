/**
 * Reads "EGX, in depth" from src/content/egx-advanced/ and stops the build when something doesn't fit.
 *   <chapter>/index.mdx       the text, its new words and its sources
 *   <chapter>/practice.yaml   the questions
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import course from '@/data/egx-advanced.json';
import { withoutBlankFields } from '@/lib/content/blank-fields';
import { label, outlineProblems, practiceProblems, type Practice } from '@/lib/depth/outline';

export type ModuleKey = keyof typeof course.modules;
export interface Fact {
  key: string;
  label: string;
  /** How the text shows it, e.g. 26.517%. `value` is the same number for figures that calculate with it. */
  text: string;
  value: number;
  asOf: string;
  source: string;
  url?: string;
}
export interface Source {
  key: string;
  title: string;
  by: string;
  edition: string;
  url?: string;
  kind?: string;
}
export type ChapterEntry = CollectionEntry<'egxAdvanced'>;
export type Word = ChapterEntry['data']['words'][number];
export interface Chapter {
  slug: string;
  /** What the reader sees: 1.4 */
  label: string;
  entry: ChapterEntry;
  data: ChapterEntry['data'];
  practice: Practice;
}

const find = <T extends { key: string }>(list: T[], key: string, what: string): T => {
  const found = list.find((x) => x.key === key);
  if (!found) throw new Error(`EGX, in depth: no ${what} "${key}" in src/data/egx-advanced.json`);
  // /admin saves an empty optional field as ''.
  return withoutBlankFields(found) as T;
};
export const factOf = (key: string): Fact => find<Fact>(course.facts, key, 'fact');
export const sourceOf = (key: string): Source => find<Source>(course.library, key, 'source');

export const depthPath = (slug = ''): string => `/learn/egx/advanced/${slug ? `${slug}/` : ''}`;
export const moduleKeys = Object.keys(course.modules) as ModuleKey[];

async function load(): Promise<Chapter[]> {
  const practices = new Map((await getCollection('egxAdvancedPractice')).map((p) => [p.id, p.data]));
  const entries = (await getCollection('egxAdvanced')).filter((e) => import.meta.env.DEV || !e.data.draft).sort((a, b) => a.data.number - b.data.number);
  const problems = outlineProblems(entries.map((e) => ({ slug: e.id, ...e.data })), moduleKeys);
  const chapters = entries.map((entry) => {
    const practice = practices.get(entry.id);
    if (!practice) problems.push(`${entry.id}: practice.yaml is missing`);
    else problems.push(...practiceProblems(practice, entries.map((e) => e.id)).map((x) => `${entry.id}/practice.yaml: ${x}`));
    return { slug: entry.id, label: label(entry.data.number), entry, data: entry.data, practice: practice ?? { checks: [], quiz: [] } };
  });
  if (problems.length) {
    const text = `EGX, in depth:\n- ${problems.join('\n- ')}`;
    // While a chapter is being written, `astro dev` still shows the rest.
    if (!import.meta.env.DEV) throw new Error(text);
    console.warn(text);
  }
  return chapters;
}
let cached: Promise<Chapter[]> | undefined;
export function getDepth(): Promise<Chapter[]> {
  if (import.meta.env.DEV) return load();
  return (cached ??= load());
}

/** The chapter a component sits in, read from the page's address. */
export async function chapterOfPage(pathname: string): Promise<Chapter> {
  const slug = pathname.replace(/\/$/, '').split('/').pop() ?? '';
  const chapter = (await getDepth()).find((c) => c.slug === slug);
  if (!chapter) throw new Error(`EGX, in depth: no chapter for ${pathname}`);
  return chapter;
}
