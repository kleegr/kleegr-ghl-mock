/** Add Subscription: who, for what, how often, from when, and how it's paid. The first one goes out right away, or on the day it starts. */
import { useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { cardOnFile, SETUP } from '@/store/payplan';
import { useStore } from '@/store/useStore';
import type { ID, Invoice, Repeat } from '@/types';
import { cardsOn } from '../lib/billing';
import { cash, EVERY, fieldDay, fromField, nameOf } from '../lib/words';
import { CustomerField } from './CustomerField';
import { FIELD, Label } from './parts';

export function SubscriptionWindow({ onClose, onMade }: { onClose: () => void; onMade: (id: ID) => void }) {
  const s = useStore(), monthly = s.products.filter((p) => p.type === 'recurring'), rest = s.products.filter((p) => p.type !== 'recurring' && p.price > 0), [who, setWho] = useState<ID>(''), [what, setWhat] = useState(monthly[0]?.id ?? ''), own = what === '', p = s.products.find((x) => x.id === what);
  const [name, setName] = useState(''), [price, setPrice] = useState(p ? String(p.price) : ''), [every, setEvery] = useState<NonNullable<Invoice['recurring']>>(p?.every ?? 'monthly'), [from, setFrom] = useState(fieldDay(Date.now() + (p?.trial ?? 0) * 864e5)), [times, setTimes] = useState(p?.times ? String(p.times) : ''), [setup, setSetup] = useState(p?.setup ? String(p.setup) : ''), [by, setBy] = useState<'card' | 'send'>('card');
  const file = cardOnFile(s.invoices, who), later = from > fieldDay(Date.now()), pays = by === 'card' && !!file && cardsOn(s.account), n = Number(price), title = p?.name ?? name.trim(), why = !who ? 'Choose a customer' : !title ? 'What is it for?' : !(n > 0) ? 'What does it cost?' : '';
  const pick = (id: ID) => { setWhat(id); const x = s.products.find((y) => y.id === id); if (x) { setPrice(String(x.price)); setEvery(x.every ?? 'monthly'); setSetup(x.setup ? String(x.setup) : ''); setTimes(x.times ? String(x.times) : ''); setFrom(fieldDay(Date.now() + (x.trial ?? 0) * 864e5)); } };
  const go = () => {
    if (why) return; const repeat: Repeat = { card: by === 'card' || undefined, times: Number(times) > 0 ? Math.round(Number(times)) : undefined, ...(later ? { from: fromField(from).toISOString(), set: true, ...(p?.trial ? { trial: p.trial } : {}) } : {}) }, fee = Number(setup) > 0 ? Math.round(Number(setup) * 100) / 100 : 0;
    const v = s.addInvoice({ contactId: who, name: title, items: [{ name: title, productId: p?.id, unitPrice: n }, ...(fee && !later ? [{ name: SETUP, unitPrice: fee, once: true }] : [])], recurring: every, repeat, dueInDays: 0 }); if (!useStore.getState().invoices.some((x) => x.id === v.id)) return; if (!later) s.sendInvoice(v.id); else if (fee) { const f = s.addInvoice({ contactId: who, name: `${title}, ${SETUP.toLowerCase()}`, items: [{ name: SETUP, unitPrice: fee }], dueInDays: 0 }); s.sendInvoice(f.id); if (pays) s.payInvoice(f.id, 'card', undefined, undefined, { onFile: true }); }
    const name = nameOf(s.contacts, who); s.pushToast({ title: later ? 'It starts by itself' : 'Subscription added', description: `${name}, ${title}, ${cash(n)}${later ? `, from ${fromField(from).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}` : pays ? ', the first one is paid' : ', the first one is out'}`, variant: 'success' }); onMade(v.id);
  };
  return (
    <Modal open onClose={onClose} title="Add Subscription" footer={<>{why && <span className="mr-auto text-13 text-ink-gray">{why}</span>}<Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button><Button size="lg" disabled={!!why} data-tour="payments.addSubscription" onClick={go}>{later ? 'Schedule' : 'Add Subscription'}</Button></>}>
      <div className="space-y-4" data-tour="payments.subscription">
        <CustomerField value={who} onChange={setWho} />
        <Label text="Product" must><select value={what} onChange={(e) => pick(e.target.value)} className={FIELD}>{monthly.map((x) => <option key={x.id} value={x.id}>{x.name}, {cash(x.price)}</option>)}{rest.map((x) => <option key={x.id} value={x.id}>{x.name}, {cash(x.price)}</option>)}<option value="">Something else</option></select></Label>
        {own && <Label text="Name" must><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Yearly care plan" className={FIELD} /></Label>}
        <div className="grid grid-cols-2 gap-4"><Label text="Price" must><input type="number" min="0" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} className={FIELD} /></Label><Label text="Billed"><select value={every} onChange={(e) => setEvery(e.target.value as 'monthly')} className={FIELD}>{Object.entries(EVERY).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></Label></div>
        <div className="grid grid-cols-2 gap-4"><Label text="Start Date" hint={p?.trial ? `After ${p.trial} free days` : undefined}><input type="date" min={fieldDay(Date.now())} value={from} onChange={(e) => e.target.value && setFrom(e.target.value)} className={FIELD} /></Label><Label text="Number of payments" hint="Empty: until it's cancelled"><input type="number" min="1" step="1" value={times} onChange={(e) => setTimes(e.target.value)} className={FIELD} /></Label></div>
        <div className="grid grid-cols-2 gap-4"><Label text="Setup fee" hint="Once, at the start"><input type="number" min="0" step="0.01" value={setup} placeholder="None" onChange={(e) => setSetup(e.target.value)} className={FIELD} /></Label></div>
        <div className="space-y-2"><p className="text-sm font-medium text-ink-strong">How it's paid</p>{([['card', file ? `Charge the card on file, ending in ${file.last}` : 'By card: the customer pays the first one, then it goes by itself'], ['send', 'Send an invoice every time']] as const).map(([k, l]) => <label key={k} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="radio" name="kl-subpay" checked={by === k} onChange={() => setBy(k)} className="h-4 w-4 accent-[#155eef]" />{l}</label>)}</div>
      </div>
    </Modal>
  );
}
