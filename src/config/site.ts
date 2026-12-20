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

export const nav = [
  { label: 'About', href: '/about' },
  { label: 'Projects', href: '/projects' },
  { label: 'Labs', href: '/labs' },
  { label: 'Articles', href: '/articles' },
] as const;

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
