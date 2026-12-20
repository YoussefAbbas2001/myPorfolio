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
        title: { en: 'What is the stock market, really?', ar: 'يعني إيه بورصة أصلًا؟' },
        summary: {
          en: 'Shares, companies, who does what in Egypt’s market, and why prices move.',
          ar: 'الأسهم والشركات، ومين بيعمل إيه في السوق المصري، والأسعار بتتحرك ليه.',
        },
      },
      {
        number: 2,
        title: { en: 'Meet the EGX', ar: 'اتعرّف على البورصة المصرية' },
        summary: {
          en: 'EGX30 and the other indices, sectors, trading days and a short history.',
          ar: 'مؤشر EGX30 وباقي المؤشرات، والقطاعات، وأيام الشغل، وحتة تاريخ.',
        },
      },
      {
        number: 3,
        title: { en: 'Your money vs inflation', ar: 'فلوسك والتضخم' },
        summary: {
          en: 'Compounding, real returns, and how stocks compare with certificates, gold and property.',
          ar: 'الفايدة المركبة، والمكسب الحقيقي، والأسهم قصاد الشهادات والدهب والعقار.',
        },
      },
    ],
  },
  {
    title: { en: 'Your first steps', ar: 'أول خطواتك' },
    chapters: [
      {
        number: 4,
        title: { en: 'Opening an account', ar: 'إزاي تفتح حساب' },
        summary: {
          en: 'Choosing a broker, the investor code, documents, apps and fees.',
          ar: 'تختار شركة سمسرة، وتطلّع كود المستثمر، والورق المطلوب، والأبليكيشنات، والعمولات.',
        },
      },
      {
        number: 5,
        title: { en: 'Your first order', ar: 'أول أمر شرا' },
        summary: {
          en: 'Reading a quote, bid and ask, market and limit orders, and settlement.',
          ar: 'تقرا شاشة السعر، وسعر العرض والطلب، والأمر بسعر السوق والأمر المحدد، والتسوية.',
        },
      },
      {
        number: 6,
        title: { en: 'Dividends and corporate actions', ar: 'الكوبونات وقرارات الشركات' },
        summary: {
          en: 'Cash dividends, bonus shares, splits and rights issues, explained with examples.',
          ar: 'الكوبون الكاش، والأسهم المجانية، وتجزئة السهم، وزيادة رأس المال، بأمثلة.',
        },
      },
    ],
  },
  {
    title: { en: 'Understanding companies', ar: 'افهم الشركات' },
    chapters: [
      {
        number: 7,
        title: { en: 'Reading financial statements', ar: 'إزاي تقرا القوائم المالية' },
        summary: {
          en: 'Income statement, balance sheet and cash flow, in plain words.',
          ar: 'قايمة الدخل والميزانية والتدفقات النقدية، بالبلدي.',
        },
      },
      {
        number: 8,
        title: { en: 'Cheap or expensive?', ar: 'رخيص ولا غالي؟' },
        summary: {
          en: 'P/E, P/B and dividend yield, and when each one can fool you.',
          ar: 'مكرر الربحية والقيمة الدفترية وعائد الكوبون، وإمتى كل واحد فيهم ممكن يضحك عليك.',
        },
      },
      {
        number: 9,
        title: { en: 'Reading price charts', ar: 'إزاي تقرا الشارت' },
        summary: {
          en: 'Candles, volume, trends, and what charts can and cannot tell you.',
          ar: 'الشموع، وحجم التداول، والاتجاه، والشارت يقدر يقولك إيه وميقدرش يقولك إيه.',
        },
      },
    ],
  },
  {
    title: { en: 'Investing wisely', ar: 'استثمر بعقل' },
    chapters: [
      {
        number: 10,
        title: { en: 'Risk and diversification', ar: 'المخاطرة والتنويع' },
        summary: {
          en: 'Why one stock is a bet and twenty is a plan, plus mutual funds.',
          ar: 'ليه سهم واحد يبقى مراهنة وعشرين سهم يبقوا خطة، ومعاهم صناديق الاستثمار.',
        },
      },
      {
        number: 11,
        title: { en: 'Your mind is the biggest risk', ar: 'دماغك هي أكبر خطر' },
        summary: {
          en: 'Fear, greed, rumours, “tips” groups and how scams work.',
          ar: 'الخوف والطمع والإشاعات وجروبات “التوصيات”، والنصب بيحصل إزاي.',
        },
      },
      {
        number: 12,
        title: { en: 'Build your plan', ar: 'اعمل خطتك' },
        summary: {
          en: 'Goals, time horizon, taxes and rules, and a checklist before every buy.',
          ar: 'أهدافك، والمدة، والضرايب والقواعد، وليستة تراجعها قبل أي شرا.',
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
