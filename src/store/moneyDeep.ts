/** The deeper part of money: how many are left, what goes out by itself before and after the due day, what happens when a card doesn't go through, what customers say about a product, papers anybody can sign, and bills kept to start from. commerce.ts takes this in; its clock runs in automations.ts with all the others (`repeatsDue`). */
import type { Account, CommerceSettings, Contact, Estimate, ID, Invoice, InvoiceLineItem, Paper, Product } from '@/types';
import type { BillField, BillReminder, BillTemplate, ProductReview } from '@/data/more/money';
import { DAY, HOUR, startOfDay, weekday } from '@/data/hours';
import { valueOfCustom, type CustomValue } from '@/data/settings';
import { newId, nowIso, replace, usd, knownAs, type Get, type Set } from './base';
import { orderFrom, pickupWords, SHIP, thingsIn, withoutCoupon } from './commerce';
import { plainName, repeating } from './money';
import { nowDue, partsOf } from './payplan';

/* ── words with places in them ── */
/** {first}, {amount} and so on, and his own custom values by their name: {Booking link}. */
export const fillIn = (w: string, is: Record<string, string | undefined>, s?: { customValues: CustomValue[]; account: Account }) => w.replace(/\{([^{}\n]{1,40})\}/g, (all, k: string) => { const own = is[k] ?? is[k.toLowerCase()]; if (own !== undefined) return own; const v = s?.customValues.find((x) => x.name.toLowerCase() === k.toLowerCase()); return v && s ? valueOfCustom(v, s.account) : all; });
const low = (x = '') => (/^(somebody|someone) /i.test(x) ? 'the visit' : /^[A-Z][a-z]/.test(x) ? x[0].toLowerCase() + x.slice(1) : x);
const dayOf = (iso: string) => new Date(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
type Named = Pick<Contact, 'firstName' | 'lastName'> | undefined;
const first = (c: Named) => c?.firstName || c?.lastName || 'there';
/** What can stand in the words of a bill or an estimate. */
export const billVars = (c: Named, v: Invoice | Estimate, a: Pick<Account, 'name'>): Record<string, string> => ({ first: first(c), name: `${c?.firstName ?? ''} ${c?.lastName ?? ''}`.trim() || 'there', amount: usd('dueAt' in v ? nowDue(v) : v.total), number: v.number, for: low(v.name), business: a.name, day: dayOf('dueAt' in v ? v.dueAt : v.validUntil) });

/* ── how many are left ── */
/** So many can still be bought. Nobody counts them, or he sells on without any: as many as they want. */
export const canBuy = (p?: Pick<Product, 'stock' | 'oversell'>) => (!p || p.stock === undefined || p.oversell ? Infinity : Math.max(0, p.stock));
/** What the customer reads: nothing as long as there are enough. */
export const leftWords = (p?: Pick<Product, 'stock' | 'oversell'>) => { const n = canBuy(p); return n === 0 ? 'Sold out' : n <= 5 ? `Only ${n} left` : ''; };
/** What stands in the way of buying these things. */
export function lacks(products: Product[], items: { productId?: ID; name: string; qty?: number }[]): { product: Product; left: number } | undefined { for (const l of items) { const p = products.find((x) => (l.productId ? x.id === l.productId : x.name === l.name)); if (p && canBuy(p) < (l.qty ?? 1)) return { product: p, left: canBuy(p) }; } return undefined; }
/** An order came in: so many less on the shelf. */
export function takenOff(products: Product[], items: { productId?: ID; name: string; qty?: number }[]): Product[] {
  const n = new Map<ID, number>(); for (const l of items) { const p = products.find((x) => (l.productId ? x.id === l.productId : x.name === l.name)); if (p && p.stock !== undefined) n.set(p.id, (n.get(p.id) ?? 0) + (l.qty ?? 1)); }
  return n.size ? products.map((p) => (n.has(p.id) ? { ...p, stock: Math.max(0, p.stock! - n.get(p.id)!) } : p)) : products;
}

/* ── what customers say about a product ── */
export const starsOf = (l: ProductReview[], productId: ID) => { const good = l.filter((r) => r.productId === productId && r.state === 'approved'); return { list: good, n: good.length, avg: good.length ? Math.round((good.reduce((t, r) => t + r.rating, 0) / good.length) * 10) / 10 : 0 }; };

/* ── his own fields on a bill ── */
export const fieldsOf = (l: BillField[], kind: 'invoice' | 'estimate') => l.filter((f) => f.on === kind || f.on === 'both');
/** What stands on this one: name and value, only where there is a value. */
export const fieldsOn = (l: BillField[], kind: 'invoice' | 'estimate', own?: Record<ID, string>): [string, string][] => fieldsOf(l, kind).map((f): [string, string] => [f.name, (own?.[f.id] ?? f.usual).trim()]).filter(([, v]) => !!v);

/* ── reminders ── */
const open = (v: Invoice) => v.status === 'sent' || v.status === 'overdue';
/** When this reminder goes out for this bill: in the middle of a working day, never on Shabbos. */
export const remindOn = (v: Pick<Invoice, 'dueAt'>, r: Pick<BillReminder, 'side' | 'days'>) => { const d = new Date(startOfDay(+new Date(v.dueAt)) + 3 * HOUR); d.setDate(d.getDate() + (r.side === 'before' ? -r.days : r.side === 'after' ? r.days : 0)); d.setHours(10, 0, 0, 0); return weekday(+d); };
export const sideWords = (r: Pick<BillReminder, 'side' | 'days'>) => (r.side === 'on' || !r.days ? 'The day it\'s due' : `${r.days} day${r.days === 1 ? '' : 's'} ${r.side === 'before' ? 'before it\'s due' : 'after it was due'}`);
/** Nobody gets two of them on one day: when an automation or a person wrote about this bill just before, this one stays home. */
const wrote = (get: Get, id: ID, t: number) => get().messages.some((m) => m.ref?.id === id && m.direction === 'outbound' && !m.event && !m.draft && t - +new Date(m.createdAt) < 20 * HOUR && t - +new Date(m.createdAt) > -HOUR);
interface Ahead { at: number; words: string; by: 'reminder' | 'rule' | 'fee' | 'card' | 'bill'; id?: ID }
/** Everything that goes out by itself about this bill from now on: the reminders, the automation for late ones, the late fee, the card once more. */
export function aheadOf(s: ReturnType<Get>, v: Invoice): Ahead[] {
  if (v.status === 'paid' || v.voidAt) return []; const now = Date.now(), out: Ahead[] = [], quiet = v.quiet || s.contacts.find((c) => c.id === v.contactId)?.dnd;
  if (!quiet) { for (const r of s.billReminders) if (r.on) out.push({ at: remindOn(v, r), words: `Reminder, ${sideWords(r).toLowerCase()}`, by: 'reminder', id: r.id }); for (const w of s.workflows) if (w.status === 'published') for (const t of w.triggers ?? []) if (t.kind === 'invoice.overdue') out.push({ at: +new Date(v.dueAt) + (t.minutes ?? 0) * 60_000, words: `By your automation: ${low(w.name)}`, by: 'rule', id: w.id }); }
  if (v.plan && v.status !== 'draft') for (const x of partsOf(v)) if (x.state === 'later') out.push({ at: +new Date(x.dueAt), words: `${x.name}, ${usd(x.open)}, is due`, by: 'bill' });
  if (v.late && !v.lateFee) out.push({ at: weekday(+new Date(v.dueAt) + v.late.days * DAY), words: `Late fee of ${v.late.percent ? `${v.late.amount}%` : usd(v.late.amount)}`, by: 'fee' });
  if (v.fail && !v.fail.over) triesOf(s.commerce.repeats, v).filter((x) => !x.done).forEach((x, i) => out.push({ at: x.at, words: x.last ? 'The last try with the card' : `The card is tried again${i ? ' once more' : ''}`, by: 'card' }));
  return out.filter((x) => x.at > now).sort((a, b) => a.at - b.at);
}

/* ── the card didn't go through ── */
/** Every try, the ones that were and the ones that come. */
export function triesOf(c: Pick<CommerceSettings['repeats'], 'tries'>, v: Invoice): { at: number; done: boolean; last: boolean }[] { const f = v.fail; if (!f) return []; let t = +new Date(f.at); return c.tries.map((x, i) => { t = f.tries[i] ? +new Date(f.tries[i]) : weekday(t + Math.max(1, x.days) * DAY); return { at: t, done: !!f.tries[i], last: i === c.tries.length - 1 }; }); }
export const failing = (v: Invoice) => !!v.fail && !v.fail.over && v.status !== 'paid';

/** What the clock brings: reminders, the card once more, a word about a cart. */
export function* deepDue(get: Get, from: number, to: number): Generator<{ at: number; run: () => void }> {
  const s = get(), inside = (t: number) => t > from && t <= to, on = s.billReminders.filter((r) => r.on);
  if (on.length) for (const v of s.invoices) if (open(v) && !v.quiet && !v.fail) for (const r of on) { const at = remindOn(v, r); if (inside(at) && +new Date(v.sentAt ?? v.issuedAt) < at - 12 * HOUR) yield { at, run: () => { const n = get().invoices.find((x) => x.id === v.id); if (n && open(n) && !wrote(get, v.id, Date.now())) get().remindBill(v.id, r.id); } }; }
  for (const v of s.invoices) if (failing(v)) { const next = triesOf(s.commerce.repeats, v).find((x) => !x.done); if (next && inside(next.at)) yield { at: next.at, run: () => { get().tryCard(v.id); } }; }
  if (s.commerce.notify.cart) for (const x of s.checkouts) if (!x.orderId && !x.reminders.length) { const at = weekday(+new Date(x.at) + s.commerce.says.after * HOUR); if (inside(at)) yield { at, run: () => { if (!get().checkouts.find((y) => y.id === x.id)?.reminders.length) get().remindCheckout(x.id); } }; }
}

/* ── what the customer gets about an order ── */
export type Says = 'thanks' | 'ready' | 'gift' | 'cart';
export const USUAL: Record<Says, { name: string; when: string; subject: string; words: string }> = {
  thanks: { name: 'Order confirmation', when: 'Right after somebody buys.', subject: 'Your order at {business}', words: 'Hi {first}, thank you! Your order is in: {items}, {amount}. We write you when it\'s ready.' },
  ready: { name: 'Order fulfilled', when: 'When you mark it as fulfilled.', subject: 'Your order at {business}', words: 'Hi {first}, your order {ready}: {items}. {pickup}' },
  gift: { name: 'Gift card with its code', when: 'Right after it was sold.', subject: 'Your gift card from {business}', words: 'Hi {first}, here\'s your gift card from {business}: {code}, {amount}. {words} Give us the code, or type it in when you pay.' },
  cart: { name: 'Abandoned checkout', when: 'When somebody leaves a full cart behind.', subject: 'Your cart at {business}', words: 'Hi {first}, you left something in your cart: {items}, {amount}. It\'s still there, you can finish right here: {link}. {coupon}' },
};
const tidy = (w: string) => w.replace(/[ \t]{2,}/g, ' ').replace(/ +([.,!?])/g, '$1').replace(/([.!?])\s*\.(?=\s|$)/g, '$1').trim();
/** His own words for one of them, filled in. Nothing written: undefined, then the usual ones go. */
export function hisWords(s: Pick<ReturnType<Get>, 'commerce' | 'customValues' | 'account'>, kind: Says, is: Record<string, string>): { subject?: string; words?: string } { const x = s.commerce.says[kind], all = { business: s.account.name, ...is }; return { subject: x.subject.trim() ? tidy(fillIn(x.subject, all, s)) : undefined, words: x.words.trim() ? tidy(fillIn(x.words, all, s)) : undefined }; }
export const orderVars = (c: Named, v: Invoice, s: Pick<ReturnType<Get>, 'commerce' | 'account'>): Record<string, string> => ({ first: first(c), items: thingsIn(withoutCoupon(v).filter((l) => !SHIP.test(l.name))), amount: usd(v.total), number: v.number, ready: v.order?.way === 'ship' ? 'is on its way' : 'is ready', pickup: v.order?.way !== 'ship' && s.commerce.pickup.on ? pickupWords(s.commerce, s.account, v.order?.place) : '' });

export interface DeepSlice {
  /** This reminder goes out for this bill now. */
  remindBill: (id: ID, reminderId?: ID) => void;
  /** The card for what repeats doesn't go through: the next bill of it stays open, and what he set runs. */
  cardFails: (id: ID) => Invoice | undefined;
  /** Once more. `works`: this time it does. */
  tryCard: (id: ID, works?: boolean) => void;
  /** Somebody says something about a product. It waits until the office lets it out. */
  starsCame: (x: { productId: ID; contactId?: ID; rating: number; title?: string; body?: string }) => ProductReview;
  /** Somebody opened the link of a public paper and signed it. */
  signPublic: (id: ID, x: { name: string; phone?: string; signature?: string }) => Paper | undefined;
  /** Nobody signs on the phone any more: it's done, on paper or by word. */
  paperDone: (id: ID) => void;
  /** Keeps a bill, an estimate or a paper to start from. */
  keepTemplate: (kind: BillTemplate['kind'], id: ID, name?: string) => BillTemplate | undefined;
  /** A new one out of it, for this customer, as a draft. */
  fromTemplate: (id: ID, contactId: ID) => ID | undefined;
}

export const deepSlice = (set: Set, get: Get): DeepSlice => {
  const person = (id?: ID) => get().contacts.find((c) => c.id === id), who = (id?: ID) => { const c = person(id); return c ? `${c.firstName} ${c.lastName}`.trim() : 'Customer'; }, bill = (id: ID) => get().invoices.find((v) => v.id === id), put = (id: ID, p: Partial<Invoice>) => set((s) => ({ invoices: replace(s.invoices, id, p) }));
  /** The one it's about now: a repeating bill's newest. */
  const newest = (v: Invoice) => repeating(get().invoices).find((x) => x.contactId === v.contactId && plainName(x) === plainName(v)) ?? v;
  return {
    remindBill: (id, reminderId) => { const v = bill(id), l = get().billReminders, r = l.find((x) => x.id === reminderId) ?? l[0]; if (!v || !r || !open(v) || person(v.contactId)?.dnd) return; get().sendInvoice(id, { words: tidy(fillIn(r.words, billVars(person(v.contactId), v, get().account), get())), channel: r.by === 'chat' ? undefined : r.by, auto: 'Invoice reminders' }); },
    cardFails: (id) => {
      const was = bill(id); if (!was?.recurring) return undefined; const v0 = newest(was), how = get().commerce.repeats; if (failing(v0)) return v0;
      const v = v0.status === 'paid' ? get().addInvoice({ contactId: v0.contactId, name: v0.name, items: withoutCoupon(v0), recurring: v0.recurring, repeat: { ...v0.repeat, no: (v0.repeat?.no ?? 1) + 1 }, note: v0.note, dueInDays: how.dueDays ?? 0, tax: v0.taxed ?? null }) : v0, now = nowIso(), next = how.tries.length ? weekday(Date.now() + Math.max(1, how.tries[0].days) * DAY) : 0;
      put(v.id, { status: 'sent', sentAt: v.sentAt ?? now, stoppedAt: undefined, fields: v0.fields, fail: { at: now, tries: [], ...(how.bill ? { bill: v.id } : {}) } }); get().happened(v.contactId, 'invoice', `The card didn't go through, ${usd(v.total)}, ${v.number}`, { kind: 'invoice', id: v.id });
      if (!person(v.contactId)?.dnd) get().write(v.contactId, `Hi ${first(person(v.contactId))}, your card didn't go through for ${low(plainName(v))}, ${usd(v.total)}.${how.bill ? ' Here\'s the bill, you can pay it with another card.' : ''}${next ? ` We try it again on ${new Date(next).toLocaleDateString('en-US', { weekday: 'long' })}.` : ''}`, { channel: how.by === 'chat' ? undefined : how.by, auto: 'Subscriptions', ref: { kind: 'invoice', id: v.id } });
      get().tell({ type: 'payment', title: 'A card didn\'t go through', body: `${who(v.contactId)}, ${plainName(v)}, ${usd(v.total)}.`, link: '/payments?tab=subscriptions' }); return bill(v.id);
    },
    tryCard: (id, works) => {
      const v = bill(id), how = get().commerce.repeats; if (!v?.fail || !failing(v)) return; const tries = [...v.fail.tries, nowIso()], c = person(v.contactId);
      if (works) { put(id, { fail: { ...v.fail, tries } }); get().payInvoice(id, 'card'); return; }
      const out = tries.length >= how.tries.length, stop = out && how.giveUp; put(id, { fail: { ...v.fail, tries, ...(out ? { over: 'gave up' as const } : {}) }, ...(stop ? { stoppedAt: nowIso() } : {}) });
      get().happened(v.contactId, 'invoice', `The card was tried again and didn't go through${stop ? '. Cancelled' : ''}, ${v.number}`, { kind: 'invoice', id });
      if (stop) { if (c && !c.dnd) get().write(c.id, `Hi ${first(c)}, your card didn't go through ${tries.length + 1} times, so ${low(plainName(v))} is cancelled for now. Write us here when you want it back.`, { auto: 'Subscriptions', ref: { kind: 'invoice', id } }); get().tell({ type: 'payment', title: 'Subscription cancelled', body: `${who(v.contactId)}: the card didn't go through ${tries.length + 1} times.`, link: '/payments?tab=subscriptions' }); }
    },
    starsCame: (x) => { const r = get().addTo('productReviews', { productId: x.productId, contactId: x.contactId, author: who(x.contactId), rating: Math.max(1, Math.min(5, Math.round(x.rating))), title: x.title?.trim() ?? '', body: x.body?.trim() ?? '', at: nowIso(), state: 'pending' }); get().tell({ type: 'review', title: `${r.rating} star${r.rating === 1 ? '' : 's'} for ${get().products.find((p) => p.id === x.productId)?.name ?? 'a product'}`, body: `${r.author}${r.body ? `: ${r.body}` : ''}`, link: '/payments?tab=products&part=reviews' }); return r; },
    signPublic: (id, x) => {
      const t = get().publicPapers.find((p) => p.id === id); if (!t || !x.name.trim()) return undefined; const w = x.name.trim().split(/\s+/), c = knownAs(get().contacts, x.name, x.phone) ?? get().addContact({ firstName: w.length > 1 ? w.slice(0, -1).join(' ') : '', lastName: w[w.length - 1], phone: x.phone ?? '', email: '', source: t.title, tags: ['new'] }), now = nowIso();
      const d = get().addPaper({ contactId: c.id, title: t.title, body: t.body }); set((s) => ({ papers: replace(s.papers, d.id, { status: 'completed', open: id, sentAt: now, seenAt: now, signedAt: now, updatedAt: now, signature: x.signature, signedName: x.name.trim() }) })); get().changeIn('publicPapers', id, { seen: t.seen + 1 });
      get().happened(c.id, 'document', `Signed: ${t.title}`, { kind: 'document', id: d.id }); if (get().commerce.notify.document) get().tell({ type: 'payment', title: 'Paper signed', body: `${x.name.trim()} signed "${t.title}".`, link: '/documents' }); get().emit('document.signed', { contactId: c.id, only: t.title, ref: { kind: 'document', id: d.id } }); return get().papers.find((p) => p.id === d.id);
    },
    paperDone: (id) => { const d = get().papers.find((p) => p.id === id); if (!d || d.status === 'completed') return; get().updatePaper(id, { status: 'completed', byHand: true, signedAt: d.signedAt ?? nowIso(), signedName: d.signedName ?? who(d.contactId) }); get().happened(d.contactId, 'document', `Marked as completed: ${d.title}`, { kind: 'document', id }); },
    keepTemplate: (kind, id, name) => {
      const s = get(), at = nowIso(); if (kind === 'paper') { const d = s.papers.find((x) => x.id === id); return d && s.addTo('billTemplates', { kind, name: name?.trim() || d.title, items: [], body: d.body, value: d.value, pieces: d.pieces?.map((q) => ({ ...q, answer: undefined })), used: 0, at }); }
      const v = (kind === 'invoice' ? s.invoices : s.estimates).find((x) => x.id === id); if (!v) return undefined; const items: InvoiceLineItem[] = 'coupon' in v ? withoutCoupon(v as Invoice) : v.lineItems; return s.addTo('billTemplates', { kind, name: name?.trim() || plainName(v as Invoice), items, note: v.note, used: 0, at });
    },
    fromTemplate: (id, contactId) => {
      const s = get(), t = s.billTemplates.find((x) => x.id === id); if (!t) return undefined; s.changeIn('billTemplates', id, { used: t.used + 1 });
      if (t.kind === 'paper') return s.addPaper({ contactId, title: t.name, body: t.body ?? '', value: t.value, pieces: t.pieces }).id; return t.kind === 'invoice' ? s.addInvoice({ contactId, name: t.name, items: t.items, note: t.note }).id : s.addEstimate({ contactId, name: t.name, items: t.items, note: t.note }).id;
    },
  };
};
export { orderFrom };
