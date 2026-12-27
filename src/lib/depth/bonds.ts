/** Bonds with yearly coupons, and shares seen as very long bonds. */
export function bondPrice(coupon: number, yieldRate: number, years: number, face = 100): number {
  let price = face / (1 + yieldRate) ** years;
  for (let t = 1; t <= years; t++) price += (coupon * face) / (1 + yieldRate) ** t;
  return price;
}
/** Yield to maturity by halving the interval. The price falls as the yield rises, so it always converges. */
export function bondYield(coupon: number, price: number, years: number, face = 100): number {
  let [low, high] = [-0.5, 5];
  for (let i = 0; i < 80; i++) {
    const mid = (low + high) / 2;
    if (bondPrice(coupon, mid, years, face) > price) low = mid;
    else high = mid;
  }
  return (low + high) / 2;
}
export interface Sensitivity {
  price: number;
  /** Average waiting time for the money, in years, weighted by present value. */
  macaulay: number;
  /** Percent price change for one unit change of yield. */
  modified: number;
  convexity: number;
}
export function sensitivity(coupon: number, y: number, years: number): Sensitivity {
  let [price, weighted, curve] = [0, 0, 0];
  for (let t = 1; t <= years; t++) {
    const cash = coupon * 100 + (t === years ? 100 : 0);
    const pv = cash / (1 + y) ** t;
    price += pv;
    weighted += t * pv;
    curve += t * (t + 1) * pv;
  }
  const macaulay = weighted / price;
  return { price, macaulay, modified: macaulay / (1 + y), convexity: curve / (price * (1 + y) ** 2) };
}
/** First and second order estimate of a price change after the yield moves by dy. */
export const estimate = (s: Sensitivity, dy: number) => ({ line: -s.modified * dy, curve: -s.modified * dy + 0.5 * s.convexity * dy * dy });
/** Change in the value of a share with growing dividends when its required return moves. */
export const shareChange = (k: number, g: number, dk: number): number => (k - g) / (k + dk - g) - 1;
