/** Money that came in by hand: how, and how much of it. */
import { useState } from 'react';
import { Banknote, CreditCard, Landmark, ScrollText } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID, Payment } from '@/types';
import { cash, nameOf } from '../lib/words';
import { Choice, FIELD, Label } from './parts';

const BY = [{ id: 'cash', label: 'Cash', icon: Banknote }, { id: 'check', label: 'Check', icon: ScrollText }, { id: 'card', label: 'Card', icon: CreditCard }, { id: 'bank', label: 'Bank transfer', icon: Landmark }] as const;

export function PayWindow({ id, onClose }: { id: ID; onClose: () => void }) {
  const v = useStore((s) => s.invoices.find((x) => x.id === id)), contacts = useStore((s) => s.contacts), pay = useStore((s) => s.payInvoice), toast = useStore((s) => s.pushToast), due = v ? dueOf(v) : 0;
  const [by, setBy] = useState<Payment['how']>('check'), [amount, setAmount] = useState(String(due));
  if (!v) return null;
  const n = Number(amount), good = n > 0 && n <= due + 0.001, left = Math.round((due - n) * 100) / 100;
  return (
    <Modal open onClose={onClose} title="Record a payment" size="sm" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" data-tour="payments.payNow" disabled={!good} onClick={() => { pay(id, by, n); toast({ title: left > 0 ? 'Payment recorded' : 'Paid', description: `${nameOf(contacts, v.contactId)}, ${cash(n)}${left > 0 ? `, ${cash(left)} still open` : ''}`, variant: 'success' }); onClose(); }}>Record payment</Button></>}>
      <div className="space-y-5">
        <p className="text-sm text-ink-muted">{v.number}, {nameOf(contacts, v.contactId)}. Open: <span className="font-semibold text-ink">{cash(due)}</span></p>
        <div><p className="mb-1.5 text-sm font-medium text-ink">Paid by</p><Choice label="Paid by" options={[...BY]} value={by} onChange={setBy} /></div>
        <Label text="Amount" hint={!good ? `Between $0.01 and ${cash(due)}.` : left > 0 ? `${cash(left)} stays open.` : 'That\'s all of it.'}><input type="number" min="0.01" max={due} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={FIELD} /></Label>
      </div>
    </Modal>
  );
}
