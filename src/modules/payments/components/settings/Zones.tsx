/** Where it's shipped to and at which price, and every place where somebody can pick it up. */
import { useState } from 'react';
import { MapPin, Plus, Store, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { newId } from '@/store/base';
import { pickupWords, ratesTo, shipPrice } from '@/store/commerce';
import { useStore } from '@/store/useStore';
import type { CommerceSettings } from '@/types';
import { cx } from '@/utils';
import { cash } from '../../lib/words';
import { FIELD, Label, Toggle } from '../parts';
import { CUT } from './Taxes';

const NEAR = ['NY', 'NJ', 'CT', 'PA', 'MA', 'MD', 'FL'], REST = ['OH', 'MI', 'IL', 'TX', 'CA', 'VA', 'GA', 'NC', 'RI', 'NH', 'VT', 'ME', 'DE', 'IN', 'WI', 'MN', 'CO', 'AZ', 'NV', 'WA'];
type Zone = CommerceSettings['shipping']['zones'][number];
const CHIP = 'h-9 min-w-11 rounded-full border px-3 text-sm font-medium';
export function Zones() {
  const g = useStore((s) => s.commerce.shipping), all = useStore((s) => s.commerce), set = useStore((s) => s.setCommerce), [see, setSee] = useState('NJ'), put = (id: string, p: Partial<Zone>) => set('shipping', { zones: g.zones.map((z) => (z.id === id ? { ...z, ...p } : z)) }), flip = <T,>(l: T[], x: T) => (l.includes(x) ? l.filter((y) => y !== x) : [...l, x]);
  const used = new Set(g.zones.flatMap((z) => z.states)), add = () => { const free = NEAR.filter((x) => !used.has(x)).slice(0, 1); set('shipping', { zones: [...g.zones, { id: newId('zone'), name: g.zones.length ? `Zone ${g.zones.length + 1}` : 'Near us', states: g.zones.length ? free : ['NY', 'NJ'], rates: [] }] }); }, gets = ratesTo(all, see);
  return (
    <div className="space-y-5 border-t border-line pt-6" data-tour="payments.zones">
      <Toggle label="Include product taxes in subtotal" on={g.taxIn} onChange={(taxIn) => set('shipping', { taxIn })} tour="payments.taxIn">Then free shipping counts the sum with the tax in it.</Toggle>
      <Toggle label="Block shipping if no conditions match" on={g.block} onChange={(block) => set('shipping', { block })} tour="payments.blockShip">{g.block ? 'Where no zone fits, nobody can choose shipping.' : 'Where no zone fits, every shipping price counts.'}</Toggle>
      <div><h3 className="text-base font-semibold text-ink">Zones</h3><p className="mt-1 text-sm text-ink-muted">{g.zones.length ? 'Each place gets the prices that count there.' : 'Without a zone, every price counts everywhere.'}</p></div>
      {g.zones.map((z) => { const more = [...REST, ...z.states].filter((x, i, a) => a.indexOf(x) === i && !NEAR.includes(x)); return (
        <div key={z.id} data-id={z.id} className="max-w-[640px] space-y-4 rounded-lg border border-line p-4">
          <div className="flex items-center gap-3"><MapPin size={18} className="shrink-0 text-ink-gray" /><input aria-label={`Name of ${z.name}`} value={z.name} onChange={(e) => put(z.id, { name: e.target.value })} className={FIELD} /><button type="button" aria-label={`Delete ${z.name}`} onClick={() => set('shipping', { zones: g.zones.filter((x) => x.id !== z.id) })} className={CUT}><Trash2 size={16} /></button></div>
          <div role="group" aria-label={`States in ${z.name}`} className="flex flex-wrap items-center gap-2">{[...NEAR, ...z.states.filter((x) => !NEAR.includes(x))].map((x) => { const on = z.states.includes(x); return <button key={x} type="button" aria-pressed={on} onClick={() => put(z.id, { states: flip(z.states, x) })} className={cx(CHIP, on ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong text-ink-muted')}>{x}</button>; })}<select aria-label={`One more state for ${z.name}`} value="" onChange={(e) => e.target.value && put(z.id, { states: [...new Set([...z.states, e.target.value])] })} className="h-9 rounded-full border border-line-strong bg-surface px-3 text-sm text-ink-muted"><option value="">More</option>{more.filter((x) => !z.states.includes(x)).map((x) => <option key={x}>{x}</option>)}</select></div>
          <div role="group" aria-label={`Prices in ${z.name}`} className="space-y-2.5"><p className="text-sm font-medium text-ink">Shipping prices here</p>{g.rates.map((r) => { const on = !z.rates.length || z.rates.includes(r.id), next = z.rates.length ? flip(z.rates, r.id) : g.rates.map((x) => x.id).filter((x) => x !== r.id); return <label key={r.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={on} disabled={on && (z.rates.length === 1 || g.rates.length === 1)} onChange={() => put(z.id, { rates: next.length === g.rates.length ? [] : next })} /><span className="min-w-0 flex-1 truncate">{r.name}</span><span className="text-ink-gray">{cash(r.price)}</span></label>; })}</div>
        </div>); })}
      <Button variant="secondary" size="lg" data-tour="payments.addZone" onClick={add}><Plus size={16} />Add Zones</Button>
      {g.zones.length > 0 && <div className="max-w-[640px] rounded-lg bg-surface-sunken p-4 text-sm" data-tour="payments.zoneLook"><label className="flex items-center gap-2 text-ink-muted">Somebody in<select aria-label="Look at it from" value={see} onChange={(e) => setSee(e.target.value)} className="h-9 rounded-lg border border-line-strong bg-surface px-2 text-ink">{[...NEAR, ...REST].map((x) => <option key={x}>{x}</option>)}</select>can choose</label><ul className="mt-2.5 space-y-1.5">{gets.map((r) => <li key={r.id} className="flex justify-between gap-3 text-ink"><span className="truncate">{r.name}</span><span>{shipPrice(r, 0) ? cash(r.price) : 'Free'}</span></li>)}{!gets.length && <li className="text-ink">Nothing, it isn't shipped there{all.pickup.on ? '. They can pick it up.' : '.'}</li>}</ul></div>}
    </div>
  );
}

/** More than one place: the customer picks one, and the message about the order names it. */
export function Places() {
  const c = useStore((s) => s.commerce), a = useStore((s) => s.account), set = useStore((s) => s.setCommerce), l = c.pickup.places, put = (id: string, p: Partial<(typeof l)[number]>) => set('pickup', { places: l.map((x) => (x.id === id ? { ...x, ...p } : x)) });
  const add = () => { const own = l.length ? [] : [{ id: newId('spot'), name: a.town || 'Our place', street: a.street, town: a.town }]; set('pickup', { places: [...l, ...own, { id: newId('spot'), name: `Place ${l.length + own.length + 1}`, street: '', town: '' }] }); };
  return (
    <div className="space-y-4 border-t border-line pt-6" data-tour="payments.places">
      <div><h3 className="text-base font-semibold text-ink">Pickup locations</h3><p className="mt-1 text-sm text-ink-muted">{l.length > 1 ? 'The customer picks one at the checkout.' : `Right now it's ${[a.street, a.town].filter(Boolean).join(', ')}.`}</p></div>
      {l.map((p) => <div key={p.id} data-id={p.id} className="flex max-w-[640px] gap-3 rounded-lg border border-line p-4"><Store size={18} className="mt-2.5 hidden shrink-0 text-ink-gray sm:block" /><div className="grid min-w-0 flex-1 gap-3 sm:grid-cols-3"><Label text="Name"><input aria-label={`Name of ${p.name}`} value={p.name} onChange={(e) => put(p.id, { name: e.target.value })} className={FIELD} /></Label><Label text="Street"><input aria-label={`Street of ${p.name}`} value={p.street} onChange={(e) => put(p.id, { street: e.target.value })} className={FIELD} /></Label><Label text="Town"><input aria-label={`Town of ${p.name}`} value={p.town} onChange={(e) => put(p.id, { town: e.target.value })} className={FIELD} /></Label><p className="text-13 text-ink-gray sm:col-span-3">{pickupWords(c, a, p.name)}</p></div><button type="button" aria-label={`Delete ${p.name}`} onClick={() => set('pickup', { places: l.filter((x) => x.id !== p.id) })} className={CUT}><Trash2 size={16} /></button></div>)}
      <Button variant="secondary" size="lg" data-tour="payments.addPlace" onClick={add}><Plus size={16} />Add pickup location</Button>
    </div>
  );
}
