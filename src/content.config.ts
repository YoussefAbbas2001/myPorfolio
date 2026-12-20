import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { bookStatuses, bookTopics, projectCategories, type BookStatus, type BookTopic, type ProjectCategory } from './config/site';
import { normalizePartialDate } from './utils/dates';

const categoryKeys = Object.keys(projectCategories) as [ProjectCategory, ...ProjectCategory[]];

/**
 * Every project, lab and article is a folder: <slug>/index.mdx plus its images.
 * The folder name is the URL: projects/mate-rov/index.mdx -> /projects/mate-rov
 */
const folderEntries = (base: string) =>
  glob({ pattern: '*/index.{md,mdx}', base, generateId: ({ entry }) => entry.split('/')[0] });

/**
 * An image next to the entry ("./cover.webp"), a file under /public ("/images/x.webp") or a full URL.
 * Images next to the entry are optimized by Astro at build time.
 */
const imageField = (image: SchemaContext['image']) => z.union([z.url(), z.string().startsWith('/'), image()]);

/** Shared by projects and labs, so both use the same page layout and cards. */
const workSchema = ({ image }: SchemaContext) =>
  z.object({
    title: z.string(),
    summary: z.string().max(220),
    category: z.enum(categoryKeys),
    stack: z.array(z.string()).default([]),
    role: z.string().optional(),
    type: z.string().optional(),
    period: z.coerce.string(),
    /** Used for sorting, newest first. */
    date: z.coerce.date(),
    featured: z.boolean().default(false),
    /** Draft projects are hidden from the site. */
    draft: z.boolean().default(false),
    links: z
      .object({
        repo: z.url().optional(),
        demo: z.url().optional(),
        doc: z.url().optional(),
      })
      .default({}),
    /** Cover image, usually ./cover.webp in the project's folder. A designed cover is used when empty. */
    cover: imageField(image).optional(),
    coverAlt: z.string().optional(),
    /** YouTube embed URL or Google Drive /preview URL, shown at the top of the page. */
    video: z.url().optional(),
    /** More videos shown in a "Videos" section (YouTube watch/embed links work). */
    videos: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    /** Photos shown in a gallery under the write-up, usually files in the project's folder. */
    gallery: z.array(z.object({ src: imageField(image), caption: z.string().optional() })).default([]),
    highlights: z.array(z.string()).default([]),
  });

/** Projects: things I built. /projects/<folder-name> */
const projects = defineCollection({ loader: folderEntries('./src/content/projects'), schema: workSchema });

/** Labs & tutorials: workshops, courses and from-scratch implementations to learn from. /labs/<folder-name> */
const labs = defineCollection({ loader: folderEntries('./src/content/labs'), schema: workSchema });

/** Articles: each gets its own shareable page at /articles/<folder-name>. */
const articles = defineCollection({
  loader: folderEntries('./src/content/articles'),
  schema: ({ image }) => z.object({
    title: z.string(),
    description: z.string().max(200),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Optional cover image (e.g. ./cover.webp), also used as the social preview image. */
    cover: imageField(image).optional(),
  }),
});

/**
 * EGX guide chapters, one MDX file per language: egx-guide/<lang>/<slug>.mdx -> /learn/egx/<lang>/<slug>
 * The slug is shared between languages so the language switch can jump to the same chapter.
 * The chapter list (including planned chapters) lives in src/i18n/egx/curriculum.ts.
 */
const egxGuide = defineCollection({
  loader: glob({
    pattern: '*/*.{md,mdx}',
    base: './src/content/egx-guide',
    generateId: ({ entry }) => entry.replace(/\.mdx?$/, ''),
  }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(200),
    chapter: z.number().int().positive(),
    minutes: z.number().int().positive(),
    /** "By the end, you'll be able to…" bullets shown in the chapter header. */
    objectives: z.array(z.string()).min(1),
    updated: z.coerce.date(),
    /** Show the pretend everyday-goods ticker under the chapter title. */
    ticker: z.boolean().default(false),
    draft: z.boolean().default(false),
  }),
});

/**
 * A date that may be only a year (2022), a month (2022-05) or a day (2022-05-14).
 * YAML turns 2022 into a number and 2022-05-14 into a Date, so all three are accepted and stored as text.
 */
const partialDate = z
  .union([z.date(), z.number().int(), z.string()])
  .transform((value, ctx) => {
    const normalized = normalizePartialDate(value);
    if (!normalized) {
      ctx.addIssue({ code: 'custom', message: 'Use YYYY, YYYY-MM or YYYY-MM-DD' });
      return z.NEVER;
    }
    return normalized;
  });

const topicKeys = Object.keys(bookTopics) as [BookTopic, ...BookTopic[]];
const statusKeys = Object.keys(bookStatuses) as [BookStatus, ...BookStatus[]];

/** Books I read: one folder per book, books/<slug>/index.mdx (+ cover image). /books/<slug> */
const books = defineCollection({
  loader: folderEntries('./src/content/books'),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      subtitle: z.string().optional(),
      authors: z.array(z.string()).min(1),
      /** Year this edition came out. */
      published: z.number().int().optional(),
      edition: z.string().optional(),
      publisher: z.string().optional(),
      pages: z.number().int().positive().optional(),
      isbn: z.string().optional(),
      format: z.enum(['print', 'ebook', 'audiobook', 'online']).optional(),
      language: z.string().default('English'),
      topic: z.enum(topicKeys),
      tags: z.array(z.string()).default([]),
      status: z.enum(statusKeys),
      started: partialDate.optional(),
      finished: partialDate.optional(),
      /** Percent read, for books in progress. */
      progress: z.number().min(0).max(100).optional(),
      /** 1 to 5. Leave empty until you have an opinion. */
      rating: z.number().int().min(1).max(5).optional(),
      /** A photo of your copy or the cover (./cover.webp). A designed cover is drawn when empty. */
      cover: imageField(image).optional(),
      coverAlt: z.string().optional(),
      /** Background colour of the designed cover, e.g. "#1f4e79". */
      color: z
        .string()
        .regex(/^#[0-9a-fA-F]{6}$/)
        .optional(),
      /** Two or three sentences: what the book is about. Shown on cards and at the top of the page. */
      brief: z.string().max(360),
      /** What I learned: short title + one or two sentences each. */
      takeaways: z.array(z.object({ title: z.string(), text: z.string() })).default([]),
      /** Who I'd recommend it to. */
      audience: z.string().optional(),
      /** My projects, labs or articles connected to the book, e.g. /labs/ml-from-scratch */
      related: z.array(z.string().regex(/^\/(projects|labs|articles)\/[a-z0-9-]+$/)).default([]),
      links: z
        .object({
          website: z.url().optional(),
          publisher: z.url().optional(),
          goodreads: z.url().optional(),
          notes: z.url().optional(),
        })
        .default({}),
      featured: z.boolean().default(false),
      draft: z.boolean().default(false),
    })
    .refine((b) => b.status !== 'finished' || !b.progress || b.progress === 100, {
      message: 'A finished book should not have a progress below 100',
      path: ['progress'],
    }),
});

export const collections = { projects, labs, articles, egxGuide, books };
