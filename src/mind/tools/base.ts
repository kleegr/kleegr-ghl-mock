/**
 * What he chose with his own finger stays only till the next order. Main chat, Dec 27, 9:02 PM: he had Contacts open, asked who didn't pay, and heard "eight still owe" while the list stood on "All 52". A page that's open already kept its tab, its filter,
 * its search, its month, and the words were about something else than the glass. So each `show` and `do` begins from the page as it is, untouched; what the order chooses comes on top.
 */
import { anew } from '@/components/shell/anew';
import { useList } from '@/modules/contacts/list';
import { lookNow, opens, rulesNow, setLook, setRules } from '@/modules/conversations/more/inbox';
import { ALL } from '@/modules/payments/components/InvoicesPage';
import { keep, keptNow } from '@/modules/payments/lib/useKept';
import { useStore } from '@/store/useStore';

const page = () => (typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('[data-shell] main')), S = () => useStore.getState();
/** His finger was on the page since the last order. */
let hand = false; export const byHand = (): void => { hand = true; };
if (typeof document !== 'undefined' && document.addEventListener) for (const k of ['pointerdown', 'input'] as const) document.addEventListener(k, (e) => { if (e.isTrusted && page()?.contains(e.target as Node)) hand = true; }, true);

/** What the pages keep for themselves goes back: the lists of customers, the inbox, the board, the bills. */
export function base(): void {
  const l = useList.getState(); if (l.at !== 'all') l.open('all'); if (Object.keys(useList.getState().now).length) useList.setState({ now: {} });
  const s = S(), b = s.boardView[0], first = s.dealLists[0]; if (b && (b.table || b.words || (first && b.list !== first.id))) { s.showAllDeals(); s.setBoard({ table: false }); }
  opens.tab = undefined; if (lookNow(s) !== 'team') setLook('team'); if (rulesNow(S()).length) setRules([]);
  const v = keptNow('invoices'); if (v && v !== ALL) keep('invoices', ALL);
}
/** The page he's on already, and he changed something there: it's drawn anew. */
export function redraw(same: boolean, must = false): void { if (same && (hand || must)) anew(); /* what an order chose there goes with the next one too */ hand = must; }
