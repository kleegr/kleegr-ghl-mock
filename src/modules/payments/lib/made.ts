/**
 * What the shop did before the visitor came: orders, carts left behind, coupons, gift cards. Out of the business's own
 * products and customers. A trade that has no use for one of them says so in its file (`away`), then that list is empty.
 */
import type { Checkout, Coupon, DemoData, GiftCard, ID, Invoice, InvoiceLineItem, Payment, Product } from '@/types';
import type { BusinessPlan } from '@/data/business';
import { addDays, at, DAY, HOUR, MIN, startOfDay, weekday } from '@/data/hours';
import { industryOf } from '@/data/industries';
import { whenFrom } from '@/data/industries/kit';
import { int, pick } from '@/data/rand';
import { couponOff, giftCode, offWords } from '@/store/commerce';

const iso = (t: number) => new Date(t).toISOString(), cents = (n: number) => Math.round(n * 100) / 100, sum = (l: InvoiceLineItem[]) => cents(l.reduce((t, x) => t + x.qty * x.unitPrice, 0));
/** Nobody puts these into a cart: money that's only passed on, or work with a man behind it. */
const NOT = /\b(fee|permit|deposit|tax|rent|van|ride|parking|storage|service|visit|premium|dumpster)\b|while i'm there/i;
/** Lives from its shelf: then what it sells stands among the services too. */
const STORE = /\b(retail|online-stores?|restaurants?|online store|e-?commerce|boutique|clothing|bakery|pizza|deli|grocery|(gift|toy|shoe|book|hat) store)\b/i;
export function goodsOf(products: Product[], trade = ''): Product[] {
  const once = products.filter((p) => p.type === 'one_time' && p.price > 0 && !NOT.test(p.name)), goods = once.filter((p) => p.kind === 'product');
  return goods.length > 2 || !STORE.test(trade) ? goods : [...goods, ...once.filter((p) => p.kind !== 'product' && p.price < 600)].slice(0, 8);
}

export function withOrders(d: DemoData, plan: BusinessPlan): DemoData {
  const now = Date.now(), today = startOfDay(now), kit = industryOf(plan.kit), away = (tab: string) => !!kit?.away.includes(`/payments?tab=${tab}`);
  const office = d.users.filter((u) => !u.field), estimates = d.estimates.map((e, i) => (e.by ? e : { ...e, by: office[(i * 2 + 1) % office.length]?.id }));
  const goods = goodsOf(d.products, plan.kit ?? plan.trade), role = kit?.kit(whenFrom(now)).roles[0]?.toLowerCase();
  const past = (key: string, from: number, to: number) => Math.min(now - 25 * MIN, weekday(at(addDays(today, -int(key, from, to)), int(`${key}t`, 550, 1060))));
  /** Who has a story of his own in this trade (a talk, a bill) doesn't get an order on top of it, as long as there are others. */
  const all = d.contacts.filter((c) => !c.dnd && (!role || c.tags.includes(role))), quiet = all.filter((c) => !d.invoices.some((v) => v.contactId === c.id) && !d.conversations.some((v) => v.contactId === c.id)), buyers = kit && quiet.length > 5 ? quiet : all;
  /** A customer who was one by then. */
  const buyer = (i: number, t: number): ID => { const l = buyers.filter((c) => +new Date(c.createdAt) < t); return (l[(i * 5 + 3) % Math.max(1, l.length)] ?? d.contacts[0]).id; };

  const coupons: Coupon[] = away('coupons') ? d.coupons : [
    { id: 'coup_1', name: 'First order', code: 'WELCOME10', kind: 'percent', off: 10, on: true, starts: iso(past('cp1', 60, 70)), once: true },
    { id: 'coup_2', name: 'Thank you for coming back', code: 'THANKYOU15', kind: 'percent', off: 15, on: true, starts: iso(past('cp2', 40, 50)), limit: 100 },
    { id: 'coup_3', name: 'Left in the cart', code: 'COMEBACK5', kind: 'percent', off: 5, on: true, starts: iso(past('cp3', 28, 34)) },
    { id: 'coup_4', name: 'New month', code: 'NEWMONTH20', kind: 'amount', off: 20, on: true, starts: iso(weekday(at(addDays(today, 9), 540))), ends: iso(weekday(at(addDays(today, 23), 1020))) },
    { id: 'coup_5', name: 'Fall offer', code: 'FALL12', kind: 'percent', off: 12, on: true, starts: iso(past('cp5', 90, 95)), ends: iso(past('cp6', 34, 38)) },
  ];
  const giftCards: GiftCard[] = [], made: Invoice[] = [], checkouts: Checkout[] = []; let no = Math.max(1000, ...d.invoices.map((v) => Number(v.number.replace(/\D/g, '')) || 0)), rec = 9950;
  const item = (p: Product, qty = 1): InvoiceLineItem => ({ productId: p.id, name: p.name, qty, unitPrice: p.price });
  const bill = (id: ID, contactId: ID, name: string, items: InvoiceLineItem[], t: number, more: Partial<Invoice>, pays?: Omit<Payment, 'id' | 'at' | 'receipt'>[]): Invoice => {
    const total = sum(items), paid = pays && (pays.length || total > 0) ? pays : [{ amount: total, how: 'card' as const }], v: Invoice = { id, number: `INV-${++no}`, name, contactId, status: paid.length ? 'paid' : 'sent', issuedAt: iso(t), sentAt: iso(t), dueAt: iso(weekday(t + (paid.length ? 0 : 5 * DAY))), lineItems: items, subtotal: total, tax: 0, total, ...(paid.length ? { paidAt: iso(t + MIN), paidBy: paid[paid.length - 1].how } : {}), payments: paid.map((p, i) => ({ ...p, id: `${id}_pay${i}`, at: iso(t + MIN), receipt: `REC-${++rec}` })), ...more };
    made.push(v); return v;
  };

  if (goods.length && !away('gift-cards')) [[250, 26], [100, 19], [180, 11], [50, 4]].forEach(([amount, ago], i) => { const t = past(`gc${i}`, ago, ago + 4), to = buyer(i * 3 + 1, t), v = bill(`inv_g${i + 1}`, to, `Gift card, $${amount}`, [{ productId: '', name: 'Gift card', qty: 1, unitPrice: amount }], t, { order: { from: 'gift', done: iso(t + MIN) } }); giftCards.push({ id: `gift_${i + 1}`, code: giftCode(4711 + i * 977), contactId: to, amount, soldAt: iso(t), until: iso(weekday(t + 365 * DAY)), invoiceId: v.id, uses: [] }); });

  if (goods.length && !away('orders')) {
    const many = goods.length > 4 ? 17 : goods.length > 1 ? 11 : 3;
    for (let i = 0; i < many; i++) {
      const t = i ? past(`or${i}`, i * 3 - 2, i * 3 + 1) : Math.min(now - 40 * MIN, weekday(now - 3 * HOUR)), a = goods[(i * 2 + int(`og${i}`, 0, 1)) % goods.length], b = goods[(i + 1) % goods.length], code = i % 5 === 2 ? coupons[0] : i === 6 ? coupons[1] : undefined, card = i === 3 ? giftCards[1] : i === 1 ? giftCards[2] : undefined, from = i % 4 === 1 ? 'link' as const : 'shop' as const, way = i % 3 === 1 ? 'pickup' as const : 'ship' as const;
      const to = card?.contactId ?? buyer(i, t); let l = [item(a, a.price < 60 ? int(`oq${i}`, 1, 3) : 1), ...(from === 'shop' && i % 3 === 0 && b.id !== a.id ? [item(b)] : [])];
      if (code && couponOff(code, l) <= sum(l) / 2 /* $250 off on something for $165 is nobody's coupon */ && !(code.once && made.some((v) => v.coupon === code.id && v.contactId === to))) l = [...l, { productId: '', name: `Coupon ${code.code}, ${offWords(code)} off`, qty: 1, unitPrice: -couponOff(code, l) }];
      if (way === 'ship' && sum(l) < 250) l = [...l, { productId: '', name: 'Shipping, Standard, 3 to 5 days', qty: 1, unitPrice: 9.5 }];
      const things = l.filter((x) => x.productId), total = sum(l), gift = card && +new Date(card.soldAt) < t ? Math.min(card.amount, total) : 0, waits = i === 4 && many > 3;
      const v = bill(`inv_o${i + 1}`, to, things.length > 1 ? `${things[0].name} and ${things.length - 1} more` : things[0].name, l, t, { order: { from, way, ...(i > 1 && !waits ? { done: iso(weekday(Math.min(now - 20 * MIN, t + int(`od${i}`, 1, 2) * DAY))) } : {}) }, ...(from === 'link' ? { link: a.id } : {}), ...(l.some((x) => x.unitPrice < 0) ? { coupon: code!.id } : {}) }, waits ? [] : [...(gift ? [{ amount: gift, how: 'gift' as const }] : []), ...(cents(total - gift) > 0 ? [{ amount: cents(total - gift), how: 'card' as const }] : [])]);
      if (gift && card) card.uses.push({ invoiceId: v.id, amount: gift, at: iso(t + MIN) });
    }
    for (let i = 0; i < (many > 3 ? 6 : 2); i++) {
      const t = i ? past(`co${i}`, i * 2, i * 3) : Math.min(now - 55 * MIN, weekday(now - 2 * HOUR)), a = goods[(i + 1) % goods.length], b = goods[(i + 2) % goods.length], id = `cart_${i + 1}`, to = buyer(i * 2 + 9, t), items = [item(a, a.price < 60 ? 2 : 1), ...(i % 3 === 2 && b.id !== a.id ? [item(b)] : [])], back = i === 3;
      const v = back ? bill(`inv_c${i + 1}`, to, items[0].name, items, Math.min(now - 30 * MIN, weekday(t + 26 * HOUR)), { order: { from: 'shop', way: 'pickup', done: iso(Math.min(now - 10 * MIN, weekday(t + 50 * HOUR))) } }) : undefined;
      checkouts.push({ id, contactId: to, items, from: pick(`cf${i}`, ['shop', 'shop', 'link'] as const), at: iso(t), reminders: back || i === 4 ? [iso(Math.min(now - 40 * MIN, weekday(t + 22 * HOUR)))] : [], orderId: v?.id });
    }
  }
  const invoices = [...d.invoices, ...made].sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt));
  return { ...d, estimates, coupons, giftCards, checkouts, invoices: made.length ? invoices : d.invoices, products: counted(d.products, plan.kit ?? plan.trade) };
}
/** His own number for a thing: "Lavender soap" is LS-104. */
export const skuOf = (name: string, no: number) => `${(name.match(/[A-Za-z]+/g) ?? ['P']).slice(0, 2).map((w) => w[0].toUpperCase()).join('').padEnd(2, 'X')}-${100 + no}`;
/** What really stands on a shelf and can run out: his goods, in a store everything that isn't work. */
const WORK = /gift card|hemming|extension|copy of|half a day|\b(repair|alteration|fitting|catering|delivery|gift wrap)/i;
export const onShelf = (products: Product[], trade = ''): Product[] => { const goods = goodsOf(products, trade).filter((p) => !WORK.test(p.name)), l = STORE.test(trade) && goods.length < 3 ? [...goods, ...products.filter((p) => !goods.includes(p) && p.type === 'one_time' && p.price > 0 && p.price < 600 && !NOT.test(p.name))] : goods, own = l.filter((p) => !WORK.test(p.name)); return own.slice(0, 9); };
/** How many of each stand there. The last one runs low. */
const counted = (l: Product[], trade: string, goods = onShelf(l, trade)) => l.map((p) => { const i = goods.findIndex((g) => g.id === p.id); return i < 0 ? p : { ...p, sku: p.sku ?? skuOf(p.name, i + 1), stock: p.stock ?? (i === goods.length - 1 && i > 0 ? 2 : int(`stock${p.id}`, 9, 42)) }; });
