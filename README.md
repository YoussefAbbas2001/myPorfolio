# Youssef Abbas · Portfolio

Personal portfolio of **Youssef Abbas**, AI & Robotics Engineer: projects, articles, experience and certificates.

Built with [Astro](https://astro.build), [Tailwind CSS](https://tailwindcss.com) and MDX. Fully static, fast, and free to host.

## Features

- **Projects** with filters by area and a detailed page per project (video demo, highlights, gallery, stack, links), plus a separate **Labs & Tutorials** section
- **Books**: a bookshelf sorted onto shelves (Software, AI, Robotics, Stock market, Beyond tech…) with filters, sorting, grouping, chapter-based reading progress and a page per book (brief, chapter map, what I learned, notes, related work)
- **Publications**: your own papers, from work in progress to published
- **Courses** and **Papers**: courses with progress, and papers you've read on a shelf with your notes and review
- **Articles** written in Markdown/MDX. Each one has its own shareable page with reading time, table of contents, reading progress, share buttons (LinkedIn, X, email, copy link, native share) and tag pages
- **RSS feed**, **sitemap**, Open Graph / Twitter cards and JSON-LD for SEO and nice link previews
- **Dark / light mode** that follows the system and remembers the visitor's choice
- **Smooth page transitions**, accessible markup, mobile-first layout
- **Certificates gallery** with a lightbox
- **One page for both EGX courses** at `/learn/egx`: the same chart drawn as each course would, a comparison, and three questions that suggest where to start
- **EGX, simply**: a bilingual (English / Arabic) interactive course about the Egyptian stock market at `/learn/egx/en` and `/learn/egx/ar`: 12 chapters, one folder each
- **EGX, in depth** at `/learn/egx/advanced`: the mathematics of markets for readers who know the basics. Part 1 has 14 chapters with derivations, interactive figures, real EGX data, Python exercises and quizzes, a glossary in English and Arabic, a maths toolkit and a final checkpoint
- **Robotics reference** at `/learn/robotics`: ten modules drawn on one robot, with topics that stand alone, so each can be sent as a link. It opens with "What is a robot, and how do I begin one?", and the computer vision module is written, with interactive figures and quizzes
- **Analytics** in admin mode at `/admin/analytics`: visitors over time, top pages, referrers, countries, devices, clicks on the CV and links, busiest hours, and pages nobody opened (cookie-free, via GoatCounter)
- **Course analytics** in admin mode at `/admin/learning`, for both EGX courses and the robotics reference: for each chapter or topic, how many readers opened it, read to the end, started and finished the quiz, their score spread, which questions they get wrong, and which chapters stick in the final quiz
- **Data separate from code**: profile, menus, categories, shelves and page text live in `src/data/*.json`, so the site can be re-used for someone else
- **Auto-deploy** to GitHub Pages on every push to `master`, plus a CI build on every pull request

## Documentation

| | |
| --- | --- |
| [Onboarding](docs/onboarding.md) | Run it, the tech stack, the folder map, your first change |
| [Architecture](docs/architecture.md) | Characteristics, layers and dependency rules, features, fitness tests |
| [Content guide](docs/content-guide.md) | Add projects, labs, articles and books (shelves, chapters, progress) |
| [Analytics](docs/analytics.md) | Turn on visitor counting and use the dashboard |
| [White-label guide](docs/white-label.md) | Re-use or sell the portfolio for another person |
| [Decision records](docs/adr/) | Why things are the way they are |

## Quick start

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
npm test           # unit tests + architecture checks
```

## Admin mode (edit without code)

Go to **`/admin`** (e.g. `https://youssefabbas.com/admin/`) and sign in with your **username and password** to:

- write, edit, publish or unpublish **articles** (drafts stay hidden)
- add or edit **books** (status, dates, rating, brief, what you learned, cover)
- add or edit **projects** and labs (cover, videos, photo gallery, stack, links, write-up, featured on home)
- edit the **EGX courses** and the **robotics reference**, each in its own group, quizzes included
- edit your profile, experience, skills, certificates, menu, categories, page headings and analytics settings
- see your **visitor analytics** at `/admin/analytics` and **course and quiz results** at `/admin/learning` (see [docs/analytics.md](docs/analytics.md))

Each save is a commit to `master`, so GitHub Actions republishes the site in about a minute. The editor is [Sveltia CMS](https://github.com/sveltia/sveltia-cms).

While you're signed in, that browser also shows a small **Admin** bar on the site, with **Edit this page** on every article, book, project and lab, plus **+ New**, **Analytics**, **Editor** and **Exit**. Visitors never see it, and for them the site stays read-only. The session ends after 14 days or when you press **Exit**.

### One-time setup

1. Create a GitHub token: <https://github.com/settings/personal-access-tokens/new>
   - **Repository access:** *Only select repositories* → `myPorfolio`
   - **Permissions → Repository permissions → Contents:** *Read and write*
   - Pick an expiration, then *Generate token* and copy it.
2. In the repo, run:

   ```bash
   npm run admin:setup
   ```

   Paste the token and choose a username and a password (12+ characters; a few random words work well). Optionally paste a read-only GoatCounter API key so the same sign-in unlocks analytics (or add it later with `npm run admin:analytics`).
3. Commit and push `public/admin/credentials.json`.

**How it works:** the site has no server, so the token is stored in `credentials.json` **encrypted** with your username and password (PBKDF2, 600,000 rounds, then AES-256-GCM; see `public/admin/vault.js`). The file is public, but useless without both. Signing in unlocks the token in your browser only. Your password is never saved anywhere.

Keep the password long and unique, because anyone who gets it can edit the site. To change it, or when the token expires, run `npm run admin:setup` again and commit the new file. To lock everyone out right away, delete the token on GitHub.

## Adding content

Everything you'd want to change lives in **`src/content/`** (projects, labs, articles, books) or **`src/data/`** (profile, menus, categories, shelves, page text, analytics). You never need to touch page code to add content.

```bash
npm run new:project "My project"    # src/content/projects/my-project/index.mdx -> /projects/my-project
npm run new:lab "My lab"
npm run new:article "My article"
npm run new:chapter "Chapter title" # an EGX course chapter, in both languages
npm run new:depth "Chapter title"   # a chapter of the advanced EGX course
npm run new:topic pid-control       # start writing a planned topic of the robotics reference
npm run new:book "Book title"       # set topic, chapters and chaptersRead for the progress bar
npm run book:cover book-folder      # save the real cover, looked up by ISBN
npm run new:course "Course title"
npm run new:paper "Paper title"     # a paper you read; your review goes under the frontmatter
npm run new:publication "Title"     # a paper you are writing or have published
```

The full guide, including book shelves and chapter progress, is in [docs/content-guide.md](docs/content-guide.md).

## Project structure

```
src/
├── data/                  # owner data (JSON): profile, navigation, taxonomy, pages, analytics, about-page data
├── config/site.ts         # loads src/data and gives it types (no values of its own)
├── content/<collection>/<slug>/index.mdx   # projects, labs, articles, books, egx-guide
├── content/egx-advanced/  # the advanced EGX course: one folder for each chapter, and the maths toolkit
├── content/robotics/      # modules/<module>.yaml and topics/<slug>/
├── content.config.ts      # schemas: a content typo fails the build
├── lib/                   # pure logic, unit-tested: books/progress, analytics/*, egx/*, depth/*, robotics/*
├── utils/                 # helpers that read collections (getBooks, url, dates)
├── components/            # UI pieces; books/, egx/, depth/ and robotics/ hold feature components
├── layouts/               # BaseLayout, GuideLayout, DepthLayout, RoboticsLayout
├── pages/                 # routes, incl. admin/analytics.astro
└── styles/                # Tailwind theme (accent colour), the look of the teaching pages and each course's styles
public/admin/              # sign-in + editor (Sveltia CMS), config.yml, encrypted credentials.json
scripts/                   # new:*, admin:setup, admin:analytics
tests/                     # mirrors src/, plus architecture/ fitness tests
docs/                      # onboarding, architecture, guides, ADRs
```

See [docs/architecture.md](docs/architecture.md) for how they fit together.

## Deployment

**GitHub Pages (main):** every push to `master` publishes to `https://youssefabbas.com` via `.github/workflows/deploy.yml`. One-time setup: *Settings → Pages → Build and deployment → Source: GitHub Actions*. The custom domain is set on the same page. If it changes, update `SITE_URL` in the workflow (and `BASE_PATH` to `/<repo>` if you go back to a `github.io` address).

**Netlify (mirror):** `netlify.toml` holds the build settings (`npm run build`, publish `dist`, Node 24), so Netlify also deploys `master` and posts a preview link on every pull request.
