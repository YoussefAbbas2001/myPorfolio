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
      myth: 'البورصة دي قمار وخلاص.',
      truth:
        'القمار رهان على حاجة بالحظ ومش بيعمل أي قيمة. لكن السهم ملكية في شغل حقيقي، بيصنّع حاجات ويشغّل ناس ويكسب. آه، اللي بيدخل ويطلع ورا الإشاعات ممكن يبقى شبه اللي بيقامر، بس ده اختياره هو، مش طبيعة الأسهم.',
    },
    {
      myth: 'لازم يبقى معاك مبلغ كبير عشان تبدأ.',
      truth:
        'أسهم كتير في البورصة المصرية سعرها كام جنيه أو كام عشرة جنيه. والمهم أكتر من المبلغ إنه يكون فلوس مش هتحتاجها فترة طويلة.',
    },
    {
      myth: 'السهم اللي نزل كتير أكيد بقى رخيص.',
      truth:
        'سهم نزل من 20 لـ5 مش لازم يبقى لقطة. ساعات بينزل عشان الشركة نفسها حالها بقى أوحش. الرخيص والغالي بيحددهم حال الشركة، مش سعر امبارح. والفصل التامن هيعلّمك تحكم إزاي.',
    },
    {
      myth: 'الأسهم في الآخر لازم تطلع.',
      truth:
        'السوق كله غالبًا بيطلع على فترات طويلة، بس الشركة الواحدة ممكن تفضل نازلة سنين، أو حتى تفلس. وعشان كده مهم تفرّق فلوسك على شركات كتير (الفصل العاشر).',
    },
    {
      myth: 'جروبات التوصيات على تليجرام وواتساب عارفة أنهي سهم هيطير.',
      truth:
        'لو حد عارف بجد، مكانش باع السر ده باشتراك. بعض الجروبات دي بتشتري الأول، وبعدين تطبّل للسهم، وبعدين تبيعه للناس اللي متابعاها. أي حد يقولك “مكسب مضمون” اعتبرها إشارة إنك تخلّي بالك.',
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
      q: 'لما تشتري سهم، إنت بتبقى معاك إيه بالظبط؟',
      options: ['قرض الشركة لازم ترجّعهولك', 'حتة صغيرة من الشركة', 'تذكرة بتكسب لو السعر طلع', 'جزء مضمون من مكسب السنة الجاية'],
      answer: 1,
      why: 'السهم ملكية. مش قرض (الشهادة في البنك أقرب لكده)، ومش رهان، والمكسب عمره ما بيبقى مضمون.',
    },
    {
      q: 'اشتريت أسهم في البورصة النهارده، بعد طرح الشركة بسنين. فلوسك راحت لمين؟',
      options: ['الشركة', 'المستثمر اللي باعلك الأسهم', 'البورصة', 'الحكومة'],
      answer: 1,
      why: 'بعد الطرح، المستثمرين بيبيعوا ويشتروا من بعض، والشركة خدت فلوسها يوم الطرح بس. (شركة السمسرة والسوق بياخدوا رسوم صغيرة.)',
    },
    {
      q: 'شركة قيمتها 50 مليون جنيه ومقسّمة لـ1,000,000 سهم. السهم الواحد يسوى كام؟',
      options: ['5 جنيه', '50 جنيه', '500 جنيه', '50,000 جنيه'],
      answer: 1,
      why: 'القيمة ÷ عدد الأسهم: 50,000,000 ÷ 1,000,000 = 50 جنيه.',
    },
    {
      q: 'مين اللي ماسك السجل الرسمي اللي فيه مين معاه أنهي أسهم في مصر؟',
      options: ['الرقابة المالية', 'شركة السمسرة', 'مصر للمقاصة', 'البنك المركزي'],
      answer: 2,
      why: 'مصر للمقاصة والإيداع والقيد المركزي زي الشهر العقاري للأسهم. الرقابة المالية هي الحكَم، وشركة السمسرة بوابتك للسوق.',
    },
    {
      q: 'طلعت إشاعة إن سهم هيتضاعف، وناس كتير جريت تشتريه. السعر غالبًا هيعمل إيه على طول؟',
      options: ['هيطلع، لأن المشترين أكتر من البايعين', 'ولا حاجة، لأن الشركة متغيرتش', 'هينزل على طول', 'البورصة هتحط سعر عادل جديد'],
      answer: 0,
      why: 'السعر بيمشي ورا المشترين والبايعين، حتى لو السبب مجرد إشاعة. وعشان كده الإشاعات خطر: أول ما الحماس يهدى، السعر ممكن ينزل بنفس السرعة.',
    },
    {
      q: 'فضل معاك 10,000 جنيه في البيت سنة والأسعار زادت 20%. بعدها هيجيبوا تقريبًا اللي … بيجيبوه النهارده.',
      options: ['12,000 جنيه', '10,000 جنيه', '8,333 جنيه', '2,000 جنيه'],
      answer: 2,
      why: '10,000 ÷ 1.2 ≈ 8,333. الرقم المكتوب على الورق زي ما هو، بس كل جنيه بيجيب أقل.',
    },
  ],
};
