/** Who it's for: type a few letters and pick, or put somebody new in. */
import { useEffect, useRef, useState } from 'react';
import { UserPlus } from 'lucide-react';
import { Avatar } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { nameOf } from '../lib/words';
import { FIELD, Label } from './parts';

export function CustomerField({ value, onChange, onPicked }: { value: ID; onChange: (id: ID) => void; /** somebody was chosen out of the list */ onPicked?: () => void }) {
  const contacts = useStore((s) => s.contacts), add = useStore((s) => s.addContact), name = value ? nameOf(contacts, value) : '', [words, setWords] = useState(name), [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null);
  useEffect(() => setWords(name), [name]);
  useEffect(() => { if (!open) return; const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) { setOpen(false); setWords(name); } }; document.addEventListener('mousedown', away); return () => document.removeEventListener('mousedown', away); }, [open, name]);
  const q = words.trim().toLowerCase(), fit = (q && q !== name.toLowerCase() ? contacts.filter((c) => `${c.firstName} ${c.lastName} ${c.phone} ${c.email}`.toLowerCase().includes(q)) : contacts).slice(0, 6), same = contacts.find((c) => `${c.firstName} ${c.lastName}`.trim().toLowerCase() === q);
  const pick = (id: ID) => { onChange(id); setWords(nameOf(useStore.getState().contacts, id)); setOpen(false); onPicked?.(); };
  const type = (v: string) => { setWords(v); setOpen(true); const hit = contacts.find((c) => `${c.firstName} ${c.lastName}`.trim().toLowerCase() === v.trim().toLowerCase()); onChange(hit?.id ?? ''); };
  const anew = () => { const w = words.trim().split(/\s+/); pick(add({ firstName: w.length > 1 ? w.slice(0, -1).join(' ') : '', lastName: w[w.length - 1], email: '', phone: '', source: 'Added by hand', tags: ['new'] }).id); };
  return (
    <div ref={box} className="relative">
      <Label text="Customer" must><input value={words} placeholder="Name, phone or email" autoComplete="off" role="combobox" aria-expanded={open} data-tour="payments.customer" onFocus={() => setOpen(true)} onChange={(e) => type(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && open && fit[0]) { e.preventDefault(); pick(fit[0].id); } }} className={FIELD} /></Label>
      {open && (
        <div role="listbox" aria-label="Customers" className="animate-in absolute inset-x-0 top-full z-30 mt-1 rounded-lg border border-line bg-surface p-1 shadow-pop">
          {fit.map((c) => <button key={c.id} type="button" role="option" aria-selected={c.id === value} onClick={() => pick(c.id)} className={cx('flex h-11 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm hover:bg-surface-sunken', c.id === value && 'bg-brand-soft')}><Avatar name={`${c.firstName} ${c.lastName}`} size="xs" /><span className="min-w-0 flex-1 truncate text-ink">{`${c.firstName} ${c.lastName}`.trim()}</span><span className="text-xs text-ink-gray">{c.phone}</span></button>)}
          {q && !same && <button type="button" onClick={anew} className="flex h-11 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm font-medium text-brand-link hover:bg-surface-sunken"><UserPlus size={17} />Add "{words.trim()}" as a new customer</button>}
        </div>
      )}
    </div>
  );
}
