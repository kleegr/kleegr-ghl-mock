import { useState } from 'react';
import { Archive, ArchiveRestore, CirclePlus, Copy, Eye, Pencil, PenLine, Receipt, Send, Smartphone, Trash2 } from 'lucide-react';
import { Own } from '@/parts/Own';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID, Paper } from '@/types';
import { cash, day, nameOf, paperState } from '../lib/words';
import type { RecordProps } from './InvoiceRecord';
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

export function PaperRecord({ id, narrow, onBack, onOpen, onEdit, onSend, onPhone, onInvoice }: RecordProps & { onInvoice: () => void }) {
  const d = useStore((s) => s.papers.find((x) => x.id === id)), account = useStore((s) => s.account), contacts = useStore((s) => s.contacts), sentBy = useSentBy(id), [gone, setGone] = useState(false);
  if (!d) return null;
  const name = nameOf(contacts, d.contactId), open = !d.signedAt && d.status !== 'archived';
  return (
    <div data-tour="payments.documentEditor" className="min-h-full bg-surface-sunken">
      <RecordTop title={d.title} state={paperState(d)} onBack={onBack}>
        <Button variant="secondary" data-tour="payments.asCustomer" onClick={onPhone}><Smartphone size={16} />Open as customer</Button>
        {open && <Button variant="secondary" data-tour="payments.edit" onClick={onEdit}><Pencil size={15} />Edit</Button>}
        {open && <Button variant={d.status === 'draft' ? 'primary' : 'secondary'} data-tour="payments.send" onClick={onSend}><Send size={15} />{d.status === 'draft' ? 'Send' : 'Send again'}</Button>}
        {d.signedAt && !!d.value && <Button data-tour="payments.paperInvoice" onClick={onInvoice}><Receipt size={16} />Make the invoice</Button>}
        <Dots items={[{ label: 'Copy', icon: Copy, onPress: () => onOpen(copyPaper(d).id) }, { label: d.status === 'archived' ? 'Take out of the archive' : 'Archive', icon: d.status === 'archived' ? ArchiveRestore : Archive, onPress: () => archive(d) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => setGone(true) }]} />
      </RecordTop>
      <Two
        narrow={narrow}
        main={<PaperSheet account={account} paper={d} customer={name} />}
        side={<>
          <Box title="Signature" right={<Pill state={paperState(d)} />}><p className="text-sm text-ink-muted">{d.signedAt ? `${d.signedName ?? name} signed ${day(d.signedAt)}.` : d.sentAt ? `Waiting for ${name} since ${day(d.sentAt)}.` : `${name} signs on the phone, with the finger.`}</p>{!!d.value && <p className="mt-3 flex justify-between border-t border-line pt-3 text-sm"><span className="text-ink-gray">Value</span><span className="font-medium text-ink">{cash(d.value)}</span></p>}</Box>
          <Own on="papers" id={id} />
          <Happened list={[{ at: d.createdAt, words: 'Made', icon: CirclePlus }, { at: d.sentAt, words: `Sent${sentBy(d.sentAt)}`, icon: Send }, { at: d.seenAt, words: 'Customer opened it', icon: Eye }, { at: d.signedAt, words: `Signed by ${d.signedName ?? name}`, icon: PenLine, good: true }]} />
          <CustomerBox id={d.contactId} />
        </>}
      />
      {gone && <DeletePaper paper={d} onNo={() => setGone(false)} onDone={onBack} />}
    </div>
  );
}
