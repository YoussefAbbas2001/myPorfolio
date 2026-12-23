/**
 * The contract between course pages and analytics. A course (EGX guide, robotics reference, any future one)
 * dispatches these DOM events on `document`; it never talks to an analytics service. The bridge
 * (bridge.ts, loaded on every page by components/LearningTracker.astro) listens and records them.
 *
 *   learn:answer  { course, topic, kind: 'check' | 'quiz' | 'game', id, right, first, choice? }
 *   learn:start   { course, topic }                    a quiz was started
 *   learn:quiz    { course, topic, score, total, first } a quiz was finished
 *   learn:done    { course, topic }                    the reader marked the topic as done
 *   learn:figure  { course, topic, id, title? }        first touch of an interactive figure
 *
 * Reading depth needs no event: pages whose <html> has data-course and data-topic are tracked automatically.
 * `id`s should be stable text (not positions), lowercase letters, digits, dots and dashes.
 */

export interface AnswerDetail {
  course: string;
  topic: string;
  kind: 'check' | 'quiz' | 'game';
  id: string;
  right: boolean;
  /** True for the reader's first try at this item. Only first tries are counted. */
  first?: boolean;
  /** 1-based option chosen, as written in the source file. */
  choice?: number;
  /** Question text, used as the event title. */
  text?: string;
}
export interface TopicDetail {
  course: string;
  topic: string;
}
export interface QuizDetail extends TopicDetail {
  score: number;
  total: number;
  first?: boolean;
}
export interface FigureDetail extends TopicDetail {
  id: string;
  title?: string;
}

export interface LearnEventMap {
  'learn:answer': AnswerDetail;
  'learn:start': TopicDetail;
  'learn:quiz': QuizDetail;
  'learn:done': TopicDetail;
  'learn:figure': FigureDetail;
}

export function emit<K extends keyof LearnEventMap>(name: K, detail: LearnEventMap[K]): void {
  document.dispatchEvent(new CustomEvent(name, { detail }));
}

/**
 * Emit learn:figure the first time a reader touches each figure matched by `selector`.
 * The figure's id, data-figure or caption tells figures apart. Call on every page load.
 */
export function watchFigures(course: string, topic: string, selector: string, root: ParentNode = document): void {
  root.querySelectorAll<HTMLElement>(selector).forEach((fig, i) => {
    const title = fig.dataset.figureTitle ?? fig.querySelector('figcaption')?.textContent?.trim() ?? '';
    const id = fig.dataset.figure || fig.id || title || `figure-${i + 1}`;
    const types = ['pointerdown', 'keydown', 'input'] as const;
    const touched = () => {
      types.forEach((t) => fig.removeEventListener(t, touched));
      emit('learn:figure', { course, topic, id, title: title || id });
    };
    types.forEach((t) => fig.addEventListener(t, touched, { passive: true }));
  });
}
