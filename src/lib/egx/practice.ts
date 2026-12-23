/**
 * The practice file of a chapter (practice.en.yaml / practice.ar.yaml): its words, myths, games and quizzes.
 * Pure helpers only, so the rules are easy to test (tests/egx/practice.test.ts).
 */

export interface Question {
  q: string;
  options: string[];
  /** Which option is right, counting from 1. */
  correct: number;
  /** Shown after answering, right or wrong. */
  why: string;
}
/** A one-question check in the middle of the text: <Check id="..." /> */
export interface Check extends Question {
  id: string;
}
/** Put each item in the right box: <SortGame id="..." /> */
export interface SortGame {
  id: string;
  title: string;
  boxes: string[];
  items: { text: string; box: number; why: string }[];
}
/** Put the steps in order; write them in the right order: <OrderGame id="..." /> */
export interface OrderGame {
  id: string;
  title: string;
  steps: string[];
}
export interface Word {
  /** Same in both languages. Used in the text as <Term k="key">. */
  key: string;
  term: string;
  def: string;
}
export interface Practice {
  words: Word[];
  myths: { myth: string; truth: string }[];
  checks: Check[];
  sorts: SortGame[];
  orders: OrderGame[];
  quiz: Question[];
}

/** Problems inside one practice file: an answer that points to an option that doesn't exist, repeated ids… */
export function practiceProblems(p: Practice): string[] {
  const out: string[] = [];
  const question = (q: Question, where: string) => {
    if (q.correct < 1 || q.correct > q.options.length) out.push(`${where}: "correct" is ${q.correct}, but there are ${q.options.length} options`);
  };
  p.quiz.forEach((q, i) => question(q, `quiz question ${i + 1}`));
  p.checks.forEach((q) => question(q, `check "${q.id}"`));
  for (const g of p.sorts) {
    g.items.forEach((it) => {
      if (it.box < 1 || it.box > g.boxes.length) out.push(`sort game "${g.id}": "${it.text}" goes in box ${it.box}, but there are ${g.boxes.length} boxes`);
    });
  }
  const repeated = (names: string[], what: string) => {
    for (const n of new Set(names.filter((x, i) => names.indexOf(x) !== i))) out.push(`${what} "${n}" is used twice`);
  };
  repeated(p.words.map((w) => w.key), 'word key');
  repeated([...p.checks, ...p.sorts, ...p.orders].map((x) => x.id), 'id');
  return out;
}

/** Differences that would make one language behave differently from the other. */
export function parityProblems(a: Practice, b: Practice): string[] {
  const out: string[] = [];
  const shape = (p: Practice): Record<string, string> => ({
    'word keys': p.words.map((w) => w.key).join(', '),
    'number of myths': String(p.myths.length),
    'checks (id: right answer / options)': p.checks.map((c) => `${c.id}: ${c.correct}/${c.options.length}`).join(', '),
    'sort games (id: box of each item)': p.sorts.map((s) => `${s.id}: ${s.items.map((i) => i.box).join('')}/${s.boxes.length}`).join(', '),
    'order games (id: steps)': p.orders.map((o) => `${o.id}: ${o.steps.length}`).join(', '),
    'quiz (right answer / options)': p.quiz.map((q) => `${q.correct}/${q.options.length}`).join(', '),
  });
  const x = shape(a);
  const y = shape(b);
  for (const key of Object.keys(x)) if (x[key] !== y[key]) out.push(`${key} differ: [${x[key]}] and [${y[key]}]`);
  return out;
}
