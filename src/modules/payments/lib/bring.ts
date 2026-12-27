/** Things that come in from another program: what stands in his Stripe (made up out of his own list, so it's his trade), and payments out of a file. */
import type { StoreState } from '@/store/useStore';
import type { ID, Product } from '@/types';
import { importBill } from '../after.commands';
import type { PayRow } from './importList';

export interface FromStripe { name: string; price: number; look: string; kind: 'service' | 'product'; every?: true }
const nice = (n: number) => (n > 200 ? Math.round(n / 5) * 5 : n > 20 ? Math.round(n) : Math.round(n * 2) / 2);
/** Sets of his goods, deposits for his work, and one that's paid every month. What he has already doesn't come twice. */
export function stripeList(products: Product[]): FromStripe[] {
  const has = (n: string) => products.some((p) => p.name.toLowerCase() === n.toLowerCase()), once = products.filter((p) => p.price > 0 && p.type !== 'recurring' && !/deposit|gift|set of/i.test(p.name)), goods = once.filter((p) => p.kind === 'product'), work = once.filter((p) => p.kind !== 'product'), short = (n: string) => n.split(',')[0];
  const l: FromStripe[] = [...goods.slice(0, 4).map((p, i) => { const n = i % 2 ? 3 : 2; return { name: `${short(p.name)}, set of ${n}`, price: nice(p.price * n * 0.9), look: p.name, kind: 'product' as const }; }), ...work.filter((p) => p.price >= 80).slice(0, goods.length > 3 ? 2 : 4).map((p) => ({ name: `Deposit, ${short(p.name)}`, price: nice(p.price * 0.25), look: p.name, kind: 'service' as const })), ...(work[0] ?? goods[0] ? [{ name: `${short((work[0] ?? goods[0]).name)}, every month`, price: nice((work[0] ?? goods[0]).price * 0.8), look: (work[0] ?? goods[0]).name, kind: (work[0] ? 'service' : 'product') as 'service' | 'product', every: true as const }] : [])];
  return l.filter((x, i) => !has(x.name) && l.findIndex((y) => y.name === x.name) === i);
}
export function bringStripe(s: () => StoreState, l: FromStripe[]): Product[] {
  return [...l].reverse().map((x) => { const f = s().addTo('files', { name: `${x.name}.jpg`, folder: 'Products', kind: 'picture', kb: 184, at: new Date().toISOString(), look: x.look }); return s().addProduct({ name: x.name, price: x.price, kind: x.kind, photo: f.id, category: x.kind === 'service' ? 'Services' : 'Products', about: 'From Stripe', ...(x.kind === 'product' ? { minutes: undefined } : {}), ...(x.every ? { type: 'recurring' as const } : {}) }); }).reverse();
}
/** One payment that came in on that day: a paid bill with it on it. */
export function bringPay(s: () => StoreState, r: PayRow): ID {
  const id = importBill(s(), { who: r.who, name: r.name, price: r.amount, due: r.at, paid: true }), at = r.at.toISOString(); s().updateInvoice(id, { issuedAt: at, sentAt: at, dueAt: at, paidAt: at, paidBy: r.how, payments: [{ id: `${id}_pay`, amount: r.amount, how: r.how, at }] }); return id;
}
