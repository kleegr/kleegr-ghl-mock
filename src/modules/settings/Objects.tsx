/** Every kind of record there is: the ones everybody has, and his own. */
import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { BookUser, Building2, EllipsisVertical, Plus, Target, Ticket, Trash2, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { Popover } from '@/modules/dashboard/Popover';
import { build, Unclear } from '@/parts/make';
import { icon } from '@/parts/icons';
import { plural } from '@/parts/words';
import { TYPE_NAMES } from '@/parts/OwnList';
import type { FieldType } from '@/types';
import { ObjectSettings, StandardObject } from '../objects/ObjectSettings';
import { dropTie, manyOf } from '../objects/tie';
import { CompanyObject } from './CompanyObject';
import { BOX, Choose, Head, Line, Sheet, Sign } from './ui';

const OURS: [string, string, LucideIcon, string, (s: ReturnType<typeof useStore.getState>) => number, string][] = [
  ['Tickets', 'Questions and complaints, each with a number, an owner and an answer', Ticket, '/tickets', (s) => s.tickets.length, 'tickets'],
  ['Opportunities', 'Work that may come in, from the first call until it is won or lost', Target, '/opportunities', (s) => s.opportunities.length, 'deals'],
  ['Contacts', 'The people you deal with, and everything you know about them', BookUser, '/contacts', (s) => s.contacts.length, 'contacts'],
  ['Companies', 'The businesses your contacts belong to', Building2, '/contacts?tab=companies', (s) => s.companies.length, 'companies'],
];
type Row = { name: string; type: FieldType; options: string };
const TYPES: FieldType[] = ['text', 'choice', 'date', 'money', 'number', 'yesno', 'customer', 'picture', 'signature'];

export function Objects() {
  usePagePath('Object Settings'); const s = useStore(), go = useNavigate(), [q] = useSearchParams(), [open, setOpen] = useState(''), [adding, setAdding] = useState(false), [out, setOut] = useState('');
  const card = (id: string, name: string, line: string, I: LucideIcon, path: string, more: [string, () => void][]) => (
    <article key={id} data-id={id} className="flex h-[97px] overflow-hidden rounded-lg border border-line shadow-xs hover:border-brand-line">
      <span className="grid w-[58px] shrink-0 place-items-center border-r border-line"><span className="grid h-8 w-8 place-items-center rounded-full bg-[#d1e0ff] text-brand ring-4 ring-[#eff4ff]"><I size={16} strokeWidth={1.9} /></span></span>
      <button onClick={() => go(path)} className="flex min-w-0 flex-1 flex-col items-start px-3.5 pt-4 text-left"><b className="block max-w-full truncate text-[15px] font-semibold text-ink">{name}</b><span className="mt-0.5 line-clamp-2 text-sm text-ink-gray">{line}</span></button>
      <span className="pr-2 pt-2.5"><Popover open={open === id} setOpen={(x) => setOpen(x ? id : '')} width="w-44" trigger={<Sign label={`More about ${name}`} onPress={() => setOpen(open === id ? '' : id)}><EllipsisVertical size={18} /></Sign>}><div className="py-1">{more.map(([w, f]) => <button key={w} onClick={() => { setOpen(''); f(); }} className="flex h-9 w-full items-center px-3 text-sm text-ink-strong hover:bg-surface-sunken">{w}</button>)}</div></Popover></span>
    </article>
  );
  const gone = s.lists.find((l) => l.id === out);
  const part = q.get('part'), mine = s.lists.find((l) => l.id === part), std = OURS.find((o) => o[5] === part), back = () => go('/settings/objects');
  const del = <Modal open={!!gone} onClose={() => setOut('')} size="sm" title={`Delete ${gone?.many}?`} footer={<><Button variant="secondary" onClick={() => setOut('')}>Cancel</Button><Button variant="danger" onClick={() => { s.made.filter((m) => m.from === out || m.place === `view:${out}`).forEach((m) => s.removeMade(m.id)); s.objectTies.filter((t) => t.a === out || t.b === out).forEach((t) => dropTie(t)); s.removeList(out); s.pin(`/lists/${out}`, false); s.pushToast({ title: `${gone?.many} is out`, variant: 'success' }); setOut(''); if (mine) back(); }}>Delete</Button></>}><p className="text-sm text-ink-strong">The list goes, with the {gone?.rows.length} lines in it.</p></Modal>;
  if (part === 'company' || part === 'companies') return <Sheet><CompanyObject onBack={back} /></Sheet>;
  if (std) return <Sheet><StandardObject key={std[5]} id={std[5]} I={std[2]} onBack={back} /></Sheet>;
  if (mine) return <Sheet><ObjectSettings list={mine} onBack={back} onDelete={() => setOut(mine.id)} />{del}</Sheet>;
  return (
    <Sheet>
      <Head title="Objects" line="Manage and access all standard and custom objects. Create, edit, and update your objects easily"><Button size="lg" data-tour="settings.addConfig" disabled={s.lists.length >= 10} title={s.lists.length >= 10 ? 'Ten custom objects are the most one account can have' : undefined} onClick={() => setAdding(true)}><Plus size={16} />Add custom object</Button></Head>
      <section data-tour="settings.configSection" aria-label="Standard objects" className="mt-6"><h2 className="mb-3 text-base font-semibold text-ink">Standard objects</h2><div className="grid gap-4 lg:grid-cols-2">{OURS.map(([, line, I, path, n, id]) => card(id, manyOf(s, id), `${line} · ${n(s)}`, I, `/settings/objects?part=${id}`, [['Edit', () => go(`/settings/objects?part=${id}`)], [`Open ${manyOf(s, id)}`, () => go(path)], ['Add custom fields', () => go(`/settings/fields?of=${id === 'contacts' ? 'customers' : id}`)]]))}</div></section>
      <section aria-label="Custom objects" className="mt-8"><h2 className="mb-3 text-base font-semibold text-ink">Custom objects</h2>
        {s.lists.length ? <div className="grid gap-4 lg:grid-cols-2">{s.lists.map((l) => card(l.id, l.many, `${l.about || l.fields.map((f) => f.name).join(', ')} · ${l.rows.length}`, icon(l.icon), `/settings/objects?part=${l.id}`, [['Delete', () => setOut(l.id)], ['Edit', () => go(`/settings/objects?part=${l.id}`)], ['Add custom fields', () => go(`/settings/fields?of=${l.id}`)], [`Open ${l.many}`, () => go(`/lists/${l.id}`)]]))}</div>
          : <p className="rounded-lg border border-dashed border-line-strong px-4 py-10 text-center text-sm text-ink-gray">Something you keep track of that isn't here yet, like permits, keys or vans? Add it as an object of your own.</p>}
      </section>
      {adding && <NewObject onClose={() => setAdding(false)} />}
      {del}
    </Sheet>
  );
}

function NewObject({ onClose }: { onClose: () => void }) {
  const s = useStore(), go = useNavigate(), [one, setOne] = useState(''), [name, setName] = useState(''), [first, setFirst] = useState(''), [about, setAbout] = useState(''), [rows, setRows] = useState<Row[]>([{ name: 'Customer', type: 'customer', options: '' }, { name: 'Status', type: 'choice', options: 'New, In work, Done' }]), [wrong, setWrong] = useState('');
  const set = (i: number, p: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...p } : r))), good = [{ name: first, type: 'text' as FieldType, options: '' }, ...rows].filter((r) => r.name.trim()), word = (w: string) => { setOne(w); if (!name || name === plural(one.trim())) setName(w.trim() ? plural(w.trim()) : ''); };
  const save = () => {
    const kinds: Partial<Record<FieldType, string>> = { date: 'date', money: 'money', number: 'number', yesno: 'yes or no', customer: 'customer', picture: 'photo', signature: 'signature' };
    try { const b = build(useStore.getState, { name: name.trim(), kind: 'list', where: 'menu', fields: good.map((r) => `${r.name.trim()}${r.type === 'choice' ? `: ${r.options}` : kinds[r.type] ? `: ${kinds[r.type]}` : ''}`).join('; ') }); const id = b.path.match(/^\/lists\/([^?]+)/)?.[1]; if (id) s.updateList(id, { one: one.trim(), many: name.trim(), about: about.trim() || undefined }); s.pushToast({ title: `${name.trim()} is there, with a page of its own`, variant: 'success' }); onClose(); go(b.path); }
    catch (e) { if (e instanceof Unclear) setWrong(e.message); else throw e; }
  };
  return (
    <Modal open onClose={onClose} title="Add custom object" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!one.trim() || !name.trim() || !first.trim()} onClick={save}>Create object</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2"><Line label="Custom object (singular)" need hint="Example: Car"><input autoFocus className={BOX} value={one} placeholder="Permit" onChange={(e) => word(e.target.value)} /></Line><Line label="Custom object (plural)" need hint="Example: Cars"><input className={BOX} value={name} placeholder="Permits" onChange={(e) => setName(e.target.value)} /></Line>
        <Line label="Primary display field" need hint="Example: VIN number"><input className={BOX} value={first} placeholder={`${one.trim() || 'Permit'} number`} onChange={(e) => setFirst(e.target.value)} /></Line><Line label="Description"><input className={BOX} maxLength={100} value={about} placeholder="What it is for" onChange={(e) => setAbout(e.target.value)} /></Line></div>
      <p className="mb-2 mt-5 text-sm font-medium text-ink-strong">What else stands on each one</p>
      <ul className="space-y-2">{rows.map((r, i) => <li key={i} className="flex flex-wrap items-center gap-2"><input aria-label={`Name of field ${i + 1}`} className={`${BOX} min-w-0 flex-1`} value={r.name} placeholder="Field name" onChange={(e) => set(i, { name: e.target.value })} /><Choose className="w-40" label={`Kind of field ${i + 1}`} value={r.type} onChange={(v) => set(i, { type: v as FieldType })} options={TYPES.map((t): [string, string] => [t, TYPE_NAMES[t]])} /><Sign bad label={`Take field ${i + 1} out`} onPress={() => setRows(rows.filter((_, j) => j !== i))}><Trash2 size={15} /></Sign>{r.type === 'choice' && <input aria-label={`Choices of field ${i + 1}`} className={`${BOX} w-full`} value={r.options} placeholder="New, In work, Done" onChange={(e) => set(i, { options: e.target.value })} />}</li>)}</ul>
      <button onClick={() => setRows([...rows, { name: '', type: 'text', options: '' }])} className="mt-3 flex items-center gap-1.5 text-sm font-medium text-brand-link hover:underline"><Plus size={15} />Add a field</button>
      {wrong && <p role="alert" className="mt-3 text-sm text-bad">{wrong}</p>}
    </Modal>
  );
}
