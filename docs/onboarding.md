# Onboarding

This page gets you from a fresh clone to your first change, and gives you a mental map of the code.
Budget about an hour. For the "why", read [architecture.md](architecture.md) afterwards.

## 1. Run it

You need **Node 22.18 or newer** (CI and Netlify use Node 24).

```bash
npm ci
npm run dev        # http://localhost:4321, reloads as you edit
npm test           # unit tests and architecture checks (a few seconds)
npm run build      # type-check (astro check) + production build into dist/
npm run preview    # serve dist/ exactly as it will be deployed
```

`npm run build` is the gate: if it passes locally it passes in CI. A content typo (a wrong book topic, a bad date,
a chapter range past the last chapter) fails the build with a message that names the file and the field.

## 2. The technology

| Layer | Tool | Why it's here |
| --- | --- | --- |
| Site generator | [Astro 7](https://astro.build) | Builds every page to static HTML at build time. Ships almost no JavaScript, so pages are fast and hosting is free. |
| Content | Markdown/MDX + [content collections](https://docs.astro.build/en/guides/content-collections/) | Each project, lab, article and book is a folder with `index.mdx`. A Zod schema checks every field. |
| Styling | [Tailwind CSS 4](https://tailwindcss.com) + `@tailwindcss/typography` | Utility classes in the markup; one accent colour in `src/styles/global.css`, and the look of the teaching pages in `src/styles/teaching.css`. |
| Language | TypeScript (strict) | Types flow from the JSON data and the content schemas into every page. |
| Interactivity | Small `<script>` blocks per page | Filters, sorting, theme toggle, the analytics dashboard. No UI framework. |
| Page transitions | Astro `ClientRouter` | Smooth navigation; scripts re-run on the `astro:page-load` event. |
| Admin editor | [Sveltia CMS](https://github.com/sveltia/sveltia-cms) at `/admin` | Edits content through the GitHub API; each save is a commit. |
| Admin sign-in | Web Crypto (PBKDF2 + AES-GCM) in `public/admin/vault.js` | Keeps the editing token encrypted in the public repo. |
| Analytics | [GoatCounter](https://www.goatcounter.com) + `/admin/analytics` | Cookie-free visitor counts, shown in the site's own dashboard. |
| Tests | `node --test` on `.ts` files | No test framework to install; Node strips the types. |
| Hosting | GitHub Pages (main) and Netlify (mirror) | `.github/workflows/deploy.yml` and `netlify.toml`. |

## 3. The map

```
src/
├── data/            ← WHAT the site says: profile, navigation, taxonomy, page text, analytics settings (JSON)
├── content/         ← long-form entries, one folder each: projects/, labs/, articles/, books/, egx-guide/, robotics/
├── content.config.ts← the schema every content entry must match
├── config/site.ts   ← loads src/data/*.json and gives it TypeScript types (no values of its own)
├── lib/             ← pure logic, no Astro: books/progress.ts, analytics/*, egx/*, robotics/* (all unit-tested)
├── utils/           ← helpers that read collections: getBooks(), getProjects(), url(), dates
├── components/      ← UI pieces (.astro). books/, egx/ and robotics/ group feature-specific ones
├── layouts/         ← BaseLayout (portfolio) and GuideLayout (EGX guide), RoboticsLayout (robotics reference)
├── pages/           ← routes. The file path is the URL: pages/books/[slug].astro → /books/<slug>
├── i18n/egx/        ← the EGX course's button labels, in both languages
└── styles/          ← global.css (theme, accent colour), teaching.css (the look of the courses, labs and articles) and one file per course
public/              ← copied as-is: images, CV, certificates, logos, /admin (editor + sign-in)
scripts/             ← npm run new:*, admin:setup, admin:analytics
tests/               ← mirrors src/: books/, analytics/, admin/, egx/, robotics/, architecture/ (fitness functions)
docs/                ← you are here
```

**The one rule to remember:** values live in `src/data` and `src/content`; code lives everywhere else.
If you're about to type a name, a category, a label or a URL into a `.astro` file, it probably belongs in a JSON file.
A test (`tests/architecture/fitness.test.ts`) fails if the owner's name appears in code.

## 4. How a page is built

Take `/books/effective-cpp`:

1. `src/content/books/effective-cpp/index.mdx` holds the frontmatter and notes.
2. `src/content.config.ts` validates it (topic must exist in `taxonomy.json`, `chaptersRead` must fit `chapters`…).
3. `src/pages/books/[slug].astro` calls `getBooks()` (`src/utils/books.ts`) in `getStaticPaths`, so one HTML file is made per book.
4. The page asks `progressOf(book)` (which calls the pure `readingProgress()` in `src/lib/books/progress.ts`) for the percent and chapter list, and renders `ReadingProgress` and `ChapterMap`.
5. `BaseLayout` wraps it with the header, footer, SEO tags, the analytics tracker and the admin bar.

Every other section works the same way. Pages are thin: they fetch, then hand data to components.
Every page is centered and symmetrical: see "Page layout" in [architecture.md](architecture.md) before you lay out a new one.

## 5. Your first change (15 minutes)

Add a book shelf topic and a book on it:

1. In `src/data/taxonomy.json`, add a topic to `bookTopics`, e.g. `{ "key": "trading", "label": "Trading psychology", "shelf": "markets", "icon": "brain" }`
   (or use /admin → Whole site → Categories). The `/admin` dropdowns read the same list.
2. Run `npm run new:book "Trading in the Zone"`, set `topic: trading`, `chapters: 11`, `chaptersRead: 1-3`, `draft: false`.
3. `npm run dev` and open `/books?shelf=markets`. Your book is on the shelf with a segmented progress bar.
4. `npm test && npm run build`.

## 6. Where to look when…

| Symptom | Look at |
| --- | --- |
| A build error mentions a content file | The field named in the error, checked by `src/content.config.ts` |
| A filter or sort doesn't work on /books | The `<script>` at the bottom of `src/pages/books/index.astro` and the `data-*` attributes in `BookCard.astro` |
| Progress shows the wrong percent | `src/lib/books/progress.ts` and its tests in `tests/books/progress.test.ts` |
| The dashboard shows an error | The message names the cause; the client is `src/lib/analytics/goatcounter.ts` |
| Something can't be changed in /admin | `public/admin/config.yml`, and `tests/admin/playbook.test.ts`, which lists what is missing |
| Old page after a deploy | GitHub Pages caches for 10 minutes; `BaseHead.astro` revalidates on navigation |

## 7. Workflow

- Branch, change, `npm test && npm run build`, open a pull request. CI (`.github/workflows/ci.yml`) runs the same two commands, and Netlify posts a preview link.
- Merging to `master` deploys to GitHub Pages in about a minute.
- Content edits made in `/admin` are commits to `master` too, so pull before you start.
