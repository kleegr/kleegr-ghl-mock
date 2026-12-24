/** The shorter pages of Commerce Settings: who hears what, repeating bills, extra charges, payment links. */
import { useState } from 'react';
import { Plus, Smartphone, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { newId } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { CommerceSettings, ID } from '@/types';
import { hasLink } from '../../lib/links';
import { cash } from '../../lib/words';
import { Choice, FIELD, Toggle } from '../parts';
import { Card, Long } from './Receipts';
import { CUT, Percent } from './Taxes';

type Bell = keyof CommerceSettings['notify'];
function Bells({ list }: { list: [Bell, string, string][] }) {
  const n = useStore((s) => s.commerce.notify), set = useStore((s) => s.setCommerce);
  return <div className="space-y-5">{list.map(([id, label, line]) => <Toggle key={id} label={label} on={n[id]} onChange={(on) => set('notify', { [id]: on })} tour={`payments.notify.${id}`}>{line}</Toggle>)}</div>;
}
export const Team = () => <Card title="Team" line="What rings the bell at the top for you and your team."><Bells list={[['payment', 'A payment comes in', 'For an invoice, all of it or a part.'], ['order', 'A new order', 'From your store, a payment link or a gift card.'], ['estimate', 'An estimate gets an answer', 'The customer said yes or no.'], ['document', 'A document is signed', 'The minute the customer signs.']]} /></Card>;
export function Customers({ onReceipts }: { onReceipts: () => void }) {
  const r = useStore((s) => s.commerce.receipts.on);
  return <Card title="Customers" line="What goes out to the customer by itself."><Bells list={[['ready', 'An order is on its way or ready', 'When you mark it as fulfilled.'], ['gift', 'A gift card with its code', 'Right after it was sold.']]} /><p className="border-t border-line pt-4 text-sm text-ink-muted">Receipts for payments are {r ? 'on' : 'off'}. <button type="button" onClick={onReceipts} className="font-semibold text-brand-link">Open receipts</button></p></Card>;
}

export function Repeats() {
  const r = useStore((s) => s.commerce.repeats), set = useStore((s) => s.setCommerce);
  return (
    <Card title="Subscriptions" line="For everything that's billed again every week, month or year.">
      <div><p className="mb-1.5 text-sm font-medium text-ink">Each new bill goes out by</p><Choice label="Each new bill goes out by" options={[{ id: 'chat', label: 'Where you write each other' }, { id: 'sms', label: 'Text' }, { id: 'email', label: 'Email' }, { id: 'whatsapp', label: 'WhatsApp' }]} value={r.by} onChange={(by) => set('repeats', { by })} /></div>
      <Long text="It has to be paid"><select value={r.dueDays ?? ''} onChange={(e) => set('repeats', { dueDays: e.target.value === '' ? undefined : Number(e.target.value) })} data-tour="payments.repeatDue" className={FIELD}><option value="">Like every other invoice</option><option value={0}>The same day</option>{[3, 7, 14, 30].map((n) => <option key={n} value={n}>In {n} days</option>)}</select></Long>
      <Toggle label="Customers can cancel it themselves" on={r.stop} onChange={(stop) => set('repeats', { stop })} tour="payments.repeatStop">There's a line for it under the bill on their phone.</Toggle>
    </Card>
  );
}

/** Extra lines one press away on an invoice: a card fee, a late fee. */
export function Charges() {
  const l = useStore((s) => s.commerce.charges), set = useStore((s) => s.setCommerce), [name, setName] = useState(''), [amount, setAmount] = useState(''), [percent, setPercent] = useState(false), n = Number(amount), good = !!name.trim() && n > 0, put = (id: ID, p: Partial<(typeof l)[number]>) => set('charges', l.map((c) => (c.id === id ? { ...c, ...p } : c)));
  const Kind = ({ label, value, onChange }: { label: string; value: boolean; onChange: (v: boolean) => void }) => <select aria-label={label} value={value ? 'percent' : 'amount'} onChange={(e) => onChange(e.target.value === 'percent')} className={FIELD}><option value="amount">Dollars</option><option value="percent">Percent</option></select>;
  const Sum = ({ label, value, of, onChange }: { label: string; value: string; of: boolean; onChange: (v: string) => void }) => (of ? <Percent label={label} value={value} onChange={onChange} /> : <input aria-label={label} type="number" min="0" step="0.01" value={value} placeholder="0.00" onChange={(e) => onChange(e.target.value)} className={FIELD} />);
  return (
    <Card title="Miscellaneous Charges" line="They stand ready when you write an invoice or an estimate, under Add a charge.">
      <div className="max-w-[640px] space-y-3" data-tour="payments.charges">
        {l.map((c) => <div key={c.id} data-id={c.id} className="grid grid-cols-[minmax(0,1fr)_104px_110px_40px] items-center gap-3"><input aria-label={`Name of ${c.name}`} value={c.name} onChange={(e) => put(c.id, { name: e.target.value })} className={FIELD} />{Sum({ label: `Amount of ${c.name}`, value: String(c.amount), of: c.percent, onChange: (v) => put(c.id, { amount: Math.max(0, Number(v) || 0) }) })}{Kind({ label: `${c.name} is counted in`, value: c.percent, onChange: (p) => put(c.id, { percent: p }) })}<button type="button" aria-label={`Delete ${c.name}`} onClick={() => set('charges', l.filter((x) => x.id !== c.id))} className={CUT}><Trash2 size={16} /></button></div>)}
        {!l.length && <p className="text-sm text-ink-muted">No extra charges yet.</p>}
        <div className="grid grid-cols-[minmax(0,1fr)_104px_110px_auto] items-center gap-3 border-t border-line pt-4"><input aria-label="Name of a new charge" value={name} placeholder="Late fee" onChange={(e) => setName(e.target.value)} className={FIELD} />{Sum({ label: 'Amount of a new charge', value: amount, of: percent, onChange: setAmount })}{Kind({ label: 'The new charge is counted in', value: percent, onChange: setPercent })}<Button variant="secondary" size="lg" disabled={!good} data-tour="payments.addCharge" onClick={() => { set('charges', [...l, { id: newId('charge'), name: name.trim(), amount: n, percent }]); setName(''); setAmount(''); }}><Plus size={16} />Add</Button></div>
      </div>
    </Card>
  );
}

export function LinkLook({ onPhone }: { onPhone: (product: ID) => void }) {
  const k = useStore((s) => s.commerce.link), set = useStore((s) => s.setCommerce), p = useStore((s) => s.products.find(hasLink)), put = (x: Partial<typeof k>) => set('link', x);
  return (
    <Card title="Payment Link Customization" line="How the page looks where somebody buys one of your products.">
      <Long text="Words on the button" line="The price stands behind it."><input value={k.button} maxLength={24} onChange={(e) => put({ button: e.target.value })} className={FIELD} /></Long>
      <Long text="After the payment" line="The first thing they read when it went through."><input value={k.thanks} maxLength={60} onChange={(e) => put({ thanks: e.target.value })} className={FIELD} /></Long>
      <Toggle label="They can buy more than one" on={k.qty} onChange={(qty) => put({ qty })} />
      <Toggle label="They can type in a coupon or a gift card" on={k.code} onChange={(code) => put({ code })}>Also on invoices.</Toggle>
      {p ? <div className="flex flex-wrap items-center gap-3 border-t border-line pt-5"><Button variant="secondary" size="lg" data-tour="payments.linkLook" onClick={() => onPhone(p.id)}><Smartphone size={16} />Open as customer</Button><span className="text-sm text-ink-muted">{p.name}, {k.button || 'Buy for'} {cash(p.price)}</span></div> : <p className="border-t border-line pt-5 text-sm text-ink-muted">You have no payment link yet. Make one under Payment Links, and it looks like this.</p>}
    </Card>
  );
}
