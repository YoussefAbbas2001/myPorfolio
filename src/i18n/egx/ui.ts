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
  guideTagline: 'البورصة المصرية، مشروحة من الصفر',
  backToPortfolio: 'العودة إلى معرض أعمال يوسف',
  switchTo: 'Read in English',
  switchToShort: 'EN',
  languageLabel: 'اللغة',
  themeToggle: 'التبديل بين الوضع الفاتح والداكن',
  skip: 'انتقل إلى المحتوى',

  heroTitle: 'أنت تفهم البورصة بالفعل.',
  heroTitle2: 'لكنك لا تعرف ذلك بعد.',
  heroLead:
    'دليل مجاني ومصوّر للاستثمار في البورصة المصرية، مكتوب لمن لم يشترِ سهمًا في حياته. كلام بسيط، وأمثلة من حياتنا في مصر، وأشكال تفاعلية تجرّبها بنفسك.',
  startReading: 'ابدأ الفصل الأول',
  howItWorks: 'كيف يعمل هذا الدليل',
  howItems: 'فصول قصيرة ومتتابعة|كل فكرة معها تشبيه من الحياة اليومية|جرّب الأفكار بأشكال تفاعلية|اختبار سريع في نهاية كل فصل',
  curriculumTitle: 'المسار',
  curriculumLead: 'اثنا عشر فصلًا قصيرًا في أربعة أجزاء. اقرأها بالترتيب، فكل فصل يبني على ما قبله.',
  part: 'الجزء',
  chapter: 'الفصل',
  chapterOf: 'الفصل {n} من {total}',
  minutes: 'قراءة {n} دقيقة',
  comingSoon: 'قريبًا',
  available: 'اقرأ الآن',
  done: 'تمت القراءة',
  progressDone: 'أنهيت {n} من {total} فصلًا',
  audienceTitle: 'لمن هذا الدليل؟',
  audienceText:
    'لكل من في مصر يشعر بالفضول تجاه البورصة لكنه يجدها معقدة: طلاب، وموظفون، وآباء وأمهات، ومتقاعدون. لا تحتاج إلى أي خلفية في المال أو الاقتصاد.',
  notAdviceTitle: 'تعليم، وليس نصيحة استثمارية',
  notAdviceText:
    'يشرح هذا الدليل كيف تعمل الأمور، ولا يوصي بشراء أو بيع أي سهم. الأمثلة تستخدم شركة وأسعارًا من الخيال. قبل أن تستثمر، فكّر في ظروفك الخاصة ويُفضّل أن تستشير متخصصًا مرخّصًا.',
  writtenBy: 'كتبه يوسف عباس، مهندس يتعلّم ويبني أدوات للسوق المصري.',

  onThisPage: 'في هذا الفصل',
  sections: 'الأقسام',
  closeSections: 'إغلاق الأقسام',
  youWillLearn: 'في نهاية الفصل ستستطيع أن',
  readingProgress: 'تقدّم القراءة',
  updated: 'آخر تحديث {date}',
  previous: 'السابق',
  next: 'الفصل التالي',
  nextSoon: 'الفصل التالي، قريبًا',
  backToPath: 'كل الفصول',
  markDone: 'علّم الفصل كمقروء',
  markedDone: 'تمت قراءة الفصل',
  feedback: 'وجدت خطأ أو لديك سؤال؟ أخبرني',
  share: 'شارك هذا الفصل',
  copied: 'تم نسخ الرابط',
  tryIt: 'جرّبها',
  lookCloser: 'لاحظ',
  glossaryTitle: 'كلمات من هذا الفصل',
  close: 'إغلاق',
};

export const ui: Record<Lang, UIStrings> = { en, ar };

/** Replace {name} placeholders: fill('Chapter {n}', { n: 1 }). */
export function fill(template: string, values: Record<string, string | number>): string {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => String(values[key] ?? `{${key}}`));
}
