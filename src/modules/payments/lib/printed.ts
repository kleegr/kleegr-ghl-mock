/** Print on demand: somebody else prints his words on a shirt or a mug and sends it. What he sells that way, what it costs him, and the way an order goes there and comes back with a number. All made up. */
import type { ID, Invoice } from '@/types';
import type { Pref } from '@/data/settings';
import type { StoreState } from '@/store/useStore';

export const PRINTERS = [{ id: 'Printful', line: 'Prints and packs itself, in its own houses. Your name can stand on the box.', color: '#ed4642' }, { id: 'Printify', line: 'Gives it to a print shop near your customer. Costs a bit less, you pick the shop.', color: '#17a34a' }] as const;
export interface Blank { id: string; name: string; cost: number; usual: number; sizes?: string[] }
export const BLANKS: Blank[] = [{ id: 'shirt', name: 'T-shirt', cost: 11.5, usual: 25, sizes: ['Small', 'Medium', 'Large', 'XL'] }, { id: 'sweat', name: 'Sweatshirt', cost: 21.9, usual: 45, sizes: ['Small', 'Medium', 'Large', 'XL'] }, { id: 'mug', name: 'Mug', cost: 6.8, usual: 16 }, { id: 'cap', name: 'Cap', cost: 13.2, usual: 28 }, { id: 'tote', name: 'Tote bag', cost: 9.4, usual: 20 }];
export interface Printed { id: ID; blank: string; words: string; color: string; cost: number; by: string }
const get = (s: { prefs: Pref[] }, id: string) => String(s.prefs.find((p) => p.id === id)?.value ?? '');
export const printerOf = (s: { prefs: Pref[] }): string => get(s, 'print.by');
export const readPrinted = (v: unknown): Printed[] => { try { return JSON.parse(String(v || '[]')) as Printed[]; } catch { return []; } };
export const printedOf = (s: { prefs: Pref[] }): Printed[] => readPrinted(get(s, 'print.things'));
/** The lines of an order that somebody else makes. */
export const printsIn = (s: { prefs: Pref[] }, v: Pick<Invoice, 'lineItems'>) => { const l = printedOf(s); return l.length ? v.lineItems.flatMap((x) => { const p = l.find((y) => y.id === x.productId); return p ? [{ ...p, qty: x.qty, name: x.name }] : []; }) : []; };
/** What the picture shows: read by PhotoArt. */
export const lookOf = (p: Pick<Printed, 'blank' | 'words' | 'color'>) => `print:${p.blank}|${p.color}|${p.words.replace(/\|/g, ' ')}`;

type S = () => StoreState;
/** A new one: with its price, its cost and its picture it stands on the price list and in the store. */
export function makePrinted(s: S, x: { blank: string; words: string; color: string; price: number; name?: string }): Printed {
  const b = BLANKS.find((y) => y.id === x.blank) ?? BLANKS[0], name = x.name?.trim() || `${b.name}, ${x.words.trim()}`, file = s().addTo('files', { name: `${name}.png`, folder: 'Products', kind: 'picture', kb: 212, at: new Date().toISOString(), look: lookOf(x) });
  const p = s().addProduct({ name, price: x.price, cost: b.cost, kind: 'product', minutes: undefined, category: 'Printed', photo: file.id, about: `Printed for you and sent right to your door.`, ...(b.sizes ? { sizes: b.sizes.map((n, i) => ({ id: `sz_${i}`, name: n, price: x.price })) } : {}) }), made: Printed = { id: p.id, blank: b.id, words: x.words.trim(), color: x.color, cost: b.cost, by: printerOf(s()) || PRINTERS[0].id };
  s().setPref('print.things', JSON.stringify([made, ...printedOf(s())])); return made;
}
/** An order with something printed on it goes there by itself, and a moment later it's on its way with its number. */
export function printGoes(s: S, id: ID) {
  const v = s().invoices.find((x) => x.id === id), who = s().visitor, l = v ? printsIn(s(), v) : []; if (!v || !l.length || !printerOf(s())) return;
  setTimeout(() => { const now = s().invoices.find((x) => x.id === id); if (s().visitor !== who || !now || now.order?.done) return; s().finishOrder(id, undefined, { track: trackOf(now), carrier: 'UPS' }); }, 4200);
}
export const trackOf = (v: Pick<Invoice, 'number'>) => `1Z 5R8 W04 ${String(10000000 + Number(v.number.replace(/\D/g, '')) * 7919).slice(0, 8)}`;
