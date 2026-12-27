/** Estimates and invoices of field services: the same records as under Commerce, seen from the job. */
import { useState } from 'react';
import { Check, Eye, Filter, Hammer, Plus, Receipt, Search, Send, X } from 'lucide-react';
import type { Estimate, ID, Invoice } from '@/types';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { dueOf } from '@/store/money';
import { Button } from '@/components/ui/primitives';
import { Choose, Customer, Head, Page, Pill, type Item } from './bits';
import { List, Two } from './List';
import { NewEstimate } from './NewJob';
import { act, useField } from './useField';
import { billLook, cash, date, ESTIMATE, INVOICE, nameOf, zone } from './words';

const Find = ({ value, onChange, words, tour }: { value: string; onChange: (v: string) => void; words: string; tour: string }) => <span className="relative"><Search size={15} className="absolute left-3 top-[11px] text-ink-gray" /><input aria-label={words} data-tour={tour} placeholder={words} value={value} onChange={(e) => onChange(e.target.value)} className="field h-9 w-[210px] rounded-md pl-9" /></span>;

export function Estimates() {
  const d = useField(), go = useGo(), [words, setWords] = useState(''), [status, setStatus] = useState('all'), [maker, setMaker] = useState('all'), [form, setForm] = useState(false), q = words.trim().toLowerCase(); usePagePath('Estimates');
  const open = (id: ID) => go('/payments?tab=invoices', ['estimate', id]);
  /** Who made it: the one it says, else whoever takes care of the customer. */
  const by = (e: Estimate) => d.users.find((u) => u.id === (e.by ?? d.contact(e.contactId)?.ownerId)) ?? d.users.find((u) => u.isCurrentUser), makers = d.users.filter((u) => d.estimates.some((e) => by(e)?.id === u.id));
  const rows = d.estimates.filter((e) => (status === 'all' || e.status === status) && (maker === 'all' || by(e)?.id === maker) && (!q || `${nameOf(d.contact(e.contactId))} ${e.name} ${e.number}`.toLowerCase().includes(q))).sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt));
  const toJob = (e: Estimate) => { const j = act().jobFromEstimate(e.id); if (j) go('/field-services/jobs', ['job', j.id]); };
  const menu = (e: Estimate): Item[] => [{ label: 'Open', icon: Eye, onPick: () => open(e.id) }, ...(e.status === 'draft' || e.status === 'sent' ? [{ label: e.status === 'draft' ? 'Send' : 'Send again', icon: Send, onPick: () => act().sendEstimate(e.id) }] : []), ...(e.status === 'sent' ? [{ label: 'The customer said yes', icon: Check, onPick: () => act().answerEstimate(e.id, true) }, { label: 'The customer said no', icon: X, onPick: () => act().answerEstimate(e.id, false) }] : []), ...(e.jobId ? [{ label: 'Open the job', icon: Hammer, onPick: () => go('/field-services/jobs', ['job', e.jobId!]) }] : e.status === 'declined' ? [] : [{ label: 'Convert to job', icon: Hammer, onPick: () => toJob(e) }]), ...(e.status === 'accepted' ? [{ label: 'Create invoice', icon: Receipt, onPick: () => { const v = act().invoiceFromEstimate(e.id); if (v) go('/payments?tab=invoices', ['invoice', v.id]); } }] : [])];
  return (
    <Page>
      <Head title="Estimates" sub={zone()}><Find value={words} onChange={setWords} words="Search estimates" tour="field.estimates.search" /><Choose label="Status" icon={Filter} value={status} onChange={setStatus} options={[{ value: 'all', label: 'Status' }, ...(Object.keys(ESTIMATE) as Estimate['status'][]).map((s) => ({ value: s as string, label: ESTIMATE[s].label }))]} /><Choose label="Created by" tour="field.estimates.by" value={maker} onChange={setMaker} options={[{ value: 'all', label: 'Created by' }, ...makers.map((u) => ({ value: u.id, label: u.name }))]} /><Button data-tour="field.estimates.new" onClick={() => setForm(true)}><Plus size={16} />New estimate</Button></Head>
      <List tour="field.estimates" rows={rows} onOpen={(e) => open(e.id)} menu={menu} empty={{ title: q || status !== 'all' || maker !== 'all' ? 'No estimate fits that' : 'No estimates yet', body: 'A price in writing. The customer says yes to it on the phone.', action: <Button onClick={() => setForm(true)}>New estimate</Button> }}
        columns={[{ head: 'Contact', cell: (e) => <Customer contact={d.contact(e.contactId)} face /> }, { head: 'Quote name', cell: (e) => <b className="block max-w-[260px] truncate font-medium text-ink">{e.name}</b> }, { head: 'Estimate number', cell: (e) => <span className="text-ink-muted">{e.number}</span> }, { head: 'Issue date', className: 'whitespace-nowrap', cell: (e) => <Two a={date(e.issuedAt)} b={`Good until ${date(e.validUntil)}`} /> }, { head: 'Value', cell: (e) => <b className="font-medium text-ink">{cash(e.total)}</b> }, { head: 'Created by', className: 'whitespace-nowrap', cell: (e) => <span className="text-ink-muted">{by(e)?.name}</span> }, { head: 'Status', cell: (e) => <Pill look={ESTIMATE[e.status]} /> }]} />
      {form && <NewEstimate onClose={() => setForm(false)} onMade={open} />}
    </Page>
  );
}

export function Invoices() {
  const d = useField(), go = useGo(), [words, setWords] = useState(''), [status, setStatus] = useState('all'), q = words.trim().toLowerCase(); usePagePath('Invoices');
  const open = (id: ID) => go('/payments?tab=invoices', ['invoice', id]), mine = d.invoices.filter((v) => v.jobId);
  const rows = mine.filter((v) => (status === 'all' || v.status === status) && (!q || `${nameOf(d.contact(v.contactId))} ${v.name} ${v.number}`.toLowerCase().includes(q))).sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt));
  const menu = (v: Invoice): Item[] => [{ label: 'Open', icon: Eye, onPick: () => open(v.id) }, { label: 'Open the job', icon: Hammer, onPick: () => go('/field-services/jobs', ['job', v.jobId!]) }, ...(v.status === 'paid' || v.voidAt ? [] : [{ label: v.status === 'draft' ? 'Send' : 'Send a reminder', icon: Send, onPick: () => act().sendInvoice(v.id) }, { label: 'Paid by check', icon: Check, onPick: () => act().payInvoice(v.id, 'check') }])];
  return (
    <Page>
      <Head title="Invoices" sub={zone()}><Find value={words} onChange={setWords} words="Search invoices" tour="field.invoices.search" /><Choose label="Status" icon={Filter} value={status} onChange={setStatus} options={[{ value: 'all', label: 'Status' }, ...(Object.keys(INVOICE) as Invoice['status'][]).map((s) => ({ value: s as string, label: INVOICE[s].label }))]} /></Head>
      <List tour="field.invoices" rows={rows} onOpen={(v) => open(v.id)} menu={menu} empty={{ title: mine.length ? 'No invoice fits that' : 'No invoices from jobs yet', body: 'An invoice here is made out of a job, with one press.', action: <Button onClick={() => go('/field-services/jobs')}>Go to jobs</Button> }}
        columns={[{ head: 'Contact', cell: (v) => <Customer contact={d.contact(v.contactId)} face /> }, { head: 'Invoice name', cell: (v) => <span className="block max-w-[220px]"><Two a={v.name ?? v.lineItems[0]?.name} b={d.job(v.jobId)?.number} /></span> }, { head: 'Invoice number', cell: (v) => <span className="text-ink-muted">{v.number}</span> }, { head: 'Issue date', className: 'whitespace-nowrap', cell: (v) => date(v.issuedAt) }, { head: 'Due date', className: 'whitespace-nowrap', cell: (v) => date(v.dueAt) }, { head: 'Total', cell: (v) => <b className="font-medium text-ink">{cash(v.total)}</b> }, { head: 'Amount due', cell: (v) => cash(v.voidAt ? 0 : dueOf(v)) }, { head: 'Status', cell: (v) => <Pill look={billLook(v)} /> }]} />
    </Page>
  );
}
