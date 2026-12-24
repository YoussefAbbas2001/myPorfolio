// @ts-check
import { existsSync, readFileSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// SITE_URL and BASE_PATH let the same code deploy to GitHub Pages
// (https://<user>.github.io/<repo>) or a custom domain / Vercel / Netlify (base "/").
// On Netlify, URL is set automatically to the site's main address.
const site = process.env.SITE_URL ?? process.env.URL ?? 'https://youssefabbas.com';
const base = process.env.BASE_PATH ?? '/';

/** A robotics topic that isn't written yet. Its page only says that the lesson is coming, so search engines skip it. */
const isComing = (/** @type {string} */ path) => {
  const slug = path.match(/\/learn\/robotics\/([^/]+)/)?.[1];
  if (!slug || existsSync(`src/content/robotics/modules/${slug}.yaml`)) return false;
  const text = `src/content/robotics/topics/${slug}/index.mdx`;
  return !existsSync(text) || /^draft: true/m.test(readFileSync(text, 'utf8'));
};

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  // The admin pages are for the owner only, so they stay out of the sitemap.
  integrations: [
    mdx(),
    sitemap({
      filter: (page) => {
        const { pathname } = new URL(page);
        return !pathname.includes('/admin/') && !isComing(pathname);
      },
    }),
  ],
  // Old links keep working after pages move.
  // Targets need the base path, which Astro doesn't add to redirect destinations.
  redirects: Object.fromEntries(
    Object.entries({
      '/projects/rov-video-streaming': '/labs/video-streaming',
      '/projects/ml-from-scratch': '/labs/ml-from-scratch',
      '/projects/filterha': '/labs/filterha',
      '/projects/mate-rov': '/projects/mark1-rov',
    }).map(([from, to]) => [from, `${base.replace(/\/$/, '')}${to}`]),
  ),
  markdown: {
    shikiConfig: {
      themes: { light: 'github-light', dark: 'github-dark-dimmed' },
      wrap: true,
    },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
