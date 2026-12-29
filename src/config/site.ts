/**
 * The typed entry point to the site's settings.
 *
 * Nothing here is specific to one person: every value comes from a JSON file in src/data/
 * (editable in /admin). This file only gives that data types, so the rest of the code can rely on it
 * and a typo in a category key fails the build. See docs/architecture.md, "Data and logic".
 */
import profile from '@/data/profile.json';
import navigation from '@/data/navigation.json';
import taxonomy from '@/data/taxonomy.json';
import analyticsSettings from '@/data/analytics.json';
import { goatcounterEndpoint } from '@/lib/analytics/settings';

export const site = {
  ...profile,
  shortName: profile.name.split(' ').at(-1) ?? profile.name,
  locale: 'en-US',
};

// ------------------------------------------------------------------ Navigation

export interface NavLink {
  label: string;
  href: string;
  /** One line shown under the label in dropdown menus. */
  description?: string;
  /** Icon shown beside the link (a name from config/icon-set.ts). */
  icon?: string;
  /** Small heading above the link in dropdown menus, e.g. "Courses". Links next to each other share one. */
  section?: string;
  /** Only show the link once this content collection has a published entry, so the menu never leads to an empty page. */
  collection?: string;
}
export interface NavGroup {
  label: string;
  icon?: string;
  /** One line shown at the top of the dropdown. */
  description?: string;
  /** On this group's pages the top bar shows the section's name, and the owner signs the footer instead. */
  signed?: boolean;
  children: NavLink[];
}
export type NavItem = NavLink | NavGroup;

/** Main menu, from src/data/navigation.json. */
export const nav: NavItem[] = navigation.items;

// ------------------------------------------------------------------ Projects

/**
 * Categories, shelves and topics are lists in src/data/taxonomy.json, so /admin can add to them. Content names one by
 * its key, and content.config.ts stops the build when no such key exists.
 */
const byKey = <T extends { key: string }, V>(list: T[], value: (item: T) => V): Record<string, V> => Object.fromEntries(list.map((item) => [item.key, value(item)]));

/** Project categories, used for filters and badges: key → label. */
export const projectCategories = byKey(taxonomy.projectCategories, (c) => c.label);
export type ProjectCategory = string;

// ------------------------------------------------------------------ Books

/**
 * Books sit on a shelf (a broad category such as "Software engineering" or "Stock market & investing")
 * and have a topic inside it ("Design patterns & clean code", "Technical analysis"). A book only names
 * its topic; the shelf comes from the topic. Both live in src/data/taxonomy.json.
 */
export type BookShelf = string;
export type BookTopic = string;
export type BookShelfGroup = keyof typeof taxonomy.bookShelfGroups;
export type BookStatus = keyof typeof taxonomy.bookStatuses;

export interface ShelfInfo {
  label: string;
  group: BookShelfGroup;
  description: string;
  /** Background colours for designed covers on this shelf. */
  palette: string[];
}
export interface TopicInfo {
  label: string;
  shelf: BookShelf;
}

export const bookShelves = byKey(taxonomy.bookShelves, (s) => s as ShelfInfo);
export const bookShelfGroups = taxonomy.bookShelfGroups as Record<BookShelfGroup, string>;
export const bookTopicInfo = byKey(taxonomy.bookTopics, (t): TopicInfo => t);
/** Topic key → label, e.g. { craft: 'Design patterns & clean code' }. */
export const bookTopics = byKey(taxonomy.bookTopics, (t) => t.label);
/** Where a book is on my shelf. */
export const bookStatuses = taxonomy.bookStatuses as Record<BookStatus, string>;

/** The icon of each category, shelf and topic, chosen beside its label. */
export const taxonomyIcons = {
  categories: byKey(taxonomy.projectCategories, (c) => c.icon),
  shelves: byKey(taxonomy.bookShelves, (s) => s.icon),
  topics: byKey(taxonomy.bookTopics, (t) => t.icon),
};

// ------------------------------------------------------------------ Courses and papers

/** Courses and papers use the same topics as books (bookTopics) and have their own statuses. */
export type CourseStatus = keyof typeof taxonomy.courseStatuses;
export type PaperStatus = keyof typeof taxonomy.paperStatuses;
export const courseStatuses = taxonomy.courseStatuses as Record<CourseStatus, string>;
export const paperStatuses = taxonomy.paperStatuses as Record<PaperStatus, string>;

// ------------------------------------------------------------------ Publications

/** Where one of my own papers stands, from work in progress to published. */
export type PublicationStatus = keyof typeof taxonomy.publicationStatuses;
export const publicationStatuses = taxonomy.publicationStatuses as Record<PublicationStatus, string>;

// ------------------------------------------------------------------ Analytics

export interface AnalyticsSettings {
  /** Which service counts visits. Only "goatcounter" is built in; see src/lib/analytics to add another. */
  provider: 'goatcounter' | 'none';
  goatcounter: {
    /** Your GoatCounter site code: "abc" for https://abc.goatcounter.com (a pasted address or snippet works too). Empty turns analytics off. */
    code: string;
    /** Only for a self-hosted GoatCounter, e.g. https://stats.example.com. */
    endpoint: string;
  };
  /** Count your own visits while signed in to admin mode. Off by default so your numbers stay honest. */
  countAdminVisits: boolean;
  /** Count clicks on the CV, email, social and outbound links as events. */
  trackEvents: boolean;
  /** Count what readers do in the courses: quiz answers and scores, reading depth, figures, chapters done. */
  trackLearning?: boolean;
}

export const analytics = analyticsSettings as AnalyticsSettings;

/** The GoatCounter address (no trailing slash), or null when analytics is off. */
export function analyticsEndpoint(settings: AnalyticsSettings = analytics): string | null {
  if (settings.provider !== 'goatcounter') return null;
  return goatcounterEndpoint(settings.goatcounter.code, settings.goatcounter.endpoint);
}
