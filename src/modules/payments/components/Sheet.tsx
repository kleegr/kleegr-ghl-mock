/** The paper itself: an invoice or an estimate, laid out like the real one: black on white, one thin line in the business's color. */
import { Paperclip } from 'lucide-react';
import { taxWords } from '@/store/commerce';
import type { Account, Contact, InvoiceLineItem, Invoice, LateFee } from '@/types';
import { cx } from '@/utils';
import { cash as dollars, lateWords, longDay, onColor } from '../lib/words';
import { HEAD, showsOn, wordOf } from '../lib/paper';
import { Pic } from './Extras';

export interface SheetData {
  kind: 'invoice' | 'estimate'; number: string; name: string; contact?: Contact; items: InvoiceLineItem[];
  subtotal: number; tax: number; /** What the tax is called and how much. */ taxed?: Invoice['taxed']; total: number; issued: string | number; until: string | number; note?: string; came?: number; stamp?: 'Paid' | 'Accepted' | 'Declined'; /** when it was paid or answered */ stampAt?: string; part?: string;
  late?: LateFee; lateFee?: number; tip?: number; files?: string[]; /** With the button to pay, as the customer gets it. */ pay?: boolean;
}

/** The small square mark every business has: its letters on its color. */
export const Mark = ({ account, size = 48 }: { account: Account; size?: number }) => (
  <span className="grid shrink-0 place-items-center rounded-lg font-semibold" style={{ width: size, height: size, fontSize: size * 0.36, background: account.color, color: onColor(account.color) }}>{account.logoText}</span>
);

export const addressOf = (a: Pick<Account, 'street' | 'town' | 'state' | 'zip'>) => [a.street, [a.town, [a.state, a.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')].filter(Boolean);
/** Money taken off stands under the subtotal, not between the things he sells. */
export const isOff = (l: Pick<InvoiceLineItem, 'unitPrice'>) => l.unitPrice < 0;

export function Sheet({ account, bill, className, narrow, round }: { account: Account; bill: SheetData; className?: string; /** little room: without the tax column */ narrow?: boolean; /** whole dollars, for the big screen */ round?: boolean }) {
  const cash = round ? (n: number) => dollars(n).replace(/\.00$/, '') : dollars;
  const c = bill.contact, invoice = bill.kind === 'invoice', due = Math.max(0, bill.total - (bill.came ?? 0)), paid = bill.stamp === 'Paid', items = bill.items.filter((l) => !isOff(l)), off = bill.items.filter(isOff), before = items.reduce((t, l) => t + l.qty * l.unitPrice, 0);
  const look = account.billing?.papers?.[bill.kind], on = (k: string) => showsOn(look, k) && !(narrow && k === 'tax'), says = (k: keyof typeof HEAD) => wordOf(look, k, bill.kind), own = (k: string, usual?: string) => look?.words?.[k]?.trim() || usual, color = look?.line ?? account.color;
  const head = 'py-3 text-xs font-bold uppercase tracking-wide text-ink', sum = 'flex items-baseline justify-between gap-6 border-b border-line py-2.5 last:border-0';
  return (
    <article className={cx('relative rounded border border-line bg-surface p-5 text-sm leading-[21px] text-ink-muted shadow-card md:px-7 md:pb-8 md:pt-6', className)} data-tour="payments.sheet">
      <header className="border-b border-[#9ca3af] pb-1.5 text-right"><p className="text-[28px] font-bold leading-9 tracking-tight text-black">{says(bill.kind)}</p></header>
      <div className="flex items-start justify-between gap-5 border-b border-line pb-3 pt-4">
        {on('logo') ? <Mark account={account} size={56} /> : <span />}
        <div className="min-w-0 text-right">{on('name') && <p className="text-lg leading-7 text-black">{own('name', account.name)}</p>}{on('phone') && <p>{own('phone', account.phone)}</p>}{on('address') && (own('address') ? [own('address')] : addressOf(account)).map((l) => <p key={l}>{l}</p>)}{on('email') && <p className="break-all">{own('email', account.email)}</p>}{on('website') && <p className="break-all text-brand-link">{own('website', account.website)}</p>}{look?.more?.filter((x) => x.trim()).map((x, i) => <p key={i}>{x}</p>)}</div>
      </div>
      <div className="grid grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)] sm:grid-cols-[minmax(190px,1.4fr)_repeat(auto-fit,minmax(126px,1fr))] gap-x-4 gap-y-4 pt-5">
        <div className="min-w-0"><p className="font-semibold text-ink">{says('billed')}</p>{c ? <><p>{`${c.firstName} ${c.lastName}`.trim()}</p>{c.phone && <p>{c.phone}</p>}{c.email && <p className="break-all">{c.email}</p>}{c.street && <p>{c.street}</p>}{c.town && <p>{[c.town, c.zip].filter(Boolean).join(' ')}</p>}</> : <p>No customer chosen yet</p>}</div>
        <div><p className="font-semibold text-ink">{invoice ? 'Invoice No' : 'Estimate No'}</p><p>{bill.number}</p>{bill.part && <p>{bill.part}</p>}</div>
        <div className="space-y-3"><div><p className="font-semibold text-ink">Issue Date</p><p>{longDay(bill.issued)}</p></div>{on('due') && <div><p className="font-semibold text-ink">{invoice ? 'Due Date' : 'Expiry Date'}</p><p>{longDay(bill.until)}</p></div>}</div>
        {bill.pay && <div className="min-w-0"><span className="block rounded px-3 py-2 text-center text-sm font-medium" style={{ background: look?.pay ?? account.color, color: onColor(look?.pay ?? account.color) }}>{look?.button?.trim() || 'Pay'} {cash(due)}</span></div>}
      </div>
      <table className="mt-7 w-full">
        <thead><tr className="border-b-2 text-left" style={{ borderColor: color }}><th className={head}>{says('item')}</th>{on('price') && <th className={cx(head, 'w-[72px] text-right sm:w-24')}>{says('price')}</th>}{on('qty') && <th className={cx(head, invoice ? 'w-20 text-center' : 'w-16 text-center')}>{says('qty')}</th>}{on('tax') && <th className={cx(head, 'hidden w-14 text-center sm:table-cell')}>{says('tax')}</th>}{on('sub') && <th className={cx(head, 'w-20 text-right sm:w-28')}>{says('sub')}</th>}</tr></thead>
        <tbody>{items.map((l, i) => <tr key={i} className="align-top"><td className="py-2.5 pr-2 text-ink sm:pr-3">{l.name || <span className="text-ink-subtle">New line</span>}{l.about && <span className="mt-0.5 block whitespace-pre-line text-13 leading-[18px] text-ink-gray">{l.about}</span>}{!!l.photos?.length && <span className="mt-2 flex flex-wrap gap-1.5">{l.photos.map((p, k) => <Pic key={k} id={p} size={52} />)}</span>}</td>{on('price') && <td className="py-2.5 text-right">{cash(l.unitPrice)}</td>}{on('qty') && <td className="py-2.5 text-center">{l.qty}</td>}{on('tax') && <td className="hidden py-2.5 text-center sm:table-cell">-</td>}{on('sub') && <td className="py-2.5 text-right">{cash(l.qty * l.unitPrice)}</td>}</tr>)}</tbody>
      </table>
      <div className="mt-3 flex justify-end border-t border-line-strong">
        <dl className="w-full max-w-[300px]">
          <div className={sum}><dt className="font-semibold text-ink">Subtotal</dt><dd>{cash(before)}</dd></div>
          {off.map((l, i) => <div key={i} className={sum}><dt className="font-semibold text-ink">{l.name || 'Discount'}</dt><dd>- {cash(-l.qty * l.unitPrice)}</dd></div>)}
          {bill.tax > 0 && <div className={sum}><dt className="font-semibold text-ink">{taxWords(bill.taxed)}</dt><dd>{cash(bill.tax)}</dd></div>}
          {!!bill.lateFee && <div className={sum}><dt className="font-semibold text-ink">Late fee</dt><dd>{cash(bill.lateFee)}</dd></div>}
          {!!bill.tip && <div className={sum}><dt className="font-semibold text-ink">Tip</dt><dd>{cash(bill.tip)}</dd></div>}
          {!!bill.came && !paid && <><div className={sum}><dt className="font-semibold text-ink">Total</dt><dd>{cash(bill.total)}</dd></div><div className={sum}><dt className="font-semibold text-ink">Amount Paid</dt><dd>{cash(bill.came)}</dd></div></>}
          <div className={cx(sum, 'text-base font-semibold text-black')}><dt>{paid ? 'Amount Paid' : 'Amount Due'} (USD)</dt><dd>{cash(paid || !invoice ? bill.total : due)}</dd></div>
        </dl>
      </div>
      {bill.stamp && <div className={cx('mt-5 rounded-sm px-4 py-7 text-center', bill.stamp === 'Declined' ? 'bg-bad-soft' : 'bg-[#ecfdf3]')}><p className="text-xl font-semibold uppercase text-black">{bill.stamp}</p>{bill.stampAt && <p className="mt-0.5">({bill.stamp === 'Paid' ? 'Completed on' : 'Answered on'}: {longDay(bill.stampAt)} {new Date(bill.stampAt).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })})</p>}</div>}
      {(bill.note || (bill.late && !paid)) && <div className="mt-6 space-y-2 border-t border-line pt-4">{bill.note && <p className="whitespace-pre-line">{bill.note}</p>}{bill.late && !paid && <p>{lateWords(bill.late)}</p>}</div>}
      {!!bill.files?.length && <div className="mt-5 border-t border-line pt-4"><p className="mb-1.5 font-semibold text-ink">Attachments</p>{bill.files.map((f) => <p key={f} className="flex items-center gap-2"><Paperclip size={14} className="shrink-0" /><span className="min-w-0 truncate">{f}</span></p>)}</div>}
    </article>
  );
}
