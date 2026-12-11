import data from './interests.json';

export interface Interest {
  /** Icon name from components/Icon.astro: chart, book, globe, users, terminal, robot, play, ... */
  icon: string;
  title: string;
  text: string;
}

/** The "Beyond work" section on the About page. Content lives in interests.json, editable in /admin. */
export const interests: { title: string; intro: string; items: Interest[] } = data;
