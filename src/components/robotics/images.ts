import type { TopicEntry } from '@/utils/robotics';

export type TopicImage = TopicEntry['data']['images'][number];

/** A picture of a topic by its key, or an error that says which file to fix. */
export function findImage({ entry }: { entry: TopicEntry }, key: string): TopicImage {
  const image = entry.data.images.find((i) => i.key === key);
  if (!image) throw new Error(`Robotics reference: topics/${entry.id}/index.mdx uses the picture "${key}", but its "images" list doesn't have it`);
  return image;
}
