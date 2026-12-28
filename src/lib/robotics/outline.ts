/**
 * The structure of the robotics reference: modules, and the topics inside them.
 * A module file lists its topics in order. A topic with a folder is written; one with only a title is planned.
 * Pure helpers only, so the rules are easy to test (tests/robotics/outline.test.ts).
 */

/** The part of the robot on the front page that stands for a module. */
export const robotParts = ['robot', 'wheels', 'battery', 'board', 'chip', 'computer', 'lidar', 'camera', 'arm', 'network'] as const;
export type RobotPart = (typeof robotParts)[number];

export interface Video {
  title: string;
  url: string;
}
/** A heading inside a long module. A module has none, or every one of its topics names one. */
export interface SectionFile {
  id: string;
  title: string;
  summary: string;
}
export interface ModuleFile {
  slug: string;
  title: string;
  summary: string;
  order: number;
  part: RobotPart;
  video?: string;
  sections?: SectionFile[];
  topics: { slug: string; section?: string; title?: string; summary?: string; video?: string; videos: Video[] }[];
}
export interface TopicFile {
  slug: string;
  title: string;
  summary: string;
  minutes: number;
  video?: string;
  videos: Video[];
  draft: boolean;
}
export interface OutlineTopic {
  slug: string;
  title: string;
  summary: string;
  module: string;
  section?: string;
  /** Written topics have a page. Planned ones are only listed, with their videos. */
  written: boolean;
  minutes?: number;
  /** Our own video, the main one. */
  video?: string;
  /** Recorded sessions of the training team, shown beside it. */
  videos: Video[];
}
export interface OutlineSection extends SectionFile {
  topics: OutlineTopic[];
}
export interface OutlineModule {
  slug: string;
  title: string;
  summary: string;
  part: RobotPart;
  video?: string;
  /** All its topics, in the order of the sections. */
  topics: OutlineTopic[];
  /** The same topics by section. Empty for a short module. */
  sections: OutlineSection[];
}

/** Every reason the outline can't be built, each as a sentence that names the file to fix. */
export function outlineProblems(modules: ModuleFile[], topics: TopicFile[]): string[] {
  const out: string[] = [];
  const written = new Set(topics.map((t) => t.slug));
  const seen = new Map<string, string>();
  const orders = new Map<number, string>();
  for (const m of modules) {
    if (orders.has(m.order)) out.push(`modules "${orders.get(m.order)}" and "${m.slug}" both have order ${m.order}`);
    orders.set(m.order, m.slug);
  }
  for (const m of modules) {
    const sections = (m.sections ?? []).map((s) => s.id);
    for (const id of new Set(sections)) {
      if (sections.indexOf(id) !== sections.lastIndexOf(id)) out.push(`section "${id}" is in "${m.slug}" twice`);
      if (!m.topics.some((t) => t.section === id)) out.push(`section "${id}" in "${m.slug}" has no topics`);
    }
    for (const t of m.topics) {
      if (t.section && !sections.includes(t.section)) out.push(`topic "${t.slug}" names the section "${t.section}", which "${m.slug}" doesn't have`);
      if (!t.section && sections.length) out.push(`topic "${t.slug}" in "${m.slug}" needs a section: ${sections.join(', ')}`);
      if (seen.has(t.slug)) out.push(`topic "${t.slug}" is listed in both "${seen.get(t.slug)}" and "${m.slug}"`);
      seen.set(t.slug, m.slug);
      if (modules.some((x) => x.slug === t.slug)) out.push(`"${t.slug}" is both a module and a topic, and they would share one address`);
      if (!written.has(t.slug) && !t.title) out.push(`topic "${t.slug}" in "${m.slug}" has no folder in topics/, so it needs a title`);
    }
  }
  for (const t of topics) if (!seen.has(t.slug)) out.push(`topic "${t.slug}" has a folder but no module lists it`);
  return out;
}

/** Modules in order, each with its topics. The text of a written topic wins over the outline's. */
export function buildOutline(modules: ModuleFile[], topics: TopicFile[], showDrafts = false): OutlineModule[] {
  const files = new Map(topics.map((t) => [t.slug, t]));
  return [...modules]
    .sort((a, b) => a.order - b.order)
    .map((m) => {
      const topics = m.topics.map((t): OutlineTopic => {
        const file = files.get(t.slug);
        return {
          slug: t.slug,
          module: m.slug,
          section: t.section,
          title: file?.title ?? t.title ?? t.slug,
          summary: file?.summary ?? t.summary ?? '',
          written: !!file && (showDrafts || !file.draft),
          minutes: file?.minutes,
          video: file?.video ?? t.video,
          videos: file?.videos.length ? file.videos : t.videos,
        };
      });
      const sections = (m.sections ?? []).map((s) => ({ ...s, topics: topics.filter((t) => t.section === s.id) }));
      return {
        slug: m.slug,
        title: m.title,
        summary: m.summary,
        part: m.part,
        video: m.video,
        topics: sections.length ? sections.flatMap((s) => s.topics) : topics,
        sections,
      };
    });
}
