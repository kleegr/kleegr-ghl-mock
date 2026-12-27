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
import { TYPE_NAMES } from '@/parts/OwnList';
import type { FieldType } from '@/types';
import { CompanyObject } from './CompanyObject';
import { BOX, Choose, Head, Line, Sheet, Sign } from './ui';

const OURS: [string, string, LucideIcon, string, (s: ReturnType<typeof useStore.getState>) => number][] = [
  ['Tickets', 'Questions and complaints, each with a number, an owner and an answer', Ticket, '/tickets', (s) => s.tickets.length],
  ['Opportunities', 'Work that may come in, from the first call until it is won or lost', Target, '/opportunities', (s) => s.opportunities.length],
  ['Contacts', 'The people you deal with, and everything you know about them', BookUser, '/contacts', (s) => s.contacts.length],
  ['Companies', 'The businesses your contacts belong to', Building2, '/contacts?tab=companies', (s) => s.companies.length],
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
  if (q.get('part') === 'company') return <Sheet><CompanyObject onBack={() => go('/settings/objects')} /></Sheet>;
  return (
    <Sheet>
      <Head title="Objects" line="Manage and access all standard and custom objects. Create, edit, and update your objects easily"><Button size="lg" data-tour="settings.addConfig" onClick={() => setAdding(true)}><Plus size={16} />Add custom object</Button></Head>
      <section data-tour="settings.configSection" aria-label="Standard objects" className="mt-6"><h2 className="mb-3 text-base font-semibold text-ink">Standard objects</h2><div className="grid gap-4 lg:grid-cols-2">{OURS.map(([name, line, I, path, n]) => card(name, name, `${line} · ${n(s)}`, I, path, [['Open', () => go(path)], ['See its fields', () => go('/settings/fields')], ...(name === 'Companies' ? [['Settings', () => go('/settings/objects?part=company')] as [string, () => void]] : [])]))}</div></section>
      <section aria-label="Custom objects" className="mt-8"><h2 className="mb-3 text-base font-semibold text-ink">Custom objects</h2>
        {s.lists.length ? <div className="grid gap-4 lg:grid-cols-2">{s.lists.map((l) => card(l.id, l.many, `${l.fields.map((f) => f.name).join(', ')} · ${l.rows.length}`, icon(l.icon), `/lists/${l.id}`, [['Open', () => go(`/lists/${l.id}`)], ['See its fields', () => go('/settings/fields')], ['Delete', () => setOut(l.id)]]))}</div>
          : <p className="rounded-lg border border-dashed border-line-strong px-4 py-10 text-center text-sm text-ink-gray">Something you keep track of that isn't here yet, like permits, keys or vans? Add it as an object of your own.</p>}
      </section>
      {adding && <NewObject onClose={() => setAdding(false)} />}
      <Modal open={!!gone} onClose={() => setOut('')} size="sm" title={`Delete ${gone?.many}?`} footer={<><Button variant="secondary" onClick={() => setOut('')}>Cancel</Button><Button variant="danger" onClick={() => { s.made.filter((m) => m.from === out || m.place === `view:${out}`).forEach((m) => s.removeMade(m.id)); s.removeList(out); s.pin(`/lists/${out}`, false); s.pushToast({ title: `${gone?.many} is out`, variant: 'success' }); setOut(''); }}>Delete</Button></>}><p className="text-sm text-ink-strong">The list goes, with the {gone?.rows.length} lines in it.</p></Modal>
    </Sheet>
  );
}

function NewObject({ onClose }: { onClose: () => void }) {
  const s = useStore(), go = useNavigate(), [name, setName] = useState(''), [rows, setRows] = useState<Row[]>([{ name: '', type: 'text', options: '' }, { name: 'Customer', type: 'customer', options: '' }, { name: 'Status', type: 'choice', options: 'New, In work, Done' }]), [wrong, setWrong] = useState('');
  const set = (i: number, p: Partial<Row>) => setRows(rows.map((r, j) => (j === i ? { ...r, ...p } : r))), good = rows.filter((r) => r.name.trim());
  const save = () => {
    const kinds: Partial<Record<FieldType, string>> = { date: 'date', money: 'money', number: 'number', yesno: 'yes or no', customer: 'customer', picture: 'photo', signature: 'signature' };
    try { const b = build(useStore.getState, { name: name.trim(), kind: 'list', where: 'menu', fields: good.map((r) => `${r.name.trim()}${r.type === 'choice' ? `: ${r.options}` : kinds[r.type] ? `: ${kinds[r.type]}` : ''}`).join('; ') }); s.pushToast({ title: `${name.trim()} is there, with a page of its own`, variant: 'success' }); onClose(); go(b.path); }
    catch (e) { if (e instanceof Unclear) setWrong(e.message); else throw e; }
  };
  return (
    <Modal open onClose={onClose} title="Add custom object" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim() || !good.length} onClick={save}>Create object</Button></>}>
      <Line label="Name, for many" need hint="Permits, Keys, Vans"><input autoFocus className={BOX} value={name} placeholder="Permits" onChange={(e) => setName(e.target.value)} /></Line>
      <p className="mb-2 mt-5 text-sm font-medium text-ink-strong">What stands on each one</p>
      <ul className="space-y-2">{rows.map((r, i) => <li key={i} className="flex flex-wrap items-center gap-2"><input aria-label={`Name of field ${i + 1}`} className={`${BOX} min-w-0 flex-1`} value={r.name} placeholder={i ? 'Field name' : 'Permit number'} onChange={(e) => set(i, { name: e.target.value })} /><Choose className="w-40" label={`Kind of field ${i + 1}`} value={r.type} onChange={(v) => set(i, { type: v as FieldType })} options={TYPES.map((t): [string, string] => [t, TYPE_NAMES[t]])} /><Sign bad label={`Take field ${i + 1} out`} disabled={rows.length < 2} onPress={() => setRows(rows.filter((_, j) => j !== i))}><Trash2 size={15} /></Sign>{r.type === 'choice' && <input aria-label={`Choices of field ${i + 1}`} className={`${BOX} w-full`} value={r.options} placeholder="New, In work, Done" onChange={(e) => set(i, { options: e.target.value })} />}</li>)}</ul>
      <button onClick={() => setRows([...rows, { name: '', type: 'text', options: '' }])} className="mt-3 flex items-center gap-1.5 text-sm font-medium text-brand-link hover:underline"><Plus size={15} />Add a field</button>
      {wrong && <p role="alert" className="mt-3 text-sm text-bad">{wrong}</p>}
    </Modal>
  );
}
