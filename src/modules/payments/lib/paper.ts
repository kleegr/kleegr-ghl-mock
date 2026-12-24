/** How his papers look: which lines stand on them, and what the headings are called. Set on "Customize Your Template". */
import type { PaperLook } from '@/types';

export const HEAD = { invoice: 'INVOICE', estimate: 'ESTIMATE', billed: 'Billed to', item: 'Item name', price: 'Price', qty: 'Qty', tax: 'Tax', sub: 'Subtotal' };
export type HeadKey = keyof typeof HEAD;
export const wordOf = (p: PaperLook | undefined, k: HeadKey, kind?: 'invoice' | 'estimate') => p?.words?.[k]?.trim() || (k === 'qty' && kind === 'invoice' ? 'Quantity' : HEAD[k]);
/** The real paper has the website on it and not the email. */
const FROM_START_OFF = ['email'];
export const showsOn = (p: PaperLook | undefined, k: string) => (p?.off ? !p.off.includes(k) : !FROM_START_OFF.includes(k));
export const offOf = (p: PaperLook | undefined) => p?.off ?? FROM_START_OFF;
