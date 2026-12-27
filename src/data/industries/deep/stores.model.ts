/** Several stores: what each one took in, day by day, the same money by department, what comes back, what moves from store to store, and what's bought for them. */
import type { First, When } from '../kit';
import { add, cent, luck, parts, pick, round, total, working } from './make';

export interface Dept { name: string; who: string; goods: [name: string, price: number][] }
export interface Maker { who: First; firm: string; dept: string }
export interface Closing { store: string; day: number; cash: number; cards: number; gift: number; back: number; net: number; people: number; off: number; who: string }
export interface StoreRow { store: string; runs: string; people: number; now: number; before: number; goal: number; back: number }
export interface DeptRow { store: string; dept: string; now: number; goal: number }
export interface Buy { no: string; maker: Maker; what: string; amount: number; down: number; comes: number; stands: 'We plan it' | 'Needs your yes' | 'Sent' | 'On the way' | 'Here' | 'Late'; for: string }
export interface MakerBill { no: string; maker: Maker; po: string; amount: number; due: number; stands: 'Came in' | 'Needs your yes' | 'Ready to pay' | 'Paid' | "Doesn't match"; note: string }
/** Over that somebody has to say yes: a return, an order to a maker, a bill. */
export const LIMITS = { back: 150, buy: 10000, bill: 10000 };

export function stores(t: When, o: { key: string; towns: string[]; runs: string[]; people: number[]; size: number[]; depts: Dept[]; makers: Maker[] }) {
  const near = working(t), dow = (d: number) => ((((7 - t.next(0)) % 7) + d) % 7 + 7) % 7, open: number[] = []; for (let d = -1; open.length < 24; d--) if (dow(d) !== 6) open.push(d);
  const closings: Closing[] = [], rows: StoreRow[] = [], depts: DeptRow[] = [];
  o.towns.forEach((store, i) => {
    const mine = open.map((day): Closing => {
      const r = (w: string) => luck(`${o.key}${store}${day}${w}`), friday = dow(day) === 5, take = o.size[i] * (friday ? 0.62 : dow(day) === 0 ? 1.34 : 0.84 + r('a') * 0.34), cash = cent(take * (0.16 + r('c') * 0.1)), gift = cent(take * 0.015 * r('g')), cards = cent(take - cash - gift), back = cent(take * (0.012 + r('b') * 0.034));
      return { store, day, cash, cards, gift, back, net: total([cash, cards, gift, -back]), people: Math.round(take / (46 + r('p') * 14)), off: r('o') > 0.86 ? cent((r('o2') - 0.6) * 40) : 0, who: r('w') > 0.5 ? o.runs[i] : 'The evening shift' };
    });
    closings.push(...mine); const now = add(mine, (c) => c.net), before = cent(now * (0.86 + luck(`${o.key}${store}before`) * 0.2)), goal = round(now * ([0.95, 0.97, 1.05, 0.96, 1.07][i % 5] + (luck(`${o.key}${store}goal`) - 0.5) * 0.02), 1000) /* most of them made it, two didn't: that's the one he asks about */;
    rows.push({ store, runs: o.runs[i], people: o.people[i], now, before, goal, back: add(mine, (c) => c.back) });
    const weights = o.depts.map((d) => 6 + luck(`${o.key}${store}${d.name}`) * 14), all = weights.reduce((a, b) => a + b, 0), share = weights.map((w) => Math.round((w / all) * 1000) / 10); share[share.length - 1] = Math.round((100 - share.slice(0, -1).reduce((a, b) => a + b, 0)) * 10) / 10;
    parts(now, share).forEach((x, k) => depts.push({ store, dept: o.depts[k].name, now: x, goal: round(goal * (share[k] / 100) * (0.9 + luck(`${store}${k}`) * 0.2), 100) }));
  });
  closings.sort((a, b) => b.day - a.day);
  // ── what's bought: for each department something that's here, something that comes, something that waits for a yes ──
  let po = 700, vb = 5200; const buys: Buy[] = [], bills: MakerBill[] = [];
  o.makers.forEach((m, i) => {
    const all = add(depts.filter((d) => d.dept === m.dept), (d) => d.now) || add(depts, (d) => d.now) / o.depts.length, one = (k: string, share: number) => round(all * share * (0.8 + luck(`${m.firm}${k}`) * 0.5), 10), goods = [...new Set(o.depts.find((d) => d.name === m.dept)?.goods.map((g) => g[0].split(',')[0].toLowerCase()) ?? [m.dept.toLowerCase()])], what = (k: number) => (goods.length > 1 ? `${goods[k % goods.length]} and ${goods[(k + 1) % goods.length]}` : `${goods[0]}, ${['for the season', 'the shelves filled up', 'for the sale', 'for the new year'][k % 4]}`), big = (w: string) => w.charAt(0).toUpperCase() + w.slice(1);
    const l: [amount: number, comes: number, Buy['stands']][] = [[one('a', 0.46), -26 - i * 2, 'Here'], [one('b', 0.38), -9 + i, 'Here'], [one('c', 0.4), i === 1 ? -3 : 6 + i * 3, i === 1 ? 'Late' : 'On the way'], [one('d', 0.6), 34 + i * 6, one('d', 0.6) >= LIMITS.buy ? 'Needs your yes' : i % 2 ? 'We plan it' : 'Sent']];
    l.forEach(([amount, comes, stands], k) => {
      const b: Buy = { no: `PO-${++po}`, maker: m, what: big(what(k + i)), amount, down: stands === 'We plan it' || stands === 'Needs your yes' ? 0 : cent(amount * 0.25), comes: near(comes), stands, for: k % 3 === 2 ? pick(o.towns, `${m.firm}${k}`) : 'All stores' }; buys.push(b);
      if (stands === 'Here') { const rest = cent(amount - b.down), odd = i === 2 && k === 1; bills.push({ no: `B-${++vb}`, maker: m, po: b.no, amount: odd ? cent(rest + 480) : rest, due: near(comes + 30), stands: k === 0 ? 'Paid' : odd ? "Doesn't match" : rest >= LIMITS.bill ? 'Needs your yes' : i % 2 ? 'Ready to pay' : 'Came in', note: odd ? 'Less came than the bill says: $480 too much' : '' }); }
    });
  });
  const budget = o.depts.map((d) => { const ordered = add(buys.filter((b) => b.maker.dept === d.name && b.stands !== 'We plan it' && b.stands !== 'Needs your yes'), (b) => b.amount), waits = add(buys.filter((b) => b.maker.dept === d.name && (b.stands === 'We plan it' || b.stands === 'Needs your yes')), (b) => b.amount); return { dept: d.name, who: d.who, budget: round(total([ordered, waits]) * (0.94 + luck(`${d.name}bud`) * 0.3), 500) || 5000, ordered, waits }; });
  return { closings, rows, depts, buys, bills, budget, open };
}
