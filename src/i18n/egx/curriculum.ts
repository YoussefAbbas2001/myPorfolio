import type { Lang } from './index';

/**
 * The full plan of the guide. Only chapters with a `slug` that has an MDX file in both
 * src/content/egx-guide/en and src/content/egx-guide/ar are published; the rest show as "coming soon".
 */

export interface PlannedChapter {
  number: number;
  /** URL segment, shared by both languages. Set it when the chapter is written. */
  slug?: string;
  title: Record<Lang, string>;
  summary: Record<Lang, string>;
}

export interface Part {
  title: Record<Lang, string>;
  chapters: PlannedChapter[];
}

export const curriculum: Part[] = [
  {
    title: { en: 'The basics', ar: 'الأساسيات' },
    chapters: [
      {
        number: 1,
        slug: 'what-is-the-stock-market',
        title: { en: 'What is the stock market, really?', ar: 'ما هي البورصة… ببساطة؟' },
        summary: {
          en: 'Shares, companies, who does what in Egypt’s market, and why prices move.',
          ar: 'الأسهم والشركات، ومن يفعل ماذا في السوق المصري، ولماذا تتحرك الأسعار.',
        },
      },
      {
        number: 2,
        title: { en: 'Meet the EGX', ar: 'تعرّف على البورصة المصرية' },
        summary: {
          en: 'EGX30 and the other indices, sectors, trading days and a short history.',
          ar: 'مؤشر EGX30 وباقي المؤشرات، والقطاعات، وأيام التداول، وتاريخ مختصر.',
        },
      },
      {
        number: 3,
        title: { en: 'Your money vs inflation', ar: 'فلوسك في مواجهة التضخم' },
        summary: {
          en: 'Compounding, real returns, and how stocks compare with certificates, gold and property.',
          ar: 'العائد المركب والعائد الحقيقي، ومقارنة الأسهم بالشهادات والذهب والعقار.',
        },
      },
    ],
  },
  {
    title: { en: 'Your first steps', ar: 'خطواتك الأولى' },
    chapters: [
      {
        number: 4,
        title: { en: 'Opening an account', ar: 'فتح حساب تداول' },
        summary: {
          en: 'Choosing a broker, the investor code, documents, apps and fees.',
          ar: 'اختيار شركة السمسرة، وكود المستثمر، والأوراق المطلوبة، والتطبيقات، والعمولات.',
        },
      },
      {
        number: 5,
        title: { en: 'Your first order', ar: 'أول أمر شراء' },
        summary: {
          en: 'Reading a quote, bid and ask, market and limit orders, and settlement.',
          ar: 'قراءة شاشة السعر، وسعر الطلب والعرض، والأوامر السوقية والمحددة، والتسوية.',
        },
      },
      {
        number: 6,
        title: { en: 'Dividends and corporate actions', ar: 'التوزيعات وإجراءات الشركات' },
        summary: {
          en: 'Cash dividends, bonus shares, splits and rights issues, explained with examples.',
          ar: 'الكوبونات النقدية، والأسهم المجانية، وتجزئة السهم، وزيادة رأس المال، بأمثلة.',
        },
      },
    ],
  },
  {
    title: { en: 'Understanding companies', ar: 'فهم الشركات' },
    chapters: [
      {
        number: 7,
        title: { en: 'Reading financial statements', ar: 'قراءة القوائم المالية' },
        summary: {
          en: 'Income statement, balance sheet and cash flow, in plain words.',
          ar: 'قائمة الدخل والمركز المالي والتدفقات النقدية، بكلام بسيط.',
        },
      },
      {
        number: 8,
        title: { en: 'Cheap or expensive?', ar: 'رخيص أم غالٍ؟' },
        summary: {
          en: 'P/E, P/B and dividend yield, and when each one can fool you.',
          ar: 'مكرر الربحية ومضاعف القيمة الدفترية وعائد التوزيعات، ومتى يخدعك كل منها.',
        },
      },
      {
        number: 9,
        title: { en: 'Reading price charts', ar: 'قراءة الرسوم البيانية' },
        summary: {
          en: 'Candles, volume, trends, and what charts can and cannot tell you.',
          ar: 'الشموع، وأحجام التداول، والاتجاهات، وما تستطيع الرسوم قوله وما لا تستطيع.',
        },
      },
    ],
  },
  {
    title: { en: 'Investing wisely', ar: 'الاستثمار بحكمة' },
    chapters: [
      {
        number: 10,
        title: { en: 'Risk and diversification', ar: 'المخاطرة والتنويع' },
        summary: {
          en: 'Why one stock is a bet and twenty is a plan, plus mutual funds.',
          ar: 'لماذا يُعد سهم واحد مراهنة وعشرون سهمًا خطة، مع شرح صناديق الاستثمار.',
        },
      },
      {
        number: 11,
        title: { en: 'Your mind is the biggest risk', ar: 'عقلك هو أكبر خطر' },
        summary: {
          en: 'Fear, greed, rumours, “tips” groups and how scams work.',
          ar: 'الخوف والطمع والشائعات وجروبات “التوصيات” وكيف تعمل عمليات النصب.',
        },
      },
      {
        number: 12,
        title: { en: 'Build your plan', ar: 'ابنِ خطتك' },
        summary: {
          en: 'Goals, time horizon, taxes and rules, and a checklist before every buy.',
          ar: 'الأهداف، والمدى الزمني، والضرائب والقواعد، وقائمة مراجعة قبل كل شراء.',
        },
      },
    ],
  },
];

export const allChapters: PlannedChapter[] = curriculum.flatMap((p) => p.chapters);

export function chapterBySlug(slug: string): PlannedChapter | undefined {
  return allChapters.find((c) => c.slug === slug);
}

export function chapterByNumber(n: number): PlannedChapter | undefined {
  return allChapters.find((c) => c.number === n);
}
