/** The practice file of a topic (practice.yaml): short checks inside the text, and the quiz at the end. */
export interface Question {
  /** Never changes once published: saved answers and the statistics use it. */
  id: string;
  q: string;
  options: string[];
  /** Which option is right, counting from 1. */
  correct: number;
  /** Shown after answering, right or wrong. */
  why: string;
}
export interface Practice {
  checks: Question[];
  quiz: Question[];
}

export function practiceProblems(p: Practice): string[] {
  const out: string[] = [];
  const all = [...p.checks, ...p.quiz];
  for (const q of all) {
    if (q.correct < 1 || q.correct > q.options.length) out.push(`"${q.id}": "correct" is ${q.correct}, but there are ${q.options.length} options`);
  }
  const ids = all.map((q) => q.id);
  for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) out.push(`the id "${id}" is used twice`);
  return out;
}
