// @ts-check
import { defineConfig } from 'astro/config';
import mdx from '@astrojs/mdx';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// SITE_URL and BASE_PATH let the same code deploy to GitHub Pages
// (https://<user>.github.io/<repo>) or a custom domain / Vercel / Netlify (base "/").
// On Netlify, URL is set automatically to the site's main address.
const site = process.env.SITE_URL ?? process.env.URL ?? 'https://youssefabbas2001.github.io';
const base = process.env.BASE_PATH ?? '/';

export default defineConfig({
  site,
  base,
  trailingSlash: 'ignore',
  // The admin pages are for the owner only, so they stay out of the sitemap.
  integrations: [mdx(), sitemap({ filter: (page) => !new URL(page).pathname.includes('/admin/') })],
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
