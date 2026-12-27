/** Money that came in by hand: how, and how much of it. */
import { useState } from 'react';
import { Banknote, CreditCard, Gift, Landmark, ScrollText } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { giftLeft, giftState, readCode } from '@/store/commerce';
import { dueOf } from '@/store/money';
import { cardOnFile, nowDue } from '@/store/payplan';
import { useStore } from '@/store/useStore';
import type { ID, Payment } from '@/types';
import { byHand, cardsOn } from '../lib/billing';
import { cash, fieldDay, nameOf } from '../lib/words';
import { Choice, FIELD, Label } from './parts';

const BY = [{ id: 'cash', label: 'Cash', icon: Banknote }, { id: 'check', label: 'Check', icon: ScrollText }, { id: 'card', label: 'Card', icon: CreditCard }, { id: 'bank', label: 'Bank transfer', icon: Landmark }, { id: 'gift', label: 'Gift card', icon: Gift }] as const;

export function PayWindow({ id, onClose }: { id: ID; onClose: () => void }) {
  const v = useStore((s) => s.invoices.find((x) => x.id === id)), file = useStore((s) => cardOnFile(s.invoices, s.invoices.find((x) => x.id === id)?.contactId)?.last), contacts = useStore((s) => s.contacts), pay = useStore((s) => s.payInvoice), toast = useStore((s) => s.pushToast), due = v ? dueOf(v) : 0, account = useStore((s) => s.account), cards = useStore((s) => s.giftCards), withGift = useStore((s) => s.payWithGift), live = cards.filter((g) => giftState(g) === 'active'), hand = byHand(account), ways = BY.filter((b) => (b.id === 'gift' ? live.length > 0 : b.id === 'card' ? cardsOn(account) || !hand.length : hand.includes(b.id)));
  const [by, setBy] = useState<Payment['how']>(ways.some((w) => w.id === 'check') ? 'check' : ways[0].id), [amount, setAmount] = useState(String(v ? nowDue(v) : due)), [note, setNote] = useState(''), [on, setOn] = useState(fieldDay(Date.now())), [charge, setCharge] = useState(true), [code, setCode] = useState(() => live.find((g) => g.contactId === v?.contactId)?.code ?? '');
  if (!v) return null;
  const r = by === 'gift' && code.trim() ? readCode(useStore.getState(), code, []) : undefined, card = r && 'gift' in r ? r : undefined, most = by === 'gift' ? Math.min(due, card?.left ?? 0) : due, n = Number(amount), good = n > 0 && n <= most + 0.001, left = Math.round((due - n) * 100) / 100;
  return (
    <Modal open onClose={onClose} title="Record a payment" size="sm" footer={<><Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" data-tour="payments.payNow" disabled={!good} onClick={() => { if (card) withGift(card.gift.code, id, n); else pay(id, by, n, undefined, { note, onFile: by === 'card' && !!file && charge ? true : undefined, ...(on !== fieldDay(Date.now()) ? { at: new Date(`${on}T12:00:00`).toISOString() } : {}) }); toast({ title: left > 0 ? 'Payment recorded' : 'Paid', description: `${nameOf(contacts, v.contactId)}, ${cash(n)}${left > 0 ? `, ${cash(left)} still open` : ''}`, variant: 'success' }); onClose(); }}>{by === 'card' && file && charge ? `Charge ${cash(n || 0)}` : 'Record payment'}</Button></>}>
      <div className="space-y-5">
        <p className="text-sm text-ink-muted">{v.number}, {nameOf(contacts, v.contactId)}. Open: <span className="font-semibold text-ink">{cash(due)}</span></p>
        <div><p className="mb-1.5 text-sm font-medium text-ink">Paid by</p><Choice label="Paid by" options={ways} value={by} onChange={(x) => { setBy(x); const g = x === 'gift' ? live.find((y) => y.code === code) : undefined; setAmount(String(g ? Math.min(due, giftLeft(g)) : nowDue(v))); }} /></div>
        {by === 'card' && file && <div className="space-y-2" data-tour="payments.onFile">{([[true, `Charge the card on file, ending in ${file}`], [false, 'It was taken somewhere else, only write it down']] as const).map(([k, l]) => <label key={l} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="radio" name="kl-charge" checked={charge === k} onChange={() => setCharge(k)} className="h-4 w-4 accent-[#155eef]" />{l}</label>)}</div>}
        {by === 'gift' && <Label text="Code on the gift card" hint={r && 'why' in r ? r.why : card ? `${cash(card.left)} is on it.` : 'Like GC-4K7M-P3XA'}><input value={code} onChange={(e) => { setCode(e.target.value); const g = readCode(useStore.getState(), e.target.value, []); if ('gift' in g) setAmount(String(Math.min(due, g.left))); }} className={FIELD} /></Label>}
        <Label text="Amount" hint={!good ? (most > 0 ? `Between $0.01 and ${cash(most)}.` : 'Type in a code first.') : left > 0 ? `${cash(left)} stays open.` : 'That\'s all of it.'}><input type="number" min="0.01" max={due} step="0.01" value={amount} onChange={(e) => setAmount(e.target.value)} className={FIELD} /></Label>
        <div className="grid grid-cols-2 gap-4"><Label text="Payment date"><input type="date" max={fieldDay(Date.now())} value={on} onChange={(e) => e.target.value && setOn(e.target.value)} className={FIELD} /></Label><Label text={by === 'check' ? 'Check number' : 'Note'}><input value={note} onChange={(e) => setNote(e.target.value)} placeholder={by === 'check' ? '1042' : 'Only your team sees it'} className={FIELD} /></Label></div>
      </div>
    </Modal>
  );
}
