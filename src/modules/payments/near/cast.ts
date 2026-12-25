/** Who and what the big money pieces are shown with, in every trade: the customer it was about last when he fits, else the one that shows it best. Nothing in here changes a bill; `monthlies` puts in what a trade without any repeating bill would have. */
import { last } from '@/canvas/list';
import type { Args, Kit } from '@/canvas/types';
import { DAY, weekday } from '@/data/hours';
import { cartSum, orderFrom, ordersOf } from '@/store/commerce';
import { cameIn, lines, nextBill, repeating } from '@/store/money';
import { useStore, type StoreState } from '@/store/useStore';
import { goodsOf } from '../lib/made';
import type { Checkout, Contact, Estimate, ID, Invoice, InvoiceLineItem, Product } from '@/types';

type Thing = [name: string, price: number, qty?: number];
/** What somebody wants on top in the middle of it. */
const MORE: Record<string, Thing[]> = {
  construction: [['One more outlet', 185], ['Tile up to the ceiling', 640]], 'solo-contractor': [['Hole in the wall', 110], ['Smoke detectors, two', 78]], 'home-services': [['Water alarm', 45], ['Air filters, four', 42]], electricians: [['One more outlet', 190], ['Night light with a sensor', 24]],
  'real-estate': [['Sign and post', 95], ['Lockbox', 45]], 'property-management': [['One more key', 15], ['Parking, a month', 60]], mortgage: [['Rush, by Thursday', 175], ['Folder for the closing', 24]], insurance: [['Umbrella on top', 390], ['Water alarm', 45]],
  'law-firm': [['One more hour', 350], ['Copy of your file', 25]], accounting: [['Extension', 95], ['Copy of an old return', 35]], 'medical-dental': [['Electric toothbrush', 65], ['Brush heads, three', 24]], staffing: [['Van to the job', 45], ['Safety vests, five', 60]],
  retail: [['Hemming', 12], ['Tights', 9]], 'e-commerce': [['Gift wrap and a card', 6], ['Tomorrow at your door', 18]], 'auto-repair': [['Wipers', 38], ['State inspection', 21]], restaurant: [['Dessert tray, for twelve', 65], ['Soup, a quart', 16]], 'salon-spa': [['Brush', 22], ['Travel box', 35]],
};
/** What such a business bills every month, where its own books have none of it yet. */
const MONTH: Record<string, Thing> = {
  construction: ['Care of the building', 450], 'solo-contractor': ['Half a day, every month', 480], electricians: ['Generator check', 65], 'real-estate': ['Care of the empty house', 180], mortgage: ['Desk in our office', 350], 'law-firm': ['Your lawyer on call', 700],
  'medical-dental': ['Braces, a month', 185], staffing: ['Front desk, a month', 5120], retail: ['Shirts for the team', 280], 'e-commerce': ['Soap, refill of 12', 96], 'auto-repair': ['Van, by the month', 260], restaurant: ['Lunch for the office', 1360], 'salon-spa': ['Four washes and sets', 240],
};
/** One small thing somebody pays right away, over a link. */
const LINK: Record<string, string> = {
  construction: 'Small repair', 'solo-contractor': 'I come and look', 'home-services': 'Boiler service', electricians: 'Somebody comes and looks', 'real-estate': 'Pictures and floor plan', 'property-management': 'Application', mortgage: 'Appraisal', insurance: 'Agency fee', 'law-firm': 'An hour', accounting: 'Personal return', 'medical-dental': 'Checkup and cleaning',
  staffing: 'Safety shoes', retail: 'Pleated dress', 'e-commerce': 'Gift box, small', 'auto-repair': 'Oil change', restaurant: 'Dessert tray, for twelve', 'salon-spa': 'Wash and set',
};
export const trade = (s: StoreState = useStore.getState()) => String(s.plan.kit ?? '');
export const cents = (n: number) => Math.round(n * 100) / 100;
const small = (s: StoreState) => s.products.filter((p) => p.price > 0 && p.type === 'one_time').sort((a, b) => Number(b.kind === 'product') - Number(a.kind === 'product') || a.price - b.price);
/** What could still go on it. In a trade nobody wrote words for: two small things from his own list. */
export const moreFor = (l: InvoiceLineItem[], s: StoreState = useStore.getState()): InvoiceLineItem[] => lines((MORE[trade(s)] ?? small(s).slice(0, 4).map((p): Thing => [p.name, p.price])).map(([name, unitPrice, qty]) => ({ name, unitPrice, qty, productId: s.products.find((p) => p.name === name)?.id }))).filter((x) => !l.some((y) => y.name === x.name)).slice(0, 2);

export type Paper = { kind: 'invoice'; v: Invoice } | { kind: 'estimate'; v: Estimate };
export const paperOf = (s: StoreState, id: unknown): Paper | undefined => { const v = s.invoices.find((x) => x.id === id); if (v) return { kind: 'invoice', v }; const e = s.estimates.find((x) => x.id === id); return e && { kind: 'estimate', v: e }; };
/** Named now, or the one it was about last. */
export const whom = (a: Args, k: Kit): ID => (a.who ? k.person(a.who).id : last.who);
const waits = (v: Invoice) => v.status !== 'paid' && !v.recurring && !v.part && !v.order && !v.link && cameIn(v) === 0 && v.total > 0, asks = (e: Estimate) => ['draft', 'sent', 'accepted'].includes(e.status) && e.total > 0;
/** His own first. Then `best` of everybody's, the higher the better. */
function choose(a: Args, k: Kit, good: (p: Paper) => boolean, best: (p: Paper) => number): Paper | undefined {
  const l: Paper[] = [...k.s.invoices.filter(waits).map((v) => ({ kind: 'invoice' as const, v })), ...k.s.estimates.filter(asks).map((v) => ({ kind: 'estimate' as const, v }))].filter(good), id = whom(a, k), mine = l.filter((p) => p.v.contactId === id), of = (x: Paper[]) => [...x].sort((p, q) => best(q) - best(p))[0];
  const hit = of(mine) ?? of(l); if (hit) k.person(hit.v.contactId); return hit;
}
export const forMore = (a: Args, k: Kit) => choose(a, k, (p) => p.v.lineItems.length < 4, (p) => (p.kind === 'invoice' ? 40 : 0) + p.v.lineItems.length * 10 + Math.log10(p.v.total));
/** The parts of a price that was split already and hasn't gone out. */
export const splitOf = (s: StoreState, who: ID | undefined): Invoice[] => { const all = s.invoices.filter((v) => v.part && v.contactId === who), of = all.find((v) => v.part!.no === 1 && v.status === 'draft')?.part!.of; return all.filter((v) => v.part!.of === of).sort((x, y) => x.part!.no - y.part!.no); };
export const forParts = (a: Args, k: Kit) => choose(a, k, (p) => p.v.total >= 300 && !k.s.invoices.some((v) => v.part && v.contactId === p.v.contactId), (p) => (Math.round(p.v.total * 100) % 300 === 0 ? 30 : 0) + (p.kind === 'estimate' ? 20 : 0) + (p.v.status === 'accepted' ? 5 : 0) + Math.log10(p.v.total) * 4);

/** At least three that come by themselves every month: where there are none, what such a business has. */
export function monthlies(s: StoreState = useStore.getState()): Invoice[] {
  const now = () => repeating(useStore.getState().invoices).filter((v) => v.recurring === 'monthly' && v.status !== 'draft'), l = now(); if (l.length > 2) return l;
  const own = s.products.find((p) => p.type === 'recurring' && p.price > 0), [name, price] = MONTH[trade(s)] ?? (own ? [own.name, own.price] : [`${small(s).at(-1)?.name ?? 'Service'}, a month`, Math.min(600, small(s).at(-1)?.price ?? 150)]);
  const has = new Set(l.map((v) => v.contactId)), first = ['Burich Ackerman', 'Wolf Silber', 'Rachel Neuman', 'Joel Klein'], who = [...s.contacts].filter((c) => !c.dnd && !has.has(c.id)).sort((x, y) => (first.indexOf(full(x)) + 1 || 9) - (first.indexOf(full(y)) + 1 || 9)).slice(0, 4 - l.length);
  who.forEach((c, i) => {
    const one = new Date(); one.setDate(one.getDate() > 1 ? 1 : 0); one.setHours(10, 0, 0, 0); const ago = i ? weekday(Date.now() - (6 + i * 5) * DAY) : +one, at = new Date(ago).toISOString(), sum = Math.round((price * [1, 0.8, 0.7, 0.6][i]) / 5) * 5 || price, v = s.addInvoice({ contactId: c.id, items: [{ name, unitPrice: sum }], recurring: 'monthly', tax: null });
    s.updateInvoice(v.id, { issuedAt: at, sentAt: at, dueAt: new Date(weekday(ago + 7 * DAY)).toISOString(), status: 'paid', paidAt: new Date(ago + 5 * 36e5).toISOString(), paidBy: 'card' });
  });
  return now();
}
export const full = (c?: Contact) => (c ? `${c.firstName} ${c.lastName}`.trim() : '');
export const forMonth = (a: Args, k: Kit): Invoice | undefined => { const l = monthlies(k.s), id = whom(a, k), v = l.find((x) => x.contactId === id && !x.stoppedAt) ?? l.filter((x) => !x.stoppedAt).sort((x, y) => Number(/^\D*$/.test(y.name ?? '')) - Number(/^\D*$/.test(x.name ?? '')) || y.total - x.total)[0] ?? l[0]; if (v) k.person(v.contactId); return v; };

/** When the next ones go out. A day that went by already isn't one of them. */
export function comes(v: Invoice, n: number): number[] { const out: number[] = []; for (let i = 0; i < 40 && out.length < n; i++) { const d = new Date(v.issuedAt); d.setMonth(d.getMonth() + i); const t = nextBill({ ...v, issuedAt: d.toISOString() }); if (t > Date.now()) out.push(t); } return out; }
/** The parts of a price: a job has a middle and an end, everything else has months. */
export const partsFor = (s: StoreState = useStore.getState()): { names: string[]; after: number[] } => (/^(construction|solo-contractor|home-services|electricians|law-firm|e-commerce|staffing)$/.test(trade(s)) || !s.plan.kit ? { names: ['To start', 'Half way', "When it's done"], after: [0, 21, 42] } : { names: ['Now', 'Next month', 'The month after'], after: [0, 30, 60] });
/** The three or four prices one looks at. The one he named stands first, else one he sells often. */
export function forPrices(a: Args, k: Kit): Product[] {
  const all = k.s.products.filter((p) => p.price > 0), goods = all.filter((p) => p.kind === 'product'), l = all[0]?.price < 10 && goods.length > 3 ? goods : all, w = String(a.what ?? '').toLowerCase(), hit = w ? all.find((p) => p.name.toLowerCase() === w) ?? all.find((p) => p.name.toLowerCase().includes(w) || w.includes(p.name.toLowerCase())) : undefined, first = hit ?? l[0], big = l.filter((p) => p.id !== first?.id && p.kind !== 'product');
  return [first, ...big, ...l.filter((p) => p.id !== first?.id && p.kind === 'product')].filter(Boolean).slice(0, 4);
}
export const forLink = (a: Args, k: Kit): Product | undefined => { const w = String(a.what ?? '').toLowerCase(), l = k.s.products.filter((p) => p.price > 0); return (w ? l.find((p) => p.name.toLowerCase() === w) ?? l.find((p) => p.name.toLowerCase().includes(w) || w.includes(p.name.toLowerCase())) : undefined) ?? l.find((p) => p.name === LINK[trade(k.s)]) ?? l.filter((p) => p.price < 600)[0] ?? l[0]; };
/** Something between twenty and eighty dollars: that's what one buys with a gift card of a hundred. */
export const smallThing = (s: StoreState): Thing => { const l = small(s), p = l.filter((x) => x.price >= 20 && x.price <= 80 && !/\b(fee|tax|deposit|key)\b/i.test(x.name)).sort((x, y) => Math.abs(x.price - 60) - Math.abs(y.price - 60))[0] ?? l.find((x) => x.price < 100); return p ? [p.name, p.price] : ['Something small', 60]; };
/** Paid, and it's something one puts into a box. */
export const toPack = (s: StoreState): Invoice[] => { const goods = goodsOf(s.products, s.plan.kit ?? s.plan.trade); return ordersOf(s.invoices).filter((v) => orderFrom(v) !== 'gift' && v.status === 'paid' && !v.order?.done && v.lineItems.some((x) => goods.some((p) => p.id === x.productId))); };
/** Two small things out of his list, for a trade that sells nothing over its shop. */
export const twoThings = (s: StoreState): InvoiceLineItem[] => { const g = goodsOf(s.products, s.plan.kit ?? s.plan.trade).sort((x, y) => x.price - y.price); return (g.length > 1 ? g : small(s)).slice(0, 2).map((p) => ({ productId: p.id, name: p.name, qty: 1, unitPrice: p.price })); };
/** A cart with two things in it, that nobody was asked about yet. */
export const forCart = (a: Args, k: Kit): Checkout | undefined => { const l = k.s.checkouts.filter((x) => !x.orderId && !k.s.contacts.find((c) => c.id === x.contactId)?.dnd), id = whom(a, k), by = (x: Checkout) => (x.contactId === id ? 1000 : 0) + (x.reminders.length ? 0 : 50) + (x.items.length > 1 ? 30 : 0) + Math.log10(cartSum(x)) * 5; const hit = [...l].sort((x, y) => by(y) - by(x))[0]; if (hit) k.person(hit.contactId); return hit; };
