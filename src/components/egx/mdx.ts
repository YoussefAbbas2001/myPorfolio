/**
 * Components available inside guide chapters without importing them.
 * Usage in MDX: <Term k="share">shares</Term>, <Callout type="analogy">…</Callout>, <ShareSlicer />
 * Every component reads the page language from the URL, so chapters never pass `lang`.
 */
import Term from './Term.astro';
import Callout from './Callout.astro';
import Figure from './Figure.astro';
import Takeaways from './Takeaways.astro';
import GlossaryList from './GlossaryList.astro';
import ThreeMarkets from './widgets/ThreeMarkets.astro';
import BorrowOrShare from './widgets/BorrowOrShare.astro';
import ShareSlicer from './widgets/ShareSlicer.astro';
import ProfitSplitter from './widgets/ProfitSplitter.astro';
import TwoMarkets from './widgets/TwoMarkets.astro';
import MarketMap from './widgets/MarketMap.astro';
import MarketClock from './widgets/MarketClock.astro';
import PriceLab from './widgets/PriceLab.astro';
import MeltingPound from './widgets/MeltingPound.astro';
import SavingsCompare from './widgets/SavingsCompare.astro';
import MythCards from './widgets/MythCards.astro';
import Quiz from './widgets/Quiz.astro';

export const guideComponents = {
  Term,
  Callout,
  Figure,
  Takeaways,
  GlossaryList,
  ThreeMarkets,
  BorrowOrShare,
  ShareSlicer,
  ProfitSplitter,
  TwoMarkets,
  MarketMap,
  MarketClock,
  PriceLab,
  MeltingPound,
  SavingsCompare,
  MythCards,
  Quiz,
};
