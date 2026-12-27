/** A limit order book: price, then time. Prices are in piastres so that steps are whole numbers. */
export type Side = 'buy' | 'sell';
export interface Order {
  id: number;
  side: Side;
  price: number;
  size: number;
}
export interface Fill {
  price: number;
  size: number;
}
export interface Book {
  bids: Order[];
  asks: Order[];
}
/** Best price first; at the same price, the order that came first. */
const better = (side: Side) => (a: Order, b: Order) => (side === 'buy' ? b.price - a.price : a.price - b.price) || a.id - b.id;

/** Matches an order against the other side. What is left of a limit order waits in the book. A market order has no price. */
export function submit(book: Book, order: Omit<Order, 'price'> & { price?: number }): { book: Book; fills: Fill[]; unfilled: number } {
  const own = order.side === 'buy' ? 'bids' : 'asks';
  const other = order.side === 'buy' ? 'asks' : 'bids';
  const rest = book[other].map((o) => ({ ...o }));
  const fills: Fill[] = [];
  let left = order.size;
  while (left > 0 && rest.length) {
    const top = rest[0]!;
    if (order.price !== undefined && (order.side === 'buy' ? top.price > order.price : top.price < order.price)) break;
    const size = Math.min(left, top.size);
    const last = fills.at(-1);
    if (last?.price === top.price) last.size += size;
    else fills.push({ price: top.price, size });
    left -= size;
    top.size -= size;
    if (!top.size) rest.shift();
  }
  const mine = left && order.price !== undefined ? [...book[own], { id: order.id, side: order.side, price: order.price, size: left }].sort(better(order.side)) : book[own];
  return { book: { ...book, [own]: mine, [other]: rest } as Book, fills, unfilled: order.price === undefined ? left : 0 };
}
export const averagePrice = (fills: readonly Fill[]): number => fills.reduce((s, f) => s + f.price * f.size, 0) / fills.reduce((s, f) => s + f.size, 0);
export const depthAt = (orders: readonly Order[]): Map<number, number> => orders.reduce((m, o) => m.set(o.price, (m.get(o.price) ?? 0) + o.size), new Map<number, number>());

/** The auction price: the one that trades the most shares; ties go to the smallest imbalance. */
export function auction(book: Book): { price: number; volume: number } | undefined {
  const prices = [...new Set([...book.bids, ...book.asks].map((o) => o.price))].sort((a, b) => a - b);
  let best: { price: number; volume: number; gap: number } | undefined;
  for (const price of prices) {
    const buy = book.bids.filter((o) => o.price >= price).reduce((s, o) => s + o.size, 0);
    const sell = book.asks.filter((o) => o.price <= price).reduce((s, o) => s + o.size, 0);
    const [volume, gap] = [Math.min(buy, sell), Math.abs(buy - sell)];
    if (volume && (!best || volume > best.volume || (volume === best.volume && gap < best.gap))) best = { price, volume, gap };
  }
  return best && { price: best.price, volume: best.volume };
}
/** Half of the spread a dealer needs when a share `informed` of traders know the value is `move` up or down (Glosten and Milgrom, one period). */
export const halfSpread = (informed: number, move: number): number => informed * move;
