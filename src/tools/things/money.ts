/** Bills, prices, papers, the price list, coupons, gift cards. */
import type { Coupon, Estimate, GiftCard, Invoice, Paper, Product } from '@/types';
import type { Thing } from '../types';
import { out, put, twin } from './put';

const left = (v: Invoice) => v.total - (v.payments ?? []).reduce((n, p) => n + p.amount, 0), open = (v: Invoice) => (v.status === 'sent' || v.status === 'overdue') && v.total > 0, late = (v: Invoice) => open(v) && +new Date(v.dueAt) < Date.now();
const day = (v: unknown) => new Date(String(v)).toISOString();
/** Another sum on a paper: every line goes along with it. */
const scaled = <T extends { lineItems: Invoice['lineItems']; subtotal: number; tax: number; total: number }>(v: T, to: number) => { const k = v.total ? to / v.total : 1, r = (n: number) => Math.round(n * k * 100) / 100; return { lineItems: v.lineItems.map((l) => ({ ...l, unitPrice: r(l.unitPrice) })), subtotal: r(v.subtotal), tax: r(v.tax), total: to }; };
const bill: Thing = {
  key: 'bill', says: /\b(invoices?|bills?|payments?|money)\b/, one: 'invoice', many: 'invoices', page: '/payments', rows: (c) => c.store().invoices, title: (v: Invoice, c) => `${v.number}${v.name ? `, ${v.name}` : ''}, ${name(c.store().contacts.find((p) => p.id === v.contactId))}`,
  text: (v: Invoice) => v.lineItems.map((l) => l.name).join(' '), who: (v) => v.contactId, when: (v) => v.issuedAt, amount: (v) => (v.status === 'paid' ? v.total : left(v)),
  states: [[/unpaid|not paid(?: yet)?|open|who owes?(?: me| us)?|outstanding|didn'?t pay|haven'?t paid|still (?:open|due)/, open], [/late|overdue|past due/, late], [/paid/, (v) => v.status === 'paid'], [/drafts?|not sent(?: yet)?|didn'?t go out/, (v) => v.status === 'draft' && !v.voidAt], [/void(?:ed)?|that don'?t count/, (v) => !!v.voidAt], [/sent|out/, (v) => v.status !== 'draft'], [/seen|opened/, (v) => !!v.seenAt], [/monthly|repeating|that repeat/, (v) => !!v.recurring]],
  fields: [
    { name: 'name', says: /\b(name|title)\b/, kind: 'words', get: (v) => v.name, set: (v, x, c) => c.store().updateInvoice(v.id, { name: String(x) }) },
    { name: 'due day', says: /\b(due|day|date)\b/, kind: 'day', get: (v) => v.dueAt, set: (v, x, c) => c.store().updateInvoice(v.id, { dueAt: day(x), ...(v.status === 'overdue' && +new Date(day(x)) > Date.now() ? { status: 'sent' } : {}) }) },
    { name: 'note', says: /\bnote\b/, kind: 'words', get: (v) => v.note, set: (v, x, c) => c.store().updateInvoice(v.id, { note: String(x) }) },
    { name: 'amount', says: /\b(amount|total|sum|price)\b/, kind: 'money', get: (v) => v.total, set: (v, x, c) => put(c, 'invoices', v.id, scaled(v, Number(x))) },
    { name: 'state', says: /\b(state|status|paid|open)\b/, kind: 'pick', get: (v) => v.status, set: (v, x, c) => c.store().updateInvoice(v.id, x === 'open' ? { status: +new Date(v.dueAt) < Date.now() ? 'overdue' : 'sent', paidAt: undefined, paidBy: undefined, payments: undefined } : x === 'paid' ? { status: 'paid', paidAt: new Date().toISOString() } : { status: 'draft', sentAt: undefined }), picks: () => [['open', 'not paid'], ['open', 'unpaid'], ['open', 'open'], ['open', 'sent'], ['draft', 'draft'], ['paid', 'paid']].map(([id, name]) => ({ id, name })) },
  ],
  copy: (v: Invoice, name, c) => twin(c, 'invoices', v, { number: next(c.store().invoices), status: 'draft', issuedAt: new Date().toISOString(), dueAt: new Date(Date.now() + 14 * 864e5).toISOString(), paidAt: undefined, paidBy: undefined, sentAt: undefined, seenAt: undefined, payments: undefined, reminders: undefined, ...(name ? { name } : {}) }),
  remove: (l, c) => l.forEach((v) => c.store().removeInvoice(v.id)),
};
const next = (l: { number: string }[]) => { const top = Math.max(1000, ...l.map((x) => Number(x.number.match(/\d+/)?.[0] ?? 0))); return (l[0]?.number ?? 'INV-1000').replace(/\d+/, String(top + 1)); };
const name = (p?: { firstName: string; lastName: string }) => (p ? `${p.firstName} ${p.lastName}`.trim() : '');
const estimate: Thing = {
  key: 'estimate', says: /\b(estimates?|quotes?|offers?|proposals?|bids?|prices? (?:i|we) (?:sent|gave))\b/, one: 'estimate', many: 'estimates', page: '/payments?tab=estimates', rows: (c) => c.store().estimates, title: (e: Estimate, c) => `${e.number}, ${e.name}, ${name(c.store().contacts.find((p) => p.id === e.contactId))}`,
  text: (e: Estimate) => e.lineItems.map((l) => l.name).join(' '), who: (e) => e.contactId, when: (e) => e.issuedAt, amount: (e) => e.total,
  states: [[/waiting|open|no answer|not answered|unanswered|out|sent/, (e) => e.status === 'sent'], [/accepted|said yes|yes/, (e) => e.status === 'accepted' || e.status === 'invoiced'], [/declined|said no|turned down/, (e) => e.status === 'declined'], [/drafts?|not sent(?: yet)?/, (e) => e.status === 'draft'], [/seen|opened/, (e) => !!e.seenAt], [/expired|too old|late/, (e) => e.status === 'sent' && +new Date(e.validUntil) < Date.now()]],
  fields: [{ name: 'amount', says: /\b(amount|total|sum|price)\b/, kind: 'money', get: (e) => e.total, set: (e, x, c) => put(c, 'estimates', e.id, scaled(e, Number(x))) }, { name: 'name', says: /\b(name|title)\b/, kind: 'words', get: (e) => e.name, set: (e, x, c) => c.store().updateEstimate(e.id, { name: String(x) }) }, { name: 'day', says: /\b(valid|until|day|date)\b/, kind: 'day', get: (e) => e.validUntil, set: (e, x, c) => c.store().updateEstimate(e.id, { validUntil: day(x) }) }],
  copy: (e: Estimate, n, c) => twin(c, 'estimates', e, { number: next(c.store().estimates), status: 'draft', issuedAt: new Date().toISOString(), sentAt: undefined, seenAt: undefined, acceptedAt: undefined, declinedAt: undefined, invoiceId: undefined, ...(n ? { name: n } : {}) }),
  remove: (l, c) => l.forEach((e) => c.store().removeEstimate(e.id)),
};
const paper: Thing = {
  key: 'paper', says: /\b(papers?|contracts?|agreements?|documents?|waivers?)\b/, one: 'paper', many: 'papers', page: '/payments?tab=documents', rows: (c) => c.store().papers.filter((p) => p.status !== 'archived'), more: (c) => c.store().papers, title: (p: Paper, c) => `${p.title}, ${name(c.store().contacts.find((x) => x.id === p.contactId))}`,
  who: (p) => p.contactId, when: (p) => p.createdAt, amount: (p) => p.value ?? 0, states: [[/not signed(?: yet)?|unsigned|waiting|open|didn'?t sign|haven'?t signed/, (p) => p.status === 'waiting'], [/signed/, (p) => p.status === 'completed'], [/drafts?|not sent(?: yet)?/, (p) => p.status === 'draft'], [/seen|opened/, (p) => !!p.seenAt]],
  fields: [{ name: 'title', says: /\b(name|title)\b/, kind: 'words', get: (p) => p.title, set: (p, x, c) => put(c, 'papers', p.id, { title: String(x) }) }, { name: 'text', says: /\b(text|words)\b/, kind: 'words', get: (p) => p.body, set: (p, x, c) => put(c, 'papers', p.id, { body: String(x) }) }, { name: 'state', says: /\b(state|status|archived?)\b/, kind: 'pick', get: (p) => p.status, set: (p, x, c) => put(c, 'papers', p.id, { status: x }), picks: () => [['archived', 'archived'], ['archived', 'put away'], ['archived', 'closed'], ['waiting', 'waiting'], ['draft', 'draft']].map(([id, name]) => ({ id, name })) }],
  copy: (p: Paper, n, c) => twin(c, 'papers', p, { title: n || `${p.title} (copy)`, status: 'draft', createdAt: new Date().toISOString(), updatedAt: new Date().toISOString(), sentAt: undefined, seenAt: undefined, signedAt: undefined, signature: undefined, signedName: undefined, signs: undefined, invoiceId: undefined }),
  remove: (l, c) => l.forEach((p) => c.store().removePaper(p.id)),
};
const price: Thing = {
  key: 'price', says: /\b(prices?|services?|products?|items?|price list|menu items?)\b/, one: 'price', many: 'prices', page: '/payments?tab=products', rows: (c) => c.store().products, title: (p: Product) => p.name, text: (p: Product) => `${p.category ?? ''} ${p.about ?? ''}`, amount: (p) => p.price,
  states: [[/services/, (p) => p.kind === 'service'], [/products|goods/, (p) => p.kind !== 'service']],
  fields: [
    { name: 'price', says: /\b(price|amount|cost)\b/, kind: 'money', get: (p) => p.price, set: (p, v, c) => c.store().updateProduct(p.id, { price: Number(v) }) }, { name: 'name', says: /\bname\b/, kind: 'words', get: (p) => p.name, set: (p, v, c) => c.store().updateProduct(p.id, { name: String(v) }) },
    { name: 'minutes', says: /\b(minutes|time|length|long)\b/, kind: 'number', get: (p) => p.minutes, set: (p, v, c) => c.store().updateProduct(p.id, { minutes: Number(v) }) }, { name: 'category', says: /\b(category|group)\b/, kind: 'words', get: (p) => p.category, set: (p, v, c) => c.store().updateProduct(p.id, { category: String(v) }) },
  ],
  copy: (p: Product, n, c) => twin(c, 'products', p, { name: n || `${p.name} (copy)` }), remove: (l, c) => c.store().removeProducts(l.map((p) => p.id)),
};
const coupon: Thing = {
  key: 'coupon', says: /\b(coupons?|codes?|discounts?)\b/, one: 'coupon', many: 'coupons', page: '/payments?tab=coupons', rows: (c) => c.store().coupons, title: (x: Coupon) => x.name, text: (x: Coupon) => `${x.code} ${x.off} ${x.kind === 'percent' ? 'percent' : 'dollar'}`, amount: (x) => x.off, states: [[/off/, (x) => !x.on], [/on|open|active/, (x) => x.on], [/expired|ran out|over|too old/, (x) => !!x.ends && +new Date(x.ends) < Date.now()]],
  fields: [{ name: 'amount', says: /\b(amount|off|percent|dollars?|much)\b/, kind: 'number', get: (x) => x.off, set: (x, v, c) => c.store().updateCoupon(x.id, { off: Number(v) }) }, { name: 'name', says: /\bname\b/, kind: 'words', get: (x) => x.name, set: (x, v, c) => c.store().updateCoupon(x.id, { name: String(v) }) }, { name: 'code', says: /\bcode\b/, kind: 'words', get: (x) => x.code, set: (x, v, c) => c.store().updateCoupon(x.id, { code: String(v).toUpperCase().replace(/\s+/g, '') }) }],
  copy: (x: Coupon, n, c) => twin(c, 'coupons', x, { name: n || `${x.name} (copy)`, code: `${x.code}2` }), remove: (l, c) => l.forEach((x) => c.store().removeCoupon(x.id)),
};
const gift: Thing = { key: 'gift', says: /\bgift ?cards?\b/, one: 'gift card', many: 'gift cards', page: '/payments?tab=gift-cards', rows: (c) => c.store().giftCards, title: (g: GiftCard, c) => `${g.code}, ${name(c.store().contacts.find((p) => p.id === g.contactId))}`, who: (g) => g.contactId, when: (g) => g.soldAt, amount: (g) => g.amount, remove: (l, c) => out(c, 'giftCards', l.map((g) => g.id)) };
export const things: Thing[] = [bill, estimate, paper, price, coupon, gift];
