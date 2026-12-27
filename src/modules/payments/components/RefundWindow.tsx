/** Money goes back: all of a payment or a part of it, why, and whether the customer hears of it. */
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { paymentsOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cash, day, HOW, nameOf } from '../lib/words';
import { AREA, FIELD, Label } from './parts';

export const WHY = ['Requested by the customer', 'Paid twice', 'Not a payment we know', 'Something else'];
export function RefundWindow({ invoice, payment, onClose }: { invoice: ID; payment?: ID; onClose: () => void }) {
  const v = useStore((s) => s.invoices.find((x) => x.id === invoice)), contacts = useStore((s) => s.contacts), refund = useStore((s) => s.refundInvoice), toast = useStore((s) => s.pushToast), l = v ? paymentsOf(v).filter((p) => !payment || p.id === payment) : [], can = Math.round(l.reduce((t, p) => t + p.amount - (p.back?.amount ?? 0), 0) * 100) / 100;
  const [amount, setAmount] = useState(String(can)), [why, setWhy] = useState(WHY[0]), [note, setNote] = useState(''), c = contacts.find((x) => x.id === v?.contactId), [tell, setTell] = useState(!c?.dnd), n = Number(amount), good = n > 0 && n <= can + 0.001; if (!v) return null; const name = nameOf(contacts, v.contactId), p = l.length === 1 ? l[0] : undefined;
  const go = () => { const back = refund(v.id, { amount: n, why: note.trim() || why, tell, payment }); if (back) toast({ title: 'Refunded', description: `${name}, ${cash(back)}`, variant: 'success' }); onClose(); };
  return (
    <Modal open onClose={onClose} title="Refund" size="sm" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button variant="danger" size="lg" data-tour="payments.refundNow" disabled={!good} onClick={go}>Refund {good ? cash(n) : ''}</Button></>}>
      <div className="space-y-4" data-tour="payments.refund">
        <p className="text-sm text-ink-muted">{name}, {v.number}. {p ? `${cash(p.amount)} by ${HOW[p.how].toLowerCase()}, ${day(p.at)}` : `${cash(can)} came in`}{p?.back ? `, ${cash(p.back.amount)} of it went back already` : ''}.</p>
        <Label text="Amount" hint={good ? (n < can ? `${cash(can - n)} stays with you.` : 'All of it goes back.') : `Between $0.01 and ${cash(can)}.`}><input type="number" min="0.01" max={can} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={FIELD} /></Label>
        <Label text="Reason"><select value={why} onChange={(e) => setWhy(e.target.value)} className={FIELD}>{WHY.map((w) => <option key={w}>{w}</option>)}</select></Label>
        <Label text="Note"><textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Only your team sees this" className={AREA} /></Label>
        {!c?.dnd && <label className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" aria-label="Tell the customer" checked={tell} onChange={() => setTell(!tell)} />Tell the customer</label>}
      </div>
    </Modal>
  );
}
