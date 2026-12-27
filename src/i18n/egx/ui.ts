import course from '@/data/egx-course.json';
import type { Lang } from './index';

/**
 * Small interface strings (buttons, labels). Arabic must match the English keys.
 * The course's own words (its name, hub text, part titles) are in src/data/egx-course.json, editable in /admin.
 */
const en = {
  seeOtherWork: 'See my other work',
  switchTo: 'اقرأ بالعربية',
  switchToShort: 'عربي',
  languageLabel: 'Language',
  themeToggle: 'Switch light or dark theme',
  skip: 'Skip to content',

  startReading: 'Start chapter 1',
  howItWorks: 'How this guide works',
  part: 'Part',
  chapter: 'Chapter',
  chapterOf: 'Chapter {n} of {total}',
  minutes: '{n} min read',
  comingSoon: 'Coming soon',
  available: 'Read now',
  done: 'Done',
  progressDone: '{n} of {total} chapters done',

  onThisPage: 'In this chapter',
  sections: 'Sections',
  closeSections: 'Close sections',
  youWillLearn: 'By the end, you’ll be able to',
  readingProgress: 'Reading progress',
  updated: 'Updated {date}',
  previous: 'Previous',
  next: 'Next chapter',
  nextSoon: 'Next chapter, coming soon',
  backToPath: 'All chapters',
  markDone: 'Mark chapter as done',
  markedDone: 'Chapter done',
  editText: 'Edit the text',
  editPractice: 'Edit the quizzes',
  feedback: 'Found a mistake or have a question? Tell me',
  share: 'Share this chapter',
  copied: 'Link copied',
  tryIt: 'Try it',
  lookCloser: 'What to notice',
  glossaryTitle: 'Words from this chapter',
  close: 'Close',
  yourScore: 'Your score here',
  scoreEmpty: 'Answer the questions as you read and your score shows up here.',
  scoreLine: '{right} right out of {answered} answered',
  keyWords: 'Key words',
  explainedBy: 'Explained by',
  watch: 'Watch',
  asOf: 'as of {date}',
  examTitle: 'The final quiz',
  examLead: 'Fifteen questions picked at random from the whole course. You get a new set every time.',
  examStart: 'Take the final quiz',
  deeperTitle: 'Know all this already?',
  deeperText: '“EGX, in depth” goes on from here: returns, risk, interest rates and the pound, with the mathematics derived step by step and real EGX data.',
  deeperGo: 'Open EGX, in depth',
} as const;

export type UIStrings = { [K in keyof typeof en]: string };

const ar: UIStrings = {
  seeOtherWork: 'شوف باقي شغلي',
  switchTo: 'Read in English',
  switchToShort: 'EN',
  languageLabel: 'اللغة',
  themeToggle: 'بدّل بين الفاتح والغامق',
  skip: 'روح للمحتوى على طول',

  startReading: 'ابدأ الفصل الأول',
  howItWorks: 'الدليل ماشي إزاي',
  part: 'الجزء',
  chapter: 'الفصل',
  chapterOf: 'الفصل {n} من {total}',
  minutes: '{n} دقيقة قراية',
  comingSoon: 'قريب',
  available: 'اقرا دلوقتي',
  done: 'خلّصته',
  progressDone: 'خلّصت {n} من {total} فصل',

  onThisPage: 'في الفصل ده',
  sections: 'الأقسام',
  closeSections: 'اقفل الأقسام',
  youWillLearn: 'في آخر الفصل هتكون قادر',
  readingProgress: 'إنت وصلت لفين',
  updated: 'اتحدّث {date}',
  previous: 'اللي قبله',
  next: 'الفصل الجاي',
  nextSoon: 'الفصل الجاي، قريب',
  backToPath: 'كل الفصول',
  markDone: 'علّم إنك خلّصت الفصل',
  markedDone: 'خلّصت الفصل',
  editText: 'عدّل النص',
  editPractice: 'عدّل الأسئلة',
  feedback: 'لقيت غلطة أو عندك سؤال؟ قولّي',
  share: 'شارك الفصل',
  copied: 'اللينك اتنسخ',
  tryIt: 'جرّب بنفسك',
  lookCloser: 'خد بالك',
  glossaryTitle: 'كلمات من الفصل ده',
  close: 'قفل',
  yourScore: 'نتيجتك هنا',
  scoreEmpty: 'جاوب على الأسئلة وإنت بتقرا، ونتيجتك هتظهر هنا.',
  scoreLine: '{right} صح من {answered} جاوبت عليهم',
  keyWords: 'كلمات مهمة',
  explainedBy: 'بيشرحه',
  watch: 'اتفرّج',
  asOf: 'في {date}',
  examTitle: 'الاختبار الكبير',
  examLead: 'خمستاشر سؤال بنختارهم بالصدفة من الكورس كله، وكل مرة بييجولك أسئلة جديدة.',
  examStart: 'ادخل الاختبار الكبير',
  deeperTitle: 'عارف الكلام ده كله؟',
  deeperText: 'فيه كورس تاني أعمق بيكمّل من هنا: العائد والمخاطرة وسعر الفايدة والجنيه، والمعادلات بتتشرح خطوة خطوة على بيانات حقيقية من البورصة. الكورس بالإنجليزي.',
  deeperGo: 'افتح الكورس المتقدم',
};

/** The course's own words, from src/data/egx-course.json. */
export type CourseText = (typeof course)['en'];

export const ui: Record<Lang, UIStrings & CourseText> = { en: { ...course.en, ...en }, ar: { ...course.ar, ...ar } };

/** Replace {name} placeholders: fill('Chapter {n}', { n: 1 }). */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}
