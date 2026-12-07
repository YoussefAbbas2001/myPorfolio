import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { site } from '@/config/site';
import { getArticles, url } from '@/utils';

export async function GET(context: APIContext) {
  const articles = await getArticles();
  return rss({
    title: `${site.name} · Articles`,
    description: site.description,
    site: context.site!,
    items: articles.map((a) => ({
      title: a.data.title,
      description: a.data.description,
      pubDate: a.data.date,
      categories: a.data.tags,
      link: url(`/articles/${a.id}/`),
    })),
    customData: `<language>en-us</language>`,
  });
}
