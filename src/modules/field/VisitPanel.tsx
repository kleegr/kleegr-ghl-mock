import { useState } from 'react';
import { CheckSquare, Clock, FileText, Info, Mail, MapPin, MessageSquareMore, Pencil, Phone, Play, Plus, Square, Trash2, Wrench, type LucideIcon } from 'lucide-react';
import type { ID, TimeEntry, Visit } from '@/types';
import { useGo } from '@/components/shell/useGo';
import { Avatar, Button } from '@/components/ui/primitives';
import { MIN } from '@/data/hours';
import { jobTotal, money } from '@/store/fieldMath';
import { cx } from '@/utils';
import { box, Confirm, Customer, Dot, Drawer, Face, Tick } from './bits';
import { NEXT, Status } from './Status';
import { TimeForm } from './TimeForm';
import { act, useField, useNow } from './useField';
import { areaName, leaves, over, windowOf } from './visit';
import { VisitForm } from './VisitForm';
import { address, between, cash, clock, gmt, hours, longDay, many, nameOf, shortDay, span } from './words';

type Part = 'details' | 'notes' | 'checklist' | 'form' | 'time';
const PARTS: [Part, string, LucideIcon][] = [['details', 'Details', Info], ['notes', 'Notes', MessageSquareMore], ['checklist', 'Checklist', CheckSquare], ['form', 'Job form', FileText], ['time', 'Time entries', Clock]];

/** Everything about one visit, from the right. */
export function VisitPanel({ id, edit, part: first = 'details', onClose }: { id: ID; edit?: boolean; part?: Part; onClose: () => void }) {
  const d = useField(), go = useGo(), v = d.visit(id), job = d.job(v?.jobId), [part, setPart] = useState<Part>(first), [editing, setEditing] = useState(!!edit), [gone, setGone] = useState(false);
  if (!v) return null;
  const next = NEXT[v.status], asked = d.requests.find((r) => r.id === job?.requestId), parts = PARTS.filter(([p]) => p !== 'form' || asked), done = v.checklist.filter((c) => c.done).length;
  return (
    <Drawer id={v.id} tour="field.visitPanel" title={`${v.title}, ${nameOf(d.customer(v.jobId))}`} onClose={onClose}
      sub={job && <button type="button" onClick={() => go('/field-services/jobs', ['job', job.id])} className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold text-brand hover:underline"><Wrench size={12} />{job.number}</button>}
      actions={<><button type="button" aria-label="Change" title="Change" data-tour="field.visitPanel.edit" onClick={() => { setPart('details'); setEditing((e) => !e); }} className="grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><Pencil size={16} /></button><button type="button" aria-label="Delete visit" title="Delete visit" data-tour="field.visitPanel.delete" onClick={() => setGone(true)} className="grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><Trash2 size={16} /></button></>}
      side={<nav className="flex w-[50px] shrink-0 flex-col items-center gap-2 border-l border-line pt-3" aria-label="Parts of the visit">{parts.map(([p, label, Icon]) => <button key={p} type="button" aria-label={label} title={label} aria-pressed={p === part} data-tour={`field.visitPanel.${p}`} onClick={() => { setPart(p); setEditing(false); }} className={cx('relative grid h-10 w-full place-items-center border-l-2', p === part ? 'border-brand text-brand' : 'border-transparent text-ink-gray hover:text-ink')}><Icon size={18} />{p === 'checklist' && v.checklist.length > 0 && <span className="absolute right-1 top-0.5 text-10 font-semibold">{done}/{v.checklist.length}</span>}</button>)}</nav>}
      foot={<><span className="text-sm text-ink-muted">Status</span><span className="min-w-0 flex-1"><Status visit={v} /></span>{next && v.userIds.length > 0 && <Button data-tour="field.visitPanel.next" onClick={() => act().setVisitStatus(v.id, next.to)}>{next.say}</Button>}</>}>
      {editing ? <VisitForm key={v.id} jobId={v.jobId} visit={v} onDone={() => setEditing(false)} onClose={() => setEditing(false)} />
        : part === 'details' ? <Details v={v} /> : part === 'notes' ? <Notes v={v} /> : part === 'checklist' ? <Checklist v={v} /> : part === 'form' && asked ? (
          <div><When v={v} /><h3 className="mb-3 mt-5 text-sm font-semibold text-ink">What the customer asked for</h3><dl className="space-y-3 text-sm">{[['Request', asked.title], ['In their words', asked.about || 'Nothing written'], ['Came from', asked.from ?? 'By hand'], ['On', longDay(asked.createdAt)]].map(([k, x]) => <div key={k}><dt className="text-xs text-ink-gray">{k}</dt><dd className="text-ink">{x}</dd></div>)}</dl></div>
        ) : <Times v={v} />}
      {gone && <DropVisit v={v} onClose={() => setGone(false)} onDone={onClose} />}
    </Drawer>
  );
}

/** Asked before a visit goes away for good. */
export function DropVisit({ v, onClose, onDone }: { v: Visit; onClose: () => void; onDone?: () => void }) {
  const d = useField();
  return <Confirm title="Delete this visit?" yes="Delete" danger onClose={onClose} onYes={() => { onDone?.(); act().removeVisit(v.id); }}>{nameOf(d.customer(v.jobId))}, {shortDay(v.start)} at {clock(v.start)}. The job stays. If the visit just won't happen, set its status to {d.rules.words.cancelled} instead, then it stays in the list.</Confirm>;
}

const When = ({ v }: { v: Visit }) => { const d = useField(), win = windowOf(d, v); return <div className="border-b border-line pb-4"><p className="text-base font-semibold text-ink">{longDay(v.start)}, {v.anytime ? 'any time' : hours(v.start, v.end)}</p><p className="mt-1 text-13 text-ink-muted">({gmt()}) · {span(between(v.start, v.end))}</p>{win && !v.anytime && <p className="mt-0.5 text-13 text-ink-muted">Arrival window {hours(...win)}</p>}</div>; };

function Details({ v }: { v: Visit }) {
  const d = useField(), go = useGo(), c = d.customer(v.jobId), job = d.job(v.jobId), way = leaves(d, v), m = job && money(d, job), bill = d.invoices.find((x) => job?.invoiceIds.includes(x.id));
  return (
    <div className="space-y-4">
      <When v={v} />
      <div className="border-b border-line pb-4">
        <div className="flex gap-3"><Avatar name={nameOf(c)} size="xs" className="mt-0.5" /><div className="min-w-0 space-y-1 text-13 text-ink-muted"><Customer contact={c} className="font-semibold" />{c?.phone && <p className="flex items-center gap-2"><Phone size={13} />{c.phone}</p>}{c?.email && <p className="flex items-center gap-2"><Mail size={13} />{c.email}</p>}</div></div>
        <div className="mt-3 flex items-start gap-2.5 rounded-md bg-surface-sunken px-3 py-2.5"><MapPin size={15} className="mt-0.5 shrink-0 text-ink-gray" /><div className="min-w-0 text-13"><p className="text-ink">{address(c) || 'No address yet'}</p>{c?.spot && <p className={areaName(d, v) ? 'text-ink-gray' : 'text-warn'}>{areaName(d, v) ? `Service area: ${areaName(d, v)}` : 'Outside your service areas'}</p>}</div></div>
      </div>
      <div className="border-b border-line pb-4">
        <div className="mb-2 flex justify-between text-sm"><b className="font-semibold text-ink">Assigned staff</b><span className="text-ink-gray">{v.userIds.length} assigned</span></div>
        {!v.userIds.length && <p className="rounded-md bg-warn-soft px-3 py-2 text-sm text-warn">Nobody goes there yet. Press the pencil to choose somebody.</p>}
        {v.userIds.map((u, i) => (
          <div key={u} className="mb-2 rounded-md border border-line p-3">
            <div className="flex items-center gap-2.5"><Face user={d.user(u)} size={26} /><span className="flex-1 text-sm font-medium text-ink">{d.user(u)?.name}</span>{!i && way && !v.anytime && <span className="text-right text-xs text-ink-gray">Leave by<b className="block text-sm font-semibold text-ink">{clock(way.leave)}</b></span>}</div>
            {!i && way && !v.anytime && <ol className="mt-3 text-13">{([[way.leave, 'Leave for the visit', `${span(way.drive)} drive`, false], [+new Date(v.start), 'Arrive on site', d.rules.window ? 'Start of arrival window' : '', true]] as const).map(([t, a, b, last]) => <li key={a} className="flex gap-3"><span className="w-[64px] text-right text-ink-muted">{clock(t)}</span><span className="relative flex w-2 justify-center"><i className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', last ? 'bg-[#12b76a]' : 'border-2 border-brand bg-surface')} />{!last && <i className="absolute bottom-0 top-4 w-px bg-line-strong" />}</span><span className={last ? '' : 'pb-3'}><span className="text-ink">{a}</span>{b && <span className="block text-xs text-ink-gray">{b}</span>}</span></li>)}</ol>}
          </div>))}
      </div>
      <div>
        <div className="mb-2 flex justify-between text-sm"><b className="font-semibold text-ink">Services &amp; products</b><span className="text-ink-gray">{many(job?.lines.length ?? 0, 'item')}</span></div>
        {job?.lines.map((l) => <p key={l.id} className="flex justify-between gap-3 py-1.5 text-sm"><span className="font-medium text-ink">{l.name}</span><span className="text-ink-gray">Qty: {l.qty}</span></p>)}
        {job && m && <div className="mt-3 flex flex-wrap items-center gap-3 rounded-md border border-line px-3 py-2.5 text-sm"><span className="flex-1"><b className="font-semibold text-ink">{cash(jobTotal(job))}</b><span className="block text-xs text-ink-gray">{bill ? `${bill.number}, ${bill.status}` : 'Not invoiced'}</span></span>{bill ? <Button size="sm" variant="secondary" onClick={() => go('/payments?tab=invoices', ['invoice', bill.id])}>Open invoice</Button> : jobTotal(job) > 0 && <Button size="sm" variant="secondary" data-tour="field.visitPanel.invoice" onClick={() => act().invoiceJob(job.id)}>Create invoice</Button>}</div>}
      </div>
    </div>
  );
}

function Notes({ v }: { v: Visit }) {
  const d = useField(), job = d.job(v.jobId), [words, setWords] = useState(''), [where, setWhere] = useState<'visit' | 'job'>('visit');
  const add = () => { if (!words.trim()) return; if (where === 'visit') act().addVisitNote(v.id, words); else act().addJobNote(v.jobId, words); setWords(''); };
  return (
    <div>
      <When v={v} />
      <label className="mt-4 block"><span className="mb-1.5 block text-sm font-medium text-ink">New note</span><textarea className={`${box} h-20 resize-none py-2`} data-tour="field.note" value={words} onChange={(e) => setWords(e.target.value)} placeholder="Only your team sees it" /></label>
      <div className="mt-2 flex items-center justify-between"><Tick on={where === 'job'} onChange={(on) => setWhere(on ? 'job' : 'visit')}>For the whole job</Tick><Button size="sm" disabled={!words.trim()} data-tour="field.note.add" onClick={add}>Add note</Button></div>
      {([['This visit', v.notes], ['The whole job', job?.notes ?? []]] as const).map(([t, l]) => <section key={t} className="mt-5"><h3 className="mb-2 text-sm font-semibold text-ink">{t}</h3>{l.length ? l.map((n) => <div key={n.id} className="mb-2 rounded-md bg-surface-sunken px-3 py-2.5 text-sm text-ink">{n.body}<span className="mt-1 block text-xs text-ink-gray">{d.user(n.by)?.name}, {shortDay(n.at)}, {clock(n.at)}</span></div>) : <p className="text-sm text-ink-gray">No notes yet.</p>}</section>)}
    </div>
  );
}

/** Also stands on the worker's phone. */
export function Ticks({ v, big }: { v: Visit; big?: boolean }) {
  return <>{v.checklist.map((c) => <Tick key={c.id} on={c.done} onChange={() => act().tickVisit(v.id, c.id)} tour="field.check" className={cx('border-b border-line last:border-b-0', big ? 'min-h-[44px]' : 'min-h-[42px]')}><span className={c.done ? 'text-ink-gray line-through' : ''}>{c.title}</span>{c.must && <span className="ml-1 text-xs text-bad" title="Has to be ticked">*</span>}</Tick>)}</>;
}
function Checklist({ v }: { v: Visit }) {
  const done = v.checklist.filter((c) => c.done).length;
  return <div><When v={v} /><h3 className="mt-4 text-sm font-semibold text-ink">Checklist</h3>{v.checklist.length ? <><p className="mb-2 mt-0.5 text-13 text-ink-gray">{done} of {many(v.checklist.length, 'item')} done</p><span className="mb-2 block h-1.5 overflow-hidden rounded-full bg-line"><i className="block h-full rounded-full bg-[#12b76a] transition-[width]" style={{ width: `${(done / v.checklist.length) * 100}%` }} /></span><Ticks v={v} /></> : <p className="mt-1 text-sm text-ink-gray">No checklist applies to this visit. They're made in Field Services Settings.</p>}</div>;
}

function Times({ v }: { v: Visit }) {
  const d = useField(), now = useNow(10_000), l = d.timeEntries.filter((t) => t.visitId === v.id), sum = l.reduce((t, x) => t + (+new Date(x.end ?? now) - +new Date(x.start)) / MIN, 0), [form, setForm] = useState<TimeEntry | 'new' | null>(null), idle = v.userIds.filter((u) => !l.some((t) => t.userId === u && !t.end));
  return (
    <div>
      <When v={v} />
      <div className="mt-4 flex items-center justify-between"><h3 className="text-sm font-semibold text-ink">Time entries</h3><Button size="sm" variant="secondary" data-tour="field.time.add" onClick={() => setForm('new')}><Plus size={14} />Add entry</Button></div>
      <p className="mt-3 text-xs text-ink-gray">Time on visit</p><p className="mb-3 flex items-baseline gap-2"><b className="text-lg font-semibold text-ink">{span(sum)}</b><span className="text-13 text-ink-gray">{many(l.length, 'entry', 'entries')} · {many(new Set(l.map((t) => t.userId)).size, 'staff member')}</span></p>
      {l.map((t) => (
        <div key={t.id} data-id={t.id} className="mb-2 flex items-center gap-2.5 rounded-md border border-line px-3 py-2.5 text-sm"><Face user={d.user(t.userId)} />
          <span className="min-w-0 flex-1"><span className="block truncate font-medium text-ink">{d.user(t.userId)?.name}</span><span className="block text-xs text-ink-gray">{clock(t.start)} – {t.end ? clock(t.end) : 'now'}{t.edited ? ' · changed by hand' : ''}{t.note ? ` · ${t.note}` : ''}</span></span>
          <b className="font-semibold text-ink">{!t.end && <Dot color="#12b76a" className="mr-1.5 animate-pulse" />}{span((+new Date(t.end ?? now) - +new Date(t.start)) / MIN)}</b>
          {!t.end && <Button size="xs" variant="secondary" data-tour="field.time.stop" onClick={() => act().stopTimer(v.id, t.userId)}><Square size={11} fill="currentColor" />Stop</Button>}
          <button type="button" aria-label="Change entry" onClick={() => setForm(t)} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><Pencil size={14} /></button><button type="button" aria-label="Delete entry" onClick={() => act().removeTime(t.id)} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><Trash2 size={14} /></button>
        </div>))}
      {!l.length && <p className="text-sm text-ink-gray">No time tracked on this visit yet.</p>}
      {!over(v) && idle.map((u) => <Button key={u} size="sm" variant="secondary" className="mr-2 mt-2" data-tour="field.time.start" onClick={() => act().startTimer(v.id, u)}><Play size={13} fill="currentColor" />Start {d.user(u)?.name}'s timer</Button>)}
      {form && <TimeForm visitId={v.id} entry={form === 'new' ? undefined : form} onClose={() => setForm(null)} />}
    </div>
  );
}
