import { useState } from 'react';
import { Ban, Banknote, Bell, CalendarClock, CirclePlay, CirclePlus, Copy, CreditCard, Download, Eye, Gift, LayoutTemplate, Nfc, Pencil, Send, Smartphone, TicketPercent, Trash2, Undo2, X } from 'lucide-react';
import { Own } from '@/parts/Own';
import { Button } from '@/components/ui/primitives';
import { couponState, giftLeft, giftState, offWords, withoutCoupon } from '@/store/commerce';
import { cameIn, dueOf, nextBill, paymentsOf } from '@/store/money';
import { endWords, everyWords, nowDue, partsOf, repeatState } from '@/store/payplan';
import { useStore } from '@/store/useStore';
import { Ahead } from '../more/Ahead';
import type { ID, Invoice } from '@/types';
import { cx } from '@/utils';
import { downloadBill } from '../lib/paperPdf';
import { invoiceSheet } from '../lib/sheetOf';
import { cash, day, HOW, invoiceState, isLate, daysTo } from '../lib/words';
import { keep } from '../more/Open';
import { Box, Cents, Dots, Pill, Sure } from './parts';
import { CustomerBox, Happened, RecordTop, Two, useSentBy } from './Record';
import { openReader, useReaderName } from '../lib/reader';
import { ReaderWindow } from './Reader';
import { RefundWindow } from './RefundWindow';
import { Sheet } from './Sheet';

const since = (at: string) => { const n = -daysTo(at); return n < 1 ? 'today' : `${n} ${n === 1 ? 'day' : 'days'} ago`; };
/** The same bill once more, as a draft. */
export function copyInvoice(v: Invoice) { return useStore.getState().addInvoice({ contactId: v.contactId, name: v.name, items: withoutCoupon(v), note: v.note, plan: v.plan, tax: v.taxed ?? (v.tax ? undefined : null) }); }
/** It doesn't count any more. Asks first, and says why when it can't be. */
export function VoidInvoice({ invoice, onClose }: { invoice: Invoice; onClose: () => void }) {
  const voidIt = useStore((s) => s.voidInvoice), toast = useStore((s) => s.pushToast), came = cameIn(invoice) - paymentsOf(invoice).reduce((t, p) => t + (p.back?.amount ?? 0), 0);
  return <Sure title={`Void ${invoice.number}?`} yes={came > 0 ? 'OK' : 'Yes, void it'} onNo={onClose} onYes={() => { if (came <= 0) { voidIt(invoice.id); toast({ title: 'Voided', description: `${invoice.number}, ${invoice.name}`, variant: 'info' }); } onClose(); }}>{came > 0 ? `${cash(came)} came in on it. Refund that first, then it can be voided.` : `${invoice.name}, ${cash(invoice.total)}. The customer can't pay it any more. The number stays, so your books have no hole.`}</Sure>;
}

export function DeleteInvoice({ invoice, onDone, onNo }: { invoice: Invoice; onDone: () => void; onNo: () => void }) {
  const remove = useStore((s) => s.removeInvoice), toast = useStore((s) => s.pushToast);
  return <Sure title={`Delete ${invoice.number}?`} onNo={onNo} onYes={() => { remove(invoice.id); toast({ title: 'Deleted', description: `${invoice.number}, ${invoice.name}`, variant: 'info' }); onDone(); }}>{invoice.name}, {cash(invoice.total)}. {invoice.status === 'draft' ? 'It goes away for good.' : 'It goes away for good, also for the customer.'}</Sure>;
}

export interface RecordProps { id: ID; narrow: boolean; onBack: () => void; onOpen: (id: ID) => void; onEdit: () => void; onSend: () => void; onPhone: () => void }

export function InvoiceRecord({ id, narrow, onBack, onOpen, onEdit, onSend, onPay, onPhone }: RecordProps & { onPay: () => void }) {
  const hasReader = useReaderName() !== '', invoices = useStore((s) => s.invoices), v = invoices.find((x) => x.id === id), account = useStore((s) => s.account), contact = useStore((s) => s.contacts.find((c) => c.id === v?.contactId)), sentBy = useSentBy(id), billFields = useStore((s) => s.billFields), [gone, setGone] = useState(false), [ask, setAsk] = useState<'void' | 'refund'>(), update = useStore((s) => s.updateInvoice);
  if (!v) return null;
  const due = dueOf(v), came = cameIn(v), open = v.status !== 'paid' && !v.voidAt, plan = partsOf(v), waits = v.status === 'draft' && !!v.repeat?.from && +new Date(v.repeat.from) > Date.now(), sheet = invoiceSheet(v, contact, billFields), pays = paymentsOf(v), parts = v.part ? invoices.filter((x) => x.part?.of === v.part!.of).sort((a, b) => a.part!.no - b.part!.no) : [];
  return (
    <div data-tour="payments.invoiceDetail" className="min-h-full bg-surface-sunken">
      <RecordTop title={v.name ?? 'Invoice'} number={v.number} state={invoiceState(v)} onBack={onBack}>
        <Button variant="secondary" data-tour="payments.asCustomer" onClick={onPhone}><Smartphone size={16} />Open as customer</Button>
        {open && <Button variant="secondary" data-tour="payments.edit" onClick={onEdit}><Pencil size={15} />Edit</Button>}
        {open && waits && <Button data-tour="payments.startRepeat" onClick={() => update(id, { repeat: { ...v.repeat, set: v.repeat?.set ? undefined : true } })}>{v.repeat?.set ? <Ban size={15} /> : <CirclePlay size={15} />}{v.repeat?.set ? 'Don\'t start it' : 'Schedule'}</Button>}
        {open && !waits && <Button variant={v.status === 'draft' ? 'primary' : 'secondary'} data-tour="payments.send" onClick={onSend}>{v.status === 'draft' ? <Send size={15} /> : <Bell size={15} />}{v.status === 'draft' ? 'Send' : 'Remind'}</Button>}
        {open && <Button variant={v.status === 'draft' ? 'secondary' : 'primary'} data-tour="payments.recordPayment" onClick={onPay}><Banknote size={16} />Record a payment</Button>}
        {open && !waits && hasReader && <Button variant="secondary" data-tour="payments.takeCard" onClick={() => openReader(v)}><Nfc size={16} />Take a card with the reader</Button>}
        <Dots items={[open && !waits && !hasReader && { label: 'Take a card with a reader', icon: Nfc, onPress: () => openReader(v) }, { label: 'Download PDF', icon: Download, onPress: () => downloadBill(account, sheet) }, { label: 'Copy', icon: Copy, onPress: () => onOpen(copyInvoice(v).id) }, { label: 'Convert to Template', icon: LayoutTemplate, onPress: () => keep('invoice', id) }, pays.some((p) => p.amount > (p.back?.amount ?? 0)) && { label: 'Refund', icon: Undo2, onPress: () => setAsk('refund') }, open && v.status !== 'draft' && { label: 'Void', icon: Ban, bad: true, onPress: () => setAsk('void') }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(true) }]} />
      </RecordTop>
      <Two
        narrow={narrow}
        main={<Sheet live account={account} bill={sheet} />}
        side={<>
          <Box title="Payment" right={<Pill state={invoiceState(v)} />}>
            <p className="text-3xl font-semibold leading-9 text-ink" data-tour="payments.due"><Cents words={cash(open ? due : v.total)} /></p>
            <p data-paid={open ? undefined : ''} className={cx('mt-1 text-sm', isLate(v) ? 'font-medium text-bad' : 'text-ink-muted')}>{v.voidAt ? `Voided ${day(v.voidAt)}, nothing is owed` : open ? `${plan.length ? `${cash(nowDue(v))} of it ` : ''}${isLate(v) ? 'was due' : 'due'} ${day(v.dueAt)}`.replace(/^./, (x) => x.toUpperCase()) : `Paid ${day(v.paidAt ?? v.issuedAt)}`}{open && isLate(v) && <span data-ago>, {since(v.dueAt)}</span>}</p>
            {pays.length > 0 && <ul className="mt-4 divide-y divide-line border-t border-line">{pays.map((p) => <li key={p.id} className="flex justify-between gap-3 py-2.5 text-sm"><span className="text-ink-muted">{HOW[p.how]}, {day(p.at)}{(p.onFile || p.note) && <span className="block text-xs text-ink-gray">{p.onFile ? 'The card on file' : ''}{p.onFile && p.note ? ', ' : ''}{p.note}</span>}{p.receipt && <span className="block text-xs text-ink-gray">{p.receipt}</span>}{p.back && <span className="block text-xs text-ink-gray">{cash(p.back.amount)} went back, {day(p.back.at)}</span>}</span><span className="font-medium text-ink">{cash(p.amount)}</span></li>)}</ul>}
            {v.recurring && <p className="mt-3 border-t border-line pt-3 text-sm text-ink-muted">{((w, how) => how === 'over' ? `${w}, this was the last one` : how === 'off' ? `${w}, stopped ${day(v.stoppedAt ?? v.voidAt ?? v.issuedAt)}` : how === 'paused' ? `${w}, on hold since ${day(v.repeat!.pausedAt!)}` : how === 'draft' ? `${w}${waits ? `, from ${day(v.repeat!.from!)}. Press Schedule and it starts by itself` : ''}.` : how === 'scheduled' ? `${w}. The first one goes out ${day(nextBill(v))}.` : `${w}. The next one goes out ${day(nextBill(v))}.`)([everyWords(v), endWords(v)].filter(Boolean).join(', '), repeatState(v))}{v.repeat?.card && ' The card on file is charged by itself.'}</p>}
          </Box>
          {plan.length > 0 && (
            <Box title="Payment Schedule">
              <ul className="space-y-3" data-tour="payments.planList">{plan.map((x) => <li key={x.id} data-id={x.id} className="flex items-center gap-3 text-sm"><CalendarClock size={17} className={cx('shrink-0', x.state === 'paid' ? 'text-good' : 'text-ink-gray')} /><span className="min-w-0 flex-1"><span className="block truncate font-medium text-ink">{x.name}</span><span className="block text-ink-muted">{cash(x.amount)}, {day(x.dueAt)}</span></span><Pill state={x.state === 'paid' ? { text: 'Paid', tone: 'green' } : x.state === 'late' ? { text: 'Overdue', tone: 'red' } : x.paid > 0 ? { text: `${cash(x.open)} open`, tone: 'orange' } : x.state === 'later' ? { text: 'Later', tone: 'gray' } : { text: 'Next', tone: 'blue' }} /></li>)}</ul>
              <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm"><div className="flex justify-between"><dt className="text-ink-gray">Paid</dt><dd>{cash(came)}</dd></div><div className="flex justify-between"><dt className="text-ink-gray">Still open</dt><dd>{cash(due)}</dd></div></dl>
            </Box>
          )}
          {parts.length > 1 && (
            <Box title="One price, several invoices">
              <ul className="-mx-2 space-y-0.5" data-tour="payments.partList">{parts.map((p) => <li key={p.id}><button type="button" data-id={p.id} onClick={() => onOpen(p.id)} className={cx('flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-sm hover:bg-surface-sunken', p.id === v.id && 'bg-brand-soft')}><span className="min-w-0 flex-1"><span className="block truncate font-medium text-ink">{p.part?.label ? p.part.label[0].toUpperCase() + p.part.label.slice(1) : `Part ${p.part!.no}`}</span><span className="block text-ink-muted">{cash(p.total)}</span></span><Pill state={invoiceState(p)} /></button></li>)}</ul>
              <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm"><div className="flex justify-between"><dt className="text-ink-gray">Together</dt><dd className="font-medium">{cash(parts.reduce((t, p) => t + p.total, 0))}</dd></div><div className="flex justify-between"><dt className="text-ink-gray">Paid</dt><dd>{cash(parts.reduce((t, p) => t + cameIn(p), 0))}</dd></div><div className="flex justify-between"><dt className="text-ink-gray">Still open</dt><dd>{cash(parts.reduce((t, p) => t + dueOf(p), 0))}</dd></div></dl>
            </Box>
          )}
          {open && <Off invoice={v} />}
          <Ahead id={id} />
          <Own on="invoices" id={id} />
          <Happened list={[
            { at: v.issuedAt, words: v.link ? 'Bought over a payment link' : 'Made', icon: CirclePlus }, { at: v.sentAt, words: `Sent${sentBy(v.sentAt)}`, icon: Send }, { at: v.seenAt, words: 'Customer opened it', icon: Eye },
            ...(v.reminders ?? []).map((at) => ({ at, words: `Reminder sent${sentBy(at)}`, icon: Bell })), ...pays.flatMap((p) => (p.back ? [{ at: p.back.at, words: `${cash(p.back.amount)} went back to the customer`, icon: Undo2 }] : [])), ...pays.map((p) => ({ at: p.at, words: `${cash(p.amount)} paid by ${HOW[p.how].toLowerCase()}`, icon: Banknote, good: true })), { at: v.stoppedAt, words: v.repeat?.over ? 'The last one, it ends here' : 'Stopped repeating', icon: CirclePlus }, { at: v.repeat?.pausedAt, words: 'On hold', icon: CirclePlus }, { at: v.voidAt, words: 'Voided', icon: Ban }, { at: v.fail?.at, words: 'The card didn\'t go through', icon: CreditCard }, ...(v.fail?.tries ?? []).map((at, i, l) => ({ at, words: v.fail!.over === 'paid' && i === l.length - 1 ? 'The card was tried again, it went through' : 'The card was tried again, it didn\'t go through', icon: CreditCard })),
          ]} />
          <CustomerBox id={v.contactId} />
        </>}
      />
      <ReaderWindow id={v.id} />
      {gone && <DeleteInvoice invoice={v} onNo={() => setGone(false)} onDone={onBack} />}
      {ask === 'void' && <VoidInvoice invoice={v} onClose={() => setAsk(undefined)} />}{ask === 'refund' && <RefundWindow invoice={v.id} onClose={() => setAsk(undefined)} />}
    </div>
  );
}

/** What makes an open one smaller: a coupon, or a gift card this customer still has. */
function Off({ invoice: v }: { invoice: Invoice }) {
  const all = useStore((s) => s.coupons), cards = useStore((s) => s.giftCards), invoices = useStore((s) => s.invoices), take = useStore((s) => s.takeCoupon), drop = useStore((s) => s.dropCoupon), pay = useStore((s) => s.payWithGift), toast = useStore((s) => s.pushToast), mine = cards.filter((g) => g.contactId === v.contactId && giftState(g) === 'active'), coupons = all.filter((c) => couponState(c, invoices) === 'active'), on = all.find((c) => c.id === v.coupon), say = (no: string | undefined, title: string, description: string) => toast(no ? { title: no, variant: 'info' } : { title, description, variant: 'success' });
  if (!mine.length && !coupons.length && !v.coupon) return null;
  return (
    <Box title="Coupons and gift cards" off>
      <div className="space-y-3" data-tour="payments.off">
        {v.coupon ? <div className="flex items-center gap-2.5 rounded-lg bg-surface-sunken px-3 py-2 text-sm"><TicketPercent size={17} className="shrink-0 text-good" /><span className="min-w-0 flex-1 truncate text-ink">{on ? `${on.code}, ${offWords(on)} off` : 'A coupon'}</span><button type="button" aria-label="Take the coupon off" onClick={() => drop(v.id)} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-line"><X size={16} /></button></div>
          : coupons.length > 0 && <label className="block"><span className="sr-only">Add a coupon</span><select value="" data-tour="payments.addCoupon" onChange={(e) => { const c = coupons.find((x) => x.id === e.target.value); if (c) say(take(v.id, c.code), 'Coupon added', `${c.code}, ${offWords(c)} off`); }} className="h-9 w-full rounded-md border border-line-strong bg-surface px-2.5 text-sm font-semibold text-ink-strong shadow-xs"><option value="">Add a coupon</option>{coupons.map((c) => <option key={c.id} value={c.id}>{c.code}, {offWords(c)} off</option>)}</select></label>}
        {mine.map((g) => <div key={g.id} data-id={g.id} className="flex items-center gap-2.5 text-sm"><Gift size={17} className="shrink-0 text-ink-muted" /><span className="min-w-0 flex-1 text-ink">{g.code}<span className="block text-xs text-ink-gray">{cash(giftLeft(g))} left</span></span><Button size="sm" variant="secondary" data-tour="payments.payGift" onClick={() => { const n = Math.min(giftLeft(g), dueOf(v)); say(pay(g.code, v.id), 'Paid with the gift card', `${v.number}, ${cash(n)}`); }}>Use it</Button></div>)}
      </div>
    </Box>
  );
}
