import { useEffect, useRef, useState } from 'react';
import { ArrowDownLeft, BellOff, ExternalLink, Info, Mail, MessageSquareText, Pencil, Smartphone, Trash2, User } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { Flag } from '@/components/shell/icons';
import { useGo } from '@/components/shell/useGo';
import { Switch } from '@/components/contact/ContactDetails';
import { asksFor } from '../more/boxes';
import { cx } from '@/utils';
import { Drawer, Field, INPUT_CLS } from '@/components/ui/Drawer';
import { TIMEZONES } from '../data';
import { INBOUND } from '@/data/shut';

const TYPES = ['Lead', 'Customer', 'Supplier', 'Partner'];
const DND = [['Email', Mail], ['Text messages', MessageSquareText], ['Calls & voicemail', Smartphone]] as const;
const IN = 'Inbound calls and texts', KEY: Record<string, string> = { 'Calls & voicemail': 'dnd Calls and voicemail', [IN]: INBOUND };
const EMPTY = { first: '', last: '', emails: [''], phones: [''], kinds: [''], type: '', zone: '', off: [] as string[], all: false };

/** "Add Contact", from the right. Save wakes up as soon as there's a name. */
export function AddContactDrawer({ open, onClose, onCreated }: { open: boolean; onClose: () => void; onCreated: (contact: Contact) => void }) {
  const { addContact, pushToast } = useStore.getState();
  const [f, setF] = useState(EMPTY);
  const [picture, setPicture] = useState<string | null>(null);
  const go = useGo();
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
      customFields: { ...(f.type && { type: f.type }), ...(f.zone && { timezone: f.zone }), ...(f.kinds[0] && { phone_type: f.kinds[0] }), ...(moreEmails.length && { second_email: moreEmails.join(', ') }), ...(morePhones.length && { second_phone: morePhones.join(', ') }), ...Object.fromEntries(f.off.map((c) => [KEY[c] ?? `dnd ${c}`, true])) },
    });
    pushToast({ title: `${f.first.trim()} added`, variant: 'success' });
    if (another) { setF(EMPTY); setPicture(null); first.current?.focus(); } else { onClose(); onCreated(made); }
  };

  const prefs = useStore((x) => x.prefs), shows = { photo: asksFor({ prefs }, 'photo'), email: asksFor({ prefs }, 'email'), phone: asksFor({ prefs }, 'phone'), type: asksFor({ prefs }, 'type'), zone: asksFor({ prefs }, 'zone'), dnd: asksFor({ prefs }, 'dnd') };

  const several = (key: 'emails' | 'phones', label: string, add: string, hint: string) => (
    <div>
      <p className="text-sm font-semibold text-ink-strong">{label}</p>
      {f[key].map((v, i) => (
        <span key={i} className="mt-1 flex items-center gap-1.5">
          <span title={i === 0 ? 'The main one' : ''} aria-hidden className={cx('h-3 w-3 shrink-0 rounded-full', i === 0 ? 'border-[3.5px] border-brand' : 'border border-line-strong')} />
          {key === 'phones' && <SelectField label="Kind of phone" className="w-24 shrink-0" value={f.kinds[i] ?? ''} options={[{ value: '', label: 'Select' }, ...['Mobile', 'Home', 'Work'].map((k) => ({ value: k, label: k }))]} onChange={(k) => set({ kinds: f.phones.map((_, n) => (n === i ? k : f.kinds[n] ?? '')) })} />}
          <span className="relative min-w-0 flex-1">{key === 'phones' && <span className="absolute left-2 top-1/2 -translate-y-1/2"><Flag size={16} /></span>}<input aria-label={`${label}${i ? ` ${i + 1}` : ''}`} type={key === 'phones' ? 'tel' : 'email'} value={v} placeholder={hint} onChange={(e) => set({ [key]: f[key].map((x, n) => (n === i ? e.target.value : x)) })} className={cx(INPUT_CLS, key === 'phones' && '!pl-8')} /></span>
          <button aria-label={`Take this ${label.toLowerCase()} away`} disabled={f[key].length === 1 && !v} onClick={() => set({ [key]: f[key].length === 1 ? [''] : f[key].filter((_, n) => n !== i) })} className="grid h-8 w-7 shrink-0 place-items-center rounded border border-line text-ink-strong hover:text-bad disabled:hover:text-ink-strong"><Trash2 size={14} /></button>
        </span>
      ))}
      <button onClick={() => set({ [key]: [...f[key], ''] })} className="mt-1 text-xs font-medium text-[#8a94a6] hover:text-brand">+ {add}</button>
    </div>
  );
  const box = (c: string) => <input type="checkbox" aria-label={c} className="tick ml-auto" disabled={f.all} checked={f.all || f.off.includes(c)} onChange={() => set({ off: f.off.includes(c) ? f.off.filter((x) => x !== c) : [...f.off, c] })} />;

  return (
    <Drawer
      open={open} onClose={onClose} title="Add Contact"
      footer={<><button disabled={!ready} onClick={() => save(true)} className="mr-auto text-sm font-medium text-brand-link disabled:text-ink-subtle">Save and add another</button><Button variant="secondary" onClick={onClose}>Cancel</Button><Button data-tour="contacts.addSubmit" disabled={!ready} onClick={() => save(false)}>Save</Button></>}
    >
      <div data-tour="contacts.addModal" className="space-y-3">
        <div className={cx(!shows.photo && 'hidden')}>
          <p className="mb-1.5 flex items-center justify-between text-sm font-semibold text-ink-strong">Contact image<button onClick={() => { onClose(); go('/contacts?tab=look'); }} className="flex items-center gap-1 text-13 font-medium text-brand-link hover:underline">Customize form<ExternalLink size={13} /></button></p>
          <button onClick={() => file.current?.click()} aria-label="Choose a picture" className="relative block h-16 w-16 rounded-full bg-[#f2f4f7] text-ink-gray hover:bg-surface-behind">{picture ? <img src={picture} alt="" className="h-full w-full rounded-full object-cover" /> : <User size={28} className="mx-auto" />}<Pencil size={14} className="absolute bottom-0.5 right-0.5 rounded bg-surface text-ink" /></button>
          <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const x = e.target.files?.[0]; if (x) setPicture(URL.createObjectURL(x)); }} />
        </div>
        <Field label="First name" need><input ref={first} autoFocus value={f.first} onChange={(e) => set({ first: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') save(false); }} className={INPUT_CLS} placeholder="Enter First name" /></Field>
        <Field label="Last name"><input value={f.last} onChange={(e) => set({ last: e.target.value })} onKeyDown={(e) => { if (e.key === 'Enter') save(false); }} className={INPUT_CLS} placeholder="Enter Last name" /></Field>
        {shows.email && several('emails', 'Email', 'Add email', 'Please enter email address')}
        {shows.phone && several('phones', 'Phone', 'Add phone', 'Enter phone number')}
        {shows.type && <Field label="Contact type"><SelectField label="Contact type" className="w-full" value={f.type} options={[{ value: '', label: 'Select Contact type' }, ...TYPES.map((t) => ({ value: t, label: t }))]} onChange={(type) => set({ type })} /></Field>}
        {shows.zone && <Field label="Time zone"><SelectField label="Time zone" className="w-full" value={f.zone} options={[{ value: '', label: 'Select Time zone' }, ...TIMEZONES.map((t) => ({ value: t, label: t.replace(/^.*\//, '').replace(/_/g, ' ') }))]} onChange={(zone) => set({ zone })} /></Field>}
        <div className={cx('rounded border border-line px-4 py-2 text-sm text-ink-strong', !shows.dnd && 'hidden')}>
          <div className="flex h-7 items-center gap-2"><BellOff size={15} />DND all channels<span className="ml-auto"><Switch label="DND all channels" on={f.all} onFlip={() => set({ all: !f.all })} /></span></div>
          {DND.map(([c, Icon]) => <label key={c} className="flex h-6 cursor-pointer items-center gap-2 pl-6"><Icon size={15} />{c}{box(c)}</label>)}
          <p className="my-1.5 flex items-center gap-3 text-xs text-ink-gray before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line">OR</p>
          <label className="flex h-6 cursor-pointer items-center gap-2"><ArrowDownLeft size={15} />{IN}<Info size={14} aria-label="Calls and texts from this contact won't come in" /><input type="checkbox" aria-label={IN} className="tick ml-auto" checked={f.off.includes(IN)} onChange={() => set({ off: f.off.includes(IN) ? f.off.filter((x) => x !== IN) : [...f.off, IN] })} /></label>
        </div>
      </div>
    </Drawer>
  );
}
