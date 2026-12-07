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
  integrations: [mdx(), sitemap()],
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
