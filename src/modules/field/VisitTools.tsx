/** Around the list of visits: filters, his own lists, the columns, and a new visit. */
import { useState } from 'react';
import { ChevronDown, ChevronUp, Hammer } from 'lucide-react';
import type { ID, Visit } from '@/types';
import { addDays, startOfDay } from '@/data/hours';
import { isJob, jobStatus, servicesOf } from '@/store/fieldMath';
import { labelsOf, usualLabel, type VisitFilter } from '@/store/fieldRules';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { box, Field, Group, Tick } from './bits';
import type { FieldData } from './useField';
import { useField } from './useField';
import { nameOf } from './words';
import { VisitForm } from './VisitForm';

export const TIMES: { value: NonNullable<VisitFilter['when']>; label: string }[] = [{ value: 'today', label: 'Today' }, { value: 'tomorrow', label: 'Tomorrow' }, { value: 'week', label: 'This week' }, { value: 'next', label: 'The next 7 days' }, { value: 'past', label: 'Before today' }];
const span = (when: VisitFilter['when']): [number, number] => { const t = startOfDay(Date.now()), sunday = addDays(t, -new Date().getDay()); return when === 'today' ? [t, addDays(t, 1)] : when === 'tomorrow' ? [addDays(t, 1), addDays(t, 2)] : when === 'week' ? [sunday, addDays(sunday, 7)] : when === 'next' ? [t, addDays(t, 8)] : when === 'past' ? [0, t] : [0, Infinity]; };
export function passes(d: FieldData, f: VisitFilter, v: Visit): boolean {
  const [from, to] = span(f.when), t = +new Date(v.start); if (t < from || t >= to) return false;
  if (f.staff?.length && !v.userIds.some((u) => f.staff!.includes(u))) return false;
  if (f.status?.length && !f.status.includes(v.label ?? usualLabel(d.rules, v.status).id)) return false;
  return (!f.service || servicesOf(d.job(v.jobId)).includes(f.service)) && (!f.town || d.customer(v.jobId)?.town === f.town);
}
export const howMany = (f: VisitFilter) => [f.staff?.length, f.status?.length, f.when, f.service, f.town].filter(Boolean).length;
const flip = <T,>(l: T[] | undefined, x: T): T[] | undefined => { const n = l?.includes(x) ? l.filter((y) => y !== x) : [...(l ?? []), x]; return n.length ? n : undefined; };

export function Filters({ value, onChange, onClose }: { value: VisitFilter; onChange: (f: VisitFilter) => void; onClose: () => void }) {
  const d = useField(), [f, setF] = useState(value), put = (p: Partial<VisitFilter>) => setF((x) => ({ ...x, ...p })), towns = [...new Set(d.visits.map((v) => d.customer(v.jobId)?.town).filter((x): x is string => !!x))].sort();
  return (
    <Modal open onClose={onClose} title="Advanced filters" footer={<><Button variant="secondary" className="mr-auto" disabled={!howMany(f)} onClick={() => setF({})}>Clear all</Button><Button variant="secondary" onClick={onClose}>Cancel</Button><Button data-tour="field.visits.filters.apply" onClick={() => { onChange(f); onClose(); }}>Apply</Button></>}>
      <div className="space-y-4">
        <Field label="Visit time"><select className={box} data-tour="field.visits.filters.when" value={f.when ?? ''} onChange={(e) => put({ when: (e.target.value || undefined) as VisitFilter['when'] })}><option value="">Any time</option>{TIMES.map((t) => <option key={t.value} value={t.value}>{t.label}</option>)}</select></Field>
        <Group label="Staff"><div className="grid gap-x-4 sm:grid-cols-2">{d.crew.map((u) => <Tick key={u.id} on={!!f.staff?.includes(u.id)} onChange={() => put({ staff: flip(f.staff, u.id) })}>{u.name}</Tick>)}</div>{!d.crew.length && <p className="text-13 text-ink-gray">Nobody stands on the field schedule yet.</p>}</Group>
        <Group label="Status"><div className="grid gap-x-4 sm:grid-cols-2">{labelsOf(d.rules).map((x) => <Tick key={x.id} on={!!f.status?.includes(x.id)} onChange={() => put({ status: flip(f.status, x.id) })}>{x.name}</Tick>)}</div></Group>
        <div className="grid gap-3 sm:grid-cols-2"><Field label="Service"><select className={box} value={f.service ?? ''} onChange={(e) => put({ service: e.target.value || undefined })}><option value="">Any service</option>{d.services.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select></Field><Field label="Town"><select className={box} value={f.town ?? ''} onChange={(e) => put({ town: e.target.value || undefined })}><option value="">Any town</option>{towns.map((t) => <option key={t}>{t}</option>)}</select></Field></div>
      </div>
    </Modal>
  );
}

export function ListName({ title, start, onSave, onClose }: { title: string; start: string; onSave: (name: string) => void; onClose: () => void }) {
  const [name, setName] = useState(start), save = () => { if (name.trim()) { onSave(name.trim()); onClose(); } };
  return <Modal open onClose={onClose} title={title} size="sm" footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim()} data-tour="field.visits.list.save" onClick={save}>Save</Button></>}><Field label="Name" must hint="It keeps the filters that are on now."><input autoFocus className={box} data-tour="field.visits.list.name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} /></Field></Modal>;
}

/** Ticked = it stands in the table, in this order. */
export function Columns({ all, now, usual, onChange, onClose }: { all: { id: string; head: string }[]; now: string[]; usual: string[]; onChange: (ids: string[]) => void; onClose: () => void }) {
  const list = [...now.map((id) => all.find((c) => c.id === id)!), ...all.filter((c) => !now.includes(c.id))], move = (i: number, by: number) => { const l = [...now], [x] = l.splice(i, 1); l.splice(i + by, 0, x); onChange(l); };
  return (
    <Modal open onClose={onClose} title="Manage columns" size="sm" footer={<><Button variant="secondary" className="mr-auto" onClick={() => onChange(usual)}>Reset</Button><Button onClick={onClose}>Done</Button></>}>
      <ul className="divide-y divide-line">{list.map((c, i) => { const on = now.includes(c.id); return <li key={c.id} className="flex items-center gap-1 py-1"><Tick className="flex-1" on={on} onChange={() => { if (on && now.length === 1) return; onChange(on ? now.filter((x) => x !== c.id) : [...now, c.id]); }}>{c.head}</Tick>{on && <><button type="button" aria-label={`${c.head} further left`} disabled={i === 0} onClick={() => move(i, -1)} className="grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken disabled:opacity-30"><ChevronUp size={16} /></button><button type="button" aria-label={`${c.head} further right`} disabled={i === now.length - 1} onClick={() => move(i, 1)} className="grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken disabled:opacity-30"><ChevronDown size={16} /></button></>}</li>; })}</ul>
    </Modal>
  );
}

/** A visit always belongs to a job: first which one, then when and who. */
export function NewVisit({ onClose, onDone, onJob }: { onClose: () => void; onDone: (id: ID) => void; onJob: () => void }) {
  const d = useField(), rank = (s: string) => (s === 'unscheduled' ? 0 : s === 'action' ? 1 : 2), open = d.jobs.filter(isJob).map((j) => ({ j, s: jobStatus(d, j) })).filter(({ s }) => s !== 'closed' && s !== 'cancelled').sort((a, b) => rank(a.s) - rank(b.s) || b.j.number.localeCompare(a.j.number)), [id, setId] = useState<ID>(open[0]?.j.id ?? '');
  return (
    <Modal open onClose={onClose} title="New visit" size="lg">
      {open.length ? <div className="space-y-5"><Field label="Job" must><select className={box} data-tour="field.visits.new.job" value={id} onChange={(e) => setId(e.target.value)}>{open.map(({ j, s }) => <option key={j.id} value={j.id}>{nameOf(d.contact(j.contactId))}, {j.title} ({j.number}{s === 'unscheduled' ? ', no day yet' : ''})</option>)}</select></Field><VisitForm key={id} jobId={id} onClose={onClose} onDone={(v) => { onClose(); onDone(v); }} /></div>
        : <div className="py-6 text-center"><p className="mb-4 text-sm text-ink-muted">A visit belongs to a job, and no job is open.</p><Button onClick={onJob}><Hammer size={16} />New job</Button></div>}
    </Modal>
  );
}
