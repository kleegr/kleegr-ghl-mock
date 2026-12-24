/** The paper itself: an invoice or an estimate with the business's own name and color. */
import type { Account, Contact, Invoice, InvoiceLineItem } from '@/types';
import { taxWords } from '@/store/commerce';
import { cx } from '@/utils';
import { cash, day, onColor } from '../lib/words';

export interface SheetData {
  kind: 'invoice' | 'estimate'; number: string; name: string; contact?: Contact; items: InvoiceLineItem[];
  subtotal: number; tax: number; /** What the tax is called and how much. */ taxed?: Invoice['taxed']; total: number; issued: string | number; until: string | number; note?: string; came?: number; stamp?: 'Paid' | 'Accepted' | 'Declined'; part?: string;
}

/** The small square mark every business has: its letters on its color. */
export const Mark = ({ account, size = 48 }: { account: Account; size?: number }) => (
  <span className="grid shrink-0 place-items-center rounded-lg font-semibold" style={{ width: size, height: size, fontSize: size * 0.36, background: account.color, color: onColor(account.color) }}>{account.logoText}</span>
);

export const addressOf = (a: Pick<Account, 'street' | 'town' | 'state' | 'zip'>) => [a.street, [a.town, [a.state, a.zip].filter(Boolean).join(' ')].filter(Boolean).join(', ')].filter(Boolean);

export function Sheet({ account, bill, className }: { account: Account; bill: SheetData; className?: string }) {
  const c = bill.contact, invoice = bill.kind === 'invoice', due = Math.max(0, bill.total - (bill.came ?? 0));
  return (
    <article className={cx('relative overflow-hidden rounded-lg border border-line bg-surface text-sm text-ink shadow-card', className)} data-tour="payments.sheet">
      <div className="h-2" style={{ background: account.color }} />
      <div className="p-6 md:p-8">
        <header className="flex items-start justify-between gap-5">
          <div className="flex min-w-0 flex-1 gap-3.5">
            <Mark account={account} />
            <div className="min-w-0 leading-5"><p className="text-base font-semibold text-ink">{account.name}</p>{addressOf(account).map((l) => <p key={l} className="text-ink-muted">{l}</p>)}<p className="text-ink-muted">{account.phone}</p><p className="break-all text-ink-muted">{account.email}</p></div>
          </div>
          <div className="shrink-0 text-right"><p className="text-2xl font-semibold" style={{ color: account.color }}>{invoice ? 'Invoice' : 'Estimate'}</p><p className="mt-1 text-ink-muted">{bill.number}</p>{bill.part && <p className="mt-0.5 text-ink-muted">{bill.part}</p>}</div>
        </header>
        <div className="mt-7 flex flex-wrap justify-between gap-5">
          <div className="min-w-0 leading-5"><p className="mb-1 text-xs font-medium text-ink-gray">{invoice ? 'Bill to' : 'For'}</p>{c ? <><p className="font-semibold">{`${c.firstName} ${c.lastName}`.trim()}</p>{c.street && <p className="text-ink-muted">{c.street}</p>}{c.town && <p className="text-ink-muted">{[c.town, c.zip].filter(Boolean).join(' ')}</p>}<p className="text-ink-muted">{c.phone}</p></> : <p className="text-ink-gray">No customer chosen yet</p>}</div>
          <dl className="grid grid-cols-[auto_auto] gap-x-6 gap-y-1.5 self-start"><dt className="text-ink-gray">Issue date</dt><dd className="text-right">{day(bill.issued)}</dd><dt className="text-ink-gray">{invoice ? 'Due date' : 'Valid until'}</dt><dd className="text-right">{day(bill.until)}</dd></dl>
        </div>
        <table className="mt-7 w-full">
          <thead><tr className="border-b border-line-strong text-left text-xs font-medium text-ink-gray"><th className="py-2 pr-3 font-medium">Item</th><th className="w-12 px-2 py-2 text-right font-medium">Qty</th><th className="w-24 px-2 py-2 text-right font-medium">Price</th><th className="w-24 py-2 pl-2 text-right font-medium">Amount</th></tr></thead>
          <tbody>{bill.items.map((l, i) => <tr key={i} className="border-b border-line"><td className="py-3 pr-3">{l.name || <span className="text-ink-subtle">New line</span>}</td><td className="px-2 text-right text-ink-muted">{l.qty}</td><td className="px-2 text-right text-ink-muted">{cash(l.unitPrice)}</td><td className="pl-2 text-right font-medium">{cash(l.qty * l.unitPrice)}</td></tr>)}</tbody>
        </table>
        <div className="mt-5 flex items-end justify-between gap-4">
          <div className="min-w-0 flex-1">{bill.stamp && <span className={cx('inline-block -rotate-6 rounded-md border-2 px-3 py-1 text-lg font-bold', bill.stamp === 'Declined' ? 'border-bad text-bad' : 'border-good text-good')}>{bill.stamp}</span>}</div>
          <dl className="w-64 space-y-2">
            {(bill.tax > 0 || bill.items.length > 1) && <div className="flex justify-between"><dt className="text-ink-gray">Subtotal</dt><dd>{cash(bill.subtotal)}</dd></div>}
            {bill.tax > 0 && <div className="flex justify-between"><dt className="text-ink-gray">{taxWords(bill.taxed)}</dt><dd>{cash(bill.tax)}</dd></div>}
            <div className="flex justify-between text-base font-semibold"><dt>Total</dt><dd>{cash(bill.total)}</dd></div>
            {!!bill.came && <><div className="flex justify-between"><dt className="text-ink-gray">Paid</dt><dd>{cash(bill.came)}</dd></div><div className="flex justify-between border-t border-line pt-2 text-base font-semibold"><dt>Amount due</dt><dd>{cash(due)}</dd></div></>}
          </dl>
        </div>
        {bill.note && <p className="mt-7 whitespace-pre-line border-t border-line pt-4 text-ink-muted">{bill.note}</p>}
      </div>
    </article>
  );
}
