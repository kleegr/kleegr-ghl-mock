/** Several of anything around money, one under the other: what he asked for on top, the sum of them big. What the assistant does to them happens on the rows, and each row has the one button that fits it. */
import { Check, ChevronDown } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { usePress } from '@/frame/steady';
import { Switch } from '@/modules/automations/shared';
import { WIDE } from '@/modules/automations/near/bits';
import '@/modules/automations/near/near.css';
import { cartSum, couponState, giftLeft, giftState, offWords, thingsIn } from '@/store/commerce';
import { cameIn, nextBill, plainName, wentBack } from '@/store/money';
import { usd } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { Checkout, Coupon, Estimate, GiftCard, ID, Invoice, Paper, Product } from '@/types';
import { cx } from '@/utils';
import { kindOf, type Came, type What } from '../kinds';
import { hasLink } from '../lib/links';
import { isLate, isPart } from '../lib/words';
import { Count } from './bits';
import { full } from './cast';

const short = (t: string | number) => new Date(t).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }), days = (t: string) => Math.max(1, Math.round((Date.now() - +new Date(t)) / 864e5));
/** It went out this minute: that's what the line says now, in green. */
const fresh = (t?: string) => !!t && Date.now() - +new Date(t) < 36e5 / 2 && Date.now() >= +new Date(t) - 6e4;
export const TITLE: Record<What, string> = { invoice: 'Bills', estimate: 'Estimates', paper: 'Papers to sign', price: 'Price list', link: 'Payment links', coupon: 'Coupons', gift: 'Gift cards', order: 'Orders', cart: 'Left in the cart', monthly: 'Every month, by itself', payment: 'What came in' };
/** One line: who or what, how it stands, how much, and what one can do with it. */
interface Row { id: ID; name: string; line: string; tone?: 'good' | 'bad' | 'off'; side: string; sum: number; press?: { word: string; done: string; go: () => void }; on?: boolean; turn?: (on: boolean) => void }

function rowOf(what: What, x: { id: string }, s: StoreState): Row {
  const who = (id: ID) => full(s.contacts.find((c) => c.id === id)) || 'No name', now = () => useStore.getState();
  switch (what) {
    case 'invoice': { const v = x as Invoice, back = wentBack(v), told = v.status !== 'paid' && fresh(v.reminders?.[v.reminders.length - 1]), out = v.status !== 'paid' && fresh(v.sentAt), late = isLate(v) && !told; return { id: v.id, name: who(v.contactId), sum: v.total, side: usd(v.total), line: back > 0 ? `${usd(back)} went back` : v.status === 'paid' ? 'Paid' : told ? 'Reminded just now' : out ? 'Sent just now' : v.status === 'draft' ? 'Not sent yet' : isPart(v) ? `${usd(cameIn(v))} is in` : late ? `${days(v.dueAt)} days late` : `Due ${short(v.dueAt)}`, tone: (v.status === 'paid' && !back) || told || out ? 'good' : late ? 'bad' : undefined,
      press: v.status === 'paid' ? undefined : v.status === 'draft' ? { word: 'Send', done: 'Sent', go: () => now().sendInvoice(v.id) } : { word: told ? 'Again' : 'Remind', done: 'Reminded', go: () => now().sendInvoice(v.id) } }; }
    case 'monthly': { const v = x as Invoice, on = !v.stoppedAt; return { id: v.id, name: who(v.contactId), sum: on ? v.total : 0, side: usd(v.total), line: on ? `${plainName(v)}, next ${short(nextBill(v))}` : 'Stopped', tone: on ? undefined : 'off', on, turn: (y) => now().updateInvoice(v.id, { stoppedAt: y ? undefined : new Date().toISOString() }) }; }
    case 'order': { const v = x as Invoice, done = !!v.order?.done; return { id: v.id, name: who(v.contactId), sum: v.total, side: usd(v.total), line: done ? 'Packed' : thingsIn(v.lineItems.slice(0, 1)), tone: done ? 'good' : undefined, press: done ? undefined : { word: 'Pack it', done: 'Packed', go: () => now().finishOrder(v.id) } }; }
    case 'estimate': { const e = x as Estimate, yes = e.status === 'accepted' || e.status === 'invoiced', told = e.status === 'sent' && fresh(e.sentAt); return { id: e.id, name: who(e.contactId), sum: e.total, side: usd(e.total), line: yes ? 'Said yes' : e.status === 'declined' ? 'Said no' : e.status === 'draft' ? 'Not sent yet' : told ? (fresh(e.issuedAt) ? 'Sent just now' : 'Asked again just now') : `Waits ${days(e.issuedAt)} day${days(e.issuedAt) === 1 ? '' : 's'}`, tone: yes || told ? 'good' : e.status === 'declined' ? 'off' : undefined, press: e.status === 'draft' ? { word: 'Send', done: 'Sent', go: () => now().sendEstimate(e.id) } : e.status === 'sent' && !told ? { word: 'Ask again', done: 'Asked', go: () => now().sendEstimate(e.id, { words: `Hi ${who(e.contactId).split(' ')[0]}, did you have a minute to look at the price, ${usd(e.total)}? If you have a question, just write here.` }) } : undefined }; }
    case 'paper': { const d = x as Paper, done = !!d.signedAt, told = !done && d.status === 'waiting' && fresh(d.sentAt); return { id: d.id, name: who(d.contactId), sum: 1, side: '', line: done ? `Signed ${short(d.signedAt!)}` : d.status === 'draft' ? 'Not sent yet' : told ? 'Sent just now' : d.title, tone: done || told ? 'good' : undefined, press: done || told ? undefined : { word: d.status === 'draft' ? 'Send' : 'Remind', done: d.status === 'draft' ? 'Sent' : 'Reminded', go: () => now().sendPaper(d.id) } }; }
    case 'price': { const p = x as Product; return { id: p.id, name: p.name, sum: 1, side: p.price ? usd(p.price) : 'No price', line: p.stock !== undefined ? (p.stock > 0 ? `${p.stock} in stock` : 'Out of stock') : p.type === 'recurring' ? 'Every month' : p.category ?? 'One time', tone: p.stock === 0 ? 'bad' : undefined }; }
    case 'link': { const p = x as Product, on = hasLink(p); return { id: p.id, name: p.name, sum: 1, side: usd(p.price), line: on ? 'Anybody can pay here' : 'Off', tone: on ? undefined : 'off', on, turn: (y) => now().updateProduct(p.id, { link: y }) }; }
    case 'coupon': { const c = x as Coupon, st = couponState(c, s.invoices), on = c.on; return { id: c.id, name: c.code, sum: 1, side: `${offWords(c)} off`, line: !on ? 'Off' : st === 'expired' ? 'Over' : c.ends ? `Until ${short(c.ends)}` : 'No last day', tone: !on || st === 'expired' ? 'off' : undefined, on, turn: (y) => now().updateCoupon(c.id, { on: y }) }; }
    case 'gift': { const g = x as GiftCard, on = !g.off, left = giftLeft(g); return { id: g.id, name: who(g.contactId), sum: on ? left : 0, side: usd(left), line: !on ? 'Off' : giftState(g) === 'used' ? 'Used up' : left < g.amount ? `${usd(g.amount - left)} is used` : 'Nothing used yet', tone: !on || left <= 0 ? 'off' : undefined, on, turn: (y) => now().updateGift(g.id, { off: y ? undefined : true }) }; }
    case 'cart': { const k = x as Checkout, done = k.reminders.length > 0, told = fresh(k.reminders[k.reminders.length - 1]); return { id: k.id, name: who(k.contactId), sum: cartSum(k), side: usd(cartSum(k)), line: told ? 'Reminded just now' : thingsIn(k.items.slice(0, 1)), tone: told ? 'good' : undefined, press: told ? undefined : { word: done ? 'Again' : 'Remind', done: 'Reminded', go: () => now().remindCheckout(k.id) } }; }
    default: { const p = x as Came, back = p.back?.amount ?? 0; return { id: p.id, name: who(p.contactId), sum: p.amount - back, side: usd(p.amount), line: back ? `${back >= p.amount ? 'All of it' : usd(back)} went back` : `By ${p.how}, ${short(p.at)}`, tone: back >= p.amount ? 'off' : undefined, press: back ? undefined : { word: 'Give back', done: 'It went back', go: () => { now().refundInvoice(p.invoice, { amount: p.amount }); } } }; }
  }
}
/** What waits for somebody goes first. */
const turnOf = (r: Row) => (r.tone === 'bad' && r.press ? 0 : r.press ? 1 : r.turn || !r.tone ? 2 : 3);
/** Four stand there big enough to read from two steps away; the rest comes four by four. */
const MOST = 4, UNIT: Partial<Record<What, [string, string]>> = { price: ['price', 'prices'], link: ['link', 'links'], coupon: ['coupon', 'coupons'], paper: ['paper', 'papers'] }, SUMS: What[] = ['invoice', 'estimate', 'order', 'monthly', 'gift', 'cart', 'payment'];
/** `ids`: those he named, they stand on top. `only`: nothing else is wanted. */
export function Many({ what, ids, only, title }: { what: What; ids: ID[]; only?: boolean; title?: string }) {
  const invoices = useStore((s) => s.invoices), estimates = useStore((s) => s.estimates), papers = useStore((s) => s.papers), products = useStore((s) => s.products), coupons = useStore((s) => s.coupons), cards = useStore((s) => s.giftCards), carts = useStore((s) => s.checkouts);
  const s = useStore.getState(), kept = useRef<ID[]>([]), key = ids.join();
  // a link that's off stays in the list, so that it can go on again
  const rows = useMemo(() => {
    const k = kindOf(what, s), all = (what === 'link' ? s.products.filter((p) => hasLink(p) || kept.current.includes(p.id)) : k.shown) as { id: string }[], pool = what === 'link' ? all : (k.pool as { id: string }[]), first = ids.map((i) => pool.find((x) => x.id === i)).filter((x): x is { id: string } => !!x), rest = only && ids.length ? [] : all.filter((x) => !first.includes(x)), rows = (y: { id: string }[]) => y.map((x) => rowOf(what, x, s)), l = [...rows(first), ...rows(rest).sort((x, y) => turnOf(x) - turnOf(y))];
    // no jumping about: who stood there keeps his place, also when he was away in between; somebody new comes in on top
    if (kept.current.length) kept.current = [...l.map((r) => r.id).filter((i) => !kept.current.includes(i)), ...kept.current]; else kept.current = l.map((r) => r.id); return l.sort((a, b) => kept.current.indexOf(a.id) - kept.current.indexOf(b.id));
  }, [what, key, only, invoices, estimates, papers, products, coupons, cards, carts]); // eslint-disable-line react-hooks/exhaustive-deps
  const [at, setAt] = useState(0), from = at < rows.length ? at : 0, seen = rows.slice(from, from + MOST), after = rows.length - from - MOST, next = usePress(() => setAt(after > 0 ? from + MOST : 0)), unit = UNIT[what], open = what === 'invoice' && rows.some((r) => r.press), sum = Math.round(rows.reduce((t, r) => t + (open && !r.press ? 0 : r.sum), 0) * 100) / 100, says = Object.fromEntries(rows.map((r) => [r.id, `${r.side}|${r.line}`]));
  // what goes away folds up where it stood
  const [gone, setGone] = useState<{ row: Row; at: number; n: number }[]>([]), before = useRef<Row[]>(seen), [touched, setTouched] = useState<Record<ID, string>>({}), then = useRef(says);
  useEffect(() => {
    const now = new Set(rows.map((r) => r.id)), out = before.current.map((row, at) => ({ row, at, n: Date.now() })).filter((x) => !now.has(x.row.id)); before.current = seen; if (out.length) { setGone(out); const t = setTimeout(() => setGone([]), 420); return () => clearTimeout(t); } return undefined;
  }, [rows]); // eslint-disable-line react-hooks/exhaustive-deps
  const changed = JSON.stringify(says); useEffect(() => { const old = then.current, l = Object.keys(says).filter((i) => old[i] !== undefined && old[i] !== says[i]); then.current = says; if (l.length) setTouched((t) => ({ ...t, ...Object.fromEntries(l.map((i) => [i, says[i]])) })); }, [changed]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div data-real data-tour="payments.nearMany" className="bg-surface pb-1" style={{ width: WIDE }}>
      <p className="px-4 pt-3.5 text-[17px] leading-6 text-ink-muted">{title || (open ? 'Bills, still to come in' : TITLE[what])}</p>
      <p className="px-4 pb-2.5 text-[42px] font-semibold leading-[50px] tracking-[-0.02em] text-ink">{SUMS.includes(what) ? <Count n={sum} /> : <span className="tabular-nums" data-sum={rows.length}>{rows.length}{unit && <span className="ml-2 text-[24px] font-medium tracking-normal text-ink-muted">{unit[rows.length === 1 ? 0 : 1]}</span>}</span>}</p>
      {gone.length > 0 && gone.map((x) => <div key={x.row.id} aria-hidden className="near-gone border-t border-line px-4"><Line r={x.row} /></div>)}
      <ul key={from}>{seen.map((r) => <li key={r.id} data-id={r.id} className={cx('near-row border-t border-line pl-4 pr-2', touched[r.id] === says[r.id] && 'near-lit')}><Line key={touched[r.id] ?? ''} r={r} live /></li>)}</ul>
      {!rows.length && <p className="border-t border-line px-4 py-5 text-[17px] text-ink-muted">{kept.current.length ? 'Nothing here any more' : 'Nothing here yet'}</p>}
      {rows.length > MOST && <div className="border-t border-line py-2.5"><button type="button" {...next} className="mx-auto flex h-10 touch-manipulation items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 text-[15px] font-medium text-ink-muted">{after > 0 ? `${after} more` : 'Back to the first'}<ChevronDown size={17} className={after > 0 ? undefined : 'rotate-180'} /></button></div>}
    </div>
  );
}
function Line({ r, live }: { r: Row; live?: boolean }) {
  const [done, setDone] = useState(false), t = useRef<ReturnType<typeof setTimeout>>(), on = usePress(() => { if (!r.press || done) return; setDone(true); r.press.go(); clearTimeout(t.current); t.current = setTimeout(() => setDone(false), 2600); }); useEffect(() => () => clearTimeout(t.current), []);
  return (
    <div className="flex min-h-[58px] items-center gap-2">
      <p className={cx('min-w-0 flex-1 transition-opacity', r.tone === 'off' && 'opacity-50')}><span className="block truncate text-[17px] font-semibold leading-[22px] text-ink">{r.name}</span><span className={cx('block truncate text-[14px] leading-[18px]', r.tone === 'good' ? 'text-good' : r.tone === 'bad' ? 'text-bad' : 'text-ink-muted')}>{r.line}</span></p>
      {r.side && <span className={cx('shrink-0 text-[17px] font-semibold tabular-nums text-ink', r.tone === 'off' && 'opacity-50', !r.press && !r.turn && 'pr-2')}>{r.side}</span>}
      {live && r.turn && <span className="near-switch"><Switch on={!!r.on} onChange={r.turn} label={`${r.on ? 'Switch off' : 'Switch on'} ${r.name}`} /></span>}
      {live && (done ? <span className="near-in flex h-[42px] shrink-0 items-center gap-1 px-2 text-[15px] font-semibold text-good"><Check size={18} strokeWidth={3} />{r.press?.done ?? 'Done'}</span> : r.press && <button type="button" {...on} className="h-[42px] shrink-0 touch-manipulation rounded-xl bg-brand-soft px-3 text-[15px] font-semibold text-brand active:scale-95">{r.press.word}</button>)}
    </div>
  );
}
