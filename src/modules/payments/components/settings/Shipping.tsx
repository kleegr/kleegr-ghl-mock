import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { newId } from '@/store/base';
import { pickupWords } from '@/store/commerce';
import { useStore } from '@/store/useStore';
import { cash } from '../../lib/words';
import { AREA, FIELD, Label, Toggle } from '../parts';
import { Card, Long } from './Receipts';
import { CUT } from './Taxes';
import { Places, Zones } from './Zones';

const money = (v: string) => Math.max(0, Math.round((Number(v) || 0) * 100) / 100);
/** What the customer can choose from at the checkout, with its price. */
export function Shipping() {
  const c = useStore((s) => s.commerce.shipping), set = useStore((s) => s.setCommerce), [name, setName] = useState(''), [price, setPrice] = useState(''), good = !!name.trim() && price !== '', put = (id: string, p: Partial<(typeof c.rates)[number]>) => set('shipping', { rates: c.rates.map((r) => (r.id === id ? { ...r, ...p } : r)) });
  return (
    <Card title="Shipping" line="Who buys a product in your store or over a payment link picks one of these.">
      <Toggle label="Ship orders to customers" on={c.on} onChange={(on) => set('shipping', { on })} tour="payments.shipping" />
      {c.on && <div className="max-w-[640px] space-y-3" data-tour="payments.shippingRates">
        <div className="hidden grid-cols-[minmax(0,1fr)_110px_130px_40px] gap-3 text-xs font-medium text-ink-gray sm:grid"><span>Name</span><span>Price</span><span>Free from</span><span /></div>
        {c.rates.map((r) => <div key={r.id} data-id={r.id} className="grid grid-cols-[minmax(0,1fr)_90px_110px_40px] items-center gap-3 sm:grid-cols-[minmax(0,1fr)_110px_130px_40px]"><input aria-label={`Name of ${r.name}`} value={r.name} onChange={(e) => put(r.id, { name: e.target.value })} className={FIELD} /><input aria-label={`Price of ${r.name}`} type="number" min="0" step="0.01" value={r.price} onChange={(e) => put(r.id, { price: money(e.target.value) })} className={FIELD} /><input aria-label={`${r.name} is free from`} type="number" min="0" step="1" value={r.freeFrom ?? ''} placeholder="Never" onChange={(e) => put(r.id, { freeFrom: money(e.target.value) || undefined })} className={FIELD} /><button type="button" aria-label={`Delete ${r.name}`} onClick={() => set('shipping', { rates: c.rates.filter((x) => x.id !== r.id) })} className={CUT}><Trash2 size={16} /></button></div>)}
        {!c.rates.length && <p className="text-sm text-ink-muted">Without a price nobody can choose shipping.</p>}
        <div className="grid grid-cols-[minmax(0,1fr)_110px_auto] items-center gap-3 border-t border-line pt-4"><input aria-label="Name of a new shipping price" value={name} placeholder="Bring it to the door" onChange={(e) => setName(e.target.value)} className={FIELD} /><input aria-label="Price of a new shipping price" type="number" min="0" step="0.01" value={price} placeholder="0.00" onChange={(e) => setPrice(e.target.value)} className={FIELD} /><Button variant="secondary" size="lg" disabled={!good} data-tour="payments.addShipping" onClick={() => { set('shipping', { rates: [...c.rates, { id: newId('ship'), name: name.trim(), price: money(price) }] }); setName(''); setPrice(''); }}><Plus size={16} />Add</Button></div>
      </div>}
      {c.on && c.rates.some((r) => r.freeFrom) && <p className="text-sm text-ink-muted">{c.rates.filter((r) => r.freeFrom).map((r) => `${r.name} costs nothing from ${cash(r.freeFrom!)} on.`).join(' ')}</p>}
      {c.on && <Zones />}
    </Card>
  );
}
export function Pickup() {
  const c = useStore((s) => s.commerce), p = c.pickup, a = useStore((s) => s.account), set = useStore((s) => s.setCommerce);
  return (
    <Card title="Pickup in store" line="Customers can choose to come and get it. It costs them nothing.">
      <Toggle label="Let customers pick up their order" on={p.on} onChange={(on) => set('pickup', { on })} tour="payments.pickup" />
      {p.on && <Long text="What they should know" line="Stands at the checkout, and in the message when the order is ready."><textarea rows={3} value={p.words} onChange={(e) => set('pickup', { words: e.target.value })} className={AREA} /><span className="mt-1 block text-xs text-ink-gray">{'{address}'} and {'{hours}'} fill in by themselves: {pickupWords(c, a, p.places[0]?.name)}</span></Long>}
      {p.on && <Places />}
    </Card>
  );
}
export function Origin() {
  const o = useStore((s) => s.commerce.origin), a = useStore((s) => s.account), set = useStore((s) => s.setCommerce), field = (label: string, key: keyof typeof o, usual: string) => <Label text={label}><input value={o[key]} placeholder={usual} onChange={(e) => set('origin', { [key]: e.target.value })} className={FIELD} /></Label>;
  return (
    <Card title="Shipping origin" line="Where your packages leave from. What you leave empty is the address of the business.">
      <div className="grid max-w-[640px] gap-4 sm:grid-cols-2">{field('Name', 'name', a.name)}{field('Street', 'street', a.street)}{field('Town', 'town', a.town)}{field('ZIP', 'zip', a.zip)}</div>
      <p className="text-sm text-ink-muted" data-tour="payments.origin">On an order it says: ships from {[o.name || a.name, o.street || a.street, `${o.town || a.town} ${o.zip || a.zip}`].join(', ')}.</p>
    </Card>
  );
}
