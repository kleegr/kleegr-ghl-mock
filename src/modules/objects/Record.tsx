/** One record of a custom object, and the window for a new one: both come in from the right, laid out as in the real one (FACTS.md 3.7b). Nothing is kept before Save. */
import { useMemo, useState } from 'react';
import { CheckSquare, ChevronDown, CircleUserRound, ClipboardList, Copy, ExternalLink, Info, MoreVertical, PenLine, Plus, Search, Trash2, UsersRound, Waypoints, X } from 'lucide-react';
import type { ID, ListField, OwnList } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { useGo } from '@/components/shell/useGo';
import { Popover } from '@/modules/dashboard/Popover';
import { Own, OwnButtons } from '@/parts/Own';
import { Input } from '@/parts/blocks';
import { titleOf, type Rec, type Source, type Value } from '@/parts/source';
import { clock, dayYear } from '@/components/talk/channels';
import { newId } from '@/store/base';
import { at, dayKey } from '@/data/hours';
import { cx } from '@/utils';
import { say } from '../office/kit';
import { Related } from './Related';
import { SideWindow } from './Side';
import { join, labelFrom, manyOf, records, tiesOf } from './tie';

const PARTS = [['details', 'Details', Info], ['ties', 'Associations', Waypoints], ['tasks', 'Tasks', CheckSquare], ['notes', 'Notes', PenLine]] as const;
const twin = (list: OwnList, v: Value | undefined, but?: ID) => { const f = list.fields[0], w = String(v ?? '').trim().toLowerCase(); return !!list.unique && !!f && !!w && list.rows.some((r) => r.id !== but && String(r.values[f.id] ?? '').trim().toLowerCase() === w); };

export function RecordSide({ src, rec, list, onClose }: { src: Source; rec: Rec; list: OwnList; onClose: () => void }) {
  const s = useStore(), [part, setPart] = useState<(typeof PARTS)[number][0]>('details'), [v, setV] = useState<Record<ID, Value>>({}), [hide, setHide] = useState(false), [shut, setShut] = useState(false), [menu, setMenu] = useState(''), row = list.rows.find((r) => r.id === rec.id), name = titleOf(s, src, rec) || list.one, first = list.fields[0];
  const now = (f: ListField) => (f.id in v ? v[f.id] : rec.get(f.id)), changed = Object.keys(v).length > 0, double = first && first.id in v && twin(list, v[first.id], rec.id), change = (patch: Partial<OwnList['rows'][number]>) => s.updateList(list.id, { rows: list.rows.map((r) => (r.id === rec.id ? { ...r, ...patch } : r)) });
  const save = () => { const l = Object.entries(v); l.forEach(([f, x]) => src.set!(rec.id, f, x)); setV({}); say(`${list.one} updated`); };
  const people = (key: 'owner' | 'followers', on: ID[], press: (id: ID) => void) => <Popover open={menu === key} setOpen={(x) => setMenu(x ? key : '')} width="w-56" trigger={<button type="button" onClick={() => setMenu(menu === key ? '' : key)} aria-label={key === 'owner' ? 'Pick the owner' : 'Pick followers'} className="flex h-8 items-center gap-1.5 rounded px-2 text-sm text-ink-muted hover:bg-surface-sunken">{on.length ? <span className="text-ink">{on.map((id) => s.users.find((u) => u.id === id)?.name).filter(Boolean).join(', ')}</span> : <><Plus size={15} />Add</>}</button>}><div className="max-h-64 overflow-y-auto py-1">{s.users.map((u) => <button key={u.id} type="button" onClick={() => press(u.id)} className="flex h-9 w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken"><input type="checkbox" readOnly tabIndex={-1} className="tick pointer-events-none" checked={on.includes(u.id)} />{u.name}</button>)}</div></Popover>;
  return (
    <SideWindow tour="lists.record" id={rec.id} title={part === 'details' ? `Edit ${name} details` : name} onClose={onClose}
      more={<Popover open={menu === 'more'} setOpen={(x) => setMenu(x ? 'more' : '')} width="w-48" trigger={<button type="button" aria-label={`More about ${name}`} onClick={() => setMenu(menu === 'more' ? '' : 'more')} className="grid h-9 w-9 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><MoreVertical size={18} /></button>}><div className="py-1 text-sm"><button type="button" onClick={() => { setMenu(''); void navigator.clipboard?.writeText(rec.id).catch(() => undefined); say('Copied'); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-ink-strong hover:bg-surface-sunken"><Copy size={15} />Copy record ID</button><button type="button" onClick={() => { s.removeRow(list.id, rec.id); say(`${list.one} deleted`); onClose(); }} className="flex w-full items-center gap-2 px-3 py-2 text-left text-bad hover:bg-surface-sunken"><Trash2 size={15} />Delete record</button></div></Popover>}
      rail={PARTS.map(([k, label, I]) => <button key={k} type="button" aria-label={label} title={label} aria-pressed={part === k} onClick={() => setPart(k)} className={cx('grid h-10 w-10 place-items-center rounded-md', part === k ? 'bg-brand-soft text-brand' : 'text-ink-muted hover:bg-surface-sunken')}><I size={20} strokeWidth={1.8} /></button>)}
      foot={part === 'details' ? <><Button variant="secondary" onClick={() => (changed ? setV({}) : onClose())}>Cancel</Button><Button disabled={!changed || !!double} onClick={save}>Save</Button></> : undefined}>
      {part === 'details' && <div className="px-5 pb-6 pt-6">
        <h3 className="text-2xl font-semibold text-ink">{name}</h3>
        <p className="mt-4 flex h-9 items-center gap-2 text-sm text-ink-muted"><CircleUserRound size={16} />Owner<span className="ml-auto">{people('owner', row?.ownerId ? [row.ownerId] : [], (id) => { change({ ownerId: row?.ownerId === id ? undefined : id }); setMenu(''); })}</span></p>
        <p className="flex h-9 items-center gap-2 text-sm text-ink-muted"><UsersRound size={16} />Followers<span className="ml-auto">{people('followers', row?.followers ?? [], (id) => change({ followers: row?.followers?.includes(id) ? row.followers.filter((x) => x !== id) : [...(row?.followers ?? []), id] }))}</span></p>
        <OwnButtons on={src.id} id={rec.id} />
        <p className="mt-4 border-b border-line"><span className="-mb-px inline-block border-b-2 border-brand px-1 pb-2.5 text-sm font-semibold text-brand-link">All fields</span></p>
        <label className="flex cursor-pointer items-center gap-2.5 py-4 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={hide} onChange={() => setHide(!hide)} />Hide empty fields & folders</label>
        <button type="button" aria-expanded={!shut} onClick={() => setShut(!shut)} className="-mx-5 flex h-[44px] w-[calc(100%+40px)] items-center gap-2 bg-surface-sunken px-5 text-left text-sm font-semibold text-ink"><ChevronDown size={16} className={cx('transition-transform', shut && '-rotate-90')} />{list.one} Info</button>
        {!shut && <div className="space-y-4 pt-4">{src.fields.filter((f) => !hide || (now(f) !== '' && now(f) !== undefined)).map((f) => <Input key={f.id} f={f} value={now(f)} onChange={(x) => setV((w) => { const n = { ...w, [f.id]: x }; if (x === rec.get(f.id)) delete n[f.id]; return n; })} />)}{double && <p role="alert" className="text-sm text-bad">There is a {list.one.toLowerCase()} by that name already.</p>}</div>}
        <div className="mt-6 space-y-4"><Own on={src.id} id={rec.id} buttons={false} /></div>
      </div>}
      {part === 'ties' && <Related object={list.id} id={rec.id} />}
      {part === 'tasks' && <Tasks row={rec.id} contactId={rec.contactId} name={name} />}
      {part === 'notes' && <Notes notes={row?.notes ?? []} onChange={(notes) => change({ notes })} />}
    </SideWindow>
  );
}

const Empty = ({ I, title, line, button, press }: { I: typeof Info; title: string; line: string; button: string; press: () => void }) => <div className="px-6 py-16 text-center"><span className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-brand-soft text-brand"><I size={22} /></span><p className="mt-3 text-base font-semibold text-ink">{title}</p><p className="mt-1 text-sm text-ink-muted">{line}</p><Button className="mt-4" onClick={press}><Plus size={16} />{button}</Button></div>;
const FIND = 'flex h-9 items-center gap-2 rounded border border-line-strong px-2.5 text-ink-gray focus-within:border-brand';

function Tasks({ row, contactId, name }: { row: ID; contactId?: ID; name: string }) {
  const s = useStore(), go = useGo(), me = s.users.find((u) => u.isCurrentUser)?.id ?? s.users[0]?.id, [q, setQ] = useState(''), [make, setMake] = useState<{ title: string; day: string; who: ID } | null>(null), l = s.tasks.filter((t) => t.rowId === row && t.title.toLowerCase().includes(q.trim().toLowerCase())).sort((a, b) => Number(a.status === 'completed') - Number(b.status === 'completed') || +new Date(a.dueDate) - +new Date(b.dueDate)), any = s.tasks.some((t) => t.rowId === row);
  const start = () => setMake({ title: '', day: dayKey(Date.now() + 864e5), who: me });
  return (
    <div className="px-5 py-4" data-tour="objects.tasks">
      <p className="mb-3 flex items-center justify-between"><b className="text-base font-semibold text-ink">Tasks</b><button type="button" onClick={start} className="flex h-8 items-center gap-1.5 rounded px-2 text-sm font-medium text-ink-strong hover:bg-surface-sunken"><Plus size={16} />Add</button></p>
      <label className={FIND}><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search by title" placeholder="Search by title" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" /></label>
      {make && <div className="mt-3 space-y-3 rounded-lg border border-line p-3"><input autoFocus aria-label="Task title" className="field" value={make.title} placeholder={`Call about ${name}`} onChange={(e) => setMake({ ...make, title: e.target.value })} /><div className="grid grid-cols-2 gap-2"><input type="date" aria-label="Due date" className="field" value={make.day} onChange={(e) => setMake({ ...make, day: e.target.value })} /><select aria-label="Assigned to" className="field" value={make.who} onChange={(e) => setMake({ ...make, who: e.target.value })}>{s.users.map((u) => <option key={u.id} value={u.id}>{u.name}</option>)}</select></div><div className="flex justify-end gap-2"><Button size="sm" variant="secondary" onClick={() => setMake(null)}>Cancel</Button><Button size="sm" disabled={!make.title.trim() || !make.day} onClick={() => { s.addTask({ title: make.title.trim(), dueDate: new Date(at(+new Date(`${make.day}T12:00`), 1020)).toISOString(), assigneeId: make.who, contactId, rowId: row }); setMake(null); }}>Save</Button></div></div>}
      <div className="mt-3 space-y-2">{l.map((t) => <div key={t.id} data-id={t.id} className="flex items-start gap-3 rounded-lg border border-line px-3 py-2.5"><input type="checkbox" aria-label={`Done: ${t.title}`} className="tick mt-0.5" checked={t.status === 'completed'} onChange={() => s.updateTask(t.id, { status: t.status === 'completed' ? 'open' : 'completed' })} /><button type="button" onClick={() => go('/productivity', ['task', t.id])} className="min-w-0 flex-1 text-left"><span className={cx('block text-sm font-medium', t.status === 'completed' ? 'text-ink-gray line-through' : 'text-ink')}>{t.title}</span><span className="text-13 text-ink-gray">{dayYear(t.dueDate)} · {s.users.find((u) => u.id === t.assigneeId)?.name}</span></button><button type="button" aria-label={`Delete ${t.title}`} onClick={() => s.removeTask(t.id)} className="text-ink-subtle hover:text-bad"><Trash2 size={15} /></button></div>)}</div>
      {!any && !make && <Empty I={ClipboardList} title="No tasks yet" line="Stay organized by creating your first task." button="Add task" press={start} />}
    </div>
  );
}
function Notes({ notes, onChange }: { notes: NonNullable<OwnList['rows'][number]['notes']>; onChange: (l: NonNullable<OwnList['rows'][number]['notes']>) => void }) {
  const s = useStore(), me = s.users.find((u) => u.isCurrentUser), [q, setQ] = useState(''), [w, setW] = useState<string | null>(null), l = notes.filter((n) => n.body.toLowerCase().includes(q.trim().toLowerCase()));
  return (
    <div className="px-5 py-4" data-tour="objects.notes">
      <b className="text-base font-semibold text-ink">Notes</b>
      <button type="button" onClick={() => setW('')} className="mt-3 flex h-10 w-full items-center justify-center gap-1.5 rounded bg-brand-soft text-sm font-semibold text-brand-link hover:bg-[#d1e0ff]"><Plus size={16} />Add note</button>
      <label className={cx(FIND, 'mt-3')}><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search notes" placeholder="Search notes" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" /></label>
      {w !== null && <div className="mt-3 rounded-lg border border-line p-3"><textarea autoFocus rows={4} aria-label="Your note" className="field !h-auto py-2" value={w} onChange={(e) => setW(e.target.value)} placeholder="What should everybody know?" /><div className="mt-2 flex justify-end gap-2"><Button size="sm" variant="secondary" onClick={() => setW(null)}>Cancel</Button><Button size="sm" disabled={!w.trim()} onClick={() => { onChange([{ id: newId('note'), body: w.trim(), at: new Date().toISOString(), by: me?.id }, ...notes]); setW(null); say('Note added'); }}>Save</Button></div></div>}
      <div className="mt-3 space-y-2">{l.map((n) => <article key={n.id} data-id={n.id} className="rounded-lg border border-line px-3.5 py-3"><p className="whitespace-pre-wrap text-sm text-ink">{n.body}</p><p className="mt-1.5 flex items-center text-13 text-ink-gray"><span className="flex-1">{s.users.find((u) => u.id === n.by)?.name ?? 'The office'}, {dayYear(n.at)} at {clock(n.at)}</span><button type="button" aria-label="Delete this note" onClick={() => onChange(notes.filter((x) => x.id !== n.id))} className="hover:text-bad"><Trash2 size={14} /></button></p></article>)}</div>
      {!notes.length && w === null && <Empty I={PenLine} title="No notes yet" line="Keep track of important details by adding your first note" button="Add note" press={() => setW('')} />}
    </div>
  );
}

/** What the window for a new one asks: the fields he picked, in his order, and the ties he put in. */
export const asks = (list: OwnList): (ListField | { tie: ID })[] => { const l = list.ask ?? list.fields.map((f) => f.id), first = list.fields[0]; return [...(first && !l.includes(first.id) ? [first] : []), ...l.flatMap((id): (ListField | { tie: ID })[] => { if (id.startsWith('tie:')) return [{ tie: id.slice(4) }]; const f = list.fields.find((x) => x.id === id); return f ? [f] : []; })]; };
export function AddSide({ list, onClose, onOpen, preview }: { list: OwnList; onClose: () => void; onOpen?: (id: string) => void; /** Only to look at. */ preview?: boolean }) {
  const s = useStore(), go = useGo(), [v, setV] = useState<Record<string, Value>>({}), [t, setT] = useState<Record<ID, ID>>({}), first = list.fields[0], l = asks(list), ties = useMemo(() => tiesOf(s, list.id), [s, list.id]);
  const need = l.filter((f): f is ListField => 'id' in f && (f.id === first?.id || !!f.must)), missing = need.some((f) => f.type !== 'yesno' && (v[f.id] ?? '') === ''), double = first && twin(list, v[first.id]);
  const save = (more?: boolean) => { const r = s.addRow(list.id, v); Object.entries(t).forEach(([tie, to]) => { const x = ties.find((y) => y.id === tie); if (x && to) join(x, list.id, r.id, to); }); say(`${list.one} added`); setV({}); setT({}); if (!more) { onClose(); onOpen?.(r.id); } };
  return (
    <SideWindow tour="lists.new" title={`Add ${list.one}`} wide={420} onClose={onClose} foot={preview ? <Button variant="secondary" onClick={onClose}>Close the preview</Button> : <><button type="button" disabled={missing || double} onClick={() => save(true)} className="mr-auto text-sm font-medium text-ink-strong hover:text-brand disabled:text-ink-subtle">Save and add another</button><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={missing || double} onClick={() => save()}>Save</Button></>}>
      <div className="space-y-4 px-5 py-4">
        {!preview && <p className="text-right"><button type="button" onClick={() => go(`/settings/objects?part=${list.id}&view=form`)} className="inline-flex items-center gap-1.5 text-sm font-medium text-brand-link underline">Customize form<ExternalLink size={14} /></button></p>}
        {l.map((f) => { if ('id' in f) return <Input key={f.id} f={need.includes(f) ? { ...f, name: `${f.name} *` } : f} value={v[f.id] ?? ''} onChange={(x) => setV((w) => ({ ...w, [f.id]: x }))} />; const x = ties.find((y) => y.id === f.tie); if (!x) return null; const to = x.a === list.id ? x.b : x.a; return <label key={f.tie} className="block text-sm font-medium text-ink-strong">{labelFrom(x, list.id)}<select aria-label={labelFrom(x, list.id)} className="field mt-1" value={t[x.id] ?? ''} onChange={(e) => setT({ ...t, [x.id]: e.target.value })}><option value="">{`Pick from ${manyOf(s, to)}`}</option>{records(s, to).slice(0, 200).map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}</select></label>; })}
        {double && <p role="alert" className="flex items-center gap-1.5 text-sm text-bad"><X size={14} />There is a {list.one.toLowerCase()} by that name already.</p>}
      </div>
    </SideWindow>
  );
}
