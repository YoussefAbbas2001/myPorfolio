/**
 * Turns raw path counts from the analytics service into a course report: a funnel per unit, quiz results per
 * question, score spreads, and the hardest questions. Pure and tested (tests/learning/report.test.ts).
 */
import { parseEventPath } from './events.ts';

/** What the site knows about a course at build time (titles, order, questions). */
export interface CatalogUnit {
  id: string;
  title: string;
  number?: number;
  /** Page addresses of the unit, e.g. one per language. */
  paths: string[];
  /** Quiz questions and in-text checks by id, with their text. */
  questions: { id: string; text: string; kind: 'quiz' | 'check' | 'game' }[];
}
export interface CatalogCourse {
  id: string;
  title: string;
  /** Address of the course home page(s). */
  home: string[];
  units: CatalogUnit[];
  /** Units like a final exam that have a quiz but no page of their own in the list. */
  extras?: CatalogUnit[];
  /** Label for each language prefix of the page paths, e.g. { "/learn/egx/en": "English" }. */
  languages?: Record<string, string>;
}

export interface PathCount {
  path: string;
  count: number;
}

export interface QuestionResult {
  id: string;
  text: string;
  kind: 'quiz' | 'check' | 'game';
  right: number;
  wrong: number;
  answered: number;
  /** 0 to 100, null with no answers. */
  accuracy: number | null;
}

export interface UnitResult {
  id: string;
  title: string;
  number?: number;
  visitors: number;
  read: Record<25 | 50 | 75 | 100, number>;
  quizStarted: number;
  quizFinished: number;
  retries: number;
  done: number;
  /** score → visitors, for each total seen. */
  scores: { score: number; total: number; count: number }[];
  /** Average score in percent, null with no finishes. */
  averageScore: number | null;
  questions: QuestionResult[];
  figures: { name: string; count: number }[];
}

export interface CourseReport {
  course: string;
  title: string;
  homeVisitors: number;
  /** Visitors summed over unit pages (one person reading three units counts three times). */
  unitVisits: number;
  completions: number;
  quizFinishes: number;
  averageScore: number | null;
  accuracy: number | null;
  units: UnitResult[];
  extras: UnitResult[];
  languages: { label: string; count: number }[];
  hardest: (QuestionResult & { unit: string })[];
  /** Events for units the catalog doesn't know (renamed or removed). */
  unknown: PathCount[];
}

const pct = (a: number, b: number) => (b ? Math.round((a / b) * 100) : null);
const norm = (p: string) => p.replace(/\/+$/, '') || '/';

function emptyUnit(u: CatalogUnit): UnitResult {
  return {
    id: u.id,
    title: u.title,
    number: u.number,
    visitors: 0,
    read: { 25: 0, 50: 0, 75: 0, 100: 0 },
    quizStarted: 0,
    quizFinished: 0,
    retries: 0,
    done: 0,
    scores: [],
    averageScore: null,
    questions: u.questions.map((q) => ({ ...q, right: 0, wrong: 0, answered: 0, accuracy: null })),
    figures: [],
  };
}

export function buildReport(course: CatalogCourse, counts: PathCount[], minAnswersForHardest = 3): CourseReport {
  const all = [...course.units, ...(course.extras ?? [])];
  const units = new Map(all.map((u) => [u.id, emptyUnit(u)]));
  const byPath = new Map<string, number>();
  for (const c of counts) byPath.set(norm(c.path), (byPath.get(norm(c.path)) ?? 0) + c.count);
  const unknown: PathCount[] = [];

  for (const [path, count] of byPath) {
    const e = parseEventPath(path);
    if (!e || e.course !== course.id) continue;
    const u = units.get(e.unit);
    if (!u) {
      unknown.push({ path, count });
      continue;
    }
    switch (e.kind) {
      case 'read':
        u.read[e.percent] += count;
        break;
      case 'start':
        u.quizStarted += count;
        break;
      case 'retry':
        u.retries += count;
        break;
      case 'done':
        u.done += count;
        break;
      case 'score': {
        u.quizFinished += count;
        const s = u.scores.find((x) => x.score === e.score && x.total === e.total);
        if (s) s.count += count;
        else u.scores.push({ score: e.score, total: e.total, count });
        break;
      }
      case 'figure': {
        const f = u.figures.find((x) => x.name === e.item);
        if (f) f.count += count;
        else u.figures.push({ name: e.item, count });
        break;
      }
      default: {
        let q = u.questions.find((x) => x.id === e.item);
        if (!q) {
          q = { id: e.item, text: e.item, kind: e.kind, right: 0, wrong: 0, answered: 0, accuracy: null };
          u.questions.push(q);
        }
        q[e.outcome] += count;
      }
    }
  }

  // Page visitors: every catalog path of the unit, ignoring a trailing slash.
  for (const unit of all) {
    const r = units.get(unit.id)!;
    r.visitors = unit.paths.reduce((s, p) => s + (byPath.get(norm(p)) ?? 0), 0);
    for (const q of r.questions) {
      q.answered = q.right + q.wrong;
      q.accuracy = pct(q.right, q.answered);
    }
    r.scores.sort((a, b) => a.total - b.total || a.score - b.score);
    const finished = r.scores.reduce((s, x) => s + x.count, 0);
    r.averageScore = finished ? Math.round((r.scores.reduce((s, x) => s + (x.score / x.total) * x.count, 0) / finished) * 100) : null;
    r.figures.sort((a, b) => b.count - a.count);
  }

  const list = course.units.map((u) => units.get(u.id)!);
  const extras = (course.extras ?? []).map((u) => units.get(u.id)!);
  const every = [...list, ...extras];
  const questions = every.flatMap((u) => u.questions.map((q) => ({ ...q, unit: u.title })));
  const right = questions.reduce((s, q) => s + q.right, 0);
  const answered = questions.reduce((s, q) => s + q.answered, 0);
  const finishes = every.reduce((s, u) => s + u.quizFinished, 0);
  const scoreSum = every.reduce((s, u) => s + u.scores.reduce((t, x) => t + (x.score / x.total) * x.count, 0), 0);

  const languages = Object.entries(course.languages ?? {}).map(([prefix, label]) => ({
    label,
    count: [...byPath].filter(([p]) => p === norm(prefix) || p.startsWith(`${norm(prefix)}/`)).reduce((s, [, c]) => s + c, 0),
  }));

  return {
    course: course.id,
    title: course.title,
    homeVisitors: course.home.reduce((s, p) => s + (byPath.get(norm(p)) ?? 0), 0),
    unitVisits: list.reduce((s, u) => s + u.visitors, 0),
    completions: every.reduce((s, u) => s + u.done, 0),
    quizFinishes: finishes,
    averageScore: finishes ? Math.round((scoreSum / finishes) * 100) : null,
    accuracy: pct(right, answered),
    units: list,
    extras,
    languages,
    hardest: questions
      .filter((q) => q.answered >= minAnswersForHardest)
      .sort((a, b) => (a.accuracy ?? 100) - (b.accuracy ?? 100) || b.answered - a.answered)
      .slice(0, 10),
    unknown,
  };
}

/** Which counted paths belong to a course: its pages and its events. */
export function belongsTo(course: CatalogCourse, path: string): boolean {
  const p = norm(path);
  if (p.startsWith(`learn/${course.id}/`)) return true;
  const pages = [...course.home, ...[...course.units, ...(course.extras ?? [])].flatMap((u) => u.paths)].map(norm);
  return pages.includes(p) || Object.keys(course.languages ?? {}).some((prefix) => p.startsWith(`${norm(prefix)}/`));
}
