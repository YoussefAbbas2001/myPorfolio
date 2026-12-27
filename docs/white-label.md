# White-label guide

How to turn this portfolio into someone else's, for a client or as a product. Because owner data is kept apart
from code ([ADR 0002](adr/0002-separate-data-from-code.md)), most of the work is editing JSON and replacing content.

## Checklist

### 1. Identity (data)

| Change | Where |
| --- | --- |
| Name, role, tagline, bio, email, socials, CV, photo, share image | `src/data/profile.json` (or /admin → Profile) |
| Experience, education, home-page numbers | `src/data/experience.json` (logos in `public/logos/`) |
| Skills, hobbies, certificates | `src/data/skills.json`, `interests.json`, `certificates.json` |
| Section page titles, intros, SEO descriptions | `src/data/pages.json` (`{name}` is filled in for you) |
| Menu | `src/data/navigation.json` |
| Project categories, book shelves/topics/statuses | `src/data/taxonomy.json`, then `npm run admin:sync` |
| Analytics | `src/data/analytics.json` with the client's own GoatCounter code ([analytics.md](analytics.md)) |

### 2. Content

Delete or replace the folders in `src/content/projects`, `labs`, `articles` and `books`. Keep one of each as a
template until the client's first entries exist (`npm run new:project "…"` etc. also creates templates).
Remove `/learn/egx` if the client doesn't want the EGX guide: delete `src/content/egx-guide`, `src/i18n/egx`,
`src/components/egx`, `src/lib/egx`, `src/pages/learn/egx`, `src/layouts/GuideLayout.astro`, `src/styles/egx.css`,
`tests/egx`, `src/data/egx*.json`, `src/utils/egx.ts`, `scripts/new-egx-chapter.mjs`, its collections in `src/content.config.ts`
and `public/admin/config.yml`, and its entry in `navigation.json` and the Labs page.
The advanced course goes with it: `src/content/egx-advanced`, `src/components/depth`, `src/lib/depth`, `src/layouts/DepthLayout.astro`,
`src/styles/depth.css`, `src/utils/depth.ts`, `tests/depth`, `scripts/egx-advanced-data.mjs` and `scripts/new-depth-chapter.mjs`.
Remove `/learn/robotics` the same way: `src/content/robotics`, `src/components/robotics`, `src/lib/robotics`,
`src/pages/learn/robotics`, `src/layouts/RoboticsLayout.astro`, `src/styles/robotics.css`, `src/utils/robotics.ts`, `tests/robotics`,
`scripts/new-robotics-topic.mjs`, its collections in the same two files, and its entry in `navigation.json`.

### 3. Look

- Accent colour: the `--color-accent-*` variables at the top of `src/styles/global.css`.
- Look of everything under Teaching (courses, labs, articles): the `--t-*` variables at the top of `src/styles/teaching.css`.
- Fonts: imported in `src/layouts/BaseLayout.astro` (`@fontsource-variable/inter`).
- Footer signature on the teaching pages: `src/data/wordmark.svg` (strokes in `currentColor`; each letter is a `<g>` numbered with `--i`).
- Favicon and app icons: `public/favicon.svg`, `public/favicon.ico`, `public/apple-touch-icon.png`, `public/icon-192.png`, `public/icon-512.png` and `public/site.webmanifest`. Default share image: `public/images/og-default.png`.
- Book cover colours: each shelf's `palette` in `taxonomy.json`.

### 4. Deployment and admin (these hold the repository and address)

| File | Change |
| --- | --- |
| `.github/workflows/deploy.yml` | `SITE_URL` and `BASE_PATH` (use `/` for a custom domain) |
| `astro.config.mjs` | The fallback `site` URL |
| `public/admin/config.yml` | `backend.repo`, `site_url`, `display_url` |
| `public/admin/credentials.json` | Delete, then run `npm run admin:setup` with the client's token and password |
| `scripts/admin-setup.mjs` | The repository name in the printed instructions |
| `package.json` | `name` |

### 5. Verify

```bash
grep -rn "Youssef\|Abbas\|myPorfolio" --exclude-dir=node_modules --exclude-dir=dist .   # replace with the old owner's name
npm test && npm run build
```

`npm test` includes a check that the owner's name (read from `profile.json`) never appears in code, so a missed
hard-coded name fails CI.

## Selling it: what to hand over

- The repository (or a template copy with content removed).
- `docs/` as the client's manual: content guide for editors, onboarding and architecture for developers.
- A short handover: their `/admin` username, how to change the password (`npm run admin:setup`), and how to read
  `/admin/analytics`.
- Licensing: check the licences of fonts and any images you leave in place, and add a `LICENSE` that fits the deal.
