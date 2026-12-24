import { useState } from 'react';
import { Archive, Eye, FileText, Filter, Hammer, Mail, MapPin, Phone, Plus, RotateCcw, Trash2 } from 'lucide-react';
import type { FieldRequest, ID, RequestStatus } from '@/types';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { useFocus } from '@/utils/useFocus';
import { useTab } from '@/utils/useTab';
import { box, Choose, Confirm, Customer, Drawer, Field, Head, Page, Pill, type Item } from './bits';
import { FindTime } from './FindTime';
import { List, Two } from './List';
import { NewRequest } from './NewJob';
import { act, useField } from './useField';
import { address, clock, date, longDay, nameOf, REQUEST, zone } from './words';

const TABS = [{ id: 'all', label: 'All requests' }, ...(Object.keys(REQUEST) as RequestStatus[]).map((s) => ({ id: s as string, label: REQUEST[s].label }))];

/** What people ask for. From here it becomes an estimate or a job. */
export function Requests() {
  const d = useField(), go = useGo(), [tab, setTab] = useTab('Requests', TABS), [open, setOpen] = useState<ID | null>(null), [form, setForm] = useState(false), [gone, setGone] = useState<FieldRequest | null>(null), [find, setFind] = useState<ID | null>(null);
  useFocus('request', (id) => { setForm(false); setOpen(id ?? null); });
  const rows = d.requests.filter((r) => tab === 'all' || r.status === tab).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)), now = d.requests.find((r) => r.id === open);
  const toJob = (r: FieldRequest) => { const j = act().jobFromRequest(r.id); if (j) { setOpen(null); setFind(j.id); } };
  const toEstimate = (r: FieldRequest) => { const e = act().addEstimate({ contactId: r.contactId, name: r.title, requestId: r.id, items: r.serviceIds.map((id) => ({ productId: id, name: d.product(id)?.name ?? r.title, unitPrice: d.product(id)?.price ?? 0 })).concat(r.serviceIds.length ? [] : [{ productId: '', name: r.title, unitPrice: 0 }]) }); go('/payments?tab=invoices', ['estimate', e.id]); };
  const menu = (r: FieldRequest): Item[] => [{ label: 'Open', icon: Eye, onPick: () => setOpen(r.id) }, ...(r.status === 'converted' ? [] : [{ label: 'Convert to estimate', icon: FileText, onPick: () => toEstimate(r) }, { label: 'Convert to job', icon: Hammer, onPick: () => toJob(r) }]), ...(r.status === 'archived' ? [{ label: 'Bring back', icon: RotateCcw, onPick: () => act().updateRequest(r.id, { status: 'new', reason: undefined }) }] : r.status === 'converted' ? [] : [{ label: 'Archive', icon: Archive, onPick: () => act().updateRequest(r.id, { status: 'archived' }) }]), { label: 'Delete', icon: Trash2, danger: true, line: true, onPick: () => setGone(r) }];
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
          { head: 'Came from', cell: (r) => r.from ?? 'By hand' },
          { head: 'Created on', className: 'whitespace-nowrap', cell: (r) => <Two a={date(r.createdAt)} b={clock(r.createdAt)} /> },
          { head: 'Status', cell: (r) => <Pill look={REQUEST[r.status]} /> },
        ]} />
      {now && <Open r={now} onClose={() => setOpen(null)} onJob={() => toJob(now)} onEstimate={() => toEstimate(now)} />}
      {form && <NewRequest onClose={() => setForm(false)} onMade={setOpen} />}
      {find && <FindTime jobId={find} onClose={() => { setFind(null); go('/field-services/jobs', ['job', find]); }} />}
      {gone && <Confirm title="Delete this request?" yes="Delete" danger onClose={() => setGone(null)} onYes={() => act().removeRequest(gone.id)}>{gone.title}, {nameOf(d.contact(gone.contactId))}.</Confirm>}
    </Page>
  );
}

function Open({ r, onClose, onJob, onEstimate }: { r: FieldRequest; onClose: () => void; onJob: () => void; onEstimate: () => void }) {
  const d = useField(), go = useGo(), c = d.contact(r.contactId), over = r.status === 'converted' || r.status === 'archived';
  return (
    <Drawer id={r.id} tour="field.request" title={r.title} sub={<p className="mt-0.5 text-xs font-semibold text-ink-gray">{r.number}</p>} actions={<Pill look={REQUEST[r.status]} className="mt-1" />} onClose={onClose}
      foot={over ? <>{r.jobId && <Button className="ml-auto" onClick={() => go('/field-services/jobs', ['job', r.jobId!])}>Open the job</Button>}{!r.jobId && r.estimateId && <Button className="ml-auto" onClick={() => go('/payments?tab=invoices', ['estimate', r.estimateId!])}>Open the estimate</Button>}{r.status === 'archived' && <Button className="ml-auto" variant="secondary" onClick={() => act().updateRequest(r.id, { status: 'new', reason: undefined })}>Bring back</Button>}</> : <><Button variant="secondary" className="ml-auto" data-tour="field.request.estimate" onClick={onEstimate}><FileText size={16} />Convert to estimate</Button><Button data-tour="field.request.job" onClick={onJob}><Hammer size={16} />Convert to job</Button></>}>
      <div className="space-y-4">
        <div className="space-y-1.5 border-b border-line pb-4 text-sm text-ink"><Customer contact={c} face className="font-semibold" />{c?.phone && <p className="flex items-center gap-2"><Phone size={14} className="text-ink-gray" />{c.phone}</p>}{c?.email && <p className="flex items-center gap-2"><Mail size={14} className="text-ink-gray" />{c.email}</p>}<p className="flex items-center gap-2"><MapPin size={14} className="text-ink-gray" />{address(c) || 'No address yet'}</p></div>
        <div><h3 className="mb-1.5 text-sm font-semibold text-ink">What the customer needs</h3><p className="rounded-md bg-surface-sunken px-3 py-2.5 text-sm text-ink">{r.about || 'Nothing written.'}</p>{r.serviceIds.map((id) => <p key={id} className="mt-2 flex justify-between text-sm"><span className="text-ink">{d.product(id)?.name}</span></p>)}</div>
        <dl className="space-y-2 border-t border-line pt-4 text-sm">{[['Came from', r.from ?? 'By hand'], ['Created on', `${longDay(r.createdAt)}, ${clock(r.createdAt)}`]].map(([k, x]) => <div key={k} className="flex justify-between gap-3"><dt className="text-ink-gray">{k}</dt><dd className="text-ink">{x}</dd></div>)}</dl>
        {!over && <Field label="Status"><select className={box} data-tour="field.request.status" value={r.status} onChange={(e) => act().updateRequest(r.id, { status: e.target.value as RequestStatus })}>{(['new', 'scheduled', 'action', 'archived'] as const).map((s) => <option key={s} value={s}>{REQUEST[s].label}</option>)}</select></Field>}
        {r.status === 'archived' && <Field label="Why it was archived"><input className={box} value={r.reason ?? ''} onChange={(e) => act().updateRequest(r.id, { reason: e.target.value })} placeholder="Went with somebody else" /></Field>}
      </div>
    </Drawer>
  );
}
