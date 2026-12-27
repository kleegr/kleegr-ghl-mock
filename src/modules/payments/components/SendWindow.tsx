/** Sends an invoice, an estimate or a paper: how, and the words that go along. */
import { useState } from 'react';
import { Mail, MessageCircle, MessageSquare } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { estimateWords, invoiceWords, paperWords, type SendBy } from '@/store/money';
import { nowDue } from '@/store/payplan';
import { billVars, fillIn } from '@/store/moneyDeep';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cash, nameOf } from '../lib/words';
import { AREA, Choice, Label } from './parts';

export type BillKind = 'invoice' | 'estimate' | 'paper';
const BY = [{ id: 'sms', label: 'Text', icon: MessageSquare }, { id: 'email', label: 'Email', icon: Mail }, { id: 'whatsapp', label: 'WhatsApp', icon: MessageCircle }] as const;

export function SendWindow({ kind, id, onClose }: { kind: BillKind; id: ID; onClose: () => void }) {
  const s = useStore.getState(), v = s.invoices.find((x) => x.id === id), e = s.estimates.find((x) => x.id === id), d = s.papers.find((x) => x.id === id), one = v ?? e ?? d, c = s.contacts.find((x) => x.id === one?.contactId);
  const toast = useStore((x) => x.pushToast), again = one && one.status !== 'draft', chat = s.conversations.find((x) => x.contactId === c?.id)?.channel, [by, setBy] = useState<SendBy>(chat === 'email' || chat === 'whatsapp' ? chat : 'sms'), [words, setWords] = useState(() => { const b = s.commerce.bills, own = v?.status === 'draft' ? b.invoice : e ? b.estimate : ''; return own.trim() && one ? fillIn(own, billVars(c, (v ?? e)!, s.account), s) : (v ? invoiceWords(c, v) : e ? estimateWords(c, e) : d ? paperWords(c, d) : ''); });
  if (!one || !c) return null;
  const name = nameOf(s.contacts, c.id), where = by === 'email' ? c.email : c.phone, press = v ? `View and pay ${cash(nowDue(v))}` : e ? 'View and answer' : 'Read and sign';
  const send = () => {
    const o = { channel: by, words: words.trim() || undefined }; if (v) s.sendInvoice(id, o); else if (e) s.sendEstimate(id, o); else s.sendPaper(id, o);
    toast({ title: again && v ? 'Reminder sent' : 'Sent', description: `${v?.number ?? e?.number ?? d?.title} to ${name}`, variant: 'success' }); onClose();
  };
  return (
    <Modal open onClose={onClose} title={again && kind === 'invoice' ? `Remind ${name}` : `Send to ${name}`} footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" data-tour="payments.sendNow" disabled={c.dnd || !where || !words.trim()} onClick={send}>Send</Button></>}>
      <div className="space-y-5">
        <div><p className="mb-1.5 text-sm font-medium text-ink">How</p><Choice label="How to send it" options={[...BY]} value={by} onChange={setBy} /><p className="mt-2 text-sm text-ink-muted">{where ? `To ${where}` : `There's no ${by === 'email' ? 'email address' : 'phone number'} for ${name}.`}</p></div>
        {c.dnd && <p className="rounded-lg bg-warn-soft px-3 py-2.5 text-sm text-warn">{name} asked not to get messages.</p>}
        <Label text="Message"><textarea rows={4} value={words} onChange={(x) => setWords(x.target.value)} className={AREA} data-tour="payments.sendWords" /></Label>
        <p className="text-sm text-ink-muted">Under it stands a button: <span className="ml-1 inline-block rounded-md bg-brand-soft px-2.5 py-1 font-medium text-brand-link">{press}</span></p>
      </div>
    </Modal>
  );
}
