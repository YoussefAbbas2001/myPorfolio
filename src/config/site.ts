/**
 * Single source of truth for personal info, links and navigation.
 * Edit this file to update your name, bio, socials or menu.
 */
export const site = {
  name: 'Youssef Abbas',
  shortName: 'Abbas',
  role: 'AI & Robotics Engineer',
  location: 'Alexandria, Egypt',
  tagline:
    'I build perception, autonomy and simulation systems: from sensor fusion on real robots to real-time C++ backends.',
  description:
    'Youssef Abbas, AI & Robotics Engineer. Computer vision, sensor fusion, ROS, simulation and embedded AI. Projects, articles and CV.',
  // Set to false to hide the "available" badge on the home page.
  availableForWork: true,
  availability: 'Open to AI, Robotics and Software roles',
  email: 'youssefabbas.2001.1911@gmail.com',
  cv: '/cv/Youssef_Abbas_CV.pdf',
  avatar: '/images/profile.webp',
  ogImage: '/images/og-default.png',
  socials: {
    github: 'https://github.com/YoussefAbbas2001',
    linkedin: 'https://www.linkedin.com/in/youssefabbas2001',
  },
  locale: 'en-US',
} as const;

export const nav = [
  { label: 'Projects', href: '/projects' },
  { label: 'Articles', href: '/articles' },
  { label: 'About', href: '/about' },
] as const;

/** Project categories, used for filters and badges. Add a new one here and use it in a project's frontmatter. */
export const projectCategories = {
  ai: 'AI & Vision',
  robotics: 'Robotics',
  simulation: 'Simulation & C++',
  embedded: 'Embedded',
  tools: 'Tools & Learning',
} as const;

export type ProjectCategory = keyof typeof projectCategories;
