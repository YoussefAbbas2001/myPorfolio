/**
 * Reads the robotics reference from src/content/robotics/ and stops the build when something doesn't fit.
 *   modules/<module>.yaml            the module and the order of its topics
 *   topics/<topic>/index.mdx         the text, its images and links
 *   topics/<topic>/practice.yaml     the questions
 */
import { getCollection, type CollectionEntry } from 'astro:content';
import { buildOutline, outlineProblems, type OutlineModule, type OutlineTopic } from '@/lib/robotics/outline';
import { practiceProblems, type Practice, type Question } from '@/lib/robotics/practice';

export type TopicEntry = CollectionEntry<'roboticsTopics'>;

export interface Reference {
  modules: OutlineModule[];
  /** Topics with a page, by slug. */
  topics: Map<string, { entry: TopicEntry; practice: Practice; outline: OutlineTopic; module: OutlineModule }>;
}

export const roboticsPath = (slug = ''): string => `/learn/robotics/${slug ? `${slug}/` : ''}`;

async function load(): Promise<Reference> {
  const entries = await getCollection('roboticsTopics');
  const practices = new Map((await getCollection('roboticsPractice')).map((p) => [p.id, p.data]));
  const moduleFiles = (await getCollection('roboticsModules')).map((m) => ({ slug: m.id, ...m.data }));
  const topicFiles = entries.map((e) => ({ slug: e.id, ...e.data }));

  const problems = outlineProblems(moduleFiles, topicFiles);
  for (const e of entries) {
    const p = practices.get(e.id);
    if (p) problems.push(...practiceProblems(p).map((x) => `topics/${e.id}/practice.yaml: ${x}`));
  }
  if (problems.length) throw new Error(`Robotics reference:\n- ${problems.join('\n- ')}`);

  const modules = buildOutline(moduleFiles, topicFiles, import.meta.env.DEV);
  const topics: Reference['topics'] = new Map();
  for (const module of modules) {
    for (const outline of module.topics) {
      const entry = entries.find((e) => e.id === outline.slug);
      if (outline.written && entry) topics.set(outline.slug, { entry, outline, module, practice: practices.get(entry.id) ?? { checks: [], quiz: [] } });
    }
  }
  return { modules, topics };
}

let cached: Promise<Reference> | undefined;
export function getReference(): Promise<Reference> {
  if (import.meta.env.DEV) return load();
  return (cached ??= load());
}

/** The topic a component sits in, read from the page's address. */
export async function topicOfPage(pathname: string) {
  const slug = pathname.replace(/\/$/, '').split('/').pop() ?? '';
  const topic = (await getReference()).topics.get(slug);
  if (!topic) throw new Error(`Robotics reference: no topic for ${pathname}`);
  return topic;
}

export interface CatalogItem {
  slug: string;
  title: string;
  path: string;
}
export interface CatalogTopic extends CatalogItem {
  module: string;
  written: boolean;
  checks: { id: string; text: string }[];
  quiz: { id: string; text: string }[];
}
/** Every module, topic and question in order, with their names: what the statistics need to label their numbers. */
export async function getRoboticsCatalog(): Promise<{ modules: CatalogItem[]; topics: CatalogTopic[] }> {
  const { modules, topics } = await getReference();
  const names = (list: Question[] = []) => list.map((q) => ({ id: q.id, text: q.q }));
  return {
    modules: modules.map((m) => ({ slug: m.slug, title: m.title, path: roboticsPath(m.slug) })),
    topics: modules.flatMap((m) =>
      m.topics.map((t) => {
        const practice = topics.get(t.slug)?.practice;
        return { slug: t.slug, title: t.title, path: roboticsPath(t.slug), module: m.slug, written: t.written, checks: names(practice?.checks), quiz: names(practice?.quiz) };
      }),
    ),
  };
}
