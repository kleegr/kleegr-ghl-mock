/** Commerce Settings > Taxes, laid out as the real one: Tax display settings, Automatic taxes, Tax rates, Tax zones. Each of them counts in the bills. */
import { useState } from 'react';
import { ChevronRight, Info, MapPinned, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { newId, nowIso } from '@/store/base';
import { priceSeen, taxNow } from '@/store/commerce';
import { useStore } from '@/store/useStore';
import type { CommerceSettings } from '@/types';
import { cx } from '@/utils';
import { cash, day } from '../../lib/words';
import { CELL, Dots, FIELD, Label, Nothing, Table, TableCard, Toggle } from '../parts';
import { LANDS } from './lands';

type Tax = CommerceSettings['taxes'][number]; type Zone = NonNullable<CommerceSettings['taxZones']>[number];
const CUT = 'grid h-10 w-10 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-bad', HEAD = 'px-4 text-left text-xs font-medium text-ink-muted', LINE = 'h-[61px] border-t border-line';
/** The white card of a tax page: its name, a line under it, a button at the right. */
const Sheet = ({ title, line, right, children }: { title: string; line: string; right?: React.ReactNode; children: React.ReactNode }) => <section className="rounded-lg border border-line bg-surface shadow-card"><header className="flex items-start gap-4 px-6 pb-4 pt-5"><div className="min-w-0 flex-1"><h2 className="text-lg font-semibold leading-7 text-ink">{title}</h2><p className="mt-0.5 text-sm text-ink-muted">{line}</p></div>{right}</header><div className="border-t border-line p-6">{children}</div></section>;
const Percent = ({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) => <span className="relative block"><input aria-label={label} type="number" min="0" max="99" step="any" value={value} placeholder="0" onChange={(e) => onChange(e.target.value)} className={`${FIELD} pr-7`} /><span className="pointer-events-none absolute right-3 top-2.5 text-sm text-ink-gray">%</span></span>;

/** Is the tax in the price a customer sees, or does it come on top. */
export function TaxDisplay() {
  const c = useStore((s) => s.commerce), set = useStore((s) => s.setCommerce), p = useStore((s) => s.products.find((x) => x.price > 0)), on = !!c.prices?.taxed, now = taxNow(c);
  return (
    <Sheet title="Include tax in prices" line="Define if product prices should be inclusive or exclusive of tax by default.">
      <div role="radiogroup" aria-label="Include tax in prices" data-tour="payments.taxShown" className="space-y-2">
        {([[true, 'Yes', 'Tax will be included in the purchase price. The price shown to the customer will include the tax amount.'], [false, 'No', 'Tax will not be included in the purchase price. The price shown to the customer will not include the tax amount.']] as const).map(([v, name, line]) => (
          <button key={name} type="button" role="radio" aria-checked={on === v} aria-label={name} onClick={() => set('prices', { taxed: v })} className={cx('flex w-full gap-3 rounded-lg border px-4 py-4 text-left', on === v ? 'border-brand' : 'border-line hover:border-line-strong')}><span className={cx('mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border', on === v ? 'border-brand' : 'border-line-strong')}>{on === v && <i className="h-2 w-2 rounded-full bg-brand" />}</span><span><b className={cx('block text-sm font-medium', on === v ? 'text-brand-link' : 'text-ink-strong')}>{name}</b><span className="mt-2 block text-xs text-ink-gray">{line}</span></span></button>))}
      </div>
      {p && <p className="mt-5 text-sm text-ink-muted" data-tour="payments.taxShownLook">{now ? `${p.name}: the customer sees ${cash(priceSeen(c, p.price))}${on ? ', with the tax in it' : `, and ${now.name.toLowerCase()} comes on top`}.` : 'No tax goes on by itself yet, so both show the same price.'}</p>}
    </Sheet>
  );
}

export function AutoTax({ onRates }: { onRates: () => void }) {
  const c = useStore((s) => s.commerce), set = useStore((s) => s.setCommerce), now = taxNow(c), some = c.taxes.some((t) => t.auto), flip = (on: boolean) => { if (on && !c.taxes.length) return onRates(); set('taxes', c.taxes.map((t, i) => ({ ...t, auto: on && i === 0 }))); };
  return (
    <Sheet title="Automatic Taxes" line="Automatically calculates tax based on customer's address and/or business's address as applicable.">
      <div className="flex items-center gap-2"><Toggle label="Enable automatic tax" on={some} onChange={flip} tour="payments.autoTaxOn" /><Info size={15} className="text-ink-gray" aria-hidden /></div>
      {c.taxes.length > 0 && some && <div className="mt-5 space-y-4 border-t border-line pt-5" data-tour="payments.autoTax">{c.taxes.map((t) => <Toggle key={t.id} label={`${t.name}, ${t.rate}%`} on={t.auto} onChange={(auto) => set('taxes', c.taxes.map((x) => (x.id === t.id ? { ...x, auto } : x)))} />)}</div>}
      <p className="mt-5 border-t border-line pt-4 text-sm text-ink-muted">{now ? `$100 becomes ${cash(100 + now.rate)}.` : 'Right now nothing is added. $100 stays $100.'}{c.taxZones?.some((z) => z.tax) ? ' In a tax zone its own rate counts.' : ''} Gift cards are sold without tax.</p>
    </Sheet>
  );
}

function RateForm({ tax, onClose }: { tax?: Tax; onClose: () => void }) {
  const set = useStore((s) => s.setCommerce), [v, setV] = useState({ name: tax?.name ?? '', rate: tax ? String(tax.rate) : '', about: tax?.about ?? '', number: tax?.number ?? '', agency: tax?.agency ?? '' }), put = (p: Partial<typeof v>) => setV((x) => ({ ...x, ...p })), n = Number(v.rate), good = !!v.name.trim() && v.rate !== '' && n >= 0 && n < 100;
  const save = () => { if (!good) return; const l = useStore.getState().commerce.taxes, x = { name: v.name.trim(), rate: n, about: v.about.trim() || undefined, number: v.number.trim() || undefined, agency: v.agency.trim() || undefined }; set('taxes', tax ? l.map((t) => (t.id === tax.id ? { ...t, ...x } : t)) : [...l, { id: newId('tax'), auto: false, at: nowIso(), ...x }]); onClose(); };
  return (
    <Modal open size="sm" title={tax ? 'Edit Tax' : 'Add Tax'} onClose={onClose} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!good} onClick={save} data-tour="payments.saveTax">Save</Button></>}>
      <div className="space-y-4">
        <Label text="Name" must><input aria-label="Tax name" autoFocus value={v.name} placeholder="City tax" onChange={(e) => put({ name: e.target.value })} className={FIELD} /></Label>
        <Label text="Rate" must><Percent label="Tax rate" value={v.rate} onChange={(rate) => put({ rate })} /></Label>
        <Label text="Description"><input aria-label="Tax description" value={v.about} placeholder="What it goes on" onChange={(e) => put({ about: e.target.value })} className={FIELD} /></Label>
        <Label text="Tax Id Number"><input aria-label="Tax Id Number" value={v.number} onChange={(e) => put({ number: e.target.value })} className={FIELD} /></Label>
        <Label text="Tax Agency"><input aria-label="Tax Agency" value={v.agency} placeholder="Who it's paid to" onChange={(e) => put({ agency: e.target.value })} className={FIELD} /></Label>
      </div>
    </Modal>
  );
}
/** Names and percents. What's chosen on an invoice stays on it, also when the rate changes here later. */
export function TaxRates() {
  const l = useStore((s) => s.commerce.taxes), since = useStore((s) => s.contacts[s.contacts.length - 1]?.createdAt), set = useStore((s) => s.setCommerce), [form, setForm] = useState<Tax | 'new' | null>(null), out = (t: Tax) => { set('taxes', l.filter((x) => x.id !== t.id)); useStore.getState().pushToast({ title: `${t.name} is out`, variant: 'success' }); };
  const add = <Button data-tour="payments.addTax" onClick={() => setForm('new')}><Plus size={16} />Add Tax</Button>;
  return (
    <Sheet title="Tax Rates" line="Manage tax rates for your business" right={add}>
      <TableCard bare data-tour="payments.taxes"><Table><thead><tr className="h-10 bg-surface-sunken">{['Name', 'Rate', 'Description', 'Tax Id Number', 'Tax Agency', 'Created At', ''].map((h) => <th key={h} className={HEAD}>{h}</th>)}</tr></thead><tbody>
        {l.map((t, i) => <tr key={t.id} data-id={t.id} onClick={() => setForm(t)} className={cx(LINE, 'cursor-pointer hover:bg-surface-sunken')}><td className={cx(CELL, 'font-medium text-ink')}>{t.name}</td><td className={cx(CELL, 'text-ink')}>{t.rate}%</td>{[t.about, t.number, t.agency].map((x, k) => <td key={k} className={cx(CELL, 'text-ink-muted')}>{x || '-'}</td>)}<td className={cx(CELL, 'whitespace-nowrap text-ink-muted')}>{t.at ?? since ? day(t.at ?? since!) : '-'}</td><td className={cx(CELL, 'w-12 text-right')}><Dots up={i > 1 && i === l.length - 1} label={`More for ${t.name}`} items={[{ label: 'Edit', icon: Pencil, onPress: () => setForm(t) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => out(t) }]} /></td></tr>)}
        {!l.length && <Nothing cols={7} title="No taxes to show yet" line="Invoices go out without tax." />}
      </tbody></Table></TableCard>
      {form && <RateForm tax={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </Sheet>
  );
}

const flagOf = (code: string) => [...code].map((x) => String.fromCodePoint(127397 + x.charCodeAt(0))).join('');
/** A zone's places in a line: "NJ, CT" or "United States, all 51". */
const placesOf = (states: string[]) => { const out: string[] = [], left = new Set(states); for (const x of LANDS) { if (!x.states) { if (left.delete(x.name)) out.push(x.name); } else if (x.states.every(([k]) => left.has(k))) { x.states.forEach(([k]) => left.delete(k)); out.push(`${x.name}, all ${x.states.length}`); } } return [...left, ...out].join(', '); };
function ZoneForm({ zone, onClose }: { zone?: Zone; onClose: () => void }) {
  const c = useStore((s) => s.commerce), set = useStore((s) => s.setCommerce), [name, setName] = useState(zone?.name ?? ''), [q, setQ] = useState(''), [on, setOn] = useState<string[]>(zone?.states ?? []), [open, setOpen] = useState<string[]>([]), [tax, setTax] = useState(zone?.tax ?? c.taxes[0]?.id ?? ''), w = q.trim().toLowerCase(), good = !!name.trim() && on.length > 0;
  const has = (x: (typeof LANDS)[number]) => (x.states ? x.states.map(([k]) => k) : [x.name]), flip = (l: string[]) => setOn((was) => (l.every((k) => was.includes(k)) ? was.filter((k) => !l.includes(k)) : [...new Set([...was, ...l])]));
  const shown = LANDS.map((x) => ({ x, states: (x.states ?? []).filter(([k, n]) => !w || x.name.toLowerCase().includes(w) || k.toLowerCase() === w || n.toLowerCase().includes(w)) })).filter(({ x, states }) => !w || x.name.toLowerCase().includes(w) || x.code.toLowerCase() === w || states.length);
  const save = () => { if (!good) return; const l = c.taxZones ?? [], z = { name: name.trim(), states: on, tax: tax || undefined }; set('taxZones', zone ? l.map((x) => (x.id === zone.id ? { ...x, ...z } : x)) : [...l, { id: newId('tzone'), ...z }]); onClose(); };
  return (
    <Modal open title={zone ? 'Edit Tax Zone' : 'Create Tax Zone'} onClose={onClose} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!good} onClick={save} data-tour="payments.saveTaxZone">{zone ? 'Save' : 'Create Zone'}</Button></>}>
      <div className="space-y-4">
        <Label text="Zone name" must><input aria-label="Zone name" autoFocus value={name} placeholder="Enter the zone name" onChange={(e) => setName(e.target.value)} className={FIELD} /></Label>
        <Label text="Tax rate there"><select aria-label="Tax rate in the zone" value={tax} onChange={(e) => setTax(e.target.value)} className={FIELD}><option value="">Like everywhere else</option>{c.taxes.map((t) => <option key={t.id} value={t.id}>{t.name}, {t.rate}%</option>)}</select></Label>
        <span className="relative block"><Search size={16} className="absolute left-3 top-3 text-ink-gray" /><input aria-label="Search countries and regions" value={q} placeholder="Search countries and regions by name or code" onChange={(e) => setQ(e.target.value)} className={cx(FIELD, 'pl-9')} /></span>
        <div className="h-[290px] overflow-y-auto rounded-md border border-line text-sm" data-tour="payments.taxPlaces">
          {shown.map(({ x, states }) => { const l = has(x), n = l.filter((k) => on.includes(k)).length, wide = !!x.states && (open.includes(x.code) || (!!w && states.length < x.states.length)); return (
            <div key={x.code} className="border-b border-line last:border-0">
              <div className="flex h-9 items-center gap-2 px-2">{x.states ? <button type="button" aria-expanded={wide} aria-label={`The states of ${x.name}`} onClick={() => setOpen((o) => (o.includes(x.code) ? o.filter((y) => y !== x.code) : [...o, x.code]))} className="grid h-6 w-5 place-items-center text-ink-strong"><ChevronRight size={15} className={cx('transition-transform', wide && 'rotate-90')} /></button> : <span className="w-5" />}<label className="flex min-w-0 flex-1 cursor-pointer items-center gap-2.5 font-medium text-ink"><input type="checkbox" className="tick" checked={n === l.length} onChange={() => flip(l)} /><span aria-hidden>{flagOf(x.code)}</span><span className="truncate">{x.name}</span></label>{x.states && <span className="shrink-0 text-ink-muted">{n} of {x.states.length} states</span>}</div>
              {wide && states.map(([k, s]) => <label key={k} className="flex h-9 cursor-pointer items-center gap-2.5 border-t border-line pl-12 pr-3 text-ink-strong"><input type="checkbox" className="tick" checked={on.includes(k)} onChange={() => flip([k])} />{s}<span className="ml-auto text-ink-gray">{k}</span></label>)}
            </div>); })}
          {!shown.length && <p className="p-6 text-center text-ink-muted">No place by that name.</p>}
        </div>
      </div>
    </Modal>
  );
}
/** Customers in a zone pay its rate in place of the usual one. */
export function TaxZones() {
  const l = useStore((s) => s.commerce.taxZones) ?? [], taxes = useStore((s) => s.commerce.taxes), set = useStore((s) => s.setCommerce), [form, setForm] = useState<Zone | 'new' | null>(null), add = <Button data-tour="payments.addTaxZone" onClick={() => setForm('new')}><Plus size={16} />Add Zone</Button>;
  return (
    <Sheet title="Tax zones" line="Set up custom tax zones for different customer locations. Each zone can have its own tax rate." right={l.length > 0 && add}>
      {l.length ? <TableCard bare data-tour="payments.taxZones"><Table><thead><tr className="h-10 bg-surface-sunken">{['Zone name', 'Regions', 'Tax rate', ''].map((h) => <th key={h} className={HEAD}>{h}</th>)}</tr></thead><tbody>{l.map((z, i) => { const t = taxes.find((x) => x.id === z.tax); return <tr key={z.id} data-id={z.id} onClick={() => setForm(z)} className={cx(LINE, 'cursor-pointer hover:bg-surface-sunken')}><td className={cx(CELL, 'font-medium text-ink')}>{z.name}</td><td className={cx(CELL, 'text-ink-muted')}><span className="line-clamp-2">{placesOf(z.states)}</span></td><td className={cx(CELL, 'whitespace-nowrap text-ink')}>{t ? `${t.name}, ${t.rate}%` : 'Like everywhere else'}</td><td className={cx(CELL, 'w-12 text-right')}><Dots up={i > 1 && i === l.length - 1} label={`More for ${z.name}`} items={[{ label: 'Edit', icon: Pencil, onPress: () => setForm(z) }, { label: 'Delete', icon: Trash2, bad: true, onPress: () => set('taxZones', l.filter((x) => x.id !== z.id)) }]} /></td></tr>; })}</tbody></Table></TableCard> : (
        <div className="py-10 text-center" data-tour="payments.taxZones"><span className="mx-auto grid h-24 w-24 place-items-center rounded-full bg-[#f2f4f7] text-ink-gray"><MapPinned size={40} strokeWidth={1.5} /></span><p className="mt-6 text-sm font-semibold text-ink">No tax zones added yet!</p><p className="mx-auto mt-1 max-w-[360px] text-sm text-ink-muted">You haven't added any tax zones. Click add zone to create custom tax rates based on customer regions.</p><span className="mt-5 inline-block">{add}</span></div>)}
      {form && <ZoneForm zone={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </Sheet>
  );
}
export { CUT, Percent };
