import { useState } from 'react';
import { Banknote, Bell, CirclePlus, Copy, Eye, Pencil, Send, Smartphone, Trash2 } from 'lucide-react';
import { Own } from '@/parts/Own';
import { Button } from '@/components/ui/primitives';
import { cameIn, dueOf, nextBill, paymentsOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID, Invoice } from '@/types';
import { cx } from '@/utils';
import { cash, day, EVERY, HOW, invoiceState, isLate } from '../lib/words';
import { Box, Dots, Pill, Sure } from './parts';
import { CustomerBox, Happened, RecordTop, Two, useSentBy } from './Record';
import { Sheet } from './Sheet';

/** The same bill once more, as a draft. */
export function copyInvoice(v: Invoice) { return useStore.getState().addInvoice({ contactId: v.contactId, name: v.name, items: v.lineItems, note: v.note }); }

export function DeleteInvoice({ invoice, onDone, onNo }: { invoice: Invoice; onDone: () => void; onNo: () => void }) {
  const remove = useStore((s) => s.removeInvoice), toast = useStore((s) => s.pushToast);
  return <Sure title={`Delete ${invoice.number}?`} onNo={onNo} onYes={() => { remove(invoice.id); toast({ title: 'Deleted', description: `${invoice.number}, ${invoice.name}`, variant: 'info' }); onDone(); }}>{invoice.name}, {cash(invoice.total)}. {invoice.status === 'draft' ? 'It goes away for good.' : 'It goes away for good, also for the customer.'}</Sure>;
}

export interface RecordProps { id: ID; narrow: boolean; onBack: () => void; onOpen: (id: ID) => void; onEdit: () => void; onSend: () => void; onPhone: () => void }

export function InvoiceRecord({ id, narrow, onBack, onOpen, onEdit, onSend, onPay, onPhone }: RecordProps & { onPay: () => void }) {
  const invoices = useStore((s) => s.invoices), v = invoices.find((x) => x.id === id), account = useStore((s) => s.account), contact = useStore((s) => s.contacts.find((c) => c.id === v?.contactId)), sentBy = useSentBy(id), [gone, setGone] = useState(false);
  if (!v) return null;
  const due = dueOf(v), came = cameIn(v), open = v.status !== 'paid', pays = paymentsOf(v), parts = v.part ? invoices.filter((x) => x.part?.of === v.part!.of).sort((a, b) => a.part!.no - b.part!.no) : [];
  return (
    <div data-tour="payments.invoiceDetail" className="min-h-full bg-surface-sunken">
      <RecordTop title={v.name ?? 'Invoice'} number={v.number} state={invoiceState(v)} onBack={onBack}>
        <Button variant="secondary" data-tour="payments.asCustomer" onClick={onPhone}><Smartphone size={16} />Open as customer</Button>
        {open && <Button variant="secondary" data-tour="payments.edit" onClick={onEdit}><Pencil size={15} />Edit</Button>}
        {open && <Button variant={v.status === 'draft' ? 'primary' : 'secondary'} data-tour="payments.send" onClick={onSend}>{v.status === 'draft' ? <Send size={15} /> : <Bell size={15} />}{v.status === 'draft' ? 'Send' : 'Remind'}</Button>}
        {open && <Button variant={v.status === 'draft' ? 'secondary' : 'primary'} data-tour="payments.recordPayment" onClick={onPay}><Banknote size={16} />Record a payment</Button>}
        <Dots items={[{ label: 'Copy', icon: Copy, onPress: () => onOpen(copyInvoice(v).id) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(true) }]} />
      </RecordTop>
      <Two
        narrow={narrow}
        main={<Sheet account={account} bill={{ kind: 'invoice', number: v.number, name: v.name ?? '', contact, items: v.lineItems, subtotal: v.subtotal, tax: v.tax, total: v.total, issued: v.issuedAt, until: v.dueAt, note: v.note, came, stamp: v.status === 'paid' ? 'Paid' : undefined, stampAt: v.paidAt, part: v.part ? `Part ${v.part.no} of ${v.part.all}` : undefined }} />}
        side={<>
          <Box title="Payment" right={<Pill state={invoiceState(v)} />}>
            <p className="text-3xl font-semibold leading-9 text-ink" data-tour="payments.due">{cash(open ? due : v.total)}</p>
            <p className={cx('mt-1 text-sm', isLate(v) ? 'font-medium text-bad' : 'text-ink-muted')}>{open ? `${isLate(v) ? 'Was due' : 'Due'} ${day(v.dueAt)}` : `Paid ${day(v.paidAt ?? v.issuedAt)}`}</p>
            {pays.length > 0 && <ul className="mt-4 divide-y divide-line border-t border-line">{pays.map((p) => <li key={p.id} className="flex justify-between gap-3 py-2.5 text-sm"><span className="text-ink-muted">{HOW[p.how]}, {day(p.at)}</span><span className="font-medium text-ink">{cash(p.amount)}</span></li>)}</ul>}
            {v.recurring && <p className="mt-3 border-t border-line pt-3 text-sm text-ink-muted">{v.stoppedAt ? `${EVERY[v.recurring]}, stopped ${day(v.stoppedAt)}` : `${EVERY[v.recurring]}. The next one goes out ${day(nextBill(v))}.`}</p>}
          </Box>
          {parts.length > 1 && (
            <Box title="One price, several invoices">
              <ul className="-mx-2 space-y-0.5" data-tour="payments.partList">{parts.map((p) => <li key={p.id}><button type="button" data-id={p.id} onClick={() => onOpen(p.id)} className={cx('flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-surface-sunken', p.id === v.id && 'bg-brand-soft')}><span className="min-w-0 flex-1"><span className="block truncate font-medium text-ink">{p.part?.label ? p.part.label[0].toUpperCase() + p.part.label.slice(1) : `Part ${p.part!.no}`}</span><span className="block text-ink-muted">{cash(p.total)}</span></span><Pill state={invoiceState(p)} /></button></li>)}</ul>
              <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm"><div className="flex justify-between"><dt className="text-ink-gray">Together</dt><dd className="font-medium">{cash(parts.reduce((t, p) => t + p.total, 0))}</dd></div><div className="flex justify-between"><dt className="text-ink-gray">Paid</dt><dd>{cash(parts.reduce((t, p) => t + cameIn(p), 0))}</dd></div><div className="flex justify-between"><dt className="text-ink-gray">Still open</dt><dd>{cash(parts.reduce((t, p) => t + dueOf(p), 0))}</dd></div></dl>
            </Box>
          )}
          <Own on="invoices" id={id} />
          <Happened list={[
            { at: v.issuedAt, words: v.link ? 'Bought over a payment link' : 'Made', icon: CirclePlus }, { at: v.sentAt, words: `Sent${sentBy(v.sentAt)}`, icon: Send }, { at: v.seenAt, words: 'Customer opened it', icon: Eye },
            ...(v.reminders ?? []).map((at) => ({ at, words: `Reminder sent${sentBy(at)}`, icon: Bell })), ...pays.map((p) => ({ at: p.at, words: `${cash(p.amount)} paid by ${HOW[p.how].toLowerCase()}`, icon: Banknote, good: true })), { at: v.stoppedAt, words: 'Stopped repeating', icon: CirclePlus },
          ]} />
          <CustomerBox id={v.contactId} />
        </>}
      />
      {gone && <DeleteInvoice invoice={v} onNo={() => setGone(false)} onDone={onBack} />}
    </div>
  );
}
