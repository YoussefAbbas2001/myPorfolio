import type { Lang } from '../index';
import type { GlossaryKey } from '../glossary';
import type { Myth, QuizQuestion } from './types';

/** Chapter 1: quiz, myths and the words it introduces. Both languages live side by side so they stay in step. */

export const glossaryKeys: GlossaryKey[] = [
  'share',
  'shareholder',
  'exchange',
  'egx',
  'ipo',
  'secondary',
  'dividend',
  'retained',
  'assembly',
  'limitedLiability',
  'broker',
  'mcdr',
  'fra',
  'ticker',
  'marketCap',
  'supplyDemand',
  'inflation',
  'liquidity',
  'index',
  'diversification',
];

export const myths: Record<Lang, Myth[]> = {
  en: [
    {
      myth: 'The stock market is just gambling.',
      truth:
        'Gambling is a bet on a random outcome that creates nothing. A share is ownership in a real business that makes things, employs people and earns profit. Jumping in and out on rumours can look like gambling, but that’s a choice, not what shares are.',
    },
    {
      myth: 'You need a lot of money to start.',
      truth:
        'Many shares on the EGX cost a few pounds, or a few tens of pounds, each. What matters more than the amount is using money you won’t need for a long time.',
    },
    {
      myth: 'A share that fell a lot must be cheap now.',
      truth:
        'A price that fell from 20 to 5 isn’t automatically a bargain. Sometimes it fell because the business got worse. Cheap or expensive depends on the business, not on yesterday’s price. Chapter 8 shows how to judge.',
    },
    {
      myth: 'Stocks always go up in the end.',
      truth:
        'Whole markets have tended to rise over long periods, but single companies can fall for years or even go bankrupt. That’s why spreading your money across many companies matters (Chapter 10).',
    },
    {
      myth: 'Tips groups on Telegram and WhatsApp know which stock will fly.',
      truth:
        'If someone truly knew, they wouldn’t sell the secret for a subscription. Some groups buy first, hype the stock, then sell to their own followers. Treat “guaranteed profit” as a warning sign.',
    },
  ],
  ar: [
    {
      myth: 'البورصة مجرد قمار.',
      truth:
        'القمار رهان على نتيجة عشوائية لا يصنع أي قيمة. أما السهم فملكية في نشاط حقيقي يصنع منتجات ويوظّف الناس ويحقق أرباحًا. صحيح أن الدخول والخروج وراء الشائعات قد يشبه القمار، لكن هذا اختيار الشخص، وليس طبيعة الأسهم.',
    },
    {
      myth: 'تحتاج إلى مبلغ كبير لتبدأ.',
      truth:
        'أسهم كثيرة في البورصة المصرية سعرها بضعة جنيهات أو بضع عشرات من الجنيهات. والأهم من حجم المبلغ أن يكون مالًا لن تحتاجه لفترة طويلة.',
    },
    {
      myth: 'السهم الذي انخفض كثيرًا أصبح رخيصًا.',
      truth:
        'السعر الذي هبط من 20 إلى 5 ليس صفقة بالضرورة. أحيانًا يهبط لأن النشاط نفسه أصبح أسوأ. الرخص والغلاء يحددهما النشاط، لا سعر الأمس. والفصل الثامن يشرح كيف تحكم.',
    },
    {
      myth: 'الأسهم دائمًا ترتفع في النهاية.',
      truth:
        'الأسواق ككل مالت إلى الارتفاع على فترات طويلة، لكن الشركة الواحدة قد تهبط لسنوات بل وقد تُفلس. لهذا يهم أن توزّع أموالك على شركات كثيرة (الفصل العاشر).',
    },
    {
      myth: 'جروبات التوصيات على تليجرام وواتساب تعرف أي سهم سيطير.',
      truth:
        'لو كان أحد يعرف حقًا لما باع السر مقابل اشتراك. بعض هذه الجروبات تشتري أولًا، ثم تروّج للسهم، ثم تبيعه لمتابعيها. اعتبر عبارة “ربح مضمون” علامة تحذير.',
    },
  ],
};

export const quiz: Record<Lang, QuizQuestion[]> = {
  en: [
    {
      q: 'What do you actually own when you buy a share?',
      options: ['A loan the company must pay back', 'A small piece of the company', 'A ticket that wins if the price goes up', 'A guaranteed part of next year’s profit'],
      answer: 1,
      why: 'A share is ownership. It isn’t a loan (that’s what a bank certificate is, in a way), it isn’t a bet, and profit is never guaranteed.',
    },
    {
      q: 'You buy shares on the EGX today, years after the company’s IPO. Who receives your money?',
      options: ['The company', 'The investor who sold you the shares', 'The EGX', 'The government'],
      answer: 1,
      why: 'After the IPO, investors trade with each other. The company only received money on IPO day. (Your broker and the market take small fees.)',
    },
    {
      q: 'A company worth EGP 50 million is split into 1,000,000 shares. What is one share worth?',
      options: ['EGP 5', 'EGP 50', 'EGP 500', 'EGP 50,000'],
      answer: 1,
      why: 'Value ÷ number of shares: 50,000,000 ÷ 1,000,000 = EGP 50.',
    },
    {
      q: 'Who keeps the official record of who owns which shares in Egypt?',
      options: ['The FRA', 'Your broker', 'The MCDR', 'The Central Bank'],
      answer: 2,
      why: 'The MCDR (Misr for Central Clearing, Depository and Registry) is like the land registry for shares. The FRA is the referee, and the broker is your gate to the market.',
    },
    {
      q: 'A rumour says a share will double, and many people rush to buy. What usually happens to the price right away?',
      options: ['It rises, because buyers outnumber sellers', 'Nothing, because the company didn’t change', 'It falls immediately', 'The EGX sets a new fair price'],
      answer: 0,
      why: 'The price follows buyers and sellers, even when the reason is only a rumour. That’s why rumours are dangerous: when the excitement fades, the price can fall just as fast.',
    },
    {
      q: 'EGP 10,000 sits at home for a year while prices rise 20%. Afterwards, it buys about what … buys today.',
      options: ['EGP 12,000', 'EGP 10,000', 'EGP 8,333', 'EGP 2,000'],
      answer: 2,
      why: '10,000 ÷ 1.2 ≈ 8,333. The number printed on the notes stays the same, but each pound buys less.',
    },
  ],
  ar: [
    {
      q: 'ماذا تملك فعلًا عندما تشتري سهمًا؟',
      options: ['قرضًا يجب أن تردّه لك الشركة', 'جزءًا صغيرًا من الشركة', 'تذكرة تكسب إذا ارتفع السعر', 'جزءًا مضمونًا من أرباح العام القادم'],
      answer: 1,
      why: 'السهم ملكية. ليس قرضًا (الشهادة البنكية أقرب لذلك)، وليس رهانًا، والربح ليس مضمونًا أبدًا.',
    },
    {
      q: 'اشتريت أسهمًا في البورصة اليوم، بعد طرح الشركة بسنوات. من يحصل على أموالك؟',
      options: ['الشركة', 'المستثمر الذي باع لك الأسهم', 'البورصة', 'الحكومة'],
      answer: 1,
      why: 'بعد الطرح يتداول المستثمرون فيما بينهم، والشركة حصلت على الأموال يوم الطرح فقط. (شركة السمسرة والسوق يحصلان على رسوم صغيرة.)',
    },
    {
      q: 'شركة قيمتها 50 مليون جنيه مقسّمة إلى 1,000,000 سهم. كم يساوي السهم الواحد؟',
      options: ['5 جنيهات', '50 جنيهًا', '500 جنيه', '50,000 جنيه'],
      answer: 1,
      why: 'القيمة ÷ عدد الأسهم: 50,000,000 ÷ 1,000,000 = 50 جنيهًا.',
    },
    {
      q: 'من يحتفظ بالسجل الرسمي لمن يملك أي أسهم في مصر؟',
      options: ['الهيئة العامة للرقابة المالية', 'شركة السمسرة', 'مصر للمقاصة', 'البنك المركزي'],
      answer: 2,
      why: 'مصر للمقاصة والإيداع والقيد المركزي مثل الشهر العقاري للأسهم. أما الرقابة المالية فهي الحَكَم، وشركة السمسرة بوابتك إلى السوق.',
    },
    {
      q: 'انتشرت شائعة أن سهمًا سيتضاعف، فاندفع كثيرون للشراء. ماذا يحدث للسعر غالبًا في الحال؟',
      options: ['يرتفع، لأن المشترين أكثر من البائعين', 'لا شيء، لأن الشركة لم تتغير', 'ينخفض فورًا', 'تحدد البورصة سعرًا عادلًا جديدًا'],
      answer: 0,
      why: 'السعر يتبع المشترين والبائعين حتى لو كان السبب مجرد شائعة. ولهذا الشائعات خطيرة: عندما يخفت الحماس قد يهبط السعر بالسرعة نفسها.',
    },
    {
      q: 'بقيت 10,000 جنيه في البيت لمدة سنة بينما ارتفعت الأسعار 20%. بعدها ستشتري تقريبًا ما تشتريه … اليوم.',
      options: ['12,000 جنيه', '10,000 جنيه', '8,333 جنيهًا', '2,000 جنيه'],
      answer: 2,
      why: '10,000 ÷ 1.2 ≈ 8,333. الرقم المطبوع على الأوراق لا يتغير، لكن كل جنيه يشتري أقل.',
    },
  ],
};
