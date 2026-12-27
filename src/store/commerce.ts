/** The shop's side of money: orders, carts left behind, coupons, gift cards, and what stands under Commerce Settings. Bills and payments themselves: money.ts, which takes this in. */
import type { Account, Checkout, CommerceSettings, Coupon, GiftCard, ID, Invoice, InvoiceLineItem, OrderFrom, Payment, Product } from '@/types';
import { hourWords } from '@/data/settings';
import { printGoes } from '@/modules/payments/lib/printed';
import { newId, nowIso, replace, usd, type Get, type Set } from './base';
import { cameIn, dueOf, taxOf, type NewInvoice, type SendBy } from './money';
import { deepSlice, hisWords, orderVars, type DeepSlice } from './moneyDeep';
import { taxBase } from './payplan';

type Item = NewInvoice['items'][number];
/** How it gets to the customer: picked up ('pickup', or 'pickup:<place>' where there are several), or one of the shipping prices by its id. */
export type Way = 'pickup' | ID;
export const isPickup = (w?: Way) => !!w && /^pickup(:|$)/.test(w);
export interface NewOrder { contactId: ID; items: Item[]; from: OrderFrom; name?: string; link?: ID; recurring?: Invoice['recurring']; repeat?: Invoice['repeat']; /** A coupon's code. */ code?: string; /** A gift card's code: it pays first, the card pays the rest. */ gift?: string; way?: Way; /** Where it goes, for the tax there. */ state?: string }

export interface CommerceSlice extends DeepSlice {
  commerce: CommerceSettings;
  /** One part of the settings: `setCommerce('receipts', { on: false })`, `setCommerce('charges', [...])`. */
  setCommerce: <K extends keyof CommerceSettings>(part: K, to: CommerceSettings[K] extends unknown[] ? CommerceSettings[K] : Partial<CommerceSettings[K]>) => void;

  addCoupon: (x: Pick<Coupon, 'name' | 'kind' | 'off'> & Partial<Omit<Coupon, 'id'>>) => Coupon;
  updateCoupon: (id: ID, patch: Partial<Coupon>) => void;
  removeCoupon: (id: ID) => void;
  /** Takes it off an open bill. Gives back the reason when it can't. */
  takeCoupon: (invoiceId: ID, code: string) => string | undefined;
  dropCoupon: (invoiceId: ID) => void;

  /** Sells one: a paid bill, the card with its code, and the customer gets it. */
  sellGift: (x: { contactId: ID; amount: number; how?: Exclude<Payment['how'], 'gift'>; words?: string; until?: string; by?: SendBy; /** Nobody pays for it: a credit, a present. */ present?: boolean }) => GiftCard;
  updateGift: (id: ID, patch: Partial<GiftCard>) => void;
  sendGift: (id: ID, by?: SendBy) => void;
  removeGift: (id: ID) => void;
  /** Pays a bill with it, all or as much as is left. Gives back the reason when it can't. */
  payWithGift: (code: string, invoiceId: ID, amount?: number) => string | undefined;

  /** Somebody buys: the bill, with coupon, gift card and shipping, paid right away. */
  placeOrder: (x: NewOrder) => Invoice;
  /** It went out, or it's ready to be picked up. The customer hears about it, unless words is null. */
  finishOrder: (id: ID, words?: string | null, o?: { track?: string; carrier?: string }) => void;
  remindCheckout: (id: ID, o?: { words?: string; channel?: SendBy; coupon?: ID }) => void;
  /** The customer comes back to the cart and buys it. */
  finishCheckout: (id: ID, o?: Pick<NewOrder, 'code' | 'gift' | 'way'>) => Invoice | undefined;
  removeCheckout: (id: ID) => void;

  /** Several products at once. What comes back from taking them out puts them back where they were. */
  removeProducts: (ids: ID[]) => { at: number; product: Product }[];
  putProducts: (list: { at: number; product: Product }[]) => void;
  changePrices: (ids: ID[], percent: number) => void;
}

const cents = (n: number) => Math.round(n * 100) / 100;

/* ── settings ── */
export const plainCommerce = (): CommerceSettings => ({
  receipts: { on: true, title: 'RECEIPT', prefix: 'REC', start: 10001, fromName: '', fromEmail: '', subject: 'Your receipt {number} from {business}. Thank you for your payment!', words: 'Hi {first}, thank you! {amount} came in for {for}.' },
  taxes: [{ id: 'tax_1', name: 'Sales tax', rate: 8.375, auto: false }],
  notify: { payment: true, order: true, estimate: true, document: true, ready: true, gift: true, thanks: false, cart: false },
  says: { thanks: { subject: '', words: '' }, ready: { subject: '', words: '' }, gift: { subject: '', words: '' }, cart: { subject: '', words: '' }, after: 4 },
  shipping: { on: true, rates: [{ id: 'ship_1', name: 'Standard, 3 to 5 days', price: 9.5, freeFrom: 250 }, { id: 'ship_2', name: 'Next day', price: 24 }], taxIn: false, block: false, zones: [] },
  pickup: { on: true, words: 'Pick it up at {address}. We\'re open {hours}.', places: [] },
  origin: { name: '', street: '', town: '', zip: '' },
  repeats: { by: 'chat', stop: true, tries: [{ id: 'try_1', days: 2 }, { id: 'try_2', days: 3 }, { id: 'try_3', days: 5 }], giveUp: true, bill: true },
  charges: [{ id: 'charge_1', name: 'Card processing fee', amount: 3, percent: true }, { id: 'charge_2', name: 'Returned check', amount: 35, percent: false }],
  link: { button: 'Buy for', thanks: 'Paid, thank you!', qty: true, code: true, theme: 'plain' },
  bills: { fromName: '', fromEmail: '', subject: '', invoice: '', estimate: '', about: false, sku: false, keep: false },
});
/** What goes on a new bill by itself. Several rates together count as one. */
export function taxNow(c: CommerceSettings, state?: string): Invoice['taxed'] { const own = state ? c.taxes.find((t) => t.id === c.taxZones?.find((z) => z.tax && z.states.includes(state))?.tax) : undefined; if (own) return own.rate > 0 ? { name: own.name, rate: own.rate } : undefined; const l = c.taxes.filter((t) => t.auto && t.rate > 0); return l.length ? { name: l.map((t) => t.name).join(' + '), rate: Math.round(l.reduce((a, t) => a + t.rate, 0) * 1000) / 1000 } : undefined; }
/** "Monroe, NY 10950" is NY. */
export const stateIn = (town?: string) => town?.match(/\b([A-Z]{2})(?:\s+\d{5})?$/)?.[1];
/** What a customer sees as the price: with the tax in it, when he wants it so under Tax display settings. What he pays is the same either way. */
export const priceSeen = (c: CommerceSettings, price: number, state?: string) => (c.prices?.taxed ? cents(price + taxOf(price, taxNow(c, state))) : price);
/** 8.375, "Sales tax" and what they're counted on make "Sales tax, 8.375%". */
export const taxWords = (t?: Invoice['taxed']) => (t ? `${t.name}, ${t.rate}%` : 'Tax');
export const chargeOf = (c: CommerceSettings['charges'][number], sum: number) => (c.percent ? cents((sum * c.amount) / 100) : c.amount);
/** The processing charge on what's paid by card right now. */
export const cardFeeOf = (c: CommerceSettings, where: 'invoice' | 'link' | 'store', amount: number) => (c.processing?.on && c.processing.where.includes(where) && amount > 0 ? cents((amount * c.processing.percent) / 100) : 0);
export const shipPrice = (r: CommerceSettings['shipping']['rates'][number], sum: number) => (r.freeFrom && sum >= r.freeFrom ? 0 : r.price);
/** The sum "free from" is held against: with the tax in it, when he wants it so. */
export const shipBase = (c: CommerceSettings, sum: number) => (c.shipping.taxIn ? cents(sum + taxOf(sum, taxNow(c))) : sum);
/** The shipping prices for where it goes. No zone fits: all of them, or none when he blocks it. */
export function ratesTo(c: CommerceSettings, state?: string): CommerceSettings['shipping']['rates'] { const g = c.shipping; if (!g.on) return []; if (!g.zones.length || !state) return g.rates; const hit = g.zones.filter((z) => z.states.includes(state)); if (!hit.length) return g.block ? [] : g.rates; return g.rates.filter((r) => hit.some((z) => !z.rates.length || z.rates.includes(r.id))); }
/** Every way a customer can pick from. */
export const waysTo = (c: CommerceSettings, state?: string): Way[] => [...(c.pickup.on ? (c.pickup.places.length ? c.pickup.places.map((p) => `pickup:${p.id}`) : ['pickup']) : []), ...ratesTo(c, state).map((r) => r.id)];
export const placeOf = (c: CommerceSettings, w?: Way | string) => c.pickup.places.find((p) => w === `pickup:${p.id}` || w === p.name);

/** What somebody who picks it up should know, with the address and the hours as they are now. */
export const pickupWords = (c: CommerceSettings, a: Pick<Account, 'street' | 'town' | 'hours'>, place?: string) => c.pickup.words.replace(/\{address\}/g, ((p) => [p?.name, ...(p?.street || p?.town ? [p.street, p.town] : [a.street, a.town])])(placeOf(c, place)).filter(Boolean).join(', ')).replace(/\{hours\}/g, hourWords(a.hours));
/** What the customer hears when an order goes out or is ready. */
export const readyWords = (name: string, v: Invoice, c: CommerceSettings, a: Pick<Account, 'street' | 'town' | 'hours'>) => { const ship = v.order?.way === 'ship'; return `Hi ${name}, your order ${ship ? 'is on its way' : 'is ready'}: ${thingsIn(withoutCoupon(v).filter((l) => !SHIP.test(l.name)))}.${!ship && c.pickup.on ? ` ${pickupWords(c, a, v.order?.place)}` : ''}`; };
/** The line for bringing it: no coupon counts on it. */
export const SHIP = /^Shipping, /;
/** What a purchase comes to before it's made, counted the same way as the bill that comes out of it. */
export function quote(s: { commerce: CommerceSettings; coupons: Coupon[]; giftCards: GiftCard[]; invoices: Invoice[]; products?: Product[] }, items: Item[], o: Pick<NewOrder, 'code' | 'gift' | 'way' | 'state'> & { contactId?: ID; /** Where he buys it, for the processing charge there. */ where?: 'link' | 'store' }) {
  const c = s.commerce, sum = cents(items.reduce((t, l) => t + (l.qty ?? 1) * l.unitPrice, 0)), rate = c.shipping.rates.find((r) => r.id === o.way), ship = rate ? shipPrice(rate, shipBase(c, sum)) : 0, k = o.code ? readCode(s, o.code, items, o.contactId) : undefined, off = k && 'off' in k ? k.off : 0;
  const tax = taxOf(taxBase([...items.map((l) => ({ qty: l.qty ?? 1, unitPrice: l.unitPrice, noTax: l.noTax ?? s.products?.find((p) => (l.productId ? p.id === l.productId : p.name === l.name))?.noTax })), ...(ship ? [{ qty: 1, unitPrice: ship }] : []), ...(off ? [{ qty: 1, unitPrice: -off }] : [])]), taxNow(c, o.state)), total = cents(sum + ship - off + tax), g = o.gift ? readCode(s, o.gift, items) : undefined, gift = g && 'left' in g ? Math.min(g.left, total) : 0; const fee = o.where ? cardFeeOf(c, o.where, cents(total - gift)) : 0; return { sum, ship, off, tax, total: cents(total + fee), gift, fee, due: cents(total - gift + fee) };
}

/* ── orders ── */
/** What the shop on his website calls its bills. */
const SHOP = 'Order from the shop';
/** An order is a bill that came by itself: from the shop, over a payment link, or a gift card. */
export const orderFrom = (v: Pick<Invoice, 'order' | 'link' | 'name'>): OrderFrom | undefined => v.order?.from ?? (v.link ? 'link' : v.name === SHOP ? 'shop' : undefined);
export const ordersOf = (l: Invoice[]) => l.filter((v) => orderFrom(v) && !(v.status === 'draft' && v.repeat?.from)); // what begins after free days is an order on the day it's paid
export const cartSum = (x: { items: InvoiceLineItem[] }) => cents(x.items.reduce((t, l) => t + l.qty * l.unitPrice, 0));
export const thingsIn = (l: { name: string; qty?: number }[]) => l.map((x) => ((x.qty ?? 1) > 1 ? `${x.qty} x ${x.name}` : x.name)).join(', ');
const orderName = (l: Item[]) => (l.length > 1 ? `${l[0].name} and ${l.length - 1} more` : l[0]?.name ?? 'Order');

/* ── coupons ── */
export const COUPON = /^Coupon /;
/** The lines without what a coupon took off. */
export const withoutCoupon = (v: Pick<Invoice, 'coupon' | 'lineItems'>) => (v.coupon ? v.lineItems.filter((l) => !(l.unitPrice < 0 && COUPON.test(l.name))) : v.lineItems);
export const usesOf = (c: Pick<Coupon, 'id'>, l: Invoice[]) => l.filter((v) => v.coupon === c.id && !v.voidAt);
export type CouponState = 'active' | 'scheduled' | 'expired' | 'off';
export const couponState = (c: Coupon, l: Invoice[], now = Date.now()): CouponState => (!c.on ? 'off' : (c.ends && +new Date(c.ends) < now) || (c.limit && usesOf(c, l).length >= c.limit) ? 'expired' : +new Date(c.starts) > now ? 'scheduled' : 'active');
export const offWords = (c: Pick<Coupon, 'kind' | 'off'>) => (c.kind === 'percent' ? `${c.off}%` : usd(c.off));
/** What it takes off these things. */
export function couponOff(c: Coupon, items: Item[]): number { const sum = items.filter((l) => l.unitPrice > 0 && !SHIP.test(l.name) && (!c.productIds?.length || (l.productId && c.productIds.includes(l.productId)))).reduce((t, l) => t + (l.qty ?? 1) * l.unitPrice, 0); return cents(c.kind === 'percent' ? (sum * c.off) / 100 : Math.min(c.off, sum)); }
const codeOf = (w: string) => w.toUpperCase().replace(/[^A-Z0-9]/g, '');
/** Which coupon or gift card it is, or why it doesn't count here. */
export function readCode(s: { coupons: Coupon[]; giftCards: GiftCard[]; invoices: Invoice[] }, words: string, items: Item[], contactId?: ID): { coupon: Coupon; off: number } | { gift: GiftCard; left: number } | { why: string } {
  const w = codeOf(words), g = s.giftCards.find((x) => codeOf(x.code) === w), c = s.coupons.find((x) => codeOf(x.code) === w);
  if (g) { const st = giftState(g); return st === 'active' ? { gift: g, left: giftLeft(g) } : { why: st === 'used' ? 'Nothing is left on this gift card.' : st === 'off' ? 'This gift card was turned off.' : 'This gift card isn\'t good any more.' }; }
  if (!w || !c) return { why: 'We don\'t know this code.' };
  const st = couponState(c, s.invoices); if (st === 'scheduled') return { why: `This one starts ${new Date(c.starts).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}.` }; if (st !== 'active') return { why: 'This coupon isn\'t good any more.' };
  if (c.once && contactId && usesOf(c, s.invoices).some((v) => v.contactId === contactId)) return { why: 'This coupon was used already. It\'s good one time.' };
  const off = couponOff(c, items); return off > 0 ? { coupon: c, off } : { why: 'This coupon isn\'t for what\'s on here.' };
}

/* ── gift cards ── */
export const giftLeft = (g: GiftCard) => cents(g.amount - g.uses.reduce((t, u) => t + u.amount, 0));
export type GiftState = 'active' | 'used' | 'expired' | 'off';
export const giftState = (g: GiftCard, now = Date.now()): GiftState => (giftLeft(g) <= 0 ? 'used' : g.off ? 'off' : g.until && +new Date(g.until) < now ? 'expired' : 'active');
/** Letters and numbers nobody mixes up on the phone. */
const ABC = 'ACDEFHJKLMNPQRTUVWXY34679';
export const giftCode = (n: number) => { let x = Math.floor(Math.abs(n)) % 2147483647, out = ''; for (let i = 0; i < 8; i++) { x = (x * 48271 + 11) % 2147483647; out += ABC[x % ABC.length]; } return `GC-${out.slice(0, 4)}-${out.slice(4)}`; };

export const commerceSlice = (set: Set, get: Get): CommerceSlice => {
  const bill = (id: ID) => get().invoices.find((v) => v.id === id), first = (id: ID) => { const c = get().contacts.find((x) => x.id === id); return c ? c.firstName || c.lastName : 'there'; };
  const may = (id: ID) => !get().contacts.find((c) => c.id === id)?.dnd;
  let made = 0;
  return {
    ...deepSlice(set, get),
    commerce: plainCommerce(),
    setCommerce: (part, to) => set((s) => ({ commerce: { ...s.commerce, [part]: Array.isArray(to) ? to : { ...s.commerce[part], ...to } } })),

    addCoupon: (x) => { const c: Coupon = { on: true, starts: nowIso(), ...x, code: codeOf(x.code || `${x.name.split(/\s+/)[0]}${Math.round(x.off)}`), id: newId('coup') }; set((s) => ({ coupons: [c, ...s.coupons] })); return c; },
    updateCoupon: (id, patch) => set((s) => ({ coupons: replace(s.coupons, id, { ...patch, ...(patch.code !== undefined ? { code: codeOf(patch.code) } : {}) }) })),
    removeCoupon: (id) => set((s) => ({ coupons: s.coupons.filter((c) => c.id !== id) })),
    takeCoupon: (invoiceId, code) => {
      const v = bill(invoiceId); if (!v || v.status === 'paid') return 'This invoice is paid already.'; const items = withoutCoupon(v), r = readCode(get(), code, items, v.contactId); if ('why' in r) return r.why; if ('gift' in r) return 'That\'s a gift card, not a coupon.';
      const next = [...items, { productId: '', name: `Coupon ${r.coupon.code}, ${offWords(r.coupon)} off`, qty: 1, unitPrice: -r.off }]; if (cents(next.reduce((t, l) => t + l.qty * l.unitPrice, 0)) < cameIn(v)) return `${usd(cameIn(v))} came in on this one already.`;
      get().updateInvoice(invoiceId, { items: next, coupon: r.coupon.id }); return undefined;
    },
    dropCoupon: (invoiceId) => { const v = bill(invoiceId); if (v?.coupon && v.status !== 'paid') get().updateInvoice(invoiceId, { items: withoutCoupon(v), coupon: undefined }); },

    sellGift: (x) => {
      const v = get().addInvoice({ contactId: x.contactId, name: `Gift card, ${usd(x.amount)}`, items: x.present ? [{ name: 'Gift card, a present', unitPrice: 0 }] : [{ name: 'Gift card', unitPrice: x.amount }], status: 'sent', dueInDays: 0, tax: null, order: { from: 'gift', done: nowIso() } });
      const g: GiftCard = { id: newId('gift'), code: giftCode(Date.now() + ++made * 7919), contactId: x.contactId, amount: cents(x.amount), soldAt: nowIso(), until: x.until, invoiceId: v.id, words: x.words?.trim() || undefined, uses: [] }; set((s) => ({ giftCards: [g, ...s.giftCards] }));
      get().payInvoice(v.id, x.how ?? 'card'); if (get().commerce.notify.gift) get().sendGift(g.id, x.by); return g;
    },
    updateGift: (id, patch) => set((s) => ({ giftCards: replace(s.giftCards, id, patch) })),
    sendGift: (id, by) => { const g = get().giftCards.find((x) => x.id === id); if (!g || !may(g.contactId)) return; const own = hisWords(get(), 'gift', { first: first(g.contactId), code: g.code, amount: usd(giftLeft(g)), words: g.words ?? '' }); get().write(g.contactId, own.words ?? `Hi ${first(g.contactId)}, here's your gift card from ${get().account.name}: ${g.code}, ${usd(giftLeft(g))}.${g.words ? ` ${g.words}` : ''} Give us the code, or type it in when you pay.`, { channel: by, subject: by === 'email' ? own.subject ?? `Your gift card from ${get().account.name}` : undefined, ref: { kind: 'giftcard', id: g.id } }); },
    removeGift: (id) => set((s) => ({ giftCards: s.giftCards.filter((g) => g.id !== id) })),
    payWithGift: (code, invoiceId, amount) => {
      const v = bill(invoiceId), r = readCode(get(), code, []); if (!v || v.status === 'paid') return 'This invoice is paid already.'; if ('why' in r) return r.why; if (!('gift' in r)) return 'That\'s a coupon, not a gift card.';
      const n = cents(Math.min(r.left, dueOf(v), amount ?? Infinity)); if (n <= 0) return 'There\'s nothing to pay on this one.';
      set((s) => ({ giftCards: replace(s.giftCards, r.gift.id, { uses: [...r.gift.uses, { invoiceId, amount: n, at: nowIso() }] }) })); get().payInvoice(invoiceId, 'gift', n); return undefined;
    },

    placeOrder: (x) => {
      const c = get().commerce, sum = x.items.reduce((t, l) => t + (l.qty ?? 1) * l.unitPrice, 0), rate = x.way && !isPickup(x.way) ? c.shipping.rates.find((r) => r.id === x.way) : undefined, ship = rate && { name: `Shipping, ${rate.name}`, unitPrice: shipPrice(rate, shipBase(c, sum)) };
      const v = get().addInvoice({ contactId: x.contactId, name: x.name ?? orderName(x.items), items: [...x.items, ...(ship ? [ship] : [])], status: 'sent', dueInDays: 0, link: x.link, recurring: x.recurring, repeat: x.repeat, ...(x.state && c.taxZones?.length ? { tax: taxNow(c, x.state) ?? null } : {}), order: { from: x.from, way: isPickup(x.way) ? 'pickup' : rate ? 'ship' : undefined, place: placeOf(c, x.way)?.name } });
      if (x.code) get().takeCoupon(v.id, x.code); if (x.gift) get().payWithGift(x.gift, v.id); { const b = bill(v.id); get().payInvoice(v.id, 'card', undefined, undefined, { fee: b ? cardFeeOf(c, x.from === 'link' ? 'link' : 'store', dueOf(b)) : 0 }); } const now = bill(v.id) ?? v;
      if (c.notify.thanks && may(x.contactId)) { const is = orderVars(get().contacts.find((y) => y.id === x.contactId), now, get()), own = hisWords(get(), 'thanks', is); get().write(x.contactId, own.words ?? `Hi ${is.first}, thank you! Your order is in: ${is.items}, ${is.amount}. We write you when it's ready.`, { auto: 'Order confirmation', ref: { kind: 'invoice', id: v.id } }); } printGoes(get, v.id); return now;
    },
    finishOrder: (id, words, o) => {
      const v = bill(id); if (!v) return; const s = get(); set((x) => ({ invoices: replace(x.invoices, id, { order: { from: orderFrom(v) ?? 'shop', ...v.order, ...(o?.track ? { track: o.track, carrier: o.carrier } : {}), done: nowIso() } }) }));
      if ((words || (words === undefined && s.commerce.notify.ready)) && may(v.contactId)) s.write(v.contactId, words ?? hisWords(s, 'ready', orderVars(s.contacts.find((y) => y.id === v.contactId), v, s)).words ?? readyWords(first(v.contactId), v, s.commerce, s.account), { ref: { kind: 'invoice', id } });
    },
    remindCheckout: (id, o) => { const x = get().checkouts.find((y) => y.id === id); if (!x || x.orderId || !may(x.contactId)) return; const c = o?.coupon ? get().coupons.find((y) => y.id === o.coupon) : undefined; set((s) => ({ checkouts: replace(s.checkouts, id, { reminders: [...x.reminders, nowIso()] }) })); const own = cartSays(get(), x, c); get().write(x.contactId, o?.words ?? own.words, { channel: o?.channel, subject: o?.channel === 'email' ? own.subject : undefined, ref: { kind: 'checkout', id } }); },
    finishCheckout: (id, o) => { const x = get().checkouts.find((y) => y.id === id); if (!x || x.orderId) return undefined; const v = get().placeOrder({ contactId: x.contactId, items: x.items, from: x.from, ...o }); set((s) => ({ checkouts: replace(s.checkouts, id, { orderId: v.id }) })); return v; },
    removeCheckout: (id) => set((s) => ({ checkouts: s.checkouts.filter((x) => x.id !== id) })),

    removeProducts: (ids) => { const out = get().products.map((product, at) => ({ at, product })).filter((x) => ids.includes(x.product.id)); set((s) => ({ products: s.products.filter((p) => !ids.includes(p.id)) })); return out; },
    putProducts: (list) => set((s) => { const l = s.products.filter((p) => !list.some((x) => x.product.id === p.id)); [...list].sort((a, b) => a.at - b.at).forEach((x) => l.splice(Math.min(x.at, l.length), 0, x.product)); return { products: l }; }),
    changePrices: (ids, percent) => set((s) => ({ products: s.products.map((p) => (ids.includes(p.id) && p.price ? { ...p, price: Math.max(0, cents((p.price * (100 + percent)) / 100)), updatedAt: nowIso() } : p)) })),
  };
};
/** What goes to somebody who left the cart behind. */
export const checkoutWords = (name: string, x: Pick<Checkout, 'items'>, site: string, c?: Coupon) => `Hi ${name}, you left something in your cart: ${thingsIn(x.items)}, ${usd(cartSum(x))}. It's still there, you can finish right here: ${site.replace(/^https?:\/\//, '')}/checkout.${c ? ` With the code ${c.code} you get ${offWords(c)} off.` : ''}`;
/** The same, in his own words where he wrote some (Commerce Settings, Notifications). */
export const cartSays = (s: Parameters<typeof hisWords>[0] & { contacts: { id: ID; firstName: string; lastName: string }[] }, x: Pick<Checkout, 'items' | 'contactId'>, c?: Coupon): { subject: string; words: string } => { const p = s.contacts.find((y) => y.id === x.contactId), name = p?.firstName || p?.lastName || 'there', own = hisWords(s, 'cart', { first: name, items: thingsIn(x.items), amount: usd(cartSum(x)), link: `${s.account.website.replace(/^https?:\/\//, '')}/checkout`, coupon: c ? `With the code ${c.code} you get ${offWords(c)} off.` : '' }); return { subject: own.subject ?? `Your cart at ${s.account.name}`, words: own.words ?? checkoutWords(name, x, s.account.website, c) }; };
