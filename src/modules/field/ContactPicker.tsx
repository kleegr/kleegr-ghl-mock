import { useState } from 'react';
import { Search, UserPlus, X } from 'lucide-react';
import type { ID } from '@/types';
import { Avatar } from '@/components/ui/primitives';
import { TOWNS } from '@/data/people';
import { act, useField } from './useField';
import { box } from './bits';
import { address, nameOf } from './words';

/** Finds a customer by name, phone or street, or puts in a new one. */
export function ContactPicker({ value, onChange, tour }: { value?: ID; onChange: (id?: ID) => void; tour: string }) {
  const { contacts, contact } = useField(), [words, setWords] = useState(''), [open, setOpen] = useState(false), now = contact(value), q = words.trim().toLowerCase();
  if (now) return (
    <div className="flex min-h-[40px] items-center gap-2.5 rounded-lg border border-line-strong px-3 py-1.5"><Avatar name={nameOf(now)} size="xs" /><span className="min-w-0 flex-1"><span className="block truncate text-sm text-ink">{nameOf(now)}</span><span className="block truncate text-xs text-ink-gray">{address(now) || now.phone}</span></span><button type="button" aria-label="Another customer" onClick={() => onChange(undefined)} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={15} /></button></div>
  );
  const l = contacts.filter((c) => !q || `${nameOf(c)} ${c.phone} ${address(c)}`.toLowerCase().includes(q)).slice(0, 6), known = contacts.some((c) => nameOf(c).toLowerCase() === q);
  const add = () => { const w = words.trim().split(/\s+/), c = act().addContact({ firstName: w.length > 1 ? w.slice(0, -1).join(' ') : '', lastName: w[w.length - 1], email: '', phone: '', source: 'Phone', tags: ['new'] }); setWords(''); onChange(c.id); };
  return (
    <div className="relative">
      <Search size={15} className="absolute left-3 top-[13px] text-ink-gray" /><input aria-label="Customer" data-tour={tour} value={words} onChange={(e) => { setWords(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onBlur={() => window.setTimeout(() => setOpen(false), 180)} placeholder="Name, phone or street" autoComplete="off" className={`${box} pl-9`} />
      {open && (
        <div className="absolute inset-x-0 top-[44px] z-20 rounded-lg border border-line bg-surface p-1 shadow-pop">
          {l.map((c) => <button key={c.id} type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { onChange(c.id); setOpen(false); }} className="flex w-full items-center gap-2.5 rounded-md px-2 py-1.5 text-left hover:bg-surface-sunken"><Avatar name={nameOf(c)} size="xs" /><span className="min-w-0"><span className="block truncate text-sm text-ink">{nameOf(c)}</span><span className="block truncate text-xs text-ink-gray">{address(c) || c.phone}</span></span></button>)}
          {q && !known && <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={add} data-tour={`${tour}.new`} className="flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-left text-sm font-medium text-brand-link hover:bg-surface-sunken"><UserPlus size={16} />Add “{words.trim()}” as a new customer</button>}
        </div>
      )}
    </div>
  );
}

/** Street and town of a customer. The town puts the pin on the map. */
export function AddressFields({ id, tour }: { id: ID; tour: string }) {
  const { contact } = useField(), c = contact(id); if (!c) return null;
  return (
    <div className="grid grid-cols-[1fr_160px] gap-3">
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink">Street</span><input className={box} data-tour={`${tour}.street`} value={c.street ?? ''} onChange={(e) => act().updateContact(id, { street: e.target.value })} placeholder="House number and street" /></label>
      <label className="block"><span className="mb-1.5 block text-sm font-medium text-ink">Town</span><select className={box} data-tour={`${tour}.town`} value={TOWNS.some((t) => t[0] === c.town) ? c.town : ''} onChange={(e) => act().updateContact(id, inTown(e.target.value, c.id))}><option value="">Choose</option>{TOWNS.map((t) => <option key={t[0]} value={t[0]}>{t[0]}</option>)}</select></label>
    </div>
  );
}
/** The town, its ZIP and a place in it. The same customer always gets the same place. */
export function inTown(name: string, key: string) {
  const t = TOWNS.find((x) => x[0].toLowerCase() === name.toLowerCase()); if (!t) return { town: name || undefined, zip: undefined, spot: undefined };
  const n = [...key].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) % 9973, 7); return { town: t[0], zip: t[1], spot: { x: t[2] + (n % 9) - 4, y: t[3] + (Math.floor(n / 9) % 9) - 4 } };
}
