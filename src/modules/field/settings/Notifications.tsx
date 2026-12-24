/** Who hears what. To the customer: real automations. To the office: a line under the bell. */
import { useState } from 'react';
import { ExternalLink, Pencil } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { rulesOf, type SendBy } from '@/store/fieldRules';
import { box, Field, Switch } from '../bits';
import { act } from '../useField';
import { BY, CUSTOMER, noteNow, OFFICE, switchNote, wordNote, type CustomerNote } from './notes';
import { Flip, Sheet } from './kit';

export function ToCustomers() {
  const s = useStore(), go = useGo(), [edit, setEdit] = useState<{ n: CustomerNote; text: string; by: SendBy | '' } | null>(null);
  return (
    <Sheet title="Notifications to customers" sub="Each one goes out by itself when it's on." tour="field.messages">
      {CUSTOMER.map((n) => { const now = noteNow(s, n); return (
        <div key={n.id} data-id={now.auto?.id ?? n.id} className="py-4 last:pb-0">
          <div className="flex items-start gap-3"><span className="min-w-0 flex-1"><b className="block text-sm font-medium text-ink">{n.name}</b><span className="text-13 text-ink-gray">{n.about}</span></span><Switch on={now.on} label={n.name} tour="field.messages.switch" onChange={(on) => switchNote(act(), n, on)} /></div>
          <div className="mt-2 flex items-start gap-2 rounded-md bg-surface-sunken px-3 py-2 text-sm text-ink-muted"><span className="min-w-0 flex-1">{now.text}<span className="mt-0.5 block text-xs text-ink-gray">{BY.find((b) => b.value === now.by)?.label}</span></span><button type="button" aria-label={`Change the words of ${n.name}`} title="Change the words" data-tour="field.messages.words" onClick={() => setEdit({ n, text: now.text, by: now.by })} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-line hover:text-ink"><Pencil size={14} /></button>{now.auto && <button type="button" aria-label={`Open the automation of ${n.name}`} title="Open the automation" onClick={() => go('/automations', ['workflow', now.auto!.id])} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-line hover:text-ink"><ExternalLink size={14} /></button>}</div>
        </div>); })}
      {edit && <Modal open onClose={() => setEdit(null)} title={edit.n.name} size="sm" footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button disabled={!edit.text.trim()} data-tour="field.messages.save" onClick={() => { wordNote(act(), edit.n, edit.text.trim(), edit.by); setEdit(null); }}>Save</Button></>}><div className="space-y-4"><Field label="Send by"><select className={box} value={edit.by} onChange={(e) => setEdit({ ...edit, by: e.target.value as SendBy | '' })}>{BY.filter((b) => b.value || edit.n.own).map((b) => <option key={b.value} value={b.value}>{b.label}</option>)}</select></Field><Field label="Message" hint="{first} is the customer, {worker} who comes, {when} the time."><textarea className={`${box} h-28 resize-none py-2`} value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} /></Field></div></Modal>}
    </Sheet>
  );
}

export function ToOffice() {
  const s = useStore(), office = rulesOf(s).office;
  return <Sheet title="Notifications to your office" sub="They stand under the bell on top." tour="field.office">{OFFICE.map((n) => <div key={n.id} className="py-4 last:pb-0"><Flip label={n.name} line={n.about} on={office[n.id]} tour="field.office.switch" onChange={(on) => act().setFieldRules({ office: { ...rulesOf(act()).office, [n.id]: on } })} /></div>)}</Sheet>;
}
