import { useState } from 'react';
import { CirclePlus, Copy, Download, Eye, Hammer, LayoutTemplate, Pencil, Receipt, Send, Smartphone, SplitSquareHorizontal, ThumbsDown, ThumbsUp, Trash2 } from 'lucide-react';
import { Own } from '@/parts/Own';
import { Button } from '@/components/ui/primitives';
import { useGo } from '@/components/shell/useGo';
import { useStore } from '@/store/useStore';
import { depositOn } from '@/store/money';
import type { Estimate, ID } from '@/types';
import { downloadBill } from '../lib/paperPdf';
import { estimateSheet } from '../lib/sheetOf';
import { cash, day, estimateState } from '../lib/words';
import type { RecordProps } from './InvoiceRecord';
import { keep } from '../more/Open';
import { Box, Dots, Pill, Sure } from './parts';
import { CustomerBox, Happened, RecordTop, Two, useSentBy } from './Record';
import { Sheet } from './Sheet';

export function copyEstimate(e: Estimate) { return useStore.getState().addEstimate({ contactId: e.contactId, name: e.name, items: e.lineItems, note: e.note, plan: e.plan, tax: e.taxed ?? (e.tax ? undefined : null) }); }
export function DeleteEstimate({ estimate, onDone, onNo }: { estimate: Estimate; onDone: () => void; onNo: () => void }) {
  const remove = useStore((s) => s.removeEstimate), toast = useStore((s) => s.pushToast);
  return <Sure title={`Delete ${estimate.number}?`} onNo={onNo} onYes={() => { remove(estimate.id); toast({ title: 'Deleted', description: `${estimate.number}, ${estimate.name}`, variant: 'info' }); onDone(); }}>{estimate.name}, {cash(estimate.total)}. It goes away for good.</Sure>;
}

export function EstimateRecord({ id, narrow, onBack, onOpen, onEdit, onSend, onPhone, onInvoice, onParts }: RecordProps & { /** opens the invoice it became */ onInvoice: (id: ID) => void; onParts: () => void }) {
  const e = useStore((s) => s.estimates.find((x) => x.id === id)), account = useStore((s) => s.account), contact = useStore((s) => s.contacts.find((c) => c.id === e?.contactId)), bill = useStore((s) => s.invoices.find((v) => v.id === e?.invoiceId)), answer = useStore((s) => s.answerEstimate), toInvoice = useStore((s) => s.invoiceFromEstimate), sentBy = useSentBy(id), billFields = useStore((s) => s.billFields), dep = useStore((s) => depositOn(s.invoices, id)), go = useGo(), toJob = () => { const j = useStore.getState().jobFromEstimate(id); if (j) go('/field-services/jobs', ['job', j.id]); }, [gone, setGone] = useState(false);
  if (!e) return null;
  const open = e.status === 'draft' || e.status === 'sent', yes = e.status === 'accepted', make = () => { const v = toInvoice(e.id); if (v) onInvoice(v.id); };
  return (
    <div data-tour="payments.estimateDetail" className="min-h-full bg-surface-sunken">
      <RecordTop title={e.name} number={e.number} state={estimateState(e)} onBack={onBack}>
        <Button variant="secondary" data-tour="payments.asCustomer" onClick={onPhone}><Smartphone size={16} />Open as customer</Button>
        {open && <Button variant="secondary" data-tour="payments.edit" onClick={onEdit}><Pencil size={15} />Edit</Button>}
        {open && <Button data-tour="payments.send" onClick={onSend}><Send size={15} />{e.status === 'draft' ? 'Send' : 'Send again'}</Button>}
        {yes && <Button variant="secondary" data-tour="payments.toParts" onClick={onParts}><SplitSquareHorizontal size={16} />In several payments</Button>}
        {(yes || e.status === 'invoiced') && <Button variant="secondary" data-tour="payments.toJob" onClick={toJob}><Hammer size={16} />{e.jobId ? 'Open the job' : 'Convert to job'}</Button>}
        {yes && <Button data-tour="payments.toInvoice" onClick={make}><Receipt size={16} />Make the invoice</Button>}
        {bill && <Button variant="secondary" data-tour="payments.openInvoice" onClick={() => onInvoice(bill.id)}><Receipt size={16} />Open {bill.number}</Button>}
        <Dots items={[{ label: 'Download PDF', icon: Download, onPress: () => downloadBill(account, estimateSheet(e, contact, billFields)) }, open && { label: 'Make the invoice now', icon: Receipt, onPress: make }, { label: 'Copy', icon: Copy, onPress: () => onOpen(copyEstimate(e).id) }, { label: 'Convert to Template', icon: LayoutTemplate, onPress: () => keep('estimate', id) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(true) }]} />
      </RecordTop>
      <Two
        narrow={narrow}
        main={<Sheet live account={account} bill={estimateSheet(e, contact, billFields)} />}
        side={<>
          <Box title="Answer" right={<Pill state={estimateState(e)} />}>
            <p className="text-3xl font-semibold leading-9 text-ink">{cash(e.total)}</p>
            <p className="mt-1 text-sm text-ink-muted">{e.acceptedAt ? `The customer said yes ${day(e.acceptedAt)}` : e.declinedAt || e.status === 'declined' ? `The customer said no${e.declinedAt ? ` ${day(e.declinedAt)}` : ''}` : `Good until ${day(e.validUntil)}`}</p>
            {open && <><p className="mt-4 border-t border-line pt-4 text-sm text-ink-muted">Told you by phone or in person?</p><div className="mt-2.5 flex gap-2"><Button variant="secondary" className="flex-1" data-tour="payments.saidYes" onClick={() => answer(e.id, true)}><ThumbsUp size={15} />Yes</Button><Button variant="secondary" className="flex-1" data-tour="payments.saidNo" onClick={() => answer(e.id, false)}><ThumbsDown size={15} />No</Button></div></>}
          </Box>
          <Own on="estimates" id={id} />
          <Happened list={[{ at: e.issuedAt, words: 'Made', icon: CirclePlus }, { at: e.sentAt, words: `Sent${sentBy(e.sentAt)}`, icon: Send }, { at: e.seenAt, words: 'Customer opened it', icon: Eye }, { at: e.acceptedAt, words: 'Customer said yes', icon: ThumbsUp, good: true }, { at: e.declinedAt, words: 'Customer said no', icon: ThumbsDown }, { at: dep?.issuedAt, words: `Deposit asked for, ${dep?.number}`, icon: Receipt }, { at: bill?.issuedAt, words: `Became ${bill?.number}`, icon: Receipt, good: true }]} />
          <CustomerBox id={e.contactId} />
        </>}
      />
      {gone && <DeleteEstimate estimate={e} onNo={() => setGone(false)} onDone={onBack} />}
    </div>
  );
}
