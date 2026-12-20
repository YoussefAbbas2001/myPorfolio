# Youssef Abbas · Portfolio

Personal portfolio of **Youssef Abbas**, AI & Robotics Engineer: projects, articles, experience and certificates.

Built with [Astro](https://astro.build), [Tailwind CSS](https://tailwindcss.com) and MDX. Fully static, fast, and free to host.

## Features

- **Projects** with filters by area and a detailed page per project (video demo, highlights, gallery, stack, links), plus a separate **Labs & Tutorials** section
- **Books**: a bookshelf with reading stats, filters and a page per book (brief, what I learned, notes, related work)
- **Articles** written in Markdown/MDX. Each one has its own shareable page with reading time, table of contents, reading progress, share buttons (LinkedIn, X, email, copy link, native share) and tag pages
- **RSS feed**, **sitemap**, Open Graph / Twitter cards and JSON-LD for SEO and nice link previews
- **Dark / light mode** that follows the system and remembers the visitor's choice
- **Smooth page transitions**, accessible markup, mobile-first layout
- **Certificates gallery** with a lightbox
- **EGX, simply**: a bilingual (English / Arabic) interactive guide to the Egyptian stock market at `/learn/egx`
- **Auto-deploy** to GitHub Pages on every push to `master`, plus a CI build on every pull request

## Quick start

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

## Admin mode (edit without code)

Go to **`/admin`** (e.g. `https://youssefabbas2001.github.io/myPorfolio/admin/`) and sign in with your **username and password** to:

- write, edit, publish or unpublish **articles** (drafts stay hidden)
- add or edit **books** (status, dates, rating, brief, what you learned, cover)
- add or edit **projects** and labs (cover, videos, photo gallery, stack, links, write-up, featured on home)
- edit your profile, experience, skills and certificates

Each save is a commit to `master`, so GitHub Actions republishes the site in about a minute. The editor is [Sveltia CMS](https://github.com/sveltia/sveltia-cms).

While you're signed in, that browser also shows a small **Admin** bar on the site, with **Edit this page** on every article, book, project and lab, plus **+ New** and **Exit**. Visitors never see it, and for them the site stays read-only. The session ends after 14 days or when you press **Exit**.

### One-time setup

1. Create a GitHub token: <https://github.com/settings/personal-access-tokens/new>
   - **Repository access:** *Only select repositories* → `myPorfolio`
   - **Permissions → Repository permissions → Contents:** *Read and write*
   - Pick an expiration, then *Generate token* and copy it.
2. In the repo, run:

   ```bash
   npm run admin:setup
   ```

   Paste the token and choose a username and a password (12+ characters; a few random words work well).
3. Commit and push `public/admin/credentials.json`.

**How it works:** the site has no server, so the token is stored in `credentials.json` **encrypted** with your username and password (PBKDF2, 600,000 rounds, then AES-256-GCM; see `public/admin/vault.js`). The file is public, but useless without both. Signing in unlocks the token in your browser only. Your password is never saved anywhere.

Keep the password long and unique, because anyone who gets it can edit the site. To change it, or when the token expires, run `npm run admin:setup` again and commit the new file. To lock everyone out right away, delete the token on GitHub.

## How to add or update content

Everything you'd want to change lives in **`src/content/`** (projects and articles) or **`src/data/`** (profile, experience, skills, certificates). You never need to touch the page code to add content.

### Add a project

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

See [`src/content/projects/mark1-rov/`](src/content/projects/mark1-rov/) for a full example with a gallery, or [`robocon-robots/`](src/content/projects/robocon-robots/) for videos.

### Add a lab or tutorial

Workshops, hands-on labs and from-scratch implementations live in their own **Labs & Tutorials** section (`/labs`), separate from projects:

```bash
npm run new:lab "My lab title"
```

It works exactly like a project: `src/content/labs/<slug>/index.mdx` plus its images, live at `/labs/<slug>`. Example: [`src/content/labs/video-streaming/`](src/content/labs/video-streaming/).

### Write an article

```bash
npm run new:article "My article title"
```

Same idea: `src/content/articles/<slug>/index.mdx` plus its images, live at `/articles/<slug>` with its own share buttons. Use `![Alt text](./image.webp)` for images. `scripts/article-template.mdx` shows everything an article can contain (code, images, videos).

### Add a book

```bash
npm run new:book "Book title"
```

This creates `src/content/books/<slug>/index.mdx`, live at `/books/<slug>` once `draft` is false. Fill in:

- `status`: `reading`, `finished`, `paused` or `want`. Books you're reading show at the top with a progress bar (`progress: 40`).
- `started` / `finished`: a year (`2022`), a month (`2022-05`) or a day (`2022-05-14`). With two full dates the page shows how long it took.
- `brief` (shown on the card and at the top of the page), `takeaways` (the "What I learned" cards), `audience`, `rating` (1 to 5), `tags`.
- `cover: ./cover.webp` for a photo of the cover in the same folder. Leave it out and an original cover is drawn from the title, author and topic (`color` changes its colour).
- `related: [/labs/ml-from-scratch]` links your own projects, labs or articles. A wrong path stops the build.
- Anything under the frontmatter becomes the "My notes" section.

Books can also be added and edited from `/admin` (**Books** collection). Topics live in `bookTopics` in `src/config/site.ts`.

### EGX guide (bilingual, English / Arabic)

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

### Everything else

| I want to… | Edit |
| --- | --- |
| Change name, bio, email, socials, CV, photo | `src/data/profile.json` |
| Update experience, education, home page numbers | `src/data/experience.json` (logos go in `public/logos/`) |
| Update skills | `src/data/skills.json` |
| Edit the "Beyond work" hobbies on About | `src/data/interests.json` |
| Add a certificate | Image in `public/certificates/…`, then add it to `src/data/certificates.json` |
| Change navigation (including the Documents menu) or project categories | `src/config/site.ts` (also update the category list in `public/admin/config.yml`) |
| Add a book you read | `npm run new:book "Title"` or `/admin` → Books |
| Set or change the admin password | `npm run admin:setup`, then commit `public/admin/credentials.json` |
| Edit or add EGX guide chapters | `src/content/egx-guide/` and `src/i18n/egx/` (see above) |

Drafts (`draft: true`) show up in `npm run dev` but are not published. All frontmatter is checked by `src/content.config.ts`, so a typo fails the build with a clear message instead of breaking the live site.

## Project structure

```
src/
├── config/site.ts         # navigation, project categories
├── data/                  # profile, experience, skills, certificates (JSON, editable in /admin)
├── content/
│   ├── projects/<slug>/   # one folder per project: index.mdx + its images -> /projects/<slug>
│   ├── labs/<slug>/       # one folder per lab or tutorial                 -> /labs/<slug>
│   ├── articles/<slug>/   # one folder per article: index.mdx + its images -> /articles/<slug>
│   └── books/<slug>/      # one folder per book: index.mdx (+ cover)       -> /books/<slug>
├── content.config.ts      # schemas for projects & articles
├── components/            # small, reusable UI pieces
├── layouts/BaseLayout.astro
├── pages/                 # routes (home, projects, articles, about, rss, 404)
├── styles/global.css      # Tailwind + theme (accent colour lives here)
└── utils/                 # helpers (base-aware URLs, dates, reading time)
public/                    # static files: CV, certificates, logos, profile photo, favicon
scripts/                   # npm run new:project / new:lab / new:article / new:book
public/admin/              # admin login + editor (Sveltia CMS), config.yml, encrypted credentials.json
```

## Deployment

**GitHub Pages (main):** every push to `master` publishes to `https://youssefabbas2001.github.io/myPorfolio` via `.github/workflows/deploy.yml`. One-time setup: *Settings → Pages → Build and deployment → Source: GitHub Actions*. For a custom domain, add it there and change `SITE_URL` / `BASE_PATH` (to `/`) in the workflow.

**Netlify (mirror):** `netlify.toml` holds the build settings (`npm run build`, publish `dist`, Node 24), so Netlify also deploys `master` and posts a preview link on every pull request.
