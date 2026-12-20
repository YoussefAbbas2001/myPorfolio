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
      ar: 'جزء صغير ومتساوٍ من ملكية شركة. إذا امتلكت أسهمًا فأنت تملك جزءًا من هذا النشاط.',
    },
  },
  shareholder: {
    term: { en: 'Shareholder', ar: 'مساهم' },
    def: {
      en: 'A person or institution that owns at least one share of a company.',
      ar: 'شخص أو مؤسسة تملك سهمًا واحدًا على الأقل في شركة.',
    },
  },
  exchange: {
    term: { en: 'Stock exchange (bourse)', ar: 'البورصة' },
    def: {
      en: 'An organised marketplace with strict rules where buyers and sellers of shares are matched.',
      ar: 'سوق منظم بقواعد صارمة، يتم فيه التوفيق بين من يريد شراء الأسهم ومن يريد بيعها.',
    },
  },
  egx: {
    term: { en: 'EGX (Egyptian Exchange)', ar: 'البورصة المصرية (EGX)' },
    def: {
      en: 'Egypt’s stock exchange, with roots in Alexandria (1883) and Cairo (1903). Trading runs Sunday to Thursday.',
      ar: 'بورصة مصر، وجذورها في الإسكندرية (1883) والقاهرة (1903). يجري التداول من الأحد إلى الخميس.',
    },
  },
  ipo: {
    term: { en: 'IPO (initial public offering)', ar: 'طرح عام أولي (اكتتاب)' },
    def: {
      en: 'The first time a company sells its shares to the public. This is when the company itself receives the money.',
      ar: 'أول مرة تبيع فيها الشركة أسهمها للجمهور. في هذه المرحلة تحصل الشركة نفسها على الأموال.',
    },
  },
  secondary: {
    term: { en: 'Secondary market (trading)', ar: 'السوق الثانوي (التداول)' },
    def: {
      en: 'Where investors buy and sell existing shares from each other after the IPO. The company gets no money from these trades.',
      ar: 'المكان الذي يبيع ويشتري فيه المستثمرون الأسهم الموجودة فيما بينهم بعد الطرح. الشركة لا تحصل على أموال من هذه الصفقات.',
    },
  },
  dividend: {
    term: { en: 'Dividend', ar: 'توزيعات الأرباح (الكوبون)' },
    def: {
      en: 'Part of the profit a company pays out in cash to its shareholders. In Egypt it is often called a “coupon”.',
      ar: 'جزء من الأرباح تدفعه الشركة نقدًا لمساهميها، ويُسمّى في مصر غالبًا “الكوبون”.',
    },
  },
  retained: {
    term: { en: 'Retained earnings', ar: 'الأرباح المحتجزة' },
    def: {
      en: 'Profit the company keeps instead of paying out, usually to grow: new branches, machines or products.',
      ar: 'أرباح تحتفظ بها الشركة بدلًا من توزيعها، غالبًا لتتوسع: فروع جديدة أو معدات أو منتجات.',
    },
  },
  assembly: {
    term: { en: 'General assembly', ar: 'الجمعية العمومية' },
    def: {
      en: 'The shareholders’ meeting where big decisions are voted on, such as dividends and the board of directors.',
      ar: 'اجتماع المساهمين الذي يُصوَّت فيه على القرارات الكبرى، مثل التوزيعات واختيار مجلس الإدارة.',
    },
  },
  broker: {
    term: { en: 'Broker', ar: 'شركة السمسرة (الوساطة)' },
    def: {
      en: 'A licensed company that places your buy and sell orders on the exchange. You cannot trade on the EGX without one.',
      ar: 'شركة مرخّصة تنفّذ أوامر البيع والشراء الخاصة بك في البورصة. لا يمكنك التداول في البورصة المصرية بدونها.',
    },
  },
  fra: {
    term: { en: 'FRA (Financial Regulatory Authority)', ar: 'الهيئة العامة للرقابة المالية' },
    def: {
      en: 'The government body that licenses market players, writes rules and protects investors in Egypt’s non-bank financial markets.',
      ar: 'الجهة الحكومية التي ترخّص للعاملين في السوق وتضع القواعد وتحمي المستثمرين في الأسواق المالية غير المصرفية في مصر.',
    },
  },
  mcdr: {
    term: { en: 'MCDR (Misr for Central Clearing, Depository and Registry)', ar: 'شركة مصر للمقاصة والإيداع والقيد المركزي' },
    def: {
      en: 'The official record of who owns which shares in Egypt. Think of it as the land registry, but for shares.',
      ar: 'السجل الرسمي لمن يملك أي أسهم في مصر. تخيّلها مثل الشهر العقاري، لكن للأسهم.',
    },
  },
  ticker: {
    term: { en: 'Ticker (stock code)', ar: 'كود السهم (الرمز)' },
    def: {
      en: 'A short code that identifies a company on the exchange, like COMI for Commercial International Bank (CIB).',
      ar: 'رمز قصير يميّز الشركة في البورصة، مثل COMI للبنك التجاري الدولي (CIB).',
    },
  },
  marketCap: {
    term: { en: 'Market value (market cap)', ar: 'القيمة السوقية' },
    def: {
      en: 'Share price × number of shares. What the market says the whole company is worth today.',
      ar: 'سعر السهم × عدد الأسهم. أي ما يقدّره السوق اليوم كقيمة للشركة كلها.',
    },
  },
  supplyDemand: {
    term: { en: 'Supply and demand', ar: 'العرض والطلب' },
    def: {
      en: 'When more people want to buy than to sell, the price rises. When more want to sell, it falls.',
      ar: 'عندما يزيد عدد من يريدون الشراء عن عدد من يريدون البيع يرتفع السعر، والعكس يجعله ينخفض.',
    },
  },
  inflation: {
    term: { en: 'Inflation', ar: 'التضخم' },
    def: {
      en: 'The general rise in prices over time. The same pound buys less each year.',
      ar: 'الارتفاع العام في الأسعار مع الوقت، فيشتري الجنيه نفسه أقل كل عام.',
    },
  },
  liquidity: {
    term: { en: 'Liquidity', ar: 'السيولة' },
    def: {
      en: 'How quickly you can turn something into cash without losing much of its value.',
      ar: 'مدى سرعة تحويل الشيء إلى نقود دون أن تخسر جزءًا كبيرًا من قيمته.',
    },
  },
  index: {
    term: { en: 'Index', ar: 'المؤشر' },
    def: {
      en: 'A number that tracks a group of shares to show how “the market” is doing. EGX30 follows 30 of the largest, most traded companies.',
      ar: 'رقم يتابع مجموعة من الأسهم ليوضح أداء “السوق”. مؤشر EGX30 يتابع 30 من أكبر الشركات وأكثرها تداولًا.',
    },
  },
  limitedLiability: {
    term: { en: 'Limited liability', ar: 'المسؤولية المحدودة' },
    def: {
      en: 'As a shareholder, the most you can lose is the money you paid for your shares. You are not responsible for the company’s debts.',
      ar: 'كمساهم، أقصى ما يمكن أن تخسره هو المبلغ الذي دفعته في أسهمك، ولست مسؤولًا عن ديون الشركة.',
    },
  },
  diversification: {
    term: { en: 'Diversification', ar: 'التنويع' },
    def: {
      en: 'Spreading your money across many companies and kinds of assets, so one bad surprise can’t sink everything.',
      ar: 'توزيع أموالك على شركات وأنواع أصول كثيرة، حتى لا تُغرق مفاجأة سيئة واحدة كل شيء.',
    },
  },
} satisfies Record<string, GlossaryEntry>;

export type GlossaryKey = keyof typeof glossary;

export function isGlossaryKey(key: string): key is GlossaryKey {
  return key in glossary;
}
