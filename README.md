# Youssef Abbas · Portfolio

Personal portfolio of **Youssef Abbas**, AI & Robotics Engineer: projects, articles, experience and certificates.

Built with [Astro](https://astro.build), [Tailwind CSS](https://tailwindcss.com) and MDX. Fully static, fast, and free to host.

## Features

- **Projects** with filters by area and a detailed page per project (video demo, highlights, stack, links)
- **Articles** written in Markdown/MDX. Each one has its own shareable page with reading time, table of contents, reading progress, share buttons (LinkedIn, X, email, copy link, native share) and tag pages
- **RSS feed**, **sitemap**, Open Graph / Twitter cards and JSON-LD for SEO and nice link previews
- **Dark / light mode** that follows the system and remembers the visitor's choice
- **Smooth page transitions**, accessible markup, mobile-first layout
- **Certificates gallery** with a lightbox
- **Auto-deploy** to GitHub Pages on every push to `master`, plus a CI build on every pull request

## Quick start

```bash
npm install
npm run dev        # http://localhost:4321
npm run build      # type-check + production build into dist/
npm run preview    # serve the production build
```

## Admin panel (edit without code)

The site has a built-in admin at **`/admin`** (e.g. `https://youssefabbas2001.github.io/myPorfolio/admin/`), powered by [Sveltia CMS](https://github.com/sveltia/sveltia-cms). From there you can:

- write, edit, publish or unpublish **articles** (drafts stay hidden)
- add or edit **projects** (cover image, video, stack, links, write-up, featured on home)
- edit your **profile**: name, headline, bio, availability badge, email, socials, photo, CV
- edit **experience & education** (with logos), **skills**, **certificates** and the home page numbers
- upload images

Each save is a commit to `master`, so GitHub Actions republishes the site in about a minute.

### Signing in (one-time)

1. Create a GitHub token: <https://github.com/settings/personal-access-tokens/new>
   - **Repository access:** *Only select repositories* → `myPorfolio`
   - **Permissions → Repository permissions → Contents:** *Read and write*
   - Set an expiration you're comfortable with, then *Generate token* and copy it.
2. Open `/admin`, click **Sign In Using Access Token**, and paste the token.

The token stays in your browser. Don't share it. If it leaks, delete it on the same GitHub page.

## How to update content in code

| I want to… | Edit |
| --- | --- |
| Change name, bio, email, socials, CV, photo | `src/data/profile.json` |
| Update experience, education, headline numbers | `src/data/experience.json` |
| Update skills | `src/data/skills.json` |
| Add a certificate | Put the image in `public/certificates/…` and add it to `src/data/certificates.json` |
| Add a project | Add a `.mdx` file in `src/content/projects/` (copy an existing one) |
| Write an article | `npm run new:article "My title"`, then edit the new file in `src/content/articles/` |
| Change navigation or project categories | `src/config/site.ts` (also update the category list in `public/admin/config.yml`) |

Articles and projects with `draft: true` show up in `npm run dev` but are not published. See `scripts/article-template.mdx` for everything an article can contain (code, images, embedded videos).

Frontmatter is validated by `src/content.config.ts`, so a typo fails the build instead of breaking the site.

## Project structure

```
src/
├── config/site.ts         # navigation, project categories
├── data/                  # profile, experience, skills, certificates (JSON, editable in /admin)
├── content/
│   ├── projects/*.mdx     # one file per project  -> /projects/<file-name>
│   └── articles/*.mdx     # one file per article  -> /articles/<file-name>
├── content.config.ts      # schemas for projects & articles
├── components/            # small, reusable UI pieces
├── layouts/BaseLayout.astro
├── pages/                 # routes (home, projects, articles, about, rss, 404)
├── styles/global.css      # Tailwind + theme (accent colour lives here)
└── utils/                 # helpers (base-aware URLs, dates, reading time)
public/                    # static files: CV, certificates, images, favicon
public/admin/              # admin panel (Sveltia CMS) and its config.yml
```

## Deployment

**GitHub Pages (main):** every push to `master` publishes to `https://youssefabbas2001.github.io/myPorfolio` via `.github/workflows/deploy.yml`. One-time setup: *Settings → Pages → Build and deployment → Source: GitHub Actions*. For a custom domain, add it there and change `SITE_URL` / `BASE_PATH` (to `/`) in the workflow.

**Netlify (mirror):** `netlify.toml` holds the build settings (`npm run build`, publish `dist`, Node 24), so Netlify also deploys `master` and posts a preview link on every pull request.
