/** The card reader beside the phone or on the counter. It's drawn: pairing it and tapping the card happen on the screen, what comes in is a payment like every other one. */
import { create } from 'zustand';
import { dueOf } from '@/store/money';
import { nowDue } from '@/store/payplan';
import { useStore } from '@/store/useStore';
import type { ID, Invoice } from '@/types';
import type { Pref } from '@/data/settings';
import { perVisitor } from '@/utils/perVisitor';

export const READERS = [{ id: 'M2', by: 'Stripe', line: 'Small, lies beside the phone. Tap, dip or swipe.' }, { id: 'WisePad 3', by: 'Stripe', line: 'With a screen and keys for the PIN.' }, { id: 'Square Reader', by: 'Square', line: 'The white square one. Tap or dip.' }] as const;
const KEY = 'pay.reader';
export const readerOf = (s: { prefs: Pref[] }): string => String(s.prefs.find((p) => p.id === KEY)?.value ?? '');
export const useReaderName = () => useStore((s) => String(s.prefs.find((p) => p.id === KEY)?.value ?? ''));
export const setReader = (name: string) => useStore.getState().setPref(KEY, name);
/** The window with the reader in it: which bill, how much, and how far it is. */
export type At = 'card' | 'busy' | 'ok';
export const useReader = perVisitor(create<{ bill?: ID; at: At; amount: number; came?: number }>(() => ({ at: 'card', amount: 0 })));
export const openReader = (v: Invoice, amount?: number) => useReader.setState({ bill: v.id, at: 'card', amount: Math.min(amount ?? nowDue(v), dueOf(v)), came: undefined }, true);
export const closeReader = () => useReader.setState({ at: 'card', amount: 0, bill: undefined, came: undefined }, true);
/** Approved: it's on the bill, and the receipt goes out by itself. */
export function takeIt(): boolean {
  const { bill, amount } = useReader.getState(), s = useStore.getState(), v = s.invoices.find((x) => x.id === bill); if (!v || v.status === 'paid' || !(amount > 0)) return false;
  s.payInvoice(v.id, 'card', amount, undefined, { note: `Card reader, ${readerOf(s)}` }); useReader.setState({ at: 'ok', came: amount }); return true;
}
