import type { Lang } from './index';

/**
 * Plain-language definitions shown when a reader taps an underlined word (<Term k="share">),
 * and listed at the end of each chapter. Each entry shows the word in the other language too,
 * because Egyptian brokers and news mix Arabic and English terms.
 */
export interface GlossaryEntry {
  term: Record<Lang, string>;
  def: Record<Lang, string>;
}

export const glossary = {
  share: {
    term: { en: 'Share (stock)', ar: 'سهم' },
    def: {
      en: 'One small, equal piece of ownership in a company. Own shares and you own part of the business.',
      ar: 'حتة صغيرة ومتساوية من ملكية شركة. لو معاك أسهم، يبقى إنت شريك في الشركة دي.',
    },
  },
  shareholder: {
    term: { en: 'Shareholder', ar: 'مساهم' },
    def: {
      en: 'A person or institution that owns at least one share of a company.',
      ar: 'أي حد، شخص أو مؤسسة، معاه سهم واحد على الأقل في شركة.',
    },
  },
  exchange: {
    term: { en: 'Stock exchange (bourse)', ar: 'البورصة' },
    def: {
      en: 'An organised marketplace with strict rules where buyers and sellers of shares are matched.',
      ar: 'سوق منظّم بقواعد صارمة، بيقابل اللي عايز يشتري أسهم باللي عايز يبيع.',
    },
  },
  egx: {
    term: { en: 'EGX (Egyptian Exchange)', ar: 'البورصة المصرية (EGX)' },
    def: {
      en: 'Egypt’s stock exchange, with roots in Alexandria (1883) and Cairo (1903). Trading runs Sunday to Thursday.',
      ar: 'بورصة مصر، وأصلها من إسكندرية (1883) والقاهرة (1903). التداول فيها من الحد للخميس.',
    },
  },
  ipo: {
    term: { en: 'IPO (initial public offering)', ar: 'طرح عام أولي (اكتتاب)' },
    def: {
      en: 'The first time a company sells its shares to the public. This is when the company itself receives the money.',
      ar: 'أول مرة الشركة تبيع أسهمها للناس. ساعتها الفلوس بتروح للشركة نفسها.',
    },
  },
  secondary: {
    term: { en: 'Secondary market (trading)', ar: 'السوق الثانوي (التداول)' },
    def: {
      en: 'Where investors buy and sell existing shares from each other after the IPO. The company gets no money from these trades.',
      ar: 'المكان اللي المستثمرين بيبيعوا ويشتروا فيه الأسهم من بعض بعد الطرح. الشركة مش بتاخد ولا جنيه من الصفقات دي.',
    },
  },
  dividend: {
    term: { en: 'Dividend', ar: 'توزيعات الأرباح (الكوبون)' },
    def: {
      en: 'Part of the profit a company pays out in cash to its shareholders. In Egypt it is often called a “coupon”.',
      ar: 'جزء من المكسب الشركة بتديه كاش للمساهمين. في مصر الناس بتقول عليه “الكوبون”.',
    },
  },
  retained: {
    term: { en: 'Retained earnings', ar: 'الأرباح المحتجزة' },
    def: {
      en: 'Profit the company keeps instead of paying out, usually to grow: new branches, machines or products.',
      ar: 'المكسب اللي الشركة بتشيله بدل ما توزعه، وغالبًا بتكبر بيه: فروع جديدة أو مكن أو منتجات.',
    },
  },
  assembly: {
    term: { en: 'General assembly', ar: 'الجمعية العمومية' },
    def: {
      en: 'The shareholders’ meeting where big decisions are voted on, such as dividends and the board of directors.',
      ar: 'اجتماع المساهمين اللي بيصوّتوا فيه على القرارات الكبيرة، زي الكوبون واختيار مجلس الإدارة.',
    },
  },
  broker: {
    term: { en: 'Broker', ar: 'شركة السمسرة (الوساطة)' },
    def: {
      en: 'A licensed company that places your buy and sell orders on the exchange. You cannot trade on the EGX without one.',
      ar: 'شركة مرخّصة بتنفّذلك أوامر البيع والشرا في البورصة. من غيرها متقدرش تتعامل في البورصة المصرية.',
    },
  },
  fra: {
    term: { en: 'FRA (Financial Regulatory Authority)', ar: 'الهيئة العامة للرقابة المالية' },
    def: {
      en: 'The government body that licenses market players, writes rules and protects investors in Egypt’s non-bank financial markets.',
      ar: 'الجهة الحكومية اللي بتدّي التراخيص وبتحط القواعد وبتحمي المستثمرين في الأسواق المالية اللي بره البنوك في مصر.',
    },
  },
  mcdr: {
    term: { en: 'MCDR (Misr for Central Clearing, Depository and Registry)', ar: 'مصر للمقاصة والإيداع والقيد المركزي' },
    def: {
      en: 'The official record of who owns which shares in Egypt. Think of it as the land registry, but for shares.',
      ar: 'السجل الرسمي اللي فيه مين معاه أنهي أسهم في مصر. زي الشهر العقاري بالظبط، بس للأسهم.',
    },
  },
  ticker: {
    term: { en: 'Ticker (stock code)', ar: 'كود السهم' },
    def: {
      en: 'A short code that identifies a company on the exchange, like COMI for Commercial International Bank (CIB).',
      ar: 'رمز قصير بيميّز الشركة في البورصة، زي COMI للبنك التجاري الدولي (CIB).',
    },
  },
  marketCap: {
    term: { en: 'Market value (market cap)', ar: 'القيمة السوقية' },
    def: {
      en: 'Share price × number of shares. What the market says the whole company is worth today.',
      ar: 'سعر السهم × عدد الأسهم. يعني السوق شايف الشركة كلها تسوى كام النهارده.',
    },
  },
  supplyDemand: {
    term: { en: 'Supply and demand', ar: 'العرض والطلب' },
    def: {
      en: 'When more people want to buy than to sell, the price rises. When more want to sell, it falls.',
      ar: 'لما اللي عايزين يشتروا يبقوا أكتر من اللي عايزين يبيعوا السعر بيطلع، ولما يحصل العكس بينزل.',
    },
  },
  inflation: {
    term: { en: 'Inflation', ar: 'التضخم' },
    def: {
      en: 'The general rise in prices over time. The same pound buys less each year.',
      ar: 'الأسعار وهي بتغلى مع الوقت، فنفس الجنيه بيجيب حاجات أقل كل سنة.',
    },
  },
  liquidity: {
    term: { en: 'Liquidity', ar: 'السيولة' },
    def: {
      en: 'How quickly you can turn something into cash without losing much of its value.',
      ar: 'قد إيه تقدر تحوّل الحاجة لكاش بسرعة من غير ما تخسر جزء كبير من قيمتها.',
    },
  },
  index: {
    term: { en: 'Index', ar: 'المؤشر' },
    def: {
      en: 'A number that tracks a group of shares to show how “the market” is doing. EGX30 follows 30 of the largest, most traded companies.',
      ar: 'رقم بيتابع مجموعة أسهم عشان يوريك “السوق” عامل إيه. مؤشر EGX30 بيتابع 30 من أكبر الشركات وأكترها تداول.',
    },
  },
  limitedLiability: {
    term: { en: 'Limited liability', ar: 'المسؤولية المحدودة' },
    def: {
      en: 'As a shareholder, the most you can lose is the money you paid for your shares. You are not responsible for the company’s debts.',
      ar: 'كمساهم، أقصى حاجة ممكن تخسرها هي الفلوس اللي دفعتها في الأسهم. إنت مش مسؤول عن ديون الشركة.',
    },
  },
  diversification: {
    term: { en: 'Diversification', ar: 'التنويع' },
    def: {
      en: 'Spreading your money across many companies and kinds of assets, so one bad surprise can’t sink everything.',
      ar: 'إنك تفرّق فلوسك على شركات وأنواع استثمار كتير، عشان مفاجأة وحشة واحدة متضيّعش كل حاجة.',
    },
  },
} satisfies Record<string, GlossaryEntry>;

export type GlossaryKey = keyof typeof glossary;

export function isGlossaryKey(key: string): key is GlossaryKey {
  return key in glossary;
}
