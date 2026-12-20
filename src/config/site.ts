import profile from '@/data/profile.json';

/**
 * Personal info comes from src/data/profile.json (editable in the admin at /admin).
 * Navigation and project categories stay here because they shape the site's structure.
 */
export const site = {
  ...profile,
  shortName: profile.name.split(' ').at(-1) ?? profile.name,
  locale: 'en-US',
};

export interface NavLink {
  label: string;
  href: string;
  /** One line shown under the label in dropdown menus. */
  description?: string;
}
export interface NavGroup {
  label: string;
  children: NavLink[];
}
export type NavItem = NavLink | NavGroup;

export const nav: NavItem[] = [
  { label: 'About', href: '/about' },
  { label: 'Projects', href: '/projects' },
  { label: 'Labs', href: '/labs' },
  { label: 'Articles', href: '/articles' },
  { label: 'Books', href: '/books' },
  {
    label: 'Documents',
    children: [
      {
        label: 'EGX Guide',
        href: '/learn/egx',
        description: 'The Egyptian stock market explained from zero, in English and Arabic',
      },
    ],
  },
];

/** Project categories, used for filters and badges. Add a new one here and use it in a project's frontmatter. */
export const projectCategories = {
  ai: 'AI & Vision',
  robotics: 'Robotics',
  video: 'Video & Streaming',
  simulation: 'Simulation & C++',
  embedded: 'Embedded',
  networking: 'Networking & Linux',
  tools: 'Tools & Learning',
} as const;

export type ProjectCategory = keyof typeof projectCategories;

/** Book topics, used for filters and designed covers. Add one here and use it in a book's frontmatter (also add it to public/admin/config.yml). */
export const bookTopics = {
  architecture: 'Software architecture',
  ai: 'AI & machine learning',
  programming: 'Programming & C++',
  robotics: 'Robotics & vision',
  finance: 'Finance & investing',
  math: 'Math & statistics',
  growth: 'Career & growth',
  other: 'Other',
} as const;

export type BookTopic = keyof typeof bookTopics;

/** Where a book is on my shelf. */
export const bookStatuses = {
  reading: 'Reading now',
  finished: 'Read',
  paused: 'Paused',
  want: 'Want to read',
} as const;

export type BookStatus = keyof typeof bookStatuses;
