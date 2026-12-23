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
import Fact from './Fact.astro';
import Check from './widgets/Check.astro';
import SortGame from './widgets/SortGame.astro';
import OrderGame from './widgets/OrderGame.astro';
import Quiz from './widgets/Quiz.astro';
import IndexBasket from './widgets/IndexBasket.astro';
import TradingDay from './widgets/TradingDay.astro';
import Snowball from './widgets/Snowball.astro';
import Escalator from './widgets/Escalator.astro';
import AccountPath from './widgets/AccountPath.astro';
import FeeLab from './widgets/FeeLab.astro';
import OrderBook from './widgets/OrderBook.astro';
import SettlementTrain from './widgets/SettlementTrain.astro';
import DividendDay from './widgets/DividendDay.astro';
import ShareEvents from './widgets/ShareEvents.astro';
import IncomeFlow from './widgets/IncomeFlow.astro';
import BalanceScale from './widgets/BalanceScale.astro';
import ProfitVsCash from './widgets/ProfitVsCash.astro';
import EarnBack from './widgets/EarnBack.astro';
import ValueDetective from './widgets/ValueDetective.astro';
import CandleLab from './widgets/CandleLab.astro';
import CoinChart from './widgets/CoinChart.astro';
import ManyFutures from './widgets/ManyFutures.astro';
import ClimbBack from './widgets/ClimbBack.astro';
import EmotionRide from './widgets/EmotionRide.astro';
import ScamChat from './widgets/ScamChat.astro';
import MonthlyInvesting from './widgets/MonthlyInvesting.astro';
import PlanBuilder from './widgets/PlanBuilder.astro';
import BuyChecklist from './widgets/BuyChecklist.astro';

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
  Fact,
  Check,
  SortGame,
  OrderGame,
  IndexBasket,
  TradingDay,
  Snowball,
  Escalator,
  AccountPath,
  FeeLab,
  OrderBook,
  SettlementTrain,
  DividendDay,
  ShareEvents,
  IncomeFlow,
  BalanceScale,
  ProfitVsCash,
  EarnBack,
  ValueDetective,
  CandleLab,
  CoinChart,
  ManyFutures,
  ClimbBack,
  EmotionRide,
  ScamChat,
  MonthlyInvesting,
  PlanBuilder,
  BuyChecklist,
};
