import { defineCollection, type SchemaContext } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import {
  bookStatuses,
  bookTopics,
  courseStatuses,
  paperStatuses,
  projectCategories,
  publicationStatuses,
  type BookStatus,
  type BookTopic,
  type CourseStatus,
  type PaperStatus,
  type ProjectCategory,
  type PublicationStatus,
} from './config/site';
import { normalizePartialDate } from './utils/dates';
import { chapterProblem } from './lib/books/progress';
import course from './data/egx-course.json';
import { iconSet, type IconName } from './config/icon-set';
import { robotParts } from './lib/robotics/outline';
import depth from './data/egx-advanced.json';
import { levels, type Level } from './lib/depth/outline';
import { withoutBlankFields } from './lib/content/blank-fields';

/** Lets entries saved in /admin pass: its empty optional fields are treated as missing. */
const entry = <T extends z.ZodType>(schema: T) => z.preprocess(withoutBlankFields, schema);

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

/** Paths of my projects, labs, articles or robotics topics connected to an entry, e.g. /labs/ml-from-scratch */
const relatedPaths = z.array(z.string().regex(/^\/(projects|labs|articles|learn\/robotics)\/[a-z0-9-]+$/)).default([]);

/** Shared by projects and labs, so both use the same page layout and cards. */
const workSchema = ({ image }: SchemaContext) =>
  entry(z.object({
    title: z.string(),
    summary: z.string().max(220),
    category: z.enum(categoryKeys),
    stack: z.array(z.string()).default([]),
    role: z.string().optional(),
    type: z.string().optional(),
    period: z.coerce.string(),
    /** Main work is listed before everything else, and shown on the About page. Nothing on the site labels it. */
    main: z.boolean().default(false),
    /** Used for sorting, newest first (after `main`). */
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
  }));

/** Projects: things I built. /projects/<folder-name> */
const projects = defineCollection({ loader: folderEntries('./src/content/projects'), schema: workSchema });

/** Labs & tutorials: workshops, courses and from-scratch implementations to learn from. /labs/<folder-name> */
const labs = defineCollection({ loader: folderEntries('./src/content/labs'), schema: workSchema });

/** Articles: each gets its own shareable page at /articles/<folder-name>. */
const articles = defineCollection({
  loader: folderEntries('./src/content/articles'),
  schema: ({ image }) => entry(z.object({
    title: z.string(),
    description: z.string().max(200),
    date: z.coerce.date(),
    updated: z.coerce.date().optional(),
    tags: z.array(z.string()).default([]),
    draft: z.boolean().default(false),
    /** Optional cover image (e.g. ./cover.webp), also used as the social preview image. */
    cover: imageField(image).optional(),
  })),
});

/**
 * The EGX course. A chapter is one folder that holds everything about it, in both languages:
 *   egx-guide/<slug>/index.en.mdx, index.ar.mdx         the text        -> /learn/egx/<lang>/<slug>
 *   egx-guide/<slug>/practice.en.yaml, practice.ar.yaml words, myths, games and quizzes
 * src/utils/egx.ts reads them and checks that the two languages match.
 */
const chapterId = ({ entry }: { entry: string }) => entry.replace(/\/(?:index|practice)\.(\w+)\.\w+$/, '/$1');

const egxGuide = defineCollection({
  loader: glob({ pattern: '*/index.*.mdx', base: './src/content/egx-guide', generateId: chapterId }),
  schema: entry(z.object({
    title: z.string(),
    /** One line for the list of chapters. */
    summary: z.string().max(200),
    /** The intro under the title, also used in link previews. */
    description: z.string().max(200),
    part: z.number().int().min(1).max(course.en.parts.length),
    chapter: z.number().int().positive(),
    /** A name from config/icon-set.ts that stands for the chapter's idea. */
    icon: z.enum(Object.keys(iconSet) as [IconName, ...IconName[]]).default('book'),
    minutes: z.number().int().positive(),
    /** "By the end, you'll be able to…" bullets shown in the chapter header. */
    objectives: z.array(z.string()).min(1),
    /** Who wrote or explains this chapter. Leave empty for the course's author. */
    presenter: z.object({ name: z.string(), link: z.url().optional(), about: z.string().optional() }).optional(),
    /** Videos that explain the same ideas, shown as links under the intro. */
    videos: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    updated: z.coerce.date(),
    /** Show the pretend everyday-goods ticker under the chapter title. */
    ticker: z.boolean().default(false),
    /** Drafts are listed as "coming soon". */
    draft: z.boolean().default(false),
  })),
});

const question = { q: z.string(), options: z.array(z.string()).min(2).max(4), correct: z.number().int().min(1), why: z.string() };
const gameId = z.string().regex(/^[a-z0-9-]+$/, 'Use small letters, numbers and dashes');
const egxPractice = defineCollection({
  loader: glob({ pattern: '*/practice.*.yaml', base: './src/content/egx-guide', generateId: chapterId }),
  schema: entry(z.object({
    words: z.array(z.object({ key: z.string(), term: z.string(), def: z.string() })).default([]),
    myths: z.array(z.object({ myth: z.string(), truth: z.string() })).default([]),
    checks: z.array(z.object({ id: gameId, ...question })).default([]),
    sorts: z.array(z.object({
      id: gameId,
      title: z.string(),
      boxes: z.array(z.string()).min(2).max(4),
      items: z.array(z.object({ text: z.string(), box: z.number().int().min(1), why: z.string() })).min(2),
    })).default([]),
    orders: z.array(z.object({ id: gameId, title: z.string(), steps: z.array(z.string()).min(3) })).default([]),
    quiz: z.array(z.object(question)).default([]),
  })),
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

/** 1 to 5 stars. Empty means not rated yet, which shows as five empty stars. Coerced because the /admin dropdown may save text. */
const starRating = z.coerce.number().int().min(1).max(5).optional();

const topicKeys = Object.keys(bookTopics) as [BookTopic, ...BookTopic[]];
const statusKeys = Object.keys(bookStatuses) as [BookStatus, ...BookStatus[]];

/** Books I read: one folder per book, books/<slug>/index.mdx (+ cover image). /books/<slug> */
const books = defineCollection({
  loader: folderEntries('./src/content/books'),
  schema: ({ image }) =>
    entry(z.object({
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
      /** Percent read. Only used when the book has no chapter data below. */
      progress: z.number().min(0).max(100).optional(),
      /** How many chapters the book has (or items, patterns… see `unit`). */
      chapters: z.number().int().positive().optional(),
      /** Optional chapter names, shown on the book's chapter map. Their count sets `chapters` when that is empty. */
      chapterTitles: z.array(z.string()).default([]),
      /**
       * What I've read: a count (10), a range ("1-10") or a list ([1-3, 7, 9-11]) for books read out of order.
       * The progress bar and percent are worked out from this. See src/lib/books/progress.ts.
       */
      chaptersRead: z.union([z.number().int().min(0), z.string(), z.array(z.union([z.number().int(), z.string()]))]).optional(),
      /** How many are read when it doesn't matter which. The /admin editor uses this; same as a number in chaptersRead. */
      chaptersReadCount: z.number().int().min(0).optional(),
      /** What is counted, singular: chapter (default), item, pattern, lesson… */
      unit: z.string().default('chapter'),
      /** 1 to 5. Leave empty until you have an opinion. */
      rating: starRating,
      /**
       * The published cover (./cover.webp), saved by `npm run book:cover <slug>` or added by hand.
       * When empty, a drawn cover marked "Placeholder cover" is shown.
       */
      cover: imageField(image).optional(),
      /** Where the cover image came from, credited on the book's page. */
      coverSource: z.url().optional(),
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
      /** Why I picked this book. */
      why: z.string().optional(),
      /** Who I'd recommend it to. */
      audience: z.string().optional(),
      /** My projects, labs, articles or robotics topics connected to the book, e.g. /labs/ml-from-scratch */
      related: relatedPaths,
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
    })
    .superRefine((b, ctx) => {
      const problem = chapterProblem(b);
      if (problem) ctx.addIssue({ code: 'custom', message: problem, path: ['chaptersRead'] });
    })),
});

const takeaways = z.array(z.object({ title: z.string(), text: z.string() })).default([]);

/** Courses I watch: one folder per course, courses/<slug>/index.mdx. All shown on /courses. */
const courses = defineCollection({
  loader: folderEntries('./src/content/courses'),
  schema: entry(z
    .object({
      title: z.string(),
      /** Who runs it: a platform, university or channel. */
      provider: z.string(),
      instructors: z.array(z.string()).default([]),
      url: z.url().optional(),
      topic: z.enum(topicKeys),
      tags: z.array(z.string()).default([]),
      status: z.enum(Object.keys(courseStatuses) as [CourseStatus, ...CourseStatus[]]),
      started: partialDate.optional(),
      finished: partialDate.optional(),
      /** How many lessons (or lectures, weeks… see `unit`) the course has, and how many I've watched. */
      lessons: z.number().int().positive().optional(),
      lessonsWatched: z.number().int().min(0).optional(),
      unit: z.string().default('lesson'),
      /** 1 to 5. */
      rating: starRating,
      brief: z.string().max(360),
      takeaways,
      /** Certificate image or PDF under /public. */
      certificate: z.string().startsWith('/').optional(),
      /** My code or notes from the course. */
      notes: z.url().optional(),
      related: relatedPaths,
      draft: z.boolean().default(false),
    })
    .refine((c) => c.lessonsWatched === undefined || (c.lessons !== undefined && c.lessonsWatched <= c.lessons), {
      message: 'Set "lessons" to the total, and "lessonsWatched" to that number or fewer',
      path: ['lessonsWatched'],
    })),
});

/** Papers I read, with my review: papers/<slug>/index.mdx. The review is the text under the frontmatter. /papers/<slug> */
const papers = defineCollection({
  loader: folderEntries('./src/content/papers'),
  schema: ({ image }) => entry(z.object({
    title: z.string(),
    authors: z.array(z.string()).min(1),
    year: z.number().int(),
    /** Conference or journal, e.g. NeurIPS. */
    venue: z.string().optional(),
    topic: z.enum(topicKeys),
    tags: z.array(z.string()).default([]),
    status: z.enum(Object.keys(paperStatuses) as [PaperStatus, ...PaperStatus[]]),
    /** When I read it. */
    read: partialDate.optional(),
    /** My rating, 1 to 5. */
    rating: starRating,
    /** The paper's first page (./cover.webp), shown like a book cover. A drawn page is used when empty. */
    cover: imageField(image).optional(),
    /** What the paper is about, in two or three sentences. */
    brief: z.string().max(360),
    /** My opinion in one sentence, shown on the card. */
    verdict: z.string().max(240).optional(),
    strengths: z.array(z.string()).default([]),
    weaknesses: z.array(z.string()).default([]),
    links: z.object({ paper: z.url().optional(), code: z.url().optional() }).default({}),
    related: relatedPaths,
    draft: z.boolean().default(false),
  })),
});

/** My own papers: publications/<slug>/index.mdx. All shown on /publications. */
const publications = defineCollection({
  loader: folderEntries('./src/content/publications'),
  schema: entry(z
    .object({
      title: z.string(),
      status: z.enum(Object.keys(publicationStatuses) as [PublicationStatus, ...PublicationStatus[]]),
      /** Everyone on the paper, in order. Leave empty until the co-authors agree to be named. */
      authors: z.array(z.string()).default([]),
      /** The departments or labs behind it. */
      affiliation: z.string().optional(),
      /** Conference or journal, once it's known. */
      venue: z.string().optional(),
      /** When it came out. */
      published: partialDate.optional(),
      topic: z.enum(topicKeys),
      tags: z.array(z.string()).default([]),
      /** What the research is about, in two or three sentences. */
      brief: z.string().max(400),
      abstract: z.string().optional(),
      /** Citation text, shown with the paper once it's out. */
      bibtex: z.string().optional(),
      links: z.object({ paper: z.url().optional(), preprint: z.url().optional(), code: z.url().optional(), data: z.url().optional() }).default({}),
      related: relatedPaths,
      draft: z.boolean().default(false),
    })
    .refine((p) => p.status !== 'published' || (p.venue && p.published), {
      message: 'A published paper needs a venue and a published date',
      path: ['status'],
    })),
});

/**
 * The robotics reference (/learn/robotics). See docs/content-guide.md.
 *   robotics/modules/<module>.yaml        a module and the topics in it, in order
 *   robotics/topics/<topic>/index.mdx     one topic, with its images beside it -> /learn/robotics/<topic>
 *   robotics/topics/<topic>/practice.yaml its questions
 */
const video = z.object({ title: z.string(), url: z.url() });
const roboticsModules = defineCollection({
  loader: glob({ pattern: '*.yaml', base: './src/content/robotics/modules' }),
  schema: entry(z.object({
    title: z.string(),
    summary: z.string().max(200),
    order: z.number().int().positive(),
    /** The part of the robot on the front page that lights up for this module. */
    part: z.enum(robotParts),
    /** Our own video about the whole module. */
    video: z.url().optional(),
    /** Headings for a long module. Then every topic says which one it is under. */
    sections: z.array(z.object({
      id: z.string().regex(/^[a-z0-9-]+$/, 'Use small letters, numbers and dashes'),
      title: z.string(),
      summary: z.string().max(200),
    })).default([]),
    /** A topic with a folder needs only its slug (and its section). A planned one needs a title. */
    topics: z.array(z.object({
      slug: z.string().regex(/^[a-z0-9-]+$/, 'Use small letters, numbers and dashes'),
      section: z.string().optional(),
      title: z.string().optional(),
      summary: z.string().optional(),
      /** Our own video, then the recorded sessions of the training team. The same two fields as in a topic. */
      video: z.url().optional(),
      videos: z.array(video).default([]),
    })).min(1),
  })),
});
const roboticsTopics = defineCollection({
  loader: folderEntries('./src/content/robotics/topics'),
  schema: ({ image }) => entry(z.object({
    title: z.string(),
    /** Under the title, in lists and in link previews. */
    summary: z.string().max(200),
    goals: z.array(z.string()).min(1),
    minutes: z.number().int().positive(),
    updated: z.coerce.date(),
    presenter: z.object({ name: z.string(), link: z.url().optional() }).optional(),
    /** Pictures used in the text with <Photo k="key" />. Each one says who made it and under which licence. */
    images: z.array(z.object({
      key: z.string(),
      src: image(),
      alt: z.string(),
      caption: z.string().optional(),
      credit: z.string(),
      source: z.url().optional(),
      license: z.string(),
      /** A picture of the training team's own robot. Keep its <Photo> inside <TrainingRobots>, which can hide it. */
      trainingRobot: z.boolean().default(false),
    })).default([]),
    /** Our own video, the main one under the text. A YouTube link works. Leave it out until the video is online. */
    video: z.url().optional(),
    /** Recorded sessions of the training team, shown beside our own video. */
    videos: z.array(video).default([]),
    /** Where to read more. */
    sources: z.array(z.object({ title: z.string(), url: z.url() })).default([]),
    draft: z.boolean().default(false),
  })),
});
const roboticsQuestion = z.object({ id: z.string().regex(/^[a-z0-9.-]+$/, 'Use small letters, numbers, dots and dashes'), ...question });
const roboticsPractice = defineCollection({
  loader: glob({ pattern: '*/practice.yaml', base: './src/content/robotics/topics', generateId: ({ entry }) => entry.split('/')[0]! }),
  schema: entry(z.object({ checks: z.array(roboticsQuestion).default([]), quiz: z.array(roboticsQuestion).default([]) })),
});

/**
 * The advanced EGX course, "EGX, in depth" (/learn/egx/advanced). See docs/content-guide.md.
 *   egx-advanced/<chapter>/index.mdx       the text -> /learn/egx/advanced/<chapter>
 *   egx-advanced/<chapter>/practice.yaml   the short checks inside it and the quiz at its end
 * Modules, dated facts and the library of sources are in src/data/egx-advanced.json.
 */
const keysOf = <K extends string>(o: Record<K, unknown>) => z.enum(Object.keys(o) as [K, ...K[]]);
const egxAdvanced = defineCollection({
  loader: folderEntries('./src/content/egx-advanced'),
  schema: entry(z.object({
    title: z.string(),
    /** The puzzle that opens the chapter, in the words of someone who meets it. */
    question: z.string().max(200),
    /** In lists and link previews. */
    summary: z.string().max(200),
    module: keysOf(depth.modules),
    /** Place in the part: 4 is shown as 1.4. */
    number: z.number().int().positive(),
    level: keysOf(levels as Record<Level, string>),
    minutes: z.number().int().positive(),
    goals: z.array(z.string()).min(3).max(6),
    /** Folder names of earlier chapters that this one builds on. */
    needs: z.array(z.string()).default([]),
    /** School or first-year mathematics it uses, linked to the toolkit. */
    maths: z.array(keysOf(depth.maths)).default([]),
    /** New words. Shown with <T k="…"> in the text and collected in the glossary. */
    words: z.array(z.object({ key: z.string(), term: z.string(), ar: z.string(), symbol: z.string().optional(), def: z.string() })).default([]),
    /** Books and papers by their key in egx-advanced.json, with the reason to open them. */
    sources: z.array(z.object({ ref: z.enum(depth.library.map((s) => s.key) as [string, ...string[]]), where: z.string().optional(), why: z.string(), primary: z.boolean().default(false) })).min(1),
    updated: z.coerce.date(),
    draft: z.boolean().default(false),
  })),
});
/** `from` is the folder name of the chapter to read again, for a question that repeats an earlier one. */
const depthQuestion = z.object({ id: gameId, from: z.string().optional(), ...question });
const egxAdvancedPractice = defineCollection({
  // One file for each chapter, and the self-test of the maths toolkit.
  loader: glob({ pattern: ['*/practice.yaml', 'toolkit.yaml'], base: './src/content/egx-advanced', generateId: ({ entry }) => entry.split(/[/.]/)[0] }),
  schema: entry(z.object({ checks: z.array(depthQuestion).default([]), quiz: z.array(depthQuestion).min(1) })),
});

export const collections = { projects, labs, articles, egxGuide, egxPractice, books, courses, papers, publications, roboticsModules, roboticsTopics, roboticsPractice, egxAdvanced, egxAdvancedPractice };
