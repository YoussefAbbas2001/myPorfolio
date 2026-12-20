import type { Lang } from './index';

/** Strings for the guide's chrome (top bar, hub, chapter frame). Arabic must match the English keys. */
const en = {
  guideName: 'EGX, simply',
  guideTagline: 'The Egyptian stock market, explained from zero',
  backToPortfolio: 'Back to Youssef’s portfolio',
  switchTo: 'اقرأ بالعربية',
  switchToShort: 'عربي',
  languageLabel: 'Language',
  themeToggle: 'Switch light or dark theme',
  skip: 'Skip to content',

  heroTitle: 'You already understand the stock market.',
  heroTitle2: 'You just don’t know it yet.',
  heroLead:
    'A free, visual guide to investing on the Egyptian Exchange, written for people who have never bought a share. Plain words, Egyptian examples, and things you can play with.',
  startReading: 'Start chapter 1',
  howItWorks: 'How this guide works',
  howItems: 'Short chapters, in order|Every idea comes with an everyday analogy|Try the ideas with interactive figures|A quick quiz at the end of each chapter',
  curriculumTitle: 'The path',
  curriculumLead: 'Twelve short chapters in four parts. Read them in order: each one builds on the last.',
  part: 'Part',
  chapter: 'Chapter',
  chapterOf: 'Chapter {n} of {total}',
  minutes: '{n} min read',
  comingSoon: 'Coming soon',
  available: 'Read now',
  done: 'Done',
  progressDone: '{n} of {total} chapters done',
  audienceTitle: 'Who is this for?',
  audienceText:
    'Anyone in Egypt who is curious about the stock market but finds it confusing: students, employees, parents, retirees. No finance background needed.',
  notAdviceTitle: 'Education, not advice',
  notAdviceText:
    'This guide explains how things work. It does not recommend buying or selling any stock. Examples use a made-up company and made-up prices. Before investing, think about your own situation and consider talking to a licensed professional.',
  writtenBy: 'Written by Youssef Abbas, an engineer learning and building tools for the Egyptian market.',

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
  feedback: 'Found a mistake or have a question? Tell me',
  share: 'Share this chapter',
  copied: 'Link copied',
  tryIt: 'Try it',
  lookCloser: 'What to notice',
  glossaryTitle: 'Words from this chapter',
  close: 'Close',
} as const;

export type UIStrings = { [K in keyof typeof en]: string };

const ar: UIStrings = {
  guideName: 'البورصة ببساطة',
  guideTagline: 'البورصة المصرية من الأول خالص',
  backToPortfolio: 'ارجع لصفحة يوسف',
  switchTo: 'Read in English',
  switchToShort: 'EN',
  languageLabel: 'اللغة',
  themeToggle: 'بدّل بين الفاتح والغامق',
  skip: 'روح للمحتوى على طول',

  heroTitle: 'إنت فاهم البورصة أصلًا.',
  heroTitle2: 'بس لسه متعرفش.',
  heroLead:
    'دليل ببلاش، بالصور والأمثلة، عن الاستثمار في البورصة المصرية. معمول لأي حد عمره ما اشترى سهم. كلام بسيط، وأمثلة من حياتنا، وحاجات تلعب فيها بإيدك.',
  startReading: 'ابدأ الفصل الأول',
  howItWorks: 'الدليل ماشي إزاي',
  howItems: 'فصول قصيرة ورا بعض|كل فكرة معاها تشبيه من حياتنا|تجرّب الفكرة بنفسك في أشكال تفاعلية|اختبار صغير في آخر كل فصل',
  curriculumTitle: 'الطريق',
  curriculumLead: 'اتناشر فصل قصيرين في أربع أجزاء. اقراهم بالترتيب، لأن كل فصل بيبني على اللي قبله.',
  part: 'الجزء',
  chapter: 'الفصل',
  chapterOf: 'الفصل {n} من {total}',
  minutes: '{n} دقيقة قراية',
  comingSoon: 'قريب',
  available: 'اقرا دلوقتي',
  done: 'خلّصته',
  progressDone: 'خلّصت {n} من {total} فصل',
  audienceTitle: 'الدليل ده لمين؟',
  audienceText:
    'لأي حد في مصر عنده فضول يفهم البورصة بس شايفها معقدة: طلبة، وموظفين، وآباء وأمهات، وناس على المعاش. مش محتاج أي خلفية في الاقتصاد ولا في الفلوس.',
  notAdviceTitle: 'ده تعليم، مش نصيحة استثمار',
  notAdviceText:
    'الدليل ده بيشرحلك الحاجات ماشية إزاي، ومش بيقولك تشتري أو تبيع أي سهم. الشركة والأسعار اللي في الأمثلة متألفة. وقبل ما تستثمر، فكّر في ظروفك إنت، والأحسن تسأل حد متخصص ومرخّص.',
  writtenBy: 'كتبه يوسف عباس، مهندس بيتعلم وبيعمل أدوات للسوق المصري.',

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
  feedback: 'لقيت غلطة أو عندك سؤال؟ قولّي',
  share: 'شارك الفصل',
  copied: 'اللينك اتنسخ',
  tryIt: 'جرّب بنفسك',
  lookCloser: 'خد بالك',
  glossaryTitle: 'كلمات من الفصل ده',
  close: 'قفل',
};

export const ui: Record<Lang, UIStrings> = { en, ar };

/** Replace {name} placeholders: fill('Chapter {n}', { n: 1 }). */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}
