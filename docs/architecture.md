# Architecture

How the portfolio is put together, which qualities it is designed for, and the rules that keep it that way.
New here? Read [onboarding.md](onboarding.md) first.

## 1. In one paragraph

The portfolio is a **static site** built by Astro. At build time, Astro reads **data** (JSON in `src/data/`) and
**content** (MDX folders in `src/content/`), checks them against schemas, and renders every page to HTML.
The result is a folder of files served by GitHub Pages or Netlify, with no server and no database.
Two optional, browser-only features sit on top: an **admin editor** that commits changes through the GitHub API,
and an **analytics dashboard** that reads visitor stats from GoatCounter's API. Both are unlocked by the same
encrypted credentials file.

## 2. Architecture characteristics

These are the qualities the design is optimised for, in priority order. When two of them conflict, the higher one wins.
Each has a concrete measure, so "is this still true?" can be checked rather than argued.

| # | Characteristic | What it means here | How it is protected |
| --- | --- | --- | --- |
| 1 | **Modularity** | Features (books, analytics, EGX guide, projects) are separate folders that don't reach into each other's internals. Pure logic is separate from rendering. | Feature folders in `components/`, `lib/`, `tests/`; `src/lib` may not import Astro or UI code (fitness test). |
| 2 | **Data/logic separation** (configurability) | Everything owner-specific is data: profile, navigation, categories, shelves, page text, analytics settings. Code holds no names or labels. | `src/data/*.json` + typed loader `src/config/site.ts`; fitness test fails if the owner's name appears in code. |
| 3 | **Readability / maintainability** | A new developer can find where something lives in minutes and change it safely. | Thin pages, one concept per file, doc comments at the top of every module, this documentation. |
| 4 | **Correctness of content** (testability) | Bad content can't reach the live site. | Zod schemas in `content.config.ts` fail the build; unit tests on all pure logic; `astro check` on types. |
| 5 | **Performance** | Pages load fast on a phone on a slow network. | Static HTML, images optimised at build, no UI framework, scripts only where needed. |
| 6 | **Cost & operability** | Free to host, nothing to patch or keep running. | No server; GitHub Pages / Netlify; GoatCounter's free tier. |
| 7 | **Privacy & security** | Visitors aren't tracked across sites; editing needs a password. | Cookie-free analytics, admin visits excluded; tokens encrypted with PBKDF2 (600k rounds) + AES-256-GCM. |
| 8 | **Scalability (of content)** | Hundreds of books or projects shouldn't need code changes. | Collections are folder globs; filters, counts and shelves are computed from data. |

Deliberately **not** optimised: real-time features, user accounts for visitors, server-side search. Each would need a
server and trade away #5 to #7. If that changes, record it as a new ADR.

## 3. The big picture

```mermaid
flowchart LR
  subgraph Repo["Git repository"]
    D["src/data/*.json<br/>profile, navigation, taxonomy,<br/>page text, analytics"]
    C["src/content/**/index.mdx<br/>projects, labs, articles, books"]
    S["content.config.ts<br/>schemas"]
    L["src/lib<br/>pure logic"]
    U["components, layouts, pages"]
  end
  D --> CFG["config/site.ts<br/>typed settings"]
  C --> S
  CFG --> U
  S --> U
  L --> U
  U -->|astro build| H["dist/ static HTML"]
  H --> GH["GitHub Pages / Netlify"]
  GH --> V(("Visitor"))
  V -. page views, clicks .-> GC["GoatCounter"]
  O(("Owner")) -->|/admin sign-in| ED["Sveltia CMS"]
  ED -->|commits via GitHub API| Repo
  O -->|/admin/analytics| DB["Dashboard"]
  DB -->|read-only API key| GC
```

## 4. Layers and dependency rules

```
 data (src/data, src/content)          ← values only, no code
        ↓
 config/site.ts, data/*.ts, content.config.ts   ← give the data types and schemas
        ↓
 lib/  (pure: books, analytics, egx, depth, robotics)   ← no Astro, no DOM assumptions; unit-tested
        ↓
 utils/ (reads collections)            ← getBooks(), progressOf(), url()…
        ↓
 components/ → layouts/ → pages/       ← rendering only
```

Rules (an arrow may only point down):

1. **`src/lib` is pure.** No `astro:*` imports, no imports from `components/`, `pages/` or `layouts/`. It can be
   used by the schema, by pages at build time, by browser scripts and by Node tests. *Checked by a fitness test.*
2. **Pages are thin.** A page fetches entries, calls helpers, and passes plain values to components. Business rules
   (how progress is computed, how a report is summarised) never live in a page.
3. **Data has one home.** A label or category is defined once, in `src/data/`. The admin editor's dropdowns
   read the same lists, and a test fails when a file or a field can't be reached from the editor (ADR 0022).
4. **Features don't reach sideways.** `components/books/*` is used by book pages and the home page; the analytics
   dashboard uses `lib/analytics` and the content list, nothing from `components/books` internals.

## 5. Data and logic

| File | Holds | Edited in |
| --- | --- | --- |
| `src/data/profile.json` | Name, role, bio, email, socials, CV path, photo | /admin → About me → Profile |
| `src/data/navigation.json` | The main menu and the Teaching and Knowledge dropdowns. Pages of a group with `"signed": true` show their section's name at the top and the owner's signature in the footer | /admin → Whole site → Menu |
| `src/data/wordmark.svg` | The owner's name as a drawing, used by the footer signature (`Signature.astro`) | code editor |
| `src/data/taxonomy.json` | Project categories, book shelves (with groups and cover palettes), book topics (each with its icon), names of the statuses | /admin → Whole site → Categories |
| `src/data/home.json` | Headings and buttons of the home page | /admin → Whole site → Home page |
| `src/data/egx-*.json` | Front pages, dated numbers and sources of the EGX courses | /admin → EGX courses → Pages & numbers |
| `src/data/robotics-*.json` | Front page, community, credits and sensors of the robotics reference | /admin → Robotics reference → Pages & sensors |
| `src/data/pages.json` | Titles, intros and SEO descriptions of the section pages (`{name}` is filled in) | /admin → Whole site → Page headings |
| `src/data/analytics.json` | Analytics provider, GoatCounter code, counting options | /admin → Whole site → Analytics |
| `src/data/experience.json`, `skills.json`, `interests.json`, `certificates.json` | The About page | /admin |
| `src/content/<collection>/<slug>/index.mdx` | One entry each, with its images beside it | /admin or code editor |

`src/config/site.ts` is the only file that imports the settings JSON. It derives TypeScript types from the keys
(`BookStatus`…) and look-ups for the lists (categories, shelves, topics), so the content schema's enums, the filters and the admin
dropdowns all come from one list.

Some text is still in code on purpose: the home and About page section headings, and in the EGX course the button labels
(`src/i18n/egx/ui.ts`) and the words inside each figure. Moving more copy into `pages.json` follows the
same pattern: add the key, read it with `pageCopy()`.

## 6. Features

### Books

- **Taxonomy:** a book names its `topic`; the topic belongs to a **shelf** (Software engineering, AI & data,
  Robotics & embedded, Math & science, Stock market & investing, Beyond tech), and every shelf sits in a group
  (Tech / Beyond tech). Covers take their colour from the shelf's palette. See ADR 0005.
- **Progress:** `src/lib/books/progress.ts` turns `chapters`, `chapterTitles`, `chaptersRead` (a count, a range or
  a list) and `unit` into a percent, a label ("16 of 23 patterns") and, when known, which chapters were read.
  The schema calls the same module to reject impossible values.
- **Library page:** filters (shelf, topic, status, search), sorts (recent, progress, rating, title, author, length)
  and grouping run in the browser on `data-*` attributes rendered by `BookCard.astro`, and are mirrored in the URL.
  They cover both sections, technical and beyond tech; text matching is in `src/lib/books/search.ts`. See ADR 0018.

### Analytics

- `components/Analytics.astro` loads GoatCounter's script when a site code is set, counts page views on every
  client-side navigation and counts clicks (email, PDF downloads, outbound links, `data-track`) as events.
  It skips admin visitors and localhost.
- `/admin/analytics` (`pages/admin/analytics.astro`) is static. In the browser it reads the read-only API key,
  calls `getProvider(…).report(range)` from `src/lib/analytics`, and draws KPIs, a trend chart, ranked lists,
  a weekday × hour heatmap and the content that had no visitors.
- Providers implement one interface (`AnalyticsProvider` in `lib/analytics/types.ts`). Adding Plausible or Umami
  means one new file and one line in `lib/analytics/index.ts`; the dashboard doesn't change. See ADR 0003.

### Search engines

- `components/SEO.astro` writes the title, description, canonical address, language alternates and schema.org data
  of every page. The data comes from `lib/seo/schema.ts`; all pages describe one `Person`, built from `src/data/`.
- `/ar` is a short Arabic profile (text in `profile.json`, under `arabic`). It is paired with `/about` as its translation.
- The Netlify mirror is built with the real domain as `SITE_URL`, so its pages point to the original.

### Admin

- `/admin` (`public/admin/index.html`) asks for a username and password, decrypts `credentials.json` with
  `vault.js`, checks the GitHub token, then starts Sveltia CMS. The decrypted payload can also carry the analytics
  key, which is stored for the dashboard. See ADR 0004.
- `config.yml` groups the entries like the site's menu, with one group for each course. See ADR 0022.
- `AdminBar.astro` shows "Edit this page", "+ New", "Analytics", "Editor" and "Exit" to signed-in browsers only.

### Learning analytics

How readers move through the courses and do on the quizzes, in admin mode at `/admin/learning`. See ADR 0011.

```
course widgets ──learn:* DOM events──▶ lib/learning/bridge ──portfolio:track──▶ Analytics.astro ──▶ GoatCounter
                  (lib/learning/contract)      (lib/learning/events: path grammar)

/admin/learning ◀── buildReport(catalog, counts) ◀── provider.pathCounts()   catalog = utils/learning-catalog (build time)
```

- `lib/learning/contract.ts` is the only thing a course imports: `emit('learn:answer', …)` and `watchFigures()`.
- `lib/learning/events.ts` writes and reads paths like `learn/<course>/<chapter>/quiz/<question>/right`.
- `lib/learning/report.ts` is pure: funnel per chapter, score spread, accuracy per question, hardest questions,
  language split, and final-quiz answers grouped by the chapter they test.
- `utils/learning-catalog.ts` has one adapter per course that turns its content into chapters, questions and page
  addresses. Adding a course means adding an adapter.

### EGX guide

A self-contained bilingual product under `/learn/egx` with its own layout, styles, strings, maths (`lib/egx`) and
tests. It shares `BaseHead` and a few helpers with the portfolio, nothing else.

- **One folder per chapter** (`src/content/egx-guide/<slug>/`): the text and the practice file, in both languages. No other
  file lists the chapters. `utils/egx.ts` loads them and stops the build when the two languages don't match.
- **Figures don't know chapters.** A figure keeps its own words and reads the language from the address, so it can move to any
  chapter. `Check`, `SortGame`, `OrderGame`, `MythCards` and `Quiz` read the practice file of the chapter they are in.
- **Numbers that change** live once in `src/data/egx-facts.json`, with their month and source.
- See ADR 0010 and the [content guide](content-guide.md).

### EGX, in depth

The advanced course in English under `/learn/egx/advanced`, for readers of the EGX guide. It has its own layout, styles and logic (`lib/depth`).

- **One folder per chapter** (`src/content/egx-advanced/<slug>/`), as in the guide. A chapter names the chapters and the mathematics it needs,
  its new words and its sources. `utils/depth.ts` loads them and stops the build when a chapter needs a later one, or a question names a wrong answer.
- **Numbers live once.** `src/data/egx-advanced.json` holds the facts with their date and source, and the library of books and papers.
  `src/data/egx-advanced-market.json` holds real prices, written by `scripts/egx-advanced-data.mjs`.
- **Figures share one runtime.** `lib/depth/figure.ts` runs the canvas, controls, themes and reduced motion, and `lib/depth/chart.ts` draws axes and
  lines. A figure is one file in `components/depth/labs/` and is available in every chapter under its own name.
- **Formulas are set when the site is built** with KaTeX, so readers download fonts and no script.
- **Colours mean money.** Pounds, dollars and purchasing power keep their colour in every chart and formula, and each module has its own ink.
- See ADR 0019 and the [content guide](content-guide.md).

### Robotics reference

A reference in English under `/learn/robotics`, with its own layout, styles and logic (`lib/robotics`). It shares nothing with
the EGX guide except the idea of one folder per entry.

- **Modules list topics, topics don't know modules.** `content/robotics/modules/<module>.yaml` holds the order. A topic with a
  folder in `content/robotics/topics/` is written; one with only a title is planned and still shows its videos.
  `lib/robotics/outline.ts` joins the two, and the build stops with a sentence when they disagree.
- **One address level.** A module and a topic are both `/learn/robotics/<slug>`, so a topic can move to another module
  without breaking links that were already sent.
- **Figures share one runtime.** `lib/robotics/lab.ts` draws a canvas only while it is on screen, and again when a control, the
  size or the theme changes. The maths is in `optics.ts` and `imaging.ts`, where the tests check it.
- **What readers do** is announced as `learn:start`, `learn:answer`, `learn:quiz`, `learn:done` and `learn:figure` events on the
  page. The reference doesn't know who listens. `getRoboticsCatalog()` in `utils/robotics.ts` lists every topic and question id.
- See ADR 0012 and the [content guide](content-guide.md).

### Page layout

Every page is centered and symmetrical, in all four designs (portfolio, EGX guide, EGX in depth, robotics reference). See ADR 0013 and 0014.

- **Page width:** `container-page` (or `g-wrap`, `r-wrap`) fills the window up to 132rem, with equal gaps on both sides.
- **Titles, intros, buttons, filters and section headings** are centered.
- **Cards** go in `.cards` with `--cols` for each screen size: `class="cards [--cols:1] sm:[--cols:2] lg:[--cols:3]"`. A last row that
  isn't full sits in the middle.
- **Long reads** use `.with-index`: a slim index, then the text over the rest of the width, centered together. There is never a column on the
  other side: facts, links and key words go in the page itself, as one compact row or list.
- **Extra detail opens on click.** Use `<details class="fold">` with a `chevronDown` icon in a `data-chevron` element, and leave the first one open.
- **Little decoration.** One thin border at most, no shadows on cards, and no small label above a heading that says the same thing.
- **Icons** say what a thing is before it is read. One meaning has one icon everywhere: the drawings are in `config/icon-set.ts`, and which one stands
  for what is in `config/icons.ts` (or in the entry's own data). They always stand beside words, in the colour of the text or the accent. See ADR 0015.
- **Running text, code, tables and form fields** stay aligned to the start of the line (the right side in Arabic), inside a centered column.

## 7. Guarding the design (fitness functions)

`tests/architecture/fitness.test.ts` runs with `npm test` and in CI:

| Check | Protects |
| --- | --- |
| Every data and content file, and every field of a data file, is in the admin editor (`tests/admin/playbook.test.ts`) | Data has one home, and it can be changed |
| Every topic points to a real shelf; shelves have a group and hex colours | Data integrity |
| No owner name in components, layouts, pages, lib or utils | Data/logic separation, white-labelling |
| `src/lib` imports neither Astro nor UI code | Modularity, testability |
| A page has at most one fixed side column, its index, and never one after the text | Text uses the width of the page |

Add a check here whenever you introduce a rule you'd otherwise have to remember.

## 8. Quality gates

| Gate | Command | Runs in |
| --- | --- | --- |
| Unit + architecture tests | `npm test` | local, CI |
| Types (Astro + TS strict) | `npm run check` (part of build) | local, CI |
| Content schemas | `npm run build` | local, CI, deploy |
| Visual preview | Netlify deploy preview | every pull request |

## 9. Decisions

Recorded in [`docs/adr/`](adr/). Read the relevant one before reversing a decision; write a new one when you make a
significant change.

| ADR | Decision |
| --- | --- |
| [0001](adr/0001-static-site-with-astro.md) | Static site with Astro, no server |
| [0002](adr/0002-separate-data-from-code.md) | Owner data in JSON, typed by one config module |
| [0003](adr/0003-analytics-with-goatcounter.md) | GoatCounter for analytics behind a provider interface |
| [0004](adr/0004-encrypted-admin-credentials.md) | Admin sign-in with an encrypted credentials file |
| [0005](adr/0005-book-shelves-and-chapter-progress.md) | Book shelves → topics, and progress measured in chapters |
| [0006](adr/0006-knowledge-section-and-real-covers.md) | Knowledge menu, courses and papers, and real book covers |
| [0007](adr/0007-teaching-and-knowledge-menus.md) | Teaching for what the owner gives, Knowledge for what they studied |
| [0008](adr/0008-publications.md) | Publications for the owner's own papers, and papers on a shelf |
| [0009](adr/0009-perception-themed-home-and-menu.md) | A perception theme for the home page and the menu |
| [0010](adr/0010-egx-course-one-folder-per-chapter.md) | The EGX course keeps each chapter in one folder |
| [0011](adr/0011-learning-analytics-as-event-paths.md) | Course and quiz analytics as GoatCounter event paths |
| [0012](adr/0012-robotics-reference-topics-that-stand-alone.md) | The robotics reference is made of topics that stand alone |
| [0013](adr/0013-centered-symmetrical-pages.md) | Every page is centered and symmetrical |
| [0014](adr/0014-index-and-full-width-text.md) | A slim index, full-width text, and details that open on click |
| [0015](adr/0015-one-icon-per-meaning.md) | One icon set, and one icon per meaning |
| [0016](adr/0016-robotics-guide-credits-and-videos.md) | Credits and recorded lessons in the robotics guide |
| [0017](adr/0017-organizations-link-themselves.md) | Names of organizations become links when the site is built |
| [0018](adr/0018-one-search-and-one-size-for-every-book.md) | One search and one card size for every book |
| [0019](adr/0019-egx-in-depth-its-own-course.md) | The advanced EGX course is a course of its own, with formulas set at build time |
| [0020](adr/0020-one-door-to-the-egx-courses.md) | One menu entry and one page for both EGX courses |
| [0021](adr/0021-one-look-for-teaching.md) | One look for everything under Teaching |
| [0022](adr/0022-admin-follows-the-menu.md) | The admin editor follows the menu, and reaches every word |
