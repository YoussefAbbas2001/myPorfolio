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

## How to update content

| I want to… | Edit |
| --- | --- |
| Change name, bio, email, socials, menu | `src/config/site.ts` |
| Update experience, education, headline numbers | `src/data/experience.ts` |
| Update skills | `src/data/skills.ts` |
| Add a certificate | Put the image in `public/certificates/…` and add a line in `src/data/certificates.ts` |
| Replace the CV | `public/cv/Youssef_Abbas_CV.pdf` |
| Add a project | Add a `.mdx` file in `src/content/projects/` (copy an existing one) |
| Write an article | `npm run new:article "My title"`, then edit the new file in `src/content/articles/` |

Articles and projects with `draft: true` show up in `npm run dev` but are not published. See `src/content/articles/_template.mdx` for everything an article can contain (code, images, embedded videos).

Frontmatter is validated by `src/content.config.ts`, so a typo fails the build instead of breaking the site.

## Project structure

```
src/
├── config/site.ts         # personal info, links, navigation, project categories
├── data/                  # experience, skills, certificates (typed TS data)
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
```

## Deployment

**Netlify (current):** `netlify.toml` holds the build settings (`npm run build`, publish `dist`, Node 24), so every push to `master` deploys automatically and every pull request gets a preview link. Netlify's own `URL` is used for canonical links and social previews; to use a custom domain, add it in Netlify and set the `SITE_URL` environment variable to it.

**GitHub Pages (optional):** enable Pages with *Settings → Pages → Source: GitHub Actions*, then run the "Deploy to GitHub Pages" workflow (or re-enable its `push` trigger). It serves the site at `https://youssefabbas2001.github.io/myPorfolio`.
