import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarPlus, CheckCircle2, ChevronDown, Eye, FileText, Lock, Mail, MapPin, Pencil, Phone, Plus, RotateCcw, Search, Trash2, Users, XCircle } from 'lucide-react';
import { Own } from '@/parts/Own';
import type { ID, Job, JobLine, Message, Visit } from '@/types';
import { areaOf, inArea, jobMinutes, jobStatus, jobTotal, money } from '@/store/fieldMath';
import { dueOf } from '@/store/money';
import { useGo } from '@/components/shell/useGo';
import { useShell } from '@/components/shell/useShell';
import { Button } from '@/components/ui/primitives';
import { DirectionsButton } from './Directions';
import { cx } from '@/utils';
import { useStore } from '@/store/useStore';
import { box, Confirm, Customer, Dots, Field, Panel, Pill, type Item } from './bits';
import { PayWindow } from '@/modules/payments/components/PayWindow';
import { AddressFields } from './ContactPicker';
import { FindTime } from './FindTime';
import { JobLists } from './JobLists';
import { LineEditor, type Draft } from './LineEditor';
import { FieldMap } from './map/FieldMap';
import { Breakdown } from './Breakdown';
import { Photos } from './Photos';
import { Status } from './Status';
import { act, useField } from './useField';
import { over } from './visit';
import { VisitForm } from './VisitForm';
import { DropVisit, VisitPanel } from './VisitPanel';
import { address, billLook, cash, clock, date, hours, JOB, many, month, nameOf, shortDay, span, zone } from './words';

/** One job: who, where, what, its visits, and the money on the right. */
export function JobPage({ id, onBack }: { id: ID; onBack: () => void }) {
  const d = useField(), go = useGo(), job = d.job(id), c = d.customer(id), [title, setTitle] = useState(job?.title ?? ''), [lines, setLines] = useState<Draft[] | null>(null), [plan, setPlan] = useState(false), [find, setFind] = useState(false), [paying, setPaying] = useState<ID | null>(null), [some, setSome] = useState<string | null>(null), [visit, setVisit] = useState<{ id: ID; edit?: boolean; part?: 'checklist' } | null>(null), [gone, setGone] = useState<'cancel' | 'delete' | null>(null), [where, setWhere] = useState(false), [sums, setSums] = useState(false), asked = d.requests.find((r) => r.id === job?.requestId), [drop, setDrop] = useState<Visit | null>(null);
  useEffect(() => setTitle(job?.title ?? ''), [job?.title]);
  useEffect(() => { useShell.getState().setOwn(true); return () => useShell.getState().setOwn(false); }, []);
  if (!job) return null;
  const status = jobStatus(d, job), m = money(d, job), dep = d.invoices.find((v) => v.depositOf && !v.voidAt && job.invoiceIds.includes(v.id)), total = jobTotal(job), visits = d.visits.filter((v) => v.jobId === id).sort((a, b) => +new Date(a.start) - +new Date(b.start)), area = areaOf(d, c), dirty = title.trim() !== job.title && !!title.trim(), out = status === 'cancelled' || !!job.closed, waits = visits.some((v) => !over(v)), missed = [...visits].reverse().find((v) => v.status === 'noshow');
  const save = () => { if (dirty) act().updateJob(id, { title: title.trim() }); };
  const items: Item[] = [...(job.closed || job.cancelled ? [{ label: 'Open again', icon: RotateCcw, onPick: () => act().updateJob(id, { closed: false, cancelled: false }) }] : [{ label: 'Close job', about: waits ? 'Not while visits are open' : undefined, icon: Lock, onPick: () => { if (!waits) act().updateJob(id, { closed: true, action: undefined }); } }, { label: 'Cancel job', icon: XCircle, onPick: () => setGone('cancel') }]).filter((x) => !(x.label === 'Close job' && waits)), { label: 'Delete job', icon: Trash2, danger: true, line: true, onPick: () => setGone('delete') }];
  const keep = () => { if (lines) act().updateJob(id, { lines: lines.filter((l) => l.name.trim() && l.qty > 0) as JobLine[] }); setLines(null); };

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface-sunken" data-id={job.id} data-tour="field.job">
      <header className="flex min-h-[57px] shrink-0 flex-wrap items-center gap-2.5 border-b border-line bg-surface px-4 py-2 md:px-5">
        <button type="button" onClick={onBack} aria-label="Back to jobs" data-tour="field.job.back" className="grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><ArrowLeft size={18} /></button>
        <h1 className="min-w-0 truncate text-base font-semibold text-ink">{job.title}</h1><span className="rounded-md border border-line-strong bg-surface-sunken px-1.5 text-xs font-medium leading-5 text-ink-strong">{job.number}</span><Pill look={JOB[status]} className="!h-[22px]" /><span className="hidden text-xs text-ink-gray xl:inline">{zone()}</span>
        <span className="ml-auto flex items-center gap-2">{!out && <Button variant="secondary" data-tour="field.job.schedule" onClick={() => setPlan(true)}><CalendarPlus size={16} />Schedule visit</Button>}<Button disabled={!dirty} data-tour="field.job.save" onClick={save}>Save changes</Button><Dots boxed items={items} tour="field.job.more" /></span>
      </header>
      <div className="min-h-0 flex-1 overflow-y-auto p-4 md:p-5">
        {job.action && <div className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-[#fedf89] bg-warn-soft px-4 py-3 text-sm text-warn"><span className="flex-1 font-medium">{job.action}</span><Button size="sm" variant="secondary" data-tour="field.job.actionDone" onClick={() => act().updateJob(id, { action: undefined })}>Done</Button></div>}
        {status === 'action' && !job.action && <div className="mb-3 flex flex-wrap items-center gap-3 rounded-lg border border-[#fedf89] bg-warn-soft px-4 py-3 text-sm text-warn"><span className="flex-1 font-medium">{missed ? `Nobody was there on ${shortDay(missed.start)}. It needs another day.` : 'It needs another day.'}</span><Button size="sm" data-tour="field.job.again" onClick={() => setFind(true)}>Find a time</Button></div>}
        <div className="grid items-start gap-3 md:grid-cols-[minmax(0,1fr)_340px]">
          <div className="space-y-3">
            <Panel title="Contact details" tour="field.job.contact">
              <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_220px]">
                <div className="min-w-0 text-sm">
                  <p className="text-xs text-ink-gray">Contact</p><Customer contact={c} className="font-medium" />
                  {c?.email && <p className="mt-1 flex items-center gap-2 text-ink"><Mail size={14} className="shrink-0 text-ink-gray" /><span className="truncate">{c.email}</span></p>}{c?.phone && <p className="mt-1 flex items-center gap-2 text-ink"><Phone size={14} className="shrink-0 text-ink-gray" />{c.phone}</p>}
                  <p className="mt-3 flex justify-between text-xs text-ink-gray">Service address<button type="button" className="text-13 font-medium text-brand-link hover:underline" data-tour="field.job.address" onClick={() => setWhere((w) => !w)}>{where ? 'Done' : 'Change'}</button></p>
                  {where && c ? <div className="mt-1.5"><AddressFields id={c.id} tour="field.job" /></div> : <p className="mt-0.5 flex items-center gap-2 text-ink"><MapPin size={14} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1">{address(c) || 'No address yet'}</span>{!!address(c) && <DirectionsButton jobId={id} />}</p>}
                  {c?.spot && (area ? <p className="mt-1.5 flex items-center gap-2 font-medium text-good"><CheckCircle2 size={15} />Serviceable · inside your service area</p> : <p className="mt-1.5 flex items-center gap-2 font-medium text-warn"><XCircle size={15} />Outside your service areas</p>)}{area && <p className="mt-1 text-13 text-ink-gray">Servicing from <b className="font-semibold text-ink">{d.areas.filter((a) => inArea(a, c)).map((a) => a.name).join(', ')}</b></p>}
                </div>
                {c?.spot && <FieldMap className="h-[150px] rounded-lg border border-line" pins={[{ id: job.id, spot: c.spot, color: '#155eef', name: nameOf(c) }]} />}
              </div>
            </Panel>
            <Panel title="Job scope" sub={`Estimated duration based on added services: ${span(jobMinutes(d, job))}`} tour="field.job.scope" right={!lines && <Button size="sm" variant="secondary" data-tour="field.job.edit" onClick={() => setLines(job.lines)}><Pencil size={13} />Edit</Button>}>
              {lines ? <><LineEditor lines={lines} onChange={setLines} tour="field.job.lines" /><div className="mt-3 flex justify-end gap-2"><Button size="sm" variant="secondary" onClick={() => setLines(null)}>Cancel</Button><Button size="sm" data-tour="field.job.lines.save" onClick={keep}>Save</Button></div></> : (['service', 'product'] as const).map((k) => <Lines key={k} name={k === 'service' ? 'Services' : 'Products'} lines={job.lines.filter((l) => l.kind === k)} />)}
            </Panel>
            <Panel title="Visits" tour="field.job.visits" right={!out && !plan && <span className="flex gap-2"><Button size="sm" variant="secondary" data-tour="field.job.find" onClick={() => setFind(true)}><Search size={13} />Find a time</Button><Button size="sm" variant="secondary" onClick={() => setPlan(true)}><CalendarPlus size={14} />Schedule visit</Button></span>}>
              {plan && <div className="mb-3 rounded-lg border border-[#84adff] p-4"><h3 className="mb-3 text-sm font-semibold text-ink">New visit</h3><VisitForm jobId={id} onClose={() => setPlan(false)} onDone={() => setPlan(false)} /></div>}
              {visits.map((v) => (
                <div key={v.id} data-id={v.id} className="mb-2 flex items-center gap-4 rounded-lg border border-line px-4 py-3 last:mb-0">
                  <span className="w-10 shrink-0 text-center"><span className="block text-xs text-ink-gray">{month(v.start)}</span><b className="text-lg font-semibold text-ink">{new Date(v.start).getDate()}</b></span>
                  <span className="min-w-0 flex-1 border-l border-line pl-4"><b className="block text-sm font-semibold text-ink">{shortDay(v.start)} · {v.anytime ? 'Any time' : hours(v.start, v.end)}</b><span className="mt-1 flex flex-wrap items-center gap-2.5 text-13 text-ink-muted"><Status visit={v} look="color" tour="field.job.visitStatus" /><span className="flex items-center gap-1.5"><Users size={14} />{v.userIds.map((u) => d.user(u)?.name).join(', ') || 'Nobody yet'}</span></span></span>
                  {([['Open', Eye, () => setVisit({ id: v.id }), ''], ['Change', Pencil, () => setVisit({ id: v.id, edit: true }), ''], ['Delete', Trash2, () => setDrop(v), 'text-bad']] as const).map(([l, I, on, cls]) => <button key={l} type="button" aria-label={`${l} visit`} title={l} onClick={on} className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-md border border-line-strong text-ink-strong shadow-xs hover:bg-surface-sunken', cls)}><I size={15} /></button>)}
                </div>))}
              {!visits.length && !plan && <p className="text-sm text-ink-gray">No visits yet.</p>}
            </Panel>
            <JobLists job={job} onOpen={(v) => setVisit({ id: v, part: 'checklist' })} />
            {!!asked?.photos?.length && <Panel title="Photos" sub={`From the request, ${asked.number}`} tour="field.job.photos"><Photos tour="field.job.photos.list" list={asked.photos} about={asked.title} /></Panel>}
            <History job={job} />
          </div>
          <div className="space-y-3">
            <Panel title="Job details" tour="field.job.details">
              <Field label="Job title"><input className={box} data-tour="field.job.title" value={title} onChange={(e) => setTitle(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} /></Field>
              <dl className="mt-4 space-y-2.5 border-t border-line pt-3 text-sm">{([['Job ID', <b className="font-semibold text-ink">{job.number}</b>], ['Job status', <Pill look={JOB[status]} className="!h-[22px]" />], ['Created on', date(job.createdAt)], ['Created by', d.user(job.createdBy)?.name ?? 'By itself']] as [string, React.ReactNode][]).map(([k, x]) => <div key={k} className="flex items-center justify-between gap-3"><dt className="text-ink-gray">{k}</dt><dd className="text-ink">{x}</dd></div>)}</dl>
            </Panel>
            <Panel title="Billing" tour="field.job.billing" right={<span className="rounded-full bg-[#f2f4f7] px-2 text-xs font-medium leading-[22px] text-ink-muted">{!m.invoiced ? 'Not invoiced' : dep ? 'Deposit' : m.left > 0 ? 'Partly invoiced' : m.out > 0 ? 'Invoiced' : 'Paid'}</span>}>
              <p className="mb-2"><b className="text-lg font-semibold text-ink">{cash(total)}</b> <span className="text-sm text-ink-gray">current job total</span></p>
              <button type="button" data-tour="field.job.breakdown" aria-expanded={sums} onClick={() => setSums((x) => !x)} className="mb-3 inline-flex items-center gap-1 text-13 font-medium text-brand-link hover:underline">{sums ? 'Hide' : 'Show'} job total breakdown<ChevronDown size={14} className={sums ? 'rotate-180' : ''} /></button>
              {sums && <Breakdown job={job} className="mb-3" />}
              <dl className="space-y-2 border-t border-line pt-3 text-sm">{([['Total invoiced', m.invoiced], ['Total paid', m.paid], ['Outstanding', m.out]] as const).map(([k, n], i) => <div key={k} className={cx('flex justify-between', i === 2 ? 'font-semibold text-ink' : 'text-ink-muted')}><dt>{k}</dt><dd>{cash(n)}</dd></div>)}</dl>
              {total > 0 && m.left > 0 && status !== 'cancelled' && <Button variant="secondary" className="mt-4 w-full" data-tour="field.job.invoice" onClick={() => act().invoiceJob(id)}><FileText size={16} />{m.invoiced && !dep ? `Invoice the other ${cash(m.left)}` : 'Create invoice'}</Button>}
              {total > 0 && m.left > 0 && status !== 'cancelled' && (some === null ? <button type="button" data-tour="field.job.part" onClick={() => setSome('')} className="mt-2.5 text-13 font-medium text-brand-link hover:underline">Invoice only a part</button> : <div className="mt-2.5 flex gap-2"><input aria-label="How much of it" type="number" min={0} step="0.01" placeholder={String(Math.round(m.left / 2))} className={box} value={some} onChange={(e) => setSome(e.target.value)} /><Button className="!h-10" data-tour="field.job.part.save" disabled={!(Number(some) > 0) || Number(some) > m.left} onClick={() => { act().invoiceJob(id, Number(some)); setSome(null); }}>Create</Button><Button variant="secondary" className="!h-10" onClick={() => setSome(null)}>Cancel</Button></div>)}
              {d.invoices.filter((v) => job.invoiceIds.includes(v.id)).map((v) => (
                <div key={v.id} data-id={v.id} className="mt-3 rounded-lg border border-line p-3 text-sm"><p className="flex items-center justify-between gap-2"><button type="button" className="font-medium text-brand-link hover:underline" onClick={() => go('/payments?tab=invoices', ['invoice', v.id])}>{v.number}</button><Pill look={billLook(v)} className="!h-[22px]" /></p><p className="mt-1 text-ink-muted">{cash(v.total)}{v.voidAt ? `, void since ${date(v.voidAt)}` : v.paidAt ? `, paid ${date(v.paidAt)}` : `${dueOf(v) < v.total ? `, ${cash(dueOf(v))} open` : ''}, due ${date(v.dueAt)}`}</p>
                  {v.status !== 'paid' && !v.voidAt && <div className="mt-2 flex flex-wrap gap-2"><Button size="sm" variant={v.status === 'draft' ? 'primary' : 'secondary'} data-tour="field.job.sendInvoice" onClick={() => act().sendInvoice(v.id)}>{v.status === 'draft' ? 'Send' : 'Remind'}</Button><Button size="sm" variant="secondary" data-tour="field.job.paid" onClick={() => act().payInvoice(v.id, 'check')}>Paid by check</Button><Button size="sm" variant="secondary" data-tour="field.job.record" onClick={() => setPaying(v.id)}>Record a payment</Button></div>}</div>))}
            </Panel>
            <Notes job={job} />
            <Own on="jobs" id={job.id} />
            {(job.estimateId || job.requestId) && <Panel title="Linked records">{job.requestId && <button type="button" className="block text-sm text-brand-link hover:underline" onClick={() => go('/field-services/requests', ['request', job.requestId!])}>{d.requests.find((r) => r.id === job.requestId)?.number ?? 'Request'}, request</button>}{job.estimateId && <button type="button" className="mt-1 block text-sm text-brand-link hover:underline" onClick={() => go('/payments?tab=invoices', ['estimate', job.estimateId!])}>{d.estimates.find((e) => e.id === job.estimateId)?.number ?? 'Estimate'}, estimate</button>}</Panel>}
          </div>
        </div>
      </div>
      {find && <FindTime jobId={id} onClose={() => setFind(false)} />}
      {paying && <PayWindow key={paying} id={paying} onClose={() => setPaying(null)} />}
      {visit && <VisitPanel key={visit.id} id={visit.id} edit={visit.edit} part={visit.part} onClose={() => setVisit(null)} />}
      {drop && <DropVisit v={drop} onClose={() => setDrop(null)} />}
      {gone && <Gone job={job} what={gone} onClose={() => setGone(null)} onDone={() => { if (gone === 'delete') onBack(); }} />}
    </div>
  );
}

const Lines = ({ name, lines }: { name: string; lines: JobLine[] }) => (
  <table className="mb-3 w-full overflow-hidden rounded-md border border-line text-sm last:mb-0"><thead><tr className="h-10 bg-surface-sunken text-left font-medium text-ink-strong"><th className="px-3.5 font-medium">{name}</th><th className="w-14 px-2 text-right font-medium">Qty</th><th className="w-28 px-2 text-right font-medium">Rate</th><th className="w-28 px-3.5 text-right font-medium">Total</th></tr></thead>
    <tbody>{lines.map((l) => <tr key={l.id} data-id={l.id} className="h-12 border-t border-line text-ink"><td className="px-3.5 font-semibold">{l.name}</td><td className="px-2 text-right">{l.qty}</td><td className="px-2 text-right">{cash(l.rate)}</td><td className="px-3.5 text-right font-semibold">{cash(l.qty * l.rate)}</td></tr>)}{!lines.length && <tr className="h-11 border-t border-line text-ink-gray"><td colSpan={4} className="px-3.5">None added.</td></tr>}</tbody></table>
);

function Notes({ job }: { job: Job }) {
  const d = useField(), [words, setWords] = useState(''), add = () => { act().addJobNote(job.id, words); setWords(''); };
  return <Panel title="Job notes" sub="Only your team sees them" tour="field.job.notes"><div className="flex gap-2"><input aria-label="Job note" className={box} value={words} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && words.trim()) add(); }} placeholder="Write a note" /><Button className="!h-10" aria-label="Add note" disabled={!words.trim()} onClick={add}><Plus size={16} /></Button></div>{job.notes.map((n) => <p key={n.id} className="mt-2 rounded-md bg-surface-sunken px-3 py-2 text-sm text-ink">{n.body}<span className="mt-0.5 block text-xs text-ink-gray">{d.user(n.by)?.name}, {shortDay(n.at)}, {clock(n.at)}</span></p>)}</Panel>;
}

/** What happened on this job, newest first: read out of the records, nobody writes it. */
function History({ job }: { job: Job }) {
  const d = useField(), messages = useStore((s) => s.messages), [all, setAll] = useState(false), mine = new Set(d.visits.filter((v) => v.jobId === job.id).map((v) => v.id)), bills = d.invoices.filter((v) => job.invoiceIds.includes(v.id)), who = (id?: ID) => d.user(id)?.name.split(' ')[0] ?? 'Somebody';
  const about = (m: Message) => (m.ref?.kind === 'visit' && mine.has(m.ref.id)) || (m.ref?.kind === 'job' && m.ref.id === job.id);
  const l = [
    { at: job.createdAt, what: `Job made by ${who(job.createdBy)}` }, ...messages.filter(about).map((m) => ({ at: m.createdAt, what: m.body })),
    ...d.timeEntries.filter((t) => mine.has(t.visitId)).flatMap((t) => [{ at: t.start, what: `${who(t.userId)} started` }, ...(t.end ? [{ at: t.end, what: `${who(t.userId)} finished, ${span((+new Date(t.end) - +new Date(t.start)) / 60_000)}` }] : [])]),
    ...bills.flatMap((v) => [{ at: v.issuedAt, what: `Invoice ${v.number} made, ${cash(v.total)}` }, ...(v.sentAt ? [{ at: v.sentAt, what: `Invoice ${v.number} sent` }] : []), ...(v.paidAt ? [{ at: v.paidAt, what: `${cash(v.total)} paid${v.paidBy ? ` by ${v.paidBy}` : ''}` }] : [])]), ...job.notes.map((n) => ({ at: n.at, what: `Note from ${who(n.by)}` })),
  ].sort((a, b) => +new Date(b.at) - +new Date(a.at));
  return <Panel title="What happened" right={<span className="text-13 text-ink-gray">{many(l.length, 'thing')}</span>} tour="field.job.history"><ol>{(all ? l : l.slice(0, 6)).map((x, i) => <li key={i} className="relative flex gap-3 pb-3 text-sm last:pb-0"><span className="relative flex w-2 justify-center"><i className="z-10 mt-1.5 h-2 w-2 rounded-full bg-brand" />{i < (all ? l.length : Math.min(6, l.length)) - 1 && <i className="absolute bottom-[-14px] top-2 w-px bg-line-strong" />}</span><span className="min-w-0 flex-1 text-ink">{x.what}</span><span className="shrink-0 text-xs text-ink-gray">{shortDay(x.at)}, {clock(x.at)}</span></li>)}</ol>{l.length > 6 && <button type="button" onClick={() => setAll((x) => !x)} className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-brand-link">{all ? 'Show less' : 'Show all'}<ChevronDown size={14} className={all ? 'rotate-180' : ''} /></button>}</Panel>;
}

/** Asked before a job goes away. */
export function Gone({ job, what, onClose, onDone }: { job: Job; what: 'cancel' | 'delete'; onClose: () => void; onDone?: () => void }) {
  const d = useField(), open = d.visits.filter((v) => v.jobId === job.id && v.status === 'pending').length;
  return <Confirm title={what === 'cancel' ? 'Cancel this job?' : 'Delete this job?'} yes={what === 'cancel' ? 'Cancel job' : 'Delete'} danger onClose={onClose} onYes={() => { if (what === 'cancel') act().cancelJob(job.id); else act().removeJob(job.id); onDone?.(); }}>{job.title}, {nameOf(d.contact(job.contactId))}. {what === 'cancel' ? `${open ? `${open} coming ${open > 1 ? 'visits come' : 'visit comes'} off the schedule. ` : ''}What was done already stays.` : 'Its visits go too. Invoices stay.'}</Confirm>;
}
