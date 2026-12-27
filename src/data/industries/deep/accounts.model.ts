/** Wholesale: who buys by the case, on what terms, how much he may owe, and every order with its lines. Used by the big stores and by the wholesalers. Every sum is counted here once. */
import type { First, When } from '../kit';
import { add, cent, luck, pick, total, working } from './make';

export interface Good { name: string; /** What a wholesale customer pays for one (or for one case). */ price: number; dept: string }
export interface Buyer { who: First; firm: string; town: string; kind: string }
export type OrderState = 'Came in' | 'Needs your yes' | 'Being packed' | 'On the truck' | 'Delivered' | 'Paid' | 'Called off';
export interface Line { what: string; dept: string; qty: number; price: number; sum: number }
export interface WOrder { no: string; buyer: Buyer; by: string; day: number; lines: Line[]; worth: number; from: string; goes: number; stands: OrderState; late: boolean; bill?: string }
export interface Account extends Buyer { terms: string; days: number; limit: number; list: 'A' | 'B' | 'C'; owes: number; late: number; bought: number; orders: WOrder[]; since: number }

export const BUYERS: Buyer[] = [
  ['Oscar', 'Quail Hollow Variety', 'Brooklyn', 'Store'], ['Helen', 'Tamarack Market', 'Lakewood', 'Store'], ['Yumi', 'Bellwether Store', 'Monroe', 'Store'], ['Dennis', 'Pinecone Outlet', 'Passaic', 'Outlet'], ['Shimmy', 'Juniper Row Shop', 'Brooklyn', 'Store'], ['Monica', 'Larkspur Mart', 'Yonkers', 'Store'], ['Chaskel', 'Old Mill Variety', 'Lakewood', 'Store'], ['Victor', 'Copperfield Store', 'Newark', 'Store'],
  ['Mutty', 'Windmere Market', 'Monsey', 'Store'], ['Brenda', 'Foxglove Shop', 'Clifton', 'Store'], ['Aron', 'Stonegate Outlet', 'Brooklyn', 'Outlet'], ['Rosa', 'Marigold Mart', 'Queens', 'Store'], ['Fishel', 'Birchwood Camp', 'Pomona', 'Camp'], ['Susan', 'Clover Lane Preschool', 'New City', 'School'], ['Henoch', 'Harborlight Goods', 'Brooklyn', 'Sells it on'], ['Peter', 'Upper Valley Trading', 'White Plains', 'Sells it on'],
].map(([who, firm, town, kind]) => ({ who, firm, town, kind }));
export const NEW_BUYERS: [who: First, firm: string, step: number, worth: number][] = [['Philip', 'Hemlock Corner', 1, 4000], ['Carol', 'Daisy Hill Shop', 1, 2500], ['Itzik', 'Second Avenue Goods', 2, 9000], ['Marcus', 'Elmwood Outlet', 3, 12000], ['Judy', 'Tulip Tree Store', 3, 3600], ['Leibish', 'Route 9 Bargains', 4, 7800], ['Gary', 'Fernbrook Market', 6, 5200]];

/** `first`: how many bills stand before these in his Payments. `size`: how many of one thing go in an order. */
export function accounts(t: When, o: { goods: Good[]; buyers?: Buyer[]; first: number; size: [from: number, to: number]; from: string[]; limit?: number; key: string }): Account[] {
  const near = working(t); let no = 3100, bill = 1000 + o.first; const limit0 = o.limit ?? 12000, orders: WOrder[] = [];
  const list = (o.buyers ?? BUYERS).map((b, i): Account => {
    const r = (w: string) => luck(`${o.key}${b.firm}${w}`), days = [30, 30, 0, 60, 30, 30, 60, 0][i % 8], limit = limit0 * [1, 1.5, 0.5, 2, 1, 0.75, 2.5, 0.5][i % 8], every = 13 + Math.round(r('e') * 24), ages: number[] = []; for (let d = Math.round(r('f') * 9); d < 185; d += every + Math.round(r(`d${d}`) * 9)) ages.push(d);
    const acc: Account = { ...b, days, terms: days ? `${days} days` : 'Pays first', limit, list: (['A', 'B', 'C'] as const)[i % 3], owes: 0, late: 0, bought: 0, orders: [], since: -400 - Math.round(r('s') * 1600) }, off = [1, 0.95, 0.9][i % 3];
    acc.orders = ages.map((age, k): WOrder => {
      const n = 2 + Math.floor(r(`n${k}`) * 4), start = Math.floor(r(`g${k}`) * o.goods.length), lines = Array.from({ length: Math.min(n, o.goods.length) }, (_, j): Line => { const g = o.goods[(start + j * 2 + (j * 2 >= o.goods.length ? 1 : 0)) % o.goods.length], by = o.size[1] <= 12 ? 1 : 6, qty = Math.round((o.size[0] + r(`q${k}${j}`) * (o.size[1] - o.size[0])) / by) * by || by, price = cent(g.price * off); return { what: g.name, dept: g.dept, qty, price, sum: cent(qty * price) }; }).filter((l, j, all) => all.findIndex((x) => x.what === l.what) === j);
      const worth = add(lines, (l) => l.sum), day = near(-age), late = days > 0 && ((i === 3 && k === 2) || (i === 9 && k === 1) || (i === 4 && age > days && age < days + 22)), stands: OrderState = late ? 'Delivered' : age > days + 8 ? 'Paid' : age > 6 ? (days ? 'Delivered' : 'Paid') : age > 3 ? 'On the truck' : age > 1 ? 'Being packed' : 'Came in';
      return { no: '', buyer: b, by: ['Email', 'WhatsApp', 'WhatsApp', 'Phone', 'Email', 'He came in', 'Website'][Math.floor(r(`b${k}`) * 7)], day, lines, worth, from: pick(o.from, `${b.firm}${k}`), goes: near(-age + 5), stands, late };
    });
    orders.push(...acc.orders); return acc;
  });
  orders.sort((a, b) => a.day - b.day).forEach((x) => { x.no = `WO-${++no}`; if (x.stands === 'Delivered' || x.stands === 'Paid') x.bill = `INV-${++bill}`; });
  for (const a of list) {
    const out = a.orders.filter((x) => x.stands === 'Delivered'); a.owes = add(out, (x) => x.worth); a.late = add(out.filter((x) => x.late), (x) => x.worth); a.bought = add(a.orders.filter((x) => x.bill), (x) => x.worth);
    // what he owes and what comes now is more than he may owe: somebody has to say yes first
    a.orders.filter((x) => x.stands === 'Came in' || x.stands === 'Being packed').forEach((x) => { if ((a.days && total([a.owes, x.worth]) > a.limit) || a.late) x.stands = 'Needs your yes'; });
  }
  return list;
}
export const ordersOf = (l: Account[]) => l.flatMap((a) => a.orders).sort((a, b) => a.day - b.day);
