/** An order on paper, written by hand: made out of the goods and the people of the business that's open, always the same one for it. The drawing: HandNote.tsx. */
import type { Contact, ID, Product } from '@/types';
import { addDays, startOfDay } from '@/data/hours';
import { restDay } from '@/people/rest';
import type { StoreState } from '@/store/useStore';

export interface Wrote { p?: ID; name: string; qty: number; price: number }
export interface Note { who: ID; by: string; date: string; day: string; lines: Wrote[]; /** What's written on the paper, line by line. */ paper: string[]; /** Which number isn't sure, and what else it could be. */ unsure: { line: number; or: number } }
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const short = (w: string) => w.replace(/\s*\(.*?\)/g, '').split(/,| with | and /)[0].trim().toLowerCase();
/** The things it can be about: what's handed over first, otherwise what's done for people. */
const goods = (s: StoreState): Product[] => { const l = s.products.filter((p) => p.price > 0 && p.type !== 'recurring'), g = l.filter((p) => p.kind === 'product'); return g.length > 2 ? g : [...g, ...l.filter((p) => p.kind !== 'product')]; };
export function noteOf(s: StoreState): Note | undefined {
  const l = goods(s).slice(0, 4), pays = [...new Set(s.invoices.map((v) => v.contactId))].map((id) => s.contacts.find((c) => c.id === id)).filter((c): c is Contact => !!c?.lastName && !c.dnd), who: Contact | undefined = pays[Math.min(4, pays.length - 1)] ?? s.contacts.find((c) => c.lastName); if (!l.length || !who) return undefined;
  let d = addDays(startOfDay(Date.now()), 2); while (restDay(d + 12 * 36e5) || [5, 6].includes(new Date(d).getDay())) d = addDays(d, 1);
  const many = (p: Product, i: number) => (p.kind === 'product' ? [2, 1, 4, 3][i] : 1), lines = l.map((p, i) => ({ p: p.id, name: p.name, qty: many(p, i), price: p.price })), sure = Math.max(0, lines.findIndex((x) => x.qty === 1)), by = `${who.firstName} ${who.lastName}`.trim(), day = DAYS[new Date(d).getDay()];
  return { who: who.id, by, date: new Date(startOfDay(Date.now())).toLocaleDateString('en-US', { month: 'numeric', day: 'numeric' }), day, lines, unsure: { line: sure, or: lines[sure].qty === 1 ? 7 : lines[sure].qty + 6 }, paper: [`for ${by}`, ...lines.map((x) => `${x.qty}   ${short(x.name)}`), `need it by ${day}`, 'call me first, thanks'] };
}
