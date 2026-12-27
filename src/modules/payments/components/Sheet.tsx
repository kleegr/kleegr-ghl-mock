/** The paper itself: an invoice or an estimate, laid out like the real one: black on white, one thin line in the business's color. */
import { NOWHERE } from '@/data/general';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Paperclip } from 'lucide-react';
import { taxWords } from '@/store/commerce';
import type { Part } from '@/store/payplan';
import { useStore } from '@/store/useStore';
import type { Account, Contact, InvoiceLineItem, Invoice, LateFee } from '@/types';
import { cx } from '@/utils';
import { cash as dollars, lateWords, longDay, onColor } from '../lib/words';
import { HEAD, showsOn, wordOf } from '../lib/paper';
import { Letters } from '@/modules/media/Logo';
import { Pic } from './Extras';

export interface SheetData {
  kind: 'invoice' | 'estimate'; number: string; name: string; contact?: Contact; items: InvoiceLineItem[];
  subtotal: number; tax: number; /** What the tax is called and how much. */ taxed?: Invoice['taxed']; total: number; issued: string | number; until: string | number; note?: string; came?: number; stamp?: 'Paid' | 'Accepted' | 'Declined' | 'Void'; /** when it was paid or answered */ stampAt?: string; part?: string;
  /** His own fields: name and what stands there. */ fields?: [string, string][]; late?: LateFee; lateFee?: number; tip?: number; cardFee?: number; files?: string[]; /** Paid in parts: each one with its day. */ plan?: Part[]; /** With the button to pay, as the customer gets it. */ pay?: boolean;
}

/** The small square mark every business has: its letters on its color. */
export function Mark({ account, size = 48 }: { account: Account; size?: number }) {
  const logo = useStore((s) => s.prefs.find((p) => p.id === 'logo.full')?.value); if (String(logo ?? '').startsWith('letters:')) return <span data-logo className="shrink-0"><Letters spec={String(logo)} size={size} /></span>; if (logo) return <span data-logo className="grid shrink-0 place-items-center overflow-hidden rounded-lg" style={{ width: size, height: size }}>{String(logo).startsWith('data:') ? <img src={String(logo)} alt={account.name} className="max-h-full max-w-full object-contain" /> : <Pic id={String(logo)} size={size} />}</span>;
  return <span className="grid shrink-0 place-items-center rounded-lg font-semibold" style={{ width: size, height: size, fontSize: size * 0.36, background: account.color, color: onColor(account.color) }}>{account.logoText}</span>;
}

export const addressOf = (a: Pick<Account, 'street' | 'town' | 'state' | 'zip'>) => (a.town === NOWHERE ? [] /* nobody told where it is: no "Your street, your town" on a bill */ : [a.street, [a.town, [a.state, a.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')].filter(Boolean));
/** Money taken off stands under the subtotal, not between the things he sells. */
export const isOff = (l: Pick<InvoiceLineItem, 'unitPrice'>) => l.unitPrice < 0;

/** Somebody takes a line off while one looks at it: it turns red, stands there for a moment, and folds away. Not while he writes on it himself. */
function useLeaving(items: InvoiceLineItem[], id: string, on?: boolean): { l: InvoiceLineItem; goes?: boolean }[] {
  const was = useRef({ id, items }), sign = items.map((l) => `${l.name}${l.unitPrice}`).join('|'), [gone, setGone] = useState<{ l: InvoiceLineItem; at: number }[]>([]);
  useEffect(() => {
    const old = was.current; was.current = { id, items }; if (!on || old.id !== id || items.length >= old.items.length) return;
    const left = [...items], out = old.items.flatMap((l, at) => { const i = left.findIndex((x) => x.name === l.name && x.unitPrice === l.unitPrice); if (i < 0) return [{ l, at }]; left.splice(i, 1); return []; }); if (!out.length) return;
    setGone(out); const t = setTimeout(() => setGone([]), 1900); return () => { clearTimeout(t); setGone([]); };
  }, [sign, id, on]); // eslint-disable-line react-hooks/exhaustive-deps
  const all: { l: InvoiceLineItem; goes?: boolean }[] = items.map((l) => ({ l })); for (const x of gone) all.splice(Math.min(x.at, all.length), 0, { l: x.l, goes: true }); return all;
}
function Leaves({ children }: { children: (ref: React.RefObject<HTMLTableRowElement>) => React.ReactNode }) {
  const ref = useRef<HTMLTableRowElement>(null);
  useLayoutEffect(() => { const cells = ([...(ref.current?.children ?? [])] as HTMLElement[]).filter((c) => c.animate), all = cells.map((c) => { const h = getComputedStyle(c); return c.animate([{ color: h.color, background: 'transparent', offset: 0 }, { color: '#b42318', background: '#fef3f2', textDecoration: 'line-through', offset: 0.16 }, { color: '#b42318', background: '#fef3f2', textDecoration: 'line-through', paddingTop: h.paddingTop, paddingBottom: h.paddingBottom, lineHeight: h.lineHeight, fontSize: h.fontSize, opacity: 1, offset: 0.62 }, { color: '#b42318', background: '#fef3f2', textDecoration: 'line-through', paddingTop: '0px', paddingBottom: '0px', lineHeight: '0px', fontSize: '0px', opacity: 0, offset: 1 }], { duration: 1880, easing: 'ease-in-out', fill: 'forwards' }); }); return () => all.forEach((a) => a.cancel()); }, []);
  return <>{children(ref)}</>;
}
/** A sum that runs to its new number when it changes in front of one. */
function Runs({ n, on }: { n: number; on?: boolean }) {
  const [shown, set] = useState(n), from = useRef(n);
  useEffect(() => { const a = from.current; from.current = n; if (!on || a === n) { set(n); return; } let gone = false; const t0 = performance.now() + 1100, step = () => { if (gone) return; const t = Math.max(0, Math.min(1, (performance.now() - t0) / 1100)), e = 1 - (1 - t) ** 3; set(t < 1 ? Math.round(a + (n - a) * e) : n); if (t < 1) requestAnimationFrame(step); }; step(); return () => { gone = true; }; }, [n, on]);
  const w = dollars(shown); return /\.00$/.test(w) ? <>{w.slice(0, -3)}<span data-cents>.00</span></> : <>{w}</>;
}

export function Sheet({ account, bill, className, narrow, live, round }: { account: Account; bill: SheetData; className?: string; /** whole dollars, for the big screen */ round?: boolean; /** little room: without the tax column */ narrow?: boolean; /** One looks at the finished paper: what changes on it, changes in front of him. */ live?: boolean }) {
  const cash = round ? (n: number) => dollars(n).replace(/\.00$/, '') : dollars;
  const c = bill.contact, invoice = bill.kind === 'invoice', due = Math.max(0, bill.total - (bill.came ?? 0)), paid = bill.stamp === 'Paid', items = bill.items.filter((l) => !isOff(l)), off = bill.items.filter(isOff), before = items.reduce((t, l) => t + l.qty * l.unitPrice, 0);
  const look = account.billing?.papers?.[bill.kind], on = (k: string) => showsOn(look, k) && !(narrow && k === 'tax'), says = (k: keyof typeof HEAD) => wordOf(look, k, bill.kind), own = (k: string, usual?: string) => look?.words?.[k]?.trim() || usual, color = look?.line ?? account.color;
  const country = String(useStore((s) => s.prefs.find((p) => p.id === 'country')?.value) ?? '').replace(/^undefined$/, '');
  const lines = useLeaving(items, bill.number, live);
  const head = 'py-3 text-xs font-bold uppercase tracking-wide text-ink', sum = 'flex items-baseline justify-between gap-6 border-b border-line py-2.5 last:border-0';
  return (
    <article className={cx('relative rounded border border-line bg-surface p-5 text-sm leading-[21px] text-ink-muted shadow-card md:px-7 md:pb-8 md:pt-6', className)} data-tour="payments.sheet">
      <header className="border-b border-[#9ca3af] pb-1.5 text-right"><p className="text-[28px] font-bold leading-9 tracking-tight text-black">{says(bill.kind)}</p></header>
      <div data-sheet-from className="flex items-start justify-between gap-5 border-b border-line pb-3 pt-4">
        {on('logo') ? <Mark account={account} size={56} /> : <span />}
        <div className="min-w-0 text-right">{on('name') && <p className="text-lg leading-7 text-black">{own('name', account.name)}</p>}{on('phone') && <p>{own('phone', account.phone)}</p>}{on('address') && (own('address') ? [own('address')] : [...addressOf(account), ...(country ? [country] : [])]).map((l) => <p key={l}>{l}</p>)}{on('email') && <p className="break-all">{own('email', account.email)}</p>}{on('website') && <p className="break-all text-brand-link">{own('website', account.website)}</p>}{look?.more?.filter((x) => x.trim()).map((x, i) => <p key={i}>{x}</p>)}</div>
      </div>
      <div data-sheet-facts className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] sm:grid-cols-[minmax(190px,1.4fr)_repeat(auto-fit,minmax(126px,1fr))] gap-x-4 gap-y-4 pt-5">
        <div className="min-w-0"><p className="font-semibold text-ink">{says('billed')}</p>{c ? <><p>{`${c.firstName} ${c.lastName}`.trim()}</p>{c.phone && <p>{c.phone}</p>}{c.email && <p className="break-all">{c.email}</p>}{c.street && <p>{c.street}</p>}{c.town && <p>{[c.town, c.zip].filter(Boolean).join(' ')}</p>}</> : <p>No customer chosen yet</p>}</div>
        <div><p className="font-semibold text-ink">{invoice ? 'Invoice No' : 'Estimate No'}</p><p>{bill.number}</p>{bill.part && <p>{bill.part}</p>}{bill.fields?.map(([a, b]) => <div key={a} data-own-field className="mt-3"><p className="font-semibold text-ink">{a}</p><p className="break-words">{b}</p></div>)}</div>
        <div className="space-y-3"><div><p className="font-semibold text-ink">Issue Date</p><p>{longDay(bill.issued)}</p></div>{on('due') && <div><p className="font-semibold text-ink">{invoice ? 'Due Date' : 'Expiry Date'}</p><p>{longDay(bill.until)}</p></div>}</div>
        {bill.pay && <div className="min-w-0"><span className="block rounded px-3 py-2 text-center text-sm font-medium" style={{ background: look?.pay ?? account.color, color: onColor(look?.pay ?? account.color) }}>{look?.button?.trim() || 'Pay'} {cash(due)}</span></div>}
      </div>
      <table className="mt-7 w-full">
        <thead><tr className="border-b-2 text-left" style={{ borderColor: color }}><th className={head}>{says('item')}</th>{on('price') && <th className={cx(head, 'w-[72px] text-right sm:w-24')}>{says('price')}</th>}{on('qty') && <th className={cx(head, invoice ? 'w-20 text-center' : 'w-16 text-center')}>{says('qty')}</th>}{on('tax') && <th className={cx(head, 'hidden w-14 text-center sm:table-cell')}>{says('tax')}</th>}{on('sub') && <th className={cx(head, 'w-20 text-right sm:w-28')}>{says('sub')}</th>}</tr></thead>
        <tbody>{lines.map(({ l, goes }, i) => { const row = (ref?: React.RefObject<HTMLTableRowElement>) => <tr key={i} ref={ref} data-piece={`line${i}`} className="align-top"><td className="py-2.5 pr-2 text-ink sm:pr-3">{l.name || <span className="text-ink-subtle">New line</span>}{l.qty !== 1 && <span data-times-line className="hidden text-base text-ink-muted">{l.qty} × {cash(l.unitPrice)}</span>}{l.about && <span className="mt-0.5 block whitespace-pre-line text-13 leading-[18px] text-ink-gray">{l.about}</span>}{!!l.photos?.length && <span className="mt-2 flex flex-wrap gap-1.5">{l.photos.map((p, k) => <Pic key={k} id={p} size={52} words={l.name} />)}</span>}</td>{on('price') && <td className="py-2.5 text-right">{l.qty !== 1 && on('qty') && <span data-times className="hidden whitespace-nowrap [html.kl-small_&]:inline">{l.qty} × </span>}{cash(l.unitPrice)}</td>}{on('qty') && <td className="py-2.5 text-center">{l.qty}</td>}{on('tax') && <td data-line-tax className="hidden py-2.5 text-center sm:table-cell">{bill.taxed && !l.noTax ? `${bill.taxed.rate}%` : '-'}</td>}{on('sub') && <td data-line-sum className="py-2.5 text-right"><Runs n={l.qty * l.unitPrice} /></td>}</tr>; return goes ? <Leaves key={`goes${i}`}>{row}</Leaves> : row(); })}</tbody>
      </table>
      <div className="mt-3 flex justify-end border-t border-line-strong">
        <dl className="w-full max-w-[300px]">
          <div className={sum}><dt className="font-semibold text-ink">Subtotal</dt><dd>{cash(before)}</dd></div>
          {off.map((l, i) => <div key={i} className={sum}><dt className="font-semibold text-ink">{l.name || 'Discount'}</dt><dd>- {cash(-l.qty * l.unitPrice)}</dd></div>)}
          {bill.tax > 0 && <div className={sum}><dt className="font-semibold text-ink">{taxWords(bill.taxed)}</dt><dd>{cash(bill.tax)}</dd></div>}
          {!!bill.lateFee && <div className={sum}><dt className="font-semibold text-ink">Late fee</dt><dd>{cash(bill.lateFee)}</dd></div>}
          {!!bill.tip && <div className={sum}><dt className="font-semibold text-ink">Tip</dt><dd>{cash(bill.tip)}</dd></div>}
          {!!bill.cardFee && <div className={sum}><dt className="font-semibold text-ink">Processing charge</dt><dd>{cash(bill.cardFee)}</dd></div>}
          {!!bill.came && !paid && <><div className={sum}><dt className="font-semibold text-ink">Total</dt><dd>{cash(bill.total)}</dd></div><div className={sum}><dt className="font-semibold text-ink">Amount Paid</dt><dd>{cash(bill.came)}</dd></div></>}
          <div data-sheet-total data-piece="total" className={cx(sum, 'text-base font-semibold text-black')}><dt>{paid ? 'Amount Paid' : 'Amount Due'} (USD)</dt><dd><Runs n={paid || !invoice ? bill.total : due} on={live} /></dd></div>
        </dl>
      </div>
      {!!bill.plan?.length && !paid && <div className="mt-5" data-tour="payments.sheetPlan"><p className="border-b-2 pb-2 text-xs font-bold uppercase tracking-wide text-ink" style={{ borderColor: color }}>Payment Schedule</p>{bill.plan.map((x) => <p key={x.id} data-id={x.id} data-piece={x.id} className="flex items-baseline gap-3 border-b border-line py-2.5"><span className="min-w-0 flex-1 truncate text-ink">{x.name}</span><span className={cx('shrink-0', x.state === 'late' && 'font-medium text-bad')}>{x.state === 'paid' ? 'Paid' : longDay(x.dueAt)}</span><span className="w-24 shrink-0 text-right text-ink">{cash(x.amount)}</span></p>)}</div>}
      {bill.stamp && <div className={cx('mt-5 rounded-sm px-4 py-7 text-center', bill.stamp === 'Declined' ? 'bg-bad-soft' : bill.stamp === 'Void' ? 'bg-surface-sunken' : 'bg-[#ecfdf3]')}><p className="text-xl font-semibold uppercase text-black">{bill.stamp}</p>{bill.stampAt && <p className="mt-0.5">({bill.stamp === 'Paid' ? 'Completed on' : bill.stamp === 'Void' ? 'Voided on' : 'Answered on'}: {longDay(bill.stampAt)} {new Date(bill.stampAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })})</p>}</div>}
      {(bill.note || (bill.late && !paid)) && <div data-sheet-note className="mt-6 space-y-2 border-t border-line pt-4">{bill.note && <p className="whitespace-pre-line">{bill.note}</p>}{bill.late && !paid && <p>{lateWords(bill.late)}</p>}</div>}
      {!!bill.files?.length && <div data-sheet-note className="mt-5 border-t border-line pt-4"><p className="mb-1.5 font-semibold text-ink">Attachments</p>{bill.files.map((f) => <p key={f} className="flex items-center gap-2"><Paperclip size={14} className="shrink-0" /><span className="min-w-0 truncate">{f}</span></p>)}</div>}
    </article>
  );
}
