/**
 * What each icon stands for. One meaning has one icon on every page: a calendar is always a date, a clock is always a
 * duration or something still to come. The records are typed by key, so a new status without an icon fails the build.
 * Icons that belong to one entry (a skill group, a book topic, an EGX chapter) are in that entry's data instead.
 */
import type { IconName } from './icon-set';
import { taxonomyIcons, type BookStatus, type CourseStatus, type PaperStatus, type PublicationStatus } from './site';
import type { RobotPart } from '@/lib/robotics/outline';
import type { RelatedLink } from '@/utils/books';

/** Project categories, book shelves and topics name their icon in src/data/taxonomy.json. */
export const categoryIcons = taxonomyIcons.categories as Record<string, IconName>;
export const shelfIcons = taxonomyIcons.shelves as Record<string, IconName>;
export const topicIcons = taxonomyIcons.topics as Record<string, IconName>;

/** Where I stand with a book, a course, a paper, or one of my own publications. */
export const statusIcons: Record<BookStatus | CourseStatus | PaperStatus | PublicationStatus, IconName> = {
  reading: 'bookOpen',
  watching: 'play',
  finished: 'check',
  read: 'check',
  reference: 'bookMarked',
  paused: 'pause',
  want: 'bookmark',
  progress: 'pen',
  submitted: 'send',
  accepted: 'check',
  published: 'award',
};

/** The modules of the robotics reference, by the part of the robot they are about. */
export const partIcons: Record<RobotPart, IconName> = {
  robot: 'robot',
  wheels: 'wheel',
  battery: 'battery',
  board: 'board',
  chip: 'chip',
  computer: 'terminal',
  lidar: 'radar',
  camera: 'camera',
  arm: 'arm',
  network: 'network',
};

/** Pages of this site, wherever they are linked from. The menu's own icons are in data/navigation.json. */
export const kindIcons: Record<RelatedLink['kind'], IconName> = {
  Project: 'folder',
  Lab: 'flask',
  Article: 'doc',
  'Interactive guide': 'robot',
};
