/**
 * What the admin "Learning" dashboard knows about each course at build time: units in order, their page
 * addresses and their questions (with text), in the CatalogCourse shape of src/lib/learning/report.ts.
 *
 * To add a course: write a function that returns a CatalogCourse and add it to getLearningCatalog().
 * The course's pages must emit the events in src/lib/learning/contract.ts with the same course id.
 */
import { url } from '@/utils';
import { getChapters } from '@/utils/egx';
import { guidePath, langs } from '@/i18n/egx';
import type { CatalogCourse, CatalogUnit } from '@/lib/learning/report';

const languageNames = { en: 'English', ar: 'Arabic' } as const;

/** The bilingual EGX course: one unit per published chapter, plus the final quiz. */
export async function egxCatalog(): Promise<CatalogCourse> {
  const chapters = (await getChapters()).filter((c) => c.published);
  const units: CatalogUnit[] = chapters.map((c) => {
    const p = c.practice.en;
    return {
      id: c.slug,
      number: c.number,
      title: c.text.en.data.title,
      paths: langs.map((l) => url(guidePath(l, c.slug))),
      questions: [
        ...p.quiz.map((q, i) => ({ id: `q${i + 1}`, text: q.q, kind: 'quiz' as const })),
        ...p.checks.map((q) => ({ id: q.id, text: q.q, kind: 'check' as const })),
        ...p.sorts.map((g) => ({ id: g.id, text: g.title, kind: 'game' as const })),
        ...p.orders.map((g) => ({ id: g.id, text: g.title, kind: 'game' as const })),
      ],
    };
  });
  const finalQuiz: CatalogUnit = {
    id: 'final-quiz',
    title: 'Final quiz',
    paths: langs.map((l) => url(guidePath(l, 'final-quiz'))),
    questions: chapters.flatMap((c) =>
      c.practice.en.quiz.map((q, i) => ({ id: `${c.slug}.q${i + 1}`, text: `Ch. ${c.number}: ${q.q}`, kind: 'quiz' as const })),
    ),
  };
  return {
    id: 'egx',
    title: 'EGX, simply',
    home: [url('/learn/egx'), ...langs.map((l) => url(guidePath(l)))],
    units,
    extras: [finalQuiz],
    languages: Object.fromEntries(langs.map((l) => [url(guidePath(l)), languageNames[l]])),
  };
}

/** Every course the dashboard can show, in menu order. */
export async function getLearningCatalog(): Promise<CatalogCourse[]> {
  return [await egxCatalog()];
}
