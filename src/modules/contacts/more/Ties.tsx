/** "Associations" at the side of a customer: his company, and everybody who belongs to him. Link somebody who's there, press one and stand on that page. */
import { useState } from 'react';
import { Building2, Link2, Trash2, X } from 'lucide-react';
import type { Contact } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { useGo } from '@/components/shell/useGo';
import { fullName } from '@/utils';
import { INPUT, say } from '../../office/kit';
import { AS, tie, tiesOf } from './tied';
import { Related } from '../../objects/Related';

const CARD = 'rounded border border-line bg-surface p-3';
export function Ties({ contact, label, onClose }: { contact: Contact; label: string; onClose?: () => void }) {
  const s = useStore(), go = useGo(), l = tiesOf(s, contact.id), co = s.companies.find((x) => x.id === contact.companyId), [add, setAdd] = useState<{ who: string; as: string } | null>(null), first = contact.firstName || contact.lastName;
  const keep = () => { if (!add?.who || !add.as.trim()) return; if (add.who.startsWith('co_') && /^(company|works there|work)$/i.test(add.as)) s.setContactCompany(contact.id, add.who); else tie(contact.id, add.who, add.as); setAdd(null); say('They belong together now'); };
  return (
    <>
      <header className="flex h-12 shrink-0 items-center gap-2 border-b border-line px-4"><h2 className="min-w-0 flex-1 truncate text-sm font-medium text-ink">{label} ({l.length + +!!co})</h2><button onClick={() => setAdd(add ? null : { who: '', as: '' })} className="flex h-7 items-center gap-1 rounded px-1.5 text-13 text-ink hover:bg-surface-behind"><Link2 size={14} />Link existing</button>{onClose && <button onClick={onClose} aria-label="Close" className="grid h-7 w-7 place-items-center rounded text-ink hover:bg-surface-behind"><X size={16} /></button>}</header>
      <div data-tour="contacts.ties" className="min-h-0 flex-1 space-y-2.5 overflow-y-auto p-3.5">
        {add && <div className={`${CARD} space-y-3`}>
          <label className="block text-13 font-medium text-ink-strong">Who<select aria-label="Who belongs here" value={add.who} onChange={(e) => setAdd({ ...add, who: e.target.value })} className={`${INPUT} mt-1`}><option value="">Pick somebody</option><optgroup label="Customers">{[...s.contacts].filter((c) => c.id !== contact.id).sort((a, b) => a.lastName.localeCompare(b.lastName)).map((c) => <option key={c.id} value={c.id}>{fullName(c)}</option>)}</optgroup><optgroup label="Companies">{s.companies.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</optgroup></select></label>
          <label className="block text-13 font-medium text-ink-strong">Is {first}'s<input aria-label="What they are" list="ties-as" value={add.as} onChange={(e) => setAdd({ ...add, as: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && keep()} placeholder="brother, accountant, neighbor" className={`${INPUT} mt-1`} /><datalist id="ties-as">{AS.map((w) => <option key={w} value={w} />)}</datalist></label>
          <div className="flex justify-end gap-2"><Button size="sm" variant="secondary" onClick={() => setAdd(null)}>Cancel</Button><Button size="sm" disabled={!add.who || !add.as.trim()} onClick={keep}>Link</Button></div></div>}
        {co && <div data-id={co.id} className={`${CARD} flex items-center gap-2.5 text-sm`}><span className="grid h-8 w-8 place-items-center rounded-full bg-surface-sunken"><Building2 size={16} /></span><button onClick={() => go('/contacts?tab=companies')} className="min-w-0 flex-1 text-left"><b className="block truncate font-medium text-ink">{co.name}</b><span className="text-13 text-ink-gray">Primary company</span></button><button aria-label={`Take ${co.name} off`} onClick={() => s.setContactCompany(contact.id, undefined)} className="text-ink-subtle hover:text-bad"><Trash2 size={15} /></button></div>}
        {l.map((x) => <div key={x.tie.id} data-id={x.tie.id} className={`${CARD} flex items-center gap-2.5 text-sm`}>{x.company ? <span className="grid h-8 w-8 place-items-center rounded-full bg-surface-sunken"><Building2 size={16} /></span> : <Avatar name={x.name} size="sm" />}<button onClick={() => (x.company ? go('/contacts?tab=companies') : go('/contacts', ['contact', x.id]))} className="min-w-0 flex-1 text-left"><b className="block truncate font-medium text-ink">{x.name}</b><span className="block truncate text-13 text-ink-gray first-letter:uppercase">{x.is}</span></button><button aria-label={`Take ${x.name} off`} onClick={() => { s.dropFrom('ties', x.tie.id); say('Not linked any more'); }} className="text-ink-subtle hover:text-bad"><Trash2 size={15} /></button></div>)}
        {!l.length && !co && !add && <div className="px-4 py-14 text-center"><p className="text-sm text-ink-gray">Who belongs to {first}? Family, a company, the accountant.</p><Button size="sm" variant="secondary" className="mt-3" onClick={() => setAdd({ who: '', as: '' })}><Link2 size={14} />Link existing</Button></div>}
        <div className="-mx-3.5 border-t border-line"><Related object="contacts" id={contact.id} skip={['companies']} /></div>
      </div>
    </>
  );
}
