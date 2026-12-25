/** The money, cut into pieces: what the customer signs and pays, under his own finger, and what the office sees of it. */
import type { Piece, Kit, Args } from '@/canvas/types';
import { OnePaper } from '@/canvas/draw';
import { Theirs } from './components/CustomerPhone';

const of = <T extends { contactId: string }>(l: T[], a: Args, k: Kit, good: (x: T) => boolean): T | undefined => { const c = k.person(a.who), mine = l.filter((x) => x.contactId === c.id); return mine.find(good) ?? mine[0] ?? l.find(good) ?? l[0]; };
const gone = <p className="p-10 text-center text-base text-ink-muted">Nothing to sign or pay right now.</p>;
export const pieces: Piece[] = [
  { name: 'paper.sign', shows: 'the paper the customer signs with the finger', needs: { 'who?': 'the customer' }, at: '/documents', wide: 384,
    draw: (a, k) => { const p = of(k.s.papers, a, k, (x) => x.status === 'waiting'); return p ? <OnePaper key={p.id} id={p.id} /> : gone; },
    try: 'be the customer: sign with your finger and press Sign', for: ['paper.sign', 'paper.make', 'paper.look'], next: ['deal.board', 'invoice.pay'] },
  { name: 'estimate.yes', shows: 'the price as the customer gets it, with one button to say yes', needs: { 'who?': 'the customer' }, at: '/payments?tab=estimates', wide: 400, high: 470,
    draw: (a, k) => { const e = of(k.s.estimates, a, k, (x) => x.status === 'sent'); return e ? <Theirs kind="estimate" id={e.id} /> : gone; },
    try: 'be the customer: press Accept', for: ['estimate.make', 'estimate.send', 'estimate.yes'], next: ['deal.board', 'invoice.pay'] },
  { name: 'invoice.pay', shows: 'the bill as the customer gets it, with one button to pay', needs: { 'who?': 'the customer' }, at: '/payments?tab=invoices', wide: 400, high: 470,
    draw: (a, k) => { const v = of(k.s.invoices, a, k, (x) => ['sent', 'overdue', 'viewed', 'partial'].includes(x.status)); return v ? <Theirs kind="invoice" id={v.id} /> : gone; },
    try: 'be the customer: press Pay', for: ['invoice.make', 'invoice.send', 'invoice.change', 'invoice.extras', 'estimate.invoice'], next: ['talk', 'deal.board'] },
];
