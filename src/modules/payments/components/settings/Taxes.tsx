import { useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { newId } from '@/store/base';
import { taxNow } from '@/store/commerce';
import { useStore } from '@/store/useStore';
import { FIELD, Toggle } from '../parts';
import { Card } from './Receipts';

const CUT = 'grid h-10 w-10 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-bad';
/** Names and percents. What's chosen on an invoice stays on it, also when the rate changes here later. */
export function TaxRates() {
  const l = useStore((s) => s.commerce.taxes), set = useStore((s) => s.setCommerce), [name, setName] = useState(''), [rate, setRate] = useState(''), n = Number(rate), good = !!name.trim() && n > 0 && n < 100, put = (id: string, p: Partial<(typeof l)[number]>) => set('taxes', l.map((t) => (t.id === id ? { ...t, ...p } : t)));
  const add = () => { if (!good) return; set('taxes', [...l, { id: newId('tax'), name: name.trim(), rate: n, auto: false }]); setName(''); setRate(''); };
  return (
    <Card title="Tax rates" line="You pick one of these on an invoice or an estimate.">
      <div className="max-w-[565px] space-y-3" data-tour="payments.taxes">
        {l.map((t) => <div key={t.id} data-id={t.id} className="grid grid-cols-[minmax(0,1fr)_110px_40px] items-center gap-3"><input aria-label={`Name of ${t.name}`} value={t.name} onChange={(e) => put(t.id, { name: e.target.value })} className={FIELD} /><Percent label={`Rate of ${t.name}`} value={String(t.rate)} onChange={(v) => put(t.id, { rate: Math.min(99, Math.max(0, Number(v) || 0)) })} /><button type="button" aria-label={`Delete ${t.name}`} onClick={() => set('taxes', l.filter((x) => x.id !== t.id))} className={CUT}><Trash2 size={16} /></button></div>)}
        {!l.length && <p className="text-sm text-ink-muted">No rates yet. Invoices go out without tax.</p>}
        <div className="grid grid-cols-[minmax(0,1fr)_110px_auto] items-center gap-3 border-t border-line pt-4"><input aria-label="Name of a new rate" value={name} placeholder="City tax" onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} className={FIELD} /><Percent label="Percent of a new rate" value={rate} onChange={setRate} /><Button variant="secondary" size="lg" disabled={!good} data-tour="payments.addTax" onClick={add}><Plus size={16} />Add</Button></div>
      </div>
    </Card>
  );
}
const Percent = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => <span className="relative block"><input aria-label={label} type="number" min="0" max="99" step="any" value={value} placeholder="0" onChange={(e) => onChange(e.target.value)} className={`${FIELD} pr-7`} /><span className="pointer-events-none absolute right-3 top-2.5 text-sm text-ink-gray">%</span></span>;

export function AutoTax({ onRates }: { onRates: () => void }) {
  const c = useStore((s) => s.commerce), set = useStore((s) => s.setCommerce), now = taxNow(c);
  return (
    <Card title="Automatic taxes" line="These go on every new invoice, estimate and order by themselves. On a single one you can still take them off.">
      {c.taxes.length ? <div className="space-y-4" data-tour="payments.autoTax">{c.taxes.map((t) => <Toggle key={t.id} label={`${t.name}, ${t.rate}%`} on={t.auto} onChange={(auto) => set('taxes', c.taxes.map((x) => (x.id === t.id ? { ...x, auto } : x)))} />)}</div> : <p className="text-sm text-ink-muted">There's no rate yet. <button type="button" onClick={onRates} className="font-semibold text-brand-link">Add one</button></p>}
      <p className="border-t border-line pt-4 text-sm text-ink-muted">{now ? `$100 becomes ${(100 + now.rate).toLocaleString('en-US', { style: 'currency', currency: 'USD' })}.` : 'Right now nothing is added. $100 stays $100.'} Gift cards are sold without tax.</p>
    </Card>
  );
}
export { CUT, Percent };
