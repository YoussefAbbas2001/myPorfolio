/** The picture of each topic: src/content/robotics/thumbs/<slug>.svg (or .webp, .png). See docs/content-guide.md. */
const files = import.meta.glob<string>('/src/content/robotics/thumbs/*.{svg,webp,png}', { eager: true, query: '?url&no-inline', import: 'default' });
const bySlug = new Map(Object.entries(files).map(([path, src]) => [path.split('/').pop()!.replace(/\.\w+$/, ''), src]));

export const topicThumb = (slug: string): string => bySlug.get(slug) ?? bySlug.get('_default')!;
