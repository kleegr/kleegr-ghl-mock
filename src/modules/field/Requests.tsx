import { useState } from 'react';
import { Archive, CalendarSearch, Copy, Eye, FileText, Filter, Hammer, Mail, MapPin, Pencil, Phone, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { FieldRequest, ID, RequestStatus } from '@/types';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import { box, Choose, Confirm, Customer, Drawer, Field, Head, Page, Pill, type Item } from './bits';
import { FindTime } from './FindTime';
import { List, Two } from './List';
import { NewRequest } from './NewJob';
import { Photos } from './Photos';
import { act, useField } from './useField';
import { estimateOf } from './ways';
import { address, clock, date, first, longDay, nameOf, REQUEST, shortDay, zone } from './words';

const TABS = [{ id: 'all', label: 'All requests' }, ...(Object.keys(REQUEST) as RequestStatus[]).map((s) => ({ id: s as string, label: REQUEST[s].label }))];

/** What people ask for. From here it becomes an estimate or a job. */
export function Requests() {
  const d = useField(), go = useGo(), [tab, setTab] = useTab('Requests', TABS), [open, setOpen] = useState<ID | null>(null), [form, setForm] = useState(false), [gone, setGone] = useState<FieldRequest | null>(null), [find, setFind] = useState<ID | null>(null), [look, setLook] = useState<ID | null>(null), [edit, setEdit] = useState<FieldRequest | null>(null);
  useFocus('request', (id) => { setForm(false); setOpen(id ?? null); });
  const rows = d.requests.filter((r) => tab === 'all' || r.status === tab).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), now = d.requests.find((r) => r.id === open);
  const toJob = (r: FieldRequest) => { const j = act().jobFromRequest(r.id); if (j) { setOpen(null); setFind(j.id); } };
  const toEstimate = (r: FieldRequest) => go('/payments?tab=invoices', ['estimate', estimateOf(r).id]), copy = (r: FieldRequest) => { const n = act().copyRequest(r.id); if (n) setOpen(n.id); };
  const site = (r: FieldRequest) => d.visit(r.siteVisitId), looks = d.requests.find((r) => r.id === look);
  const menu = (r: FieldRequest): Item[] => [{ label: 'Open', icon: Eye, onPick: () => setOpen(r.id) }, { label: 'Edit', icon: Pencil, onPick: () => setEdit(r) }, { label: 'Duplicate', icon: Copy, tour: 'field.requests.copy', onPick: () => copy(r) }, ...(r.status === 'converted' || r.status === 'archived' ? [] : [{ label: site(r) ? 'Move the site visit' : 'Schedule site visit', icon: CalendarSearch, tour: 'field.requests.site', onPick: () => setLook(r.id) }]), ...(r.status === 'converted' ? [] : [{ label: 'Convert to estimate', icon: FileText, onPick: () => toEstimate(r) }, { label: 'Convert to job', icon: Hammer, onPick: () => toJob(r) }]), ...(r.status === 'archived' ? [{ label: 'Bring back', icon: RotateCcw, onPick: () => act().updateRequest(r.id, { status: 'new', reason: undefined }) }] : r.status === 'converted' ? [] : [{ label: 'Archive', icon: Archive, onPick: () => act().updateRequest(r.id, { status: 'archived' }) }]), { label: 'Delete', icon: Trash2, danger: true, line: true, onPick: () => setGone(r) }];
  return (
    <Page>
      <Head title="Requests" sub={zone()}>
        <Choose label="Status" icon={Filter} tour="field.requests.status" value={tab} onChange={setTab} options={TABS.map((t) => ({ value: t.id, label: t.id === 'all' ? 'Status' : t.label }))} width={200} />
        <Button data-tour="field.requests.new" onClick={() => setForm(true)}><Plus size={16} />New request</Button>
      </Head>
      <List tour="field.requests" rows={rows} onOpen={(r) => setOpen(r.id)} mark={(r) => r.status === 'action'} menu={menu} empty={{ title: tab === 'all' ? 'No requests yet' : 'No requests with that status', body: 'What a customer asks for, before it becomes a job.', action: <Button onClick={() => setForm(true)}>New request</Button> }}
        columns={[
          { head: 'Contact', cell: (r) => <Customer contact={d.contact(r.contactId)} face /> },
          { head: 'Request', cell: (r) => <span className="block max-w-[260px]"><Two a={r.title} b={r.number} /></span> },
          { head: 'In their words', cell: (r) => <span className="block max-w-[280px] truncate text-ink-muted">{r.about || 'Nothing written'}</span> },
          { head: 'Site visit', className: 'whitespace-nowrap', cell: (r) => { const v = site(r); return v ? <Two a={shortDay(v.start)} b={v.status === 'pending' ? clock(v.start) : d.rules.words[v.status]} /> : <span className="text-ink-gray">Not scheduled</span>; } },
          { head: 'Came from', cell: (r) => r.from ?? 'By hand' },
          { head: 'Created on', className: 'whitespace-nowrap', cell: (r) => <Two a={date(r.createdAt)} b={clock(r.createdAt)} /> },
          { head: 'Status', cell: (r) => <Pill look={REQUEST[r.status]} /> },
        ]} />
      {now && <Open r={now} onClose={() => setOpen(null)} onJob={() => toJob(now)} onEstimate={() => toEstimate(now)} onSite={() => setLook(now.id)} onCopy={() => copy(now)} onEdit={() => setEdit(now)} />}
      {looks && <FindTime jobId={site(looks)?.jobId ?? ''} request={looks} visit={site(looks)?.status === 'pending' ? site(looks) : undefined} onClose={() => setLook(null)} />}
      {edit && <NewRequest was={edit} onClose={() => setEdit(null)} onMade={setOpen} />}
      {form && <NewRequest onClose={() => setForm(false)} onMade={setOpen} />}
      {find && <FindTime jobId={find} onClose={() => { setFind(null); go('/field-services/jobs', ['job', find]); }} />}
      {gone && <Confirm title="Delete this request?" yes="Delete" danger onClose={() => setGone(null)} onYes={() => act().removeRequest(gone.id)}>{gone.title}, {nameOf(d.contact(gone.contactId))}.</Confirm>}
    </Page>
  );
}

function Open({ r, onClose, onJob, onEstimate, onSite, onCopy, onEdit }: { r: FieldRequest; onClose: () => void; onJob: () => void; onEstimate: () => void; onSite: () => void; onCopy: () => void; onEdit: () => void }) {
  const d = useField(), go = useGo(), c = d.contact(r.contactId), over = r.status === 'converted' || r.status === 'archived', v = d.visit(r.siteVisitId), [note, setNote] = useState(''), add = () => { act().addRequestNote(r.id, note); setNote(''); };
  return (
    <Drawer id={r.id} tour="field.request" title={r.title} sub={<p className="mt-0.5 text-xs font-semibold text-ink-gray">{r.number}</p>} actions={<><Pill look={REQUEST[r.status]} className="mt-1" />{([['Edit', Pencil, onEdit], ['Duplicate', Copy, onCopy]] as const).map(([l, I, on]) => <button key={l} type="button" aria-label={l} title={l} data-tour={`field.request.${l.toLowerCase()}`} onClick={on} className="grid h-8 w-8 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><I size={16} /></button>)}</>} onClose={onClose}
      foot={over ? <>{r.jobId && <Button className="ml-auto" onClick={() => go('/field-services/jobs', ['job', r.jobId!])}>Open the job</Button>}{!r.jobId && r.estimateId && <Button className="ml-auto" onClick={() => go('/payments?tab=invoices', ['estimate', r.estimateId!])}>Open the estimate</Button>}{r.status === 'archived' && <Button className="ml-auto" variant="secondary" onClick={() => act().updateRequest(r.id, { status: 'new', reason: undefined })}>Bring back</Button>}</> : <><Button variant="secondary" className="ml-auto" data-tour="field.request.estimate" onClick={onEstimate}><FileText size={16} />Convert to estimate</Button><Button data-tour="field.request.job" onClick={onJob}><Hammer size={16} />Convert to job</Button></>}>
      <div className="space-y-4">
        <div className="space-y-1.5 border-b border-line pb-4 text-sm text-ink"><Customer contact={c} face className="font-semibold" />{c?.phone && <p className="flex items-center gap-2"><Phone size={14} className="text-ink-gray" />{c.phone}</p>}{c?.email && <p className="flex items-center gap-2"><Mail size={14} className="text-ink-gray" />{c.email}</p>}<p className="flex items-center gap-2"><MapPin size={14} className="text-ink-gray" />{address(c) || 'No address yet'}</p></div>
        <div><h3 className="mb-1.5 text-sm font-semibold text-ink">What the customer needs</h3><p className="rounded-md bg-surface-sunken px-3 py-2.5 text-sm text-ink">{r.about || 'Nothing written.'}</p>{[...r.serviceIds, ...(r.goodIds ?? [])].map((id) => <p key={id} className="mt-2 flex justify-between text-sm"><span className="text-ink">{d.product(id)?.name}</span></p>)}</div>
        <div><h3 className="mb-1.5 text-sm font-semibold text-ink">Photos</h3><Photos tour="field.request.photos" list={r.photos ?? []} about={r.title} onChange={(photos) => act().updateRequest(r.id, { photos })} /></div>
        <div className="flex items-center gap-3 rounded-lg border border-line px-3 py-2.5" data-tour="field.request.site"><CalendarSearch size={18} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 text-sm"><b className="block font-medium text-ink">Site visit</b><span className="block text-ink-muted">{v ? `${shortDay(v.start)}, ${clock(v.start)}${v.userIds.length ? `, ${first(d.user(v.userIds[0]))}` : ''}${v.status === 'pending' ? '' : `, ${d.rules.words[v.status].toLowerCase()}`}` : 'Not scheduled'}</span></span>{v && <Button size="sm" variant="ghost" onClick={() => go('/field-services/schedule', ['visit', v.id])}>Open</Button>}{!over && (!v || v.status === 'pending') && <Button size="sm" variant="secondary" data-tour="field.request.site.book" onClick={onSite}>{v ? 'Move' : 'Schedule'}</Button>}</div>
        <div><h3 className="mb-1.5 text-sm font-semibold text-ink">Notes</h3><div className="flex gap-2"><input aria-label="Note" className={box} data-tour="field.request.note" value={note} onChange={(e) => setNote(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') add(); }} placeholder="Only your team sees it" /><Button className="!h-10" aria-label="Add note" data-tour="field.request.note.add" disabled={!note.trim()} onClick={add}><Plus size={16} /></Button></div>{(r.notes ?? []).map((n) => <p key={n.id} className="mt-2 rounded-md bg-surface-sunken px-3 py-2 text-sm text-ink">{n.body}<span className="mt-0.5 block text-xs text-ink-gray">{d.user(n.by)?.name}, {shortDay(n.at)}</span></p>)}</div>
        <dl className="space-y-2 border-t border-line pt-4 text-sm">{[['Came from', r.from ?? 'By hand'], ['Created on', `${longDay(r.createdAt)}, ${clock(r.createdAt)}`]].map(([k, x]) => <div key={k} className="flex justify-between gap-3"><dt className="text-ink-gray">{k}</dt><dd className="text-ink">{x}</dd></div>)}</dl>
        {!over && <Field label="Status"><select className={box} data-tour="field.request.status" value={r.status} onChange={(e) => act().updateRequest(r.id, { status: e.target.value as RequestStatus })}>{(['new', 'scheduled', 'action', 'archived'] as const).map((s) => <option key={s} value={s}>{REQUEST[s].label}</option>)}</select></Field>}
        {r.status === 'archived' && <Field label="Why it was archived"><input className={box} value={r.reason ?? ''} onChange={(e) => act().updateRequest(r.id, { reason: e.target.value })} placeholder="Went with somebody else" /></Field>}
      </div>
    </Drawer>
  );
}
