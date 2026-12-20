import type { Lang } from '../index';
import type { GlossaryKey } from '../glossary';
import type { Myth, QuizQuestion } from './types';
import * as ch1 from './what-is-the-stock-market';

export type { Myth, QuizQuestion } from './types';

export interface ChapterExtras {
  glossaryKeys: GlossaryKey[];
  myths: Record<Lang, Myth[]>;
  quiz: Record<Lang, QuizQuestion[]>;
}

/** Quiz, myths and glossary for each written chapter, keyed by slug. */
export const chapterExtras: Record<string, ChapterExtras> = {
  'what-is-the-stock-market': ch1,
};
