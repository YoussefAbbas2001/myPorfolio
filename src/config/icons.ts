/**
 * What each icon stands for. One meaning has one icon on every page: a calendar is always a date, a clock is always a
 * duration or something still to come. The records are typed by key, so a new category or status without an icon fails the build.
 * Icons that belong to one entry (a skill group, an interest, an EGX chapter) are in that entry's data instead.
 */
import type { IconName } from './icon-set';
import type { BookShelf, BookStatus, BookTopic, CourseStatus, PaperStatus, ProjectCategory, PublicationStatus } from './site';
import type { RobotPart } from '@/lib/robotics/outline';
import type { RelatedLink } from '@/utils/books';

export const categoryIcons: Record<ProjectCategory, IconName> = {
  ai: 'scan',
  robotics: 'robot',
  video: 'film',
  simulation: 'plane',
  embedded: 'chip',
  networking: 'network',
  finance: 'candles',
  tools: 'terminal',
};

export const shelfIcons: Record<BookShelf, IconName> = {
  software: 'monitor',
  ai: 'brain',
  robotics: 'robot',
  science: 'sigma',
  markets: 'chart',
  life: 'sprout',
};

export const topicIcons: Record<BookTopic, IconName> = {
  architecture: 'blocks',
  craft: 'puzzle',
  programming: 'code',
  networking: 'network',
  systems: 'terminal',
  ai: 'brain',
  vision: 'scan',
  robotics: 'robot',
  embedded: 'chip',
  signals: 'wave',
  math: 'sigma',
  fundamental: 'report',
  technical: 'candles',
  finance: 'wallet',
  economics: 'landmark',
  popsci: 'atom',
  design: 'coffee',
  growth: 'sprout',
  business: 'briefcase',
  history: 'hourglass',
  fiction: 'feather',
  other: 'book',
};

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
