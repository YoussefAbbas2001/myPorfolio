# Content guide

How to add and edit everything the site shows. Most of it can also be done in `/admin` without code.

Everything you'd want to change lives in **`src/content/`** (projects and articles) or **`src/data/`** (profile, experience, skills, certificates). You never need to touch the page code to add content.

## Add a project

```bash
npm run new:project "My project title"
```

This creates a folder with a filled-in template:

```
src/content/projects/my-project-title/
├── index.mdx        # details (frontmatter) + the write-up
├── cover.webp       # optional cover image (16:9 looks best)
└── photo-1.webp     # any other images: gallery, inline images
```

- The **folder name is the URL**: `/projects/my-project-title`.
- In `index.mdx`, point to images in the same folder with `./`, e.g. `cover: ./cover.webp`. Astro resizes and optimizes them automatically.
- Optional extras: `video` (shown at the top), `videos` (a Videos section, normal YouTube links work), `gallery` (a photo grid with click-to-zoom), `links`, `highlights`, `featured: true` (shows it on the home page).
- Set `draft: false` when it's ready.

See [`src/content/projects/mark1-rov/`](../src/content/projects/mark1-rov/) for a full example with a gallery, or [`robocon-robots/`](../src/content/projects/robocon-robots/) for videos.

## Add a lab or tutorial

Workshops, hands-on labs and from-scratch implementations live in their own **Labs & Tutorials** section (`/labs`), separate from projects:

```bash
npm run new:lab "My lab title"
```

It works exactly like a project: `src/content/labs/<slug>/index.mdx` plus its images, live at `/labs/<slug>`. Example: [`src/content/labs/video-streaming/`](../src/content/labs/video-streaming/).

## Write an article

```bash
npm run new:article "My article title"
```

Same idea: `src/content/articles/<slug>/index.mdx` plus its images, live at `/articles/<slug>` with its own share buttons. Use `![Alt text](./image.webp)` for images. `scripts/article-template.mdx` shows everything an article can contain (code, images, videos).

## Add a book

```bash
npm run new:book "Book title"
```

This creates `src/content/books/<slug>/index.mdx`, live at `/books/<slug>` once `draft` is false.

### Shelves and topics

Every book has a **topic**, and every topic sits on a **shelf**. You only write the topic; the shelf follows.
The library page filters by shelf (and by topic inside a shelf), can group by shelf, and colours designed covers by shelf.

| Shelf | Group | Topics (`topic:` value) |
| --- | --- | --- |
| Software engineering | Tech | `architecture`, `craft` (design patterns & clean code), `programming` (languages & C++), `networking` |
| AI & data | Tech | `ai`, `vision` |
| Robotics & embedded | Tech | `robotics`, `embedded` |
| Math & science | Tech | `signals`, `math` |
| Stock market & investing | Beyond tech | `fundamental`, `technical`, `finance` (investing & personal finance), `economics` |
| Beyond tech | Beyond tech | `growth`, `business`, `history`, `fiction`, `other` |

To add a topic or a shelf, edit `src/data/taxonomy.json`, then run `npm run admin:sync` so `/admin` offers it too.

### Status

`reading`, `finished`, `reference` (a book you dip into rather than read cover to cover), `paused` or `want`.
Technical books you're reading appear at the top of the page with their progress. Books on a shelf whose group is
`beyond` (stock market, popular science, personal growth…) sit in a small list under the library, and never on the home page.

### Progress by chapters

Describe what you've read in chapters (or any unit). The progress bar, the percent and the chapter map on the book's
page are worked out from it.

```yaml
chapters: 13            # how many the book has
chaptersRead: 1-10      # which ones: a range…
# chaptersRead: [1-3, 7, 9-11]   # …or a list, for a reference book read out of order
# chaptersRead: 10      # …or just a count, when it doesn't matter which
unit: chapter           # what is counted: chapter (default), pattern, item, lesson…
chapterTitles:          # optional: names shown as a chapter map with ticks
  - Introduction
  - …
```

Examples from the shelf: *Mastering Fundamental Analysis* uses `chapters: 13` and `chaptersRead: 1-10` (77%);
*Design Patterns* counts patterns with `unit: pattern`, `chapters: 23`, `chaptersRead: 16` (70%);
*Technical Analysis of the Financial Markets* lists all 19 `chapterTitles` and `chaptersRead: 1-2`.

In `/admin`, use **Chapters read (which ones)** for a range or list, or **Chapters read (just the count)** for a number.
Books without chapter data can still use `progress: 40` (percent). A chapter past the last one fails the build.

### Other fields

- `started` / `finished`: a year (`2022`), a month (`2022-05`) or a day (`2022-05-14`). With two full dates the page shows how long it took.
- `brief` (shown on the card and at the top of the page, max 360 characters), `takeaways` (the "What I learned" cards), `audience`, `rating` (1 to 5), `tags`.
- Books, courses and papers show five empty stars until you give them a `rating`, in the file or under **My rating** in `/admin`.
- `why`: why you picked the book, shown on its page.
- `cover`: the real published cover, see below.

### Book covers

Covers are files in the book's folder, so Astro resizes them and they work under the GitHub Pages base path.
With an `isbn` in the entry, this checks on Open Library that the ISBN matches the title, takes the cover from
Open Library or Amazon, and saves it as `cover.webp` with its `coverSource`:

```bash
npm run book:cover effective-cpp
```

Open the saved image and check it's the right cover and edition. If neither has a good one, save the
publisher's image as `cover.webp` and set `cover: ./cover.webp` and `coverSource: <page it came from>` yourself.
A book without a cover gets a drawn one labelled "Placeholder cover".
- `related: [/labs/ml-from-scratch]` links your own projects, labs or articles. A wrong path stops the build.
- Anything under the frontmatter becomes the "My notes" section.

## Add a course or a paper

```bash
npm run new:course "Course title"
npm run new:paper "Paper title"
```

- These are courses you **took**, shown as "Courses taken" under Knowledge. A course you **give**, like the EGX guide, is a link in the
  Teaching menu in `navigation.json` with `"section": "Courses"`.
- **Courses** (`src/content/courses/<slug>/index.mdx`) are cards on `/courses`: status, `lessons` and `lessonsWatched`
  for the progress bar, `takeaways`, and links to the course, your certificate and notes. They have no page of their own,
  so text under the frontmatter isn't shown.
- **Papers** (`src/content/papers/<slug>/index.mdx`) each get a page at `/papers/<slug>`. `verdict`, `strengths`,
  `weaknesses` and `rating` summarise your opinion, and the text under the frontmatter is the full review.
  `cover: ./cover.webp` is a picture of the paper's first page; a drawn page is shown without it.
- Both use the same `topic` values as books. A menu link with a `collection` in `navigation.json` stays hidden until
  that collection has a published entry, so an empty shelf never shows up in the menu.

## Add one of your own papers

```bash
npm run new:publication "Title of your paper"
```

It's listed on `/publications`. Move `status` along as the paper does: `progress`, `submitted` (shown as "Under review"),
`accepted`, `published`. A published paper needs a `venue` and a `published` date. Add `authors` once your co-authors agree
to be named, then `abstract`, `bibtex` and `links` when it's out.

## EGX guide (bilingual, English / Arabic)

`/learn/egx` is **EGX, simply / البورصة ببساطة**, a free, interactive beginner's guide to the Egyptian stock market. Every page exists in English (`/learn/egx/en/...`) and Arabic (`/learn/egx/ar/...`, right-to-left), with a language switch in the top bar.

```
src/
├── content/egx-guide/{en,ar}/<slug>.mdx   # one file per chapter per language (same slug in both)
├── i18n/egx/
│   ├── curriculum.ts                       # the 12-chapter plan; a chapter goes live when it gets a slug + MDX files
│   ├── ui.ts, glossary.ts                  # interface strings and the glossary (typed: a missing translation fails the build)
│   └── chapters/<slug>.ts                  # quiz and myths for a chapter, both languages side by side
├── components/egx/                         # layout pieces, <Term>, <Callout>, <Figure> and the interactive figures (widgets/)
├── lib/egx/                                # pure maths behind the figures (tested in tests/egx)
└── layouts/GuideLayout.astro               # sets lang/dir, fonts and the guide's design system (src/styles/egx.css)
```

To add a chapter:

1. Give it a `slug` in `src/i18n/egx/curriculum.ts`.
2. Write `src/content/egx-guide/en/<slug>.mdx` and `src/content/egx-guide/ar/<slug>.mdx`. Components such as `<Term k="share">`, `<Callout type="analogy">` and the figures are available without importing them (see `src/components/egx/mdx.ts`).
3. Add its quiz and myths in `src/i18n/egx/chapters/<slug>.ts` and register it in `chapters/index.ts`.

The build stops if a chapter exists in only one language or doesn't match the curriculum. Run `npm test` for the maths and `npm run build` for everything else.

## Everything else

| I want to… | Edit |
| --- | --- |
| Change name, bio, email, socials, CV, photo | `src/data/profile.json` |
| Update experience, education, home page numbers | `src/data/experience.json` (logos go in `public/logos/`) |
| Update skills | `src/data/skills.json` |
| Edit the "Beyond work" hobbies on About | `src/data/interests.json` |
| Add a certificate | Image in `public/certificates/…`, then add it to `src/data/certificates.json` |
| Change navigation (including the Teaching and Knowledge menus: icons, descriptions, section headings) | `src/data/navigation.json` |
| Change project categories, book shelves, topics or statuses | `src/data/taxonomy.json`, then `npm run admin:sync` |
| Change the title, intro or SEO text of the Projects, Labs, Articles, Books, Courses, Papers or Publications page | `src/data/pages.json` (or /admin → Page text) |
| Turn analytics on or off | `src/data/analytics.json` (or /admin → Analytics), see [analytics.md](analytics.md) |
| Change the photo's face box on the home page after replacing the photo | `src/data/hero.json` (percent of the photo). Until it matches the new photo's path, only the scan line runs |
| Add a book you read | `npm run new:book "Title"` or `/admin` → Books |
| Set or change the admin password | `npm run admin:setup`, then commit `public/admin/credentials.json` |
| Add the analytics key to the admin sign-in | `npm run admin:analytics`, then commit `public/admin/credentials.json` |
| Edit or add EGX guide chapters | `src/content/egx-guide/` and `src/i18n/egx/` (see above) |

Drafts (`draft: true`) show up in `npm run dev` but are not published. All frontmatter is checked by `src/content.config.ts`, so a typo fails the build with a clear message instead of breaking the live site.
