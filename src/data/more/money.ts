/** What the deeper parts of money hold: groups of products, what customers say about them, reminders before and after the due day, his own fields on a bill, papers anybody can sign, and what's kept to start from. */
import type { ID, InvoiceLineItem, Paper, Product } from '@/types';
import { goodsOf } from '@/modules/payments/lib/made';
import type { BusinessPlan } from '../business';
import { ago, low, type Around } from './around';

/** A group of products, with a picture. */
export interface Collection { id: ID; name: string; about: string; /** A picture out of Media Storage, or one put in here. None = drawn out of its name. */ picture?: string; productIds: ID[]; at: string; updatedAt: string }
export type StarState = 'pending' | 'approved' | 'unapproved' | 'trash';
/** What a customer says about something he bought. Only an approved one stands beside it in the shop. */
export interface ProductReview { id: ID; productId: ID; contactId?: ID; author: string; rating: number; title: string; body: string; at: string; state: StarState; answer?: string }
export type Side = 'before' | 'on' | 'after';
/** One reminder for every open bill: so many days before or after it's due. */
export interface BillReminder { id: ID; side: Side; days: number; by: 'chat' | 'sms' | 'email' | 'whatsapp'; words: string; on: boolean }
/** A field of his own that stands on the bill the customer sees. */
export interface BillField { id: ID; name: string; /** What stands there when nothing else was put in. */ usual: string; on: 'invoice' | 'estimate' | 'both' }
/** A paper with a link: whoever opens it puts in his name and signs. */
export interface PublicPaper { id: ID; title: string; body: string; on: boolean; seen: number; at: string; updatedAt: string }
/** A bill, an estimate or a paper kept to start from. */
export interface BillTemplate { id: ID; kind: 'invoice' | 'estimate' | 'paper'; name: string; items: InvoiceLineItem[]; note?: string; body?: string; value?: number; pieces?: Paper['pieces']; used: number; at: string }

export interface MoneyMore { collections: Collection[]; productReviews: ProductReview[]; billReminders: BillReminder[]; billFields: BillField[]; publicPapers: PublicPaper[]; billTemplates: BillTemplate[] }

/** What he sells over a counter or a link: his goods, and where there are none the small services. */
export const shelfOf = (l: Product[], trade = ''): Product[] => { const g = goodsOf(l, trade); return g.length ? g : l.filter((p) => p.price > 0 && p.price < 600 && p.type === 'one_time').slice(0, 5); };
/** What such a business writes on its bills. */
const FIELD: Record<string, string> = { construction: 'Permit number', 'solo-contractor': 'License number', 'home-services': 'License number', electricians: 'License number', 'medical-dental': 'Insurance', insurance: 'Policy number', mortgage: 'Loan number', 'law-firm': 'Matter number', accounting: 'Tax year', 'real-estate': 'Property', 'property-management': 'Apartment', 'auto-repair': 'Mileage', restaurant: 'Table or room', 'salon-spa': 'Served by' };
export const firstField = (kit = '') => FIELD[kit] ?? 'PO number';

const SAID: [stars: number, title: string, body: string, state: StarState, from: number, to: number][] = [
  [5, 'Just what I wanted', 'Exactly the way it was described, and somebody picked up when I had a question.', 'approved', 9, 14], [5, 'The second time already', 'I came back for it. My sister wants one too.', 'approved', 20, 28], [4, 'Good', 'Very good. It took a day longer than I thought.', 'approved', 33, 40],
  [5, 'Thank you!', 'Everybody at home was happy with it.', 'pending', 1, 2], [4, 'Would take it again', 'Fair price, and no surprises at the end.', 'pending', 2, 4], [3, 'It\'s okay', 'It\'s fine, but I had to call twice about it.', 'pending', 3, 5], [2, 'Not for me', 'I pictured something else.', 'unapproved', 25, 30], [1, 'www', 'Best prices, click here!!!', 'trash', 12, 16],
];

export function moneyMore(p: BusinessPlan, x: Around): MoneyMore {
  const kit = p.kit ?? p.trade, l = shelfOf(x.products, kit), prices = l.map((q) => q.price).sort((a, b) => a - b), mid = prices[Math.floor(prices.length / 2)] ?? 0, round = mid > 200 ? Math.ceil(mid / 100) * 100 : mid > 40 ? Math.ceil(mid / 10) * 10 : Math.ceil(mid / 5) * 5, small = l.filter((q) => q.price < round), people = x.contacts.filter((c) => !c.dnd && c.firstName), one = x.products.find((q) => q.price > 0)?.name ?? 'our work';
  const group = (id: string, name: string, about: string, of: Product[], from: number): Collection => { const at = ago(`${id}a`, from, from + 20); return { id, name, about, productIds: of.map((q) => q.id), at, updatedAt: at }; };
  const collections = l.length > 1 ? [group('col_1', 'What most people take', 'The ones that go first.', l.slice(0, 3), 30), ...(small.length > 1 && small.length < l.length ? [group('col_2', `Under $${round}`, 'Something nice that doesn\'t cost much.', small, 45)] : [])] : [];
  const productReviews = l.length ? SAID.map(([rating, title, body, state, from, to], i): ProductReview => { const c = people[(i * 7 + 5) % Math.max(1, people.length)]; return { id: `star_${i + 1}`, productId: l[[0, 1, 0, 0, 2, 1, 1, 0][i] % l.length].id, contactId: state === 'trash' ? undefined : c?.id, author: state === 'trash' || !c ? 'Best Deals' : `${c.firstName} ${c.lastName}`.trim(), rating, title, body, at: ago(`st${i}`, from, to), state }; }) : [];
  const billReminders: BillReminder[] = [
    { id: 'rem_1', side: 'before', days: 3, by: 'chat', words: 'Hi {first}, just so it doesn\'t get lost: {amount} for {for} is due on {day}. You can pay right from your phone.', on: false },
    { id: 'rem_2', side: 'on', days: 0, by: 'chat', words: 'Hi {first}, {amount} for {for} is due today. One tap and it\'s done.', on: false },
    { id: 'rem_3', side: 'after', days: 7, by: 'chat', words: 'Hi {first}, {amount} for {for} was due on {day}. If something isn\'t right with the bill, just write here.', on: false },
  ];
  const billFields: BillField[] = [{ id: 'bf_1', name: firstField(p.kit), usual: '', on: 'both' }];
  const publicPapers: PublicPaper[] = [
    { id: 'pub_1', title: 'Before we start', body: `I gave ${p.name} my right name, phone and address.\n\nI know that the price is in writing before anything starts, and that I can ask any time.\n\n${p.name} may write me by text or email about my ${low(p.work?.one ?? 'order')}.`, on: true, seen: 46, at: ago('pb1', 50, 70), updatedAt: ago('pb2', 12, 20) },
    { id: 'pub_2', title: 'Pictures are fine', body: `${p.name} may show pictures of ${low(one)} on its website and in ads. My name doesn't stand there.\n\nI can take this back any time.`, on: false, seen: 9, at: ago('pb3', 30, 40), updatedAt: ago('pb3', 30, 40) },
  ];
  return { collections, productReviews, billReminders, billFields, publicPapers, billTemplates: [] };
}
