import data from './interests.json';

export interface Interest {
  /** Icon name from config/icon-set.ts: chart, book, globe, users, terminal, robot, ... */
  icon: string;
  title: string;
  text: string;
}

/** The "Beyond work" section on the About page. Content lives in interests.json, editable in /admin. */
export const interests: { title: string; intro: string; items: Interest[] } = data;
