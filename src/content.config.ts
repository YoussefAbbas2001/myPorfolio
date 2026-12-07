import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { projectCategories, type ProjectCategory } from './config/site';

const categoryKeys = Object.keys(projectCategories) as [ProjectCategory, ...ProjectCategory[]];

/**
 * Projects: one .md/.mdx file per project in src/content/projects.
 * The file name is the URL: late-sensor-fusion.mdx -> /projects/late-sensor-fusion
 */
const projects = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/projects' }),
  schema: z.object({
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
    /** Cover image path under /public (e.g. /images/projects/my-project.webp). A designed cover is used when empty. */
    cover: z.string().optional(),
    coverAlt: z.string().optional(),
    /** YouTube embed URL or Google Drive /preview URL. */
    video: z.url().optional(),
    highlights: z.array(z.string()).default([]),
  }),
});

/**
 * Articles: one .md/.mdx file per article in src/content/articles.
 * Each gets its own shareable page at /articles/<file-name>.
 */
const articles = defineCollection({
  loader: glob({ pattern: '**/*.{md,mdx}', base: './src/content/articles' }),
  schema: z.object({
    title: z.string(),
    description: z.string().max(200),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Optional cover image path under /public, also used as the social preview image. */
    cover: z.string().optional(),
  }),
});

export const collections = { projects, articles };
