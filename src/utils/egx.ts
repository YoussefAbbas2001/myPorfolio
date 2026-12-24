/**
 * Reads the EGX course from src/content/egx-guide/<chapter>/ and checks that both languages match.
 * A chapter is one folder with four files: index.en.mdx, index.ar.mdx, practice.en.yaml and practice.ar.yaml.
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { langs, type Lang } from '@/i18n/egx';
import { parityProblems, practiceProblems, type Practice } from '@/lib/egx/practice';

export type ChapterEntry = CollectionEntry<'egxGuide'>;

export interface Chapter {
  /** The folder's name, and the last part of the address: /learn/egx/<lang>/<slug> */
  slug: string;
  number: number;
  /** 1 to 4: which part of the course it sits in. */
  part: number;
  /** Drafts are listed as "coming soon" and have no page. */
  published: boolean;
  text: Record<Lang, ChapterEntry>;
  practice: Record<Lang, Practice>;
}

function byLang<T extends { id: string }>(entries: T[], what: string): Map<string, Record<Lang, T>> {
  const map = new Map<string, Partial<Record<Lang, T>>>();
  for (const e of entries) {
    const [slug, lang] = e.id.split('/') as [string, Lang];
    map.set(slug, { ...map.get(slug), [lang]: e });
  }
  for (const [slug, versions] of map) {
    const missing = langs.filter((l) => !versions[l]);
    if (missing.length) throw new Error(`EGX course: chapter "${slug}" is missing ${missing.map((l) => what.replace('*', l)).join(' and ')}`);
  }
  return map as Map<string, Record<Lang, T>>;
}

async function load(): Promise<Chapter[]> {
  const texts = byLang(await getCollection('egxGuide'), 'index.*.mdx');
  const practices = byLang(await getCollection('egxPractice'), 'practice.*.yaml');

  const chapters = [...texts].map(([slug, text]): Chapter => {
    const p = practices.get(slug);
    if (!p) throw new Error(`EGX course: chapter "${slug}" has no practice.en.yaml and practice.ar.yaml`);
    const fail = (problem: string) => {
      throw new Error(`EGX course: chapter "${slug}": ${problem}`);
    };
    for (const l of langs) practiceProblems(p[l].data).forEach((x) => fail(`practice.${l}.yaml: ${x}`));
    parityProblems(p.en.data, p.ar.data).forEach((x) => fail(`practice.en.yaml and practice.ar.yaml don't match. ${x}`));
    for (const key of ['chapter', 'part', 'icon', 'draft'] as const) {
      if (text.en.data[key] !== text.ar.data[key]) fail(`"${key}" is different in index.en.mdx and index.ar.mdx`);
    }
    const { chapter, part, draft } = text.en.data;
    return { slug, number: chapter, part, published: import.meta.env.DEV || !draft, text, practice: { en: p.en.data, ar: p.ar.data } };
  });

  chapters.sort((a, b) => a.number - b.number);
  chapters.forEach((c, i) => {
    if (chapters[i + 1]?.number === c.number) throw new Error(`EGX course: "${c.slug}" and "${chapters[i + 1]!.slug}" are both chapter ${c.number}`);
  });
  return chapters;
}

let cached: Promise<Chapter[]> | undefined;
/** Every chapter in order, drafts included. */
export function getChapters(): Promise<Chapter[]> {
  if (import.meta.env.DEV) return load();
  return (cached ??= load());
}

/** The chapter a figure sits in, read from the page's address. */
export async function chapterOfPage(pathname: string): Promise<Chapter> {
  const slug = pathname.replace(/\/$/, '').split('/').pop();
  const chapter = (await getChapters()).find((c) => c.slug === slug);
  if (!chapter) throw new Error(`EGX course: no chapter for ${pathname}`);
  return chapter;
}

export interface GlossaryEntry {
  term: Record<Lang, string>;
  def: Record<Lang, string>;
  /** The chapter that introduces the word. */
  chapter: string;
}

/** Every word of the course, by key. Each word lives in the practice file of the chapter that introduces it. */
export async function getGlossary(): Promise<Record<string, GlossaryEntry>> {
  const out: Record<string, GlossaryEntry> = {};
  for (const c of await getChapters()) {
    c.practice.en.words.forEach((w, i) => {
      const ar = c.practice.ar.words[i]!;
      if (out[w.key]) throw new Error(`EGX course: the word "${w.key}" is defined in both "${out[w.key]!.chapter}" and "${c.slug}". Keep one.`);
      out[w.key] = { term: { en: w.term, ar: ar.term }, def: { en: w.def, ar: ar.def }, chapter: c.slug };
    });
  }
  return out;
}
