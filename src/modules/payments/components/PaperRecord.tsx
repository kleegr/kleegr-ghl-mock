import { useState } from 'react';
import { Archive, ArchiveRestore, CalendarX2, CheckCircle2, Copy, Download, History, LayoutTemplate, Pencil, Receipt, Send, Smartphone, Trash2 } from 'lucide-react';
import { Own } from '@/parts/Own';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID, Paper } from '@/types';
import { cash, day, nameOf, paperOver, paperState } from '../lib/words';
import { ExpiryWindow, savePaper } from './Expiry';
import type { RecordProps } from './InvoiceRecord';
import { keep, paperEvents, PaperHistory } from '../more/Open';
import { Box, Dots, Pill, Sure } from './parts';
import { PaperSheet } from './PaperSheet';
import { CustomerBox, Happened, RecordTop, Two, useSentBy } from './Record';

export function copyPaper(d: Paper) { return useStore.getState().addPaper({ contactId: d.contactId, title: d.title, body: d.body, value: d.value, pieces: d.pieces?.map((x) => ({ ...x, answer: undefined })), more: d.more, order: d.order, pay: d.pay, mail: d.mail, look: d.look, values: d.values }); }
/** Away from the list, and back to where it was. */
export const archive = (d: Paper) => useStore.getState().updatePaper(d.id, { status: d.status !== 'archived' ? 'archived' : d.signedAt ? 'completed' : d.sentAt ? 'waiting' : 'draft' });
export function DeletePaper({ paper, onDone, onNo }: { paper: Paper; onDone: () => void; onNo: () => void }) {
  const remove = useStore((s) => s.removePaper), toast = useStore((s) => s.pushToast);
  return <Sure title="Delete this document?" onNo={onNo} onYes={() => { remove(paper.id); toast({ title: 'Deleted', description: paper.title, variant: 'info' }); onDone(); }}>"{paper.title}" goes away for good{paper.signedAt ? ', and the signature with it' : ''}.</Sure>;
}

export function PaperRecord({ id, narrow, onBack, onOpen, onEdit, onSend, onPhone, onInvoice, onBill }: RecordProps & { onInvoice: () => void; /** opens the one that's made already */ onBill: (id: ID) => void }) {
  const d = useStore((s) => s.papers.find((x) => x.id === id)), account = useStore((s) => s.account), contacts = useStore((s) => s.contacts), sentBy = useSentBy(id), [gone, setGone] = useState(false), [story, setStory] = useState(false), [ends, setEnds] = useState(false), bill = useStore((s) => s.invoices.find((v) => v.id === d?.invoiceId)), done = useStore((s) => s.paperDone);
  if (!d) return null;
  const name = nameOf(contacts, d.contactId), open = !d.signedAt && d.status !== 'archived';
  return (
    <div data-tour="payments.documentEditor" className="min-h-full bg-surface-sunken">
      <RecordTop title={d.title} state={paperState(d)} onBack={onBack}>
        <Button variant="secondary" data-tour="payments.asCustomer" onClick={onPhone}><Smartphone size={16} />Open as customer</Button>
        {open && <Button variant="secondary" data-tour="payments.edit" onClick={onEdit}><Pencil size={15} />Edit</Button>}
        {open && <Button variant={d.status === 'draft' ? 'primary' : 'secondary'} data-tour="payments.send" onClick={onSend}><Send size={15} />{d.status === 'draft' ? 'Send' : 'Send again'}</Button>}
        {bill ? <Button variant="secondary" data-tour="payments.openInvoice" onClick={() => onBill(bill.id)}><Receipt size={16} />Open {bill.number}</Button> : d.signedAt && !!d.value && <Button data-tour="payments.paperInvoice" onClick={onInvoice}><Receipt size={16} />Make the invoice</Button>}
        <Dots items={[{ label: 'View History', icon: History, onPress: () => setStory(true) }, { label: 'Download PDF', icon: Download, onPress: () => savePaper(d) }, !d.signedAt && d.status !== 'archived' && { label: d.until ? 'Change Expiry' : 'Add Expiry', icon: CalendarX2, onPress: () => setEnds(true) }, d.status !== 'completed' && d.status !== 'archived' && { label: 'Mark as Completed', icon: CheckCircle2, onPress: () => done(id) }, { label: 'Convert to Template', icon: LayoutTemplate, onPress: () => keep('paper', id) }, { label: 'Copy', icon: Copy, onPress: () => onOpen(copyPaper(d).id) }, { label: d.status === 'archived' ? 'Take out of the archive' : 'Archive', icon: d.status === 'archived' ? ArchiveRestore : Archive, onPress: () => archive(d) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(true) }]} />
      </RecordTop>
      <Two
        narrow={narrow}
        main={<PaperSheet account={account} paper={d} customer={name} />}
        side={<>
          <Box title="Signature" right={<Pill state={paperState(d)} />}><p className="text-sm text-ink-muted">{d.byHand && d.signedAt ? `Marked as completed ${day(d.signedAt)}.` : d.signedAt ? `${d.signedName ?? name} signed ${day(d.signedAt)}${d.open ? ' over the link' : ''}.` : paperOver(d) ? `It expired ${day(d.until!)}. ${name} can't sign it any more.` : d.sentAt ? `Waiting for ${name} since ${day(d.sentAt)}.${d.until ? ` It ends ${day(d.until)}.` : ''}` : `${name} signs on the phone, with the finger.`}</p>{!!d.value && <p className="mt-3 flex justify-between border-t border-line pt-3 text-sm"><span className="text-ink-gray">Value</span><span className="font-medium text-ink">{cash(d.value)}</span></p>}</Box>
          <Own on="papers" id={id} />
          <Happened list={paperEvents(d, name, sentBy)} />
          <CustomerBox id={d.contactId} />
        </>}
      />
      {ends && <ExpiryWindow paper={d} onClose={() => setEnds(false)} />}
      {story && <PaperHistory paper={d} onClose={() => setStory(false)} />}
      {gone && <DeletePaper paper={d} onNo={() => setGone(false)} onDone={onBack} />}
    </div>
  );
}
