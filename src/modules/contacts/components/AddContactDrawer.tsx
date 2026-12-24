import { useEffect, useRef, useState } from 'react';
import { Camera, Plus, Trash2 } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { Switch } from '@/components/contact/ContactDetails';
import { Drawer, Field, INPUT_CLS } from './Drawer';
import { TIMEZONES } from '../data';

const TYPES = ['Lead', 'Customer', 'Supplier', 'Partner'];
const DND = ['Email', 'Text messages', 'Calls and voicemail', 'Inbound calls and SMS'];
const EMPTY = { first: '', last: '', emails: [''], phones: [''], type: '', zone: '', off: [] as string[], all: false };

/** "Add Contact", from the right. Save wakes up as soon as there's a name. */
export function AddContactDrawer({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (contact: Contact) => void }) {
  const { addContact, pushToast } = useStore.getState();
  const [f, setF] = useState(EMPTY);
  const [picture, setPicture] = useState<string | null>(null);
  const first = useRef<HTMLInputElement>(null);
  const file = useRef<HTMLInputElement>(null);
  useEffect(() => { if (open) { setF(EMPTY); setPicture(null); } }, [open]);
  const set = (patch: Partial<typeof EMPTY>) => setF((x) => ({ ...x, ...patch }));
  const ready = !!f.first.trim();

  const save = (another: boolean) => {
    if (!ready) return;
    const [email, ...moreEmails] = f.emails.map((x) => x.trim()).filter(Boolean);
    const [phone, ...morePhones] = f.phones.map((x) => x.trim()).filter(Boolean);
    const made = addContact({
      firstName: f.first.trim(), lastName: f.last.trim(), email: email ?? '', phone: phone ?? '', source: 'Added by hand', tags: ['new'], dnd: f.all,
      customFields: { ...(f.type && { type: f.type }), ...(f.zone && { timezone: f.zone }), ...(moreEmails.length && { 'more_emails': moreEmails.join(', ') }), ...(morePhones.length && { 'more_phones': morePhones.join(', ') }), ...Object.fromEntries(f.off.map((c) => [`dnd ${c}`, true])) },
    });
    pushToast({ title: `${f.first.trim()} added`, variant: 'success' });
    if (another) { setF(EMPTY); setPicture(null); first.current?.focus(); } else { onClose(); onCreated(made); }
  };

  const several = (key: 'emails' | 'phones', label: string, add: string, type: string, hint: string) => (
    <div>
      <p className="text-sm font-medium text-ink-strong">{label}</p>
      {f[key].map((v, i) => (
        <span key={i} className="mt-1 flex items-center gap-2">
          <span title={i === 0 ? 'The main one' : ''} aria-hidden className={`grid h-4 w-4 shrink-0 place-items-center rounded-full border ${i === 0 ? 'border-brand' : 'border-line-strong'}`}>{i === 0 && <span className="h-2 w-2 rounded-full bg-brand" />}</span>
          <input aria-label={`${label}${i ? ` ${i + 1}` : ''}`} type={type} value={v} placeholder={hint} onChange={(e) => set({ [key]: f[key].map((x, n) => (n === i ? e.target.value : x)) })} className={INPUT_CLS} />
          <button aria-label={`Take this ${label.toLowerCase()} away`} disabled={f[key].length === 1 && !v} onClick={() => set({ [key]: f[key].length === 1 ? [''] : f[key].filter((_, n) => n !== i) })} className="text-ink-gray hover:text-bad disabled:text-line-strong"><Trash2 size={16} /></button>
        </span>
      ))}
      <button onClick={() => set({ [key]: [...f[key], ''] })} className="mt-2 flex items-center gap-1 text-sm font-medium text-brand-link hover:underline"><Plus size={14} />{add}</button>
    </div>
  );

  return (
    <Drawer
      open={open} onClose={onClose} title="Add Contact" bodyTour="contacts.addModal"
      footer={<><button disabled={!ready} onClick={() => save(true)} className="mr-auto text-sm font-medium text-brand-link disabled:text-ink-subtle">Save and add another</button><Button variant="secondary" onClick={onClose}>Cancel</Button><Button data-tour="contacts.addSubmit" disabled={!ready} onClick={() => save(false)}>Save</Button></>}
    >
      <div className="space-y-4">
        <div>
          <p className="mb-1.5 text-sm font-medium text-ink-strong">Contact image</p>
          <button onClick={() => file.current?.click()} aria-label="Choose a picture" className="grid h-16 w-16 place-items-center overflow-hidden rounded-full bg-[#f2f4f7] text-ink-gray hover:bg-surface-behind">{picture ? <img src={picture} alt="" className="h-full w-full object-cover" /> : <Camera size={20} />}</button>
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const x = e.target.files?.[0]; if (x) setPicture(URL.createObjectURL(x)); }} />
        </div>
        <Field label="First name" need><input ref={first} autoFocus value={f.first} onChange={(e) => set({ first: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') save(false); }} className={INPUT_CLS} placeholder="First name" /></Field>
        <Field label="Last name"><input value={f.last} onChange={(e) => set({ last: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') save(false); }} className={INPUT_CLS} placeholder="Last name" /></Field>
        {several('emails', 'Email', 'Add email', 'email', 'name@example.com')}
        {several('phones', 'Phone', 'Add phone', 'tel', '(845) 555-0100')}
        <Field label="Contact type"><SelectField label="Contact type" className="w-full" value={f.type} options={[{ value: '', label: 'Select' }, ...TYPES.map((t) => ({ value: t, label: t }))]} onChange={(type) => set({ type })} /></Field>
        <Field label="Time zone"><SelectField label="Time zone" className="w-full" value={f.zone} options={[{ value: '', label: 'Select' }, ...TIMEZONES.map((t) => ({ value: t, label: t.replace(/^.*\//, '').replace(/_/g, ' ') }))]} onChange={(zone) => set({ zone })} /></Field>
        <div className="rounded border border-line">
          <div className="flex h-11 items-center justify-between border-b border-line px-3 text-sm font-medium text-ink">DND all channels<Switch label="DND all channels" on={f.all} onFlip={() => set({ all: !f.all })} /></div>
          {DND.map((c) => <label key={c} className="flex h-9 items-center gap-2.5 px-3 text-sm text-ink-strong"><input type="checkbox" className="tick" disabled={f.all} checked={f.all || f.off.includes(c)} onChange={() => set({ off: f.off.includes(c) ? f.off.filter((x) => x !== c) : [...f.off, c] })} />{c}</label>)}
        </div>
      </div>
    </Drawer>
  );
}
