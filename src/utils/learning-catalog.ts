/**
 * What the admin "Learning" dashboard knows about each course at build time: units in order, their page
 * addresses and their questions (with text), in the CatalogCourse shape of src/lib/learning/report.ts.
 *
 * To add a course: write a function that returns a CatalogCourse and add it to getLearningCatalog().
 * The course's pages must emit the events in src/lib/learning/contract.ts with the same course id.
 */
import { getEntry } from "astro:content";
import { url } from "@/utils";
import { getChapters } from "@/utils/egx";
import { guidePath, langs } from "@/i18n/egx";
import depth from "@/data/egx-advanced.json";
import { depthPath, getDepth } from "@/utils/depth";
import { getRoboticsCatalog, roboticsPath } from "@/utils/robotics";
import type { CatalogCourse, CatalogUnit } from "@/lib/learning/report";

const languageNames = { en: "English", ar: "Arabic" } as const;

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
        ...p.quiz.map((q, i) => ({
          id: `q${i + 1}`,
          text: q.q,
          kind: "quiz" as const,
        })),
        ...p.checks.map((q) => ({
          id: q.id,
          text: q.q,
          kind: "check" as const,
        })),
        ...p.sorts.map((g) => ({
          id: g.id,
          text: g.title,
          kind: "game" as const,
        })),
        ...p.orders.map((g) => ({
          id: g.id,
          text: g.title,
          kind: "game" as const,
        })),
      ],
    };
  });
  const finalQuiz: CatalogUnit = {
    id: "final-quiz",
    title: "Final quiz",
    paths: langs.map((l) => url(guidePath(l, "final-quiz"))),
    questions: chapters.flatMap((c) =>
      c.practice.en.quiz.map((q, i) => ({
        id: `${c.slug}.q${i + 1}`,
        text: `Ch. ${c.number}: ${q.q}`,
        kind: "quiz" as const,
      })),
    ),
  };
  return {
    id: "egx",
    title: "EGX, simply",
    home: [url("/learn/egx"), ...langs.map((l) => url(guidePath(l)))],
    units,
    extras: [finalQuiz],
    languages: Object.fromEntries(
      langs.map((l) => [url(guidePath(l)), languageNames[l]]),
    ),
  };
}

/**
 * The robotics reference: one unit per written topic, in module order. Module pages and the intro count as the
 * course home, since they only list topics.
 */
export async function roboticsCatalog(): Promise<CatalogCourse> {
  const { modules, topics } = await getRoboticsCatalog();
  const moduleTitle = new Map(modules.map((m) => [m.slug, m.title]));
  const written = topics.filter((t) => t.written);
  // Name the module next to the topic only once topics come from more than one module.
  const manyModules = new Set(written.map((t) => t.module)).size > 1;
  const units: CatalogUnit[] = written.map((t, i) => ({
    id: t.slug,
    number: i + 1,
    title: manyModules
      ? `${t.title} · ${moduleTitle.get(t.module) ?? t.module}`
      : t.title,
    paths: [url(t.path)],
    questions: [
      ...t.quiz.map((q) => ({ id: q.id, text: q.text, kind: "quiz" as const })),
      ...t.checks.map((q) => ({
        id: q.id,
        text: q.text,
        kind: "check" as const,
      })),
    ],
  }));
  return {
    id: "robotics",
    title: "Robotics reference",
    home: [url(roboticsPath()), ...modules.map((m) => url(m.path))],
    units,
  };
}

/** "EGX, in depth": one unit per chapter, then the maths toolkit and the final checkpoint, which repeats the chapters' questions. */
export async function depthCatalog(): Promise<CatalogCourse> {
  const chapters = await getDepth();
  const toolkit = (await getEntry("egxAdvancedPractice", "toolkit"))!.data.quiz;
  const units: CatalogUnit[] = chapters.map((c) => ({
    id: c.slug,
    number: c.data.number,
    title: c.data.title,
    paths: [url(depthPath(c.slug))],
    questions: [
      ...c.practice.quiz.map((q) => ({ id: q.id, text: q.q, kind: "quiz" as const })),
      ...c.practice.checks.map((q) => ({ id: q.id, text: q.q, kind: "check" as const })),
    ],
  }));
  return {
    id: "egx-advanced",
    title: depth.title,
    home: [url(depthPath()), url(depthPath("glossary"))],
    units,
    extras: [
      {
        id: "toolkit",
        title: "Maths toolkit",
        paths: [url(depthPath("toolkit"))],
        questions: toolkit.map((q) => ({ id: q.id, text: q.q, kind: "quiz" as const })),
      },
      {
        id: "checkpoint",
        title: "Final checkpoint",
        paths: [url(depthPath("checkpoint"))],
        questions: chapters.flatMap((c) => c.practice.quiz.map((q) => ({ id: `${c.slug}.${q.id}`, text: `Ch. ${c.label}: ${q.q}`, kind: "quiz" as const }))),
      },
    ],
  };
}

/** Every course the dashboard can show, in menu order. */
export async function getLearningCatalog(): Promise<CatalogCourse[]> {
  return [await egxCatalog(), await depthCatalog(), await roboticsCatalog()];
}
