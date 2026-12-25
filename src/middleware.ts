/** Runs on every page as it is built: names of organizations become links. See lib/content/org-links.ts. */
import { defineMiddleware } from 'astro:middleware';
import { organizations } from '@/data/organizations';
import { linkOrganizations } from '@/lib/content/org-links';

export const onRequest = defineMiddleware(async (_context, next) => {
  const response = await next();
  if (!response.headers.get('content-type')?.includes('text/html')) return response;
  return new Response(linkOrganizations(await response.text(), organizations), response);
});
