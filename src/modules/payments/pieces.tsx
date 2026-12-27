/** The money, cut into pieces: what the customer signs and pays, under his own finger, and what the office sees of it. */
import type { Piece, Kit, Args } from '@/canvas/types';
import { OnePaper } from '@/canvas/draw';
import { Theirs } from './components/CustomerPhone';
import { ALL } from './components/InvoicesPage';
import { keep } from './lib/useKept';
import { isLate, isOpen } from './lib/words';

const of = <T extends { contactId: string }>(l: T[], a: Args, k: Kit, good: (x: T) => boolean): T | undefined => { const c = k.person(a.who), w = String(a.what ?? '').toLowerCase(), mine = l.filter((x) => x.contactId === c.id), said = w ? mine.find((x) => `${(x as { title?: string }).title ?? ''} ${(x as { name?: string }).name ?? ''}`.toLowerCase().includes(w)) : undefined; return said ?? mine.find(good) ?? mine[0] ?? (a.who ? undefined : l.find(good) ?? l[0]); };
/** His open bill, else the one he paid last. */
const bill = (a: Args, k: Kit) => { const l = [...k.s.invoices].sort((x, y) => +new Date(y.paidAt ?? 0) - +new Date(x.paidAt ?? 0)); return of(l, a, k, (x) => x.status !== 'paid' && x.status !== 'draft'); };
const BILL = '[data-tour="payments.invoiceDetail"]', LIST = '[data-tour="payments.invoiceList"]', LINE = '[data-tour="payments.invoiceRow"]';
/** One bill: what it's for, how much, how long. */
const BARE = `${BILL} [data-record-top] > button,${BILL} [data-record-top] > span:not(:last-of-type),${BILL} [data-record-top] > div,${BILL} [data-paper-side],${BILL} [data-facts] > *:not(:first-child),${BILL} [data-facts] > * > div:first-child,${BILL} [data-facts] [data-tour="payments.due"] ~ :not([data-paid]),[data-cents]`;
/** The paper itself with only its lines and the sum: no address, no numbers, one price a line. */
const PAPER = (d: string) => `${d} [data-record-top] > button,${d} [data-record-top] > span,${d} [data-record-top] > div,${d} [data-facts],${d} [data-sheet-from],${d} [data-sheet-facts],${d} [data-tour="payments.sheet"] > header,${d} thead,${d} td:not(:first-child,[data-line-sum]),${d} dl > div:not([data-sheet-total]),${d} [data-sheet-note],[data-cents]`;
/** Opened with a finger: the lines, the sum, and the two buttons one needs. */
const OPEN = (d: string) => PAPER(d).replace(`${d} [data-record-top] > span,${d} [data-record-top] > div`, `${d} [data-record-top] > span:not(:last-of-type),${d} [data-record-top] > div > :not([data-tour="payments.send"],[data-tour="payments.recordPayment"])`);
const BIG = (d: string) => ({ [d]: 'min-height:0', [`${d} [data-paper-side]`]: 'margin:-16px', [`${d} [data-tour="payments.sheet"]`]: 'border:0;box-shadow:none;border-radius:0;padding:4px 16px 10px', [`${d} table`]: 'margin-top:0', [`${d} [data-times-line]`]: 'display:block', [`${d} td`]: 'font-size:16px;line-height:22px;padding-top:15px;padding-bottom:15px;color:rgb(var(--ink))', [`${d} dl`]: 'max-width:none', [`${d} [data-sheet-total] dt`]: 'font-size:16px', [`${d} [data-sheet-total] dd`]: 'font-size:30px;line-height:38px' });
const PRICE = '[data-tour="payments.estimateDetail"]';
/** Who owes, one under the other: the name, the dollars, how it stands. */
const ROWS = `${LIST} > :not(:has(table)),${LIST} thead,${LINE} td:last-child,${LINE} td:first-child > span > :first-child,[data-cents]`;
const gone = <p className="p-10 text-center text-base text-ink-muted">Nothing to sign or pay right now.</p>;
export const pieces: Piece[] = [
  { name: 'invoice.card', shows: 'one open bill: what for, how much, how long it is open', needs: { 'who?': 'the customer' }, at: (a, k) => `/payments?open=${bill(a, k)?.id ?? ''}`, part: BILL, wide: 390,
    ready: (a, k) => { const v = bill(a, k); if (v) k.s.setFocus('invoice', v.id); },      // the page may still have his price open
    hide: BARE, look: { ...BIG(BILL), '[data-facts]': 'margin:0', '[data-paid]': 'font-size:26px;line-height:34px;font-weight:650;color:rgb(var(--good))' }, try: 'press the bill, its lines stand there', opens: OPEN(BILL), for: ['invoice.open'], next: ['talk', 'invoice.pay', 'invoice.owing'] },
  { name: 'estimate.card', shows: 'one price as it went out: its lines and the sum. A line that comes off goes in front of him, and the sum runs down', needs: { 'who?': 'the customer' }, at: (a, k) => `/payments?tab=estimates&open=${of(k.s.estimates, a, k, (x) => x.status === 'sent' || x.status === 'draft')?.id ?? ''}`, part: PRICE, wide: 390,
    hide: PAPER(PRICE), look: BIG(PRICE), try: 'press the price, then change it or send it again', opens: OPEN(PRICE).replace('[data-tour="payments.send"]', '[data-tour="payments.send"],[data-tour="payments.edit"]'), for: ['estimate.change', 'estimate.open'], next: ['paper.sign', 'estimate.yes', 'talk'] },
  { name: 'invoice.owing', shows: 'everybody who is late, one under the other, the oldest on top; who just paid lies there green', needs: { 'most?': 'how many lines, 5 when nothing is said' }, at: '/payments?tab=invoices', part: `${LIST} table`, wide: 430,
    // these ones, and they stay in their line when they're paid: one sees it turn green
    ready: (a, k) => { const n = Number(a.most) || 5, by = (l: typeof k.s.invoices) => l.sort((x, y) => +new Date(x.dueAt) - +new Date(y.dueAt)), open = by(k.s.invoices.filter(isOpen)), late = open.filter(isLate), just = k.s.invoices.filter((v) => v.status === 'paid' && Date.now() - +new Date(v.paidAt ?? 0) < 30 * 60e3).sort((x, y) => +new Date(x.paidAt!) - +new Date(y.paidAt!)).slice(-2);
      const ids = Array.isArray(a.bills) ? a.bills as string[] : [...just, ...(late.length ? late : open)].slice(0, n).map((v) => v.id); keep('invoices', { ...ALL, only: ids, sort: { key: 'issued', down: false } }); return { bills: ids }; },
    hide: (a) => `${ROWS},${LINE}:nth-child(n+${(Number(a.most) || 5) + 1})`, look: { [`${LIST} table`]: 'min-width:0', [`${LINE} td:first-child > span > .min-w-0`]: 'display:flex;flex-direction:column-reverse', [`${LINE} [data-who]`]: 'font-size:15px;line-height:21px;color:rgb(var(--ink));font-weight:500', [`${LINE} td:first-child button`]: 'font-size:13px;color:rgb(var(--ink-gray));font-weight:400' },
    end: { hide: '[data-tour="payments.tabs"],[data-tour="payments.summary"] > :is([data-id=draft],[data-id=due])' },
    try: 'press one, his bill opens', for: ['invoice.owing', 'invoice.remind', 'invoice.paid', 'invoice.*'], next: ['talk', 'invoice.card'] },
  { name: 'paper.sign', shows: 'the paper the customer signs with the finger, or a signed one', needs: { 'who?': 'the customer', 'what?': 'a word of its title: that one, signed or not', 'line?': 'words of the one paragraph that counts' }, at: '/documents', wide: 330, head: 'h2', hide: (a, k) => (of(k.s.papers, a, k, (x) => x.status === 'waiting')?.status === 'completed' ? `[data-paper-head],[data-tour="payments.phoneResult"]${a.line ? '' : ',[data-paper-body]:has([data-money]) > p:not([data-money])'}` : ''), look: { '[data-money]': 'font-size:19px;line-height:27px;font-weight:600;margin-top:14px;color:rgb(var(--ink))' },
    draw: (a, k) => { const p = of(k.s.papers, a, k, (x) => x.status === 'waiting'); const n = a.line && p?.status === 'completed' && p.body ? p.body.split('\n\n').findIndex((x) => x.toLowerCase().includes(String(a.line).toLowerCase())) + 1 : 0; return p ? <>{n > 0 && <style>{`[data-paper-body] > p{display:none!important}[data-paper-body] > p:nth-of-type(${n}){display:block!important;font-size:20px;line-height:28px;font-weight:600;margin-top:14px;color:rgb(var(--ink))}`}</style>}<OnePaper key={p.id} id={p.id} /></> : gone; },
    try: 'be the customer: sign with your finger and press Sign', for: ['paper.sign', 'paper.make', 'paper.change', 'paper.done'], next: ['deal.board', 'invoice.pay'] },
  { name: 'estimate.yes', shows: 'the price as the customer gets it, with one button to say yes', needs: { 'who?': 'the customer' }, at: '/payments?tab=estimates', wide: 400,
    draw: (a, k) => { const e = of(k.s.estimates, a, k, (x) => x.status === 'sent'); return e ? <Theirs kind="estimate" id={e.id} /> : gone; },
    try: 'be the customer: press Accept', for: ['estimate.make', 'estimate.send', 'estimate.yes', 'paper.look which'], next: ['deal.board', 'invoice.pay'] },
  { name: 'invoice.pay', shows: 'the bill as the customer gets it, with one button to pay', needs: { 'who?': 'the customer' }, at: '/payments?tab=invoices', wide: 400,
    // nobody named: one that can be paid, never the thank-you of one that's paid. Picked once, so it stays when he pays it
    ready: (a, k) => { if (a.who) return { bill: '' }; const good = (x: { status: string }) => ['sent', 'overdue', 'viewed', 'partial'].includes(x.status), v = of(k.s.invoices, a, k, good); return { bill: !v || good(v) ? v?.id : k.s.invoices.find(good)?.id ?? v.id }; },
    draw: (a, k) => { const v = k.s.invoices.find((x) => x.id === a.bill) ?? of(k.s.invoices, a, k, (x) => ['sent', 'overdue', 'viewed', 'partial'].includes(x.status)); return v ? <Theirs kind="invoice" id={v.id} /> : gone; },
    try: 'be the customer: press Pay', for: ['invoice.make', 'invoice.send', 'invoice.change', 'invoice.extras', 'estimate.invoice', 'paper.look'], next: ['talk', 'deal.board'] },
];
