/** The window of one opportunity, 1000 wide: the parts at the left, two fields in a row at the right. Also makes a new one. */
import { num } from '@/assistant/num';
import { useRef, useState, type ReactNode } from 'react';
import { Boxes, ChevronDown, CircleUserRound, Copy, FileText, Flame, Plus, Settings, Trash2, X } from 'lucide-react';
import type { Contact, ID, Opportunity } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { SumUp } from '@/components/shell/icons';
import { useGo } from '@/components/shell/useGo';
import { SumCard } from '@/modules/ai/SumCard';
import { Related } from '@/modules/objects/Related';
import { RailPanel, type RailKey } from '@/components/contact/ContactRail';
import { clock, dayYear, phoneWords } from '@/components/talk/channels';
import { cx, fullName, moneyCents } from '@/utils';
import { stepSince } from '@/store/cardRules';
import { closeOf, closeOn } from '@/store/closes';
import { at, dayKey } from '@/data/hours';
import { STATUSES } from '../deals';
import { Own, useOwn } from '@/parts/Own';
import { Input } from '@/parts/blocks';
import { BIG, Box, Pick, Window } from './Window';

export type Part = 'details' | 'tags' | Extract<RailKey, 'appointments' | 'tasks' | 'notes' | 'payments' | 'documents'>;
const PARTS: [Part, string][] = [['details', 'Opportunity details'], ['appointments', 'Book or update appointment'], ['tasks', 'Tasks'], ['notes', 'Notes'], ['payments', 'Payments'], ['documents', 'Associated objects']];

export function DealWindow({ id, pipelineId, who, start = 'details', onClose, onFields }: { id?: ID; pipelineId: ID; /** A new one for this contact. */ who?: ID; start?: Part; onClose: () => void; onFields: () => void }) {
  const s = useStore();
  const go = useGo();
  const deal = s.opportunities.find((o) => o.id === id);
  const [part, setPart] = useState<Part>(start === 'tags' ? 'details' : start);
  const [hide, setHide] = useState(false);
  const [sum, setSum] = useState(false);
  const tagBox = useRef<HTMLInputElement>(null);
  const [f, setF] = useState(() => ({
    contactId: deal?.contactId ?? who ?? '', name: deal?.name ?? '', pipelineId: deal?.pipelineId ?? pipelineId, stageId: deal?.stageId ?? s.pipelines.find((p) => p.id === pipelineId)?.stages[0]?.id ?? '',
    status: (deal?.status ?? 'open') as Opportunity['status'], value: deal ? String(deal.monetaryValue) : '', ownerId: deal?.ownerId ?? s.users.find((u) => u.isCurrentUser)?.id ?? '', followers: deal?.followers ?? [],
    businessName: deal?.businessName ?? '', source: deal?.source ?? '', tags: deal?.tags ?? [], close: deal?.status === 'open' && closeOf(deal) ? dayKey(closeOf(deal)!) : '', more: String(deal?.customFields?.contacts ?? '').split(',').filter(Boolean),
  }));
  /** His own fields for opportunities (Settings > Custom fields): filled here, saved with the rest. */
  const mine = useOwn('deals').fields, [own, setOwn] = useState<Record<ID, string | number | boolean>>(() => Object.fromEntries(s.ownValues.filter((v) => v.recordId === deal?.id).map((v) => [v.partId, v.value]))), keepOwn = (to: ID) => mine.forEach((m) => { const was = s.ownValues.find((v) => v.partId === m.id && v.recordId === to)?.value; if (own[m.id] !== undefined && own[m.id] !== was) s.setOwnValue(m.id, to, own[m.id]); });
  const set = (patch: Partial<typeof f>) => setF((x) => ({ ...x, ...patch }));
  const contact = s.contacts.find((c) => c.id === f.contactId);
  const [reach, setReach] = useState({ email: contact?.email ?? '', phone: contact ? phoneWords(contact.phone) : '' });
  const pipeline = s.pipelines.find((p) => p.id === f.pipelineId) ?? s.pipelines[0];
  const people = [...s.contacts].sort((a, b) => fullName(a).localeCompare(fullName(b)));
  const ready = !!f.contactId && !!f.name.trim();

  const save = () => {
    if (!ready) return;
    const value = num(f.value) ?? 0;
    if (contact && reach.email !== contact.email) s.updateContact(contact.id, { email: reach.email });
    if (contact && reach.phone !== phoneWords(contact.phone)) s.updateContact(contact.id, { phone: reach.phone });
    const rest = { name: f.name.trim(), contactId: f.contactId, monetaryValue: value, ownerId: f.ownerId, followers: f.followers, businessName: f.businessName.trim() || undefined, source: f.source.trim() || undefined, tags: f.tags };
    const noon = f.close ? new Date(at(+new Date(`${f.close}T12:00`), 720)).toISOString() : '';
    if (!deal) { const o = s.addOpportunity({ ...rest, pipelineId: pipeline.id, stageId: f.stageId, status: f.status }); if (noon && !s.opportunities.some((x) => x.id === o.id)) s.updateOpportunity(o.id, { closeAt: noon }); keepOwn(o.id); onClose(); return; }
    // The stage decides the status by itself; a status that was picked by hand goes last.
    const stage = f.stageId !== deal.stageId, status = f.status !== deal.status;
    s.updateOpportunity(deal.id, { ...rest, ...(f.close !== (deal.status === 'open' && closeOf(deal) ? dayKey(closeOf(deal)!) : '') ? closeOn(deal, noon) : {}), customFields: { ...deal.customFields, ...(f.more.length && { contacts: f.more.join(',') }) } });
    keepOwn(deal.id); if (stage) s.moveOpportunity(deal.id, f.stageId);
    if (status) s.updateOpportunity(deal.id, { status: f.status });
    s.pushToast({ title: 'Opportunity updated', variant: 'success' });
    onClose();
  };
  const pick = (value: string, options: [string, string][], onPick: (v: string) => void, label: string, empty?: string) => (
    <Pick label={label} value={value} options={options} onPick={onPick} empty={empty} />
  );
  const chips = (list: string[], word: (x: string) => string, onLess: (x: string) => void) => list.length > 0 && <span className="mt-1.5 flex flex-wrap gap-1">{list.map((x) => <span key={x} className="flex items-center gap-1 rounded bg-[#f2f4f7] px-1.5 py-0.5 text-13">{word(x)}<button type="button" onClick={(e) => { e.preventDefault(); onLess(x); }} aria-label={`Take ${word(x)} off`}><X size={12} /></button></span>)}</span>;
  const nameOf = (x: string) => { const c = s.contacts.find((y) => y.id === x); return c ? fullName(c) : s.users.find((u) => u.id === x)?.name ?? x; };
  const show = (filled: unknown) => !hide || !!filled;
  const urgent = !!deal?.urgent && deal.status === 'open';

  return (
    <Window
      title={deal ? `Edit "${deal.name}"` : 'Add new opportunity'} line={deal ? 'Add and edit opportunity details, tasks, notes and appointments.' : 'Create new opportunity by filling in details and selecting a contact'} tour={deal ? 'opportunities.detail' : 'opportunities.create'} onClose={onClose}
      side={deal && <span className="mt-3 flex flex-wrap justify-end gap-2">{deal.status === 'open' && <button data-tour="opportunities.markUrgent" aria-pressed={urgent} onClick={() => s.markUrgent([deal.id], !urgent)} className={cx('flex h-7 items-center gap-1.5 rounded border px-2.5 text-13 font-medium', urgent ? 'border-bad bg-bad text-white' : 'border-line-strong bg-surface text-ink-strong hover:bg-surface-sunken')}><Flame size={14} className={urgent ? '' : 'text-bad'} />{urgent ? 'Urgent' : 'Mark as urgent'}</button>}<button data-tour="opportunities.summarize" aria-pressed={sum} onClick={() => setSum(!sum)} className="flex h-7 items-center gap-2 rounded border border-ai-line bg-ai-soft px-2.5 text-13 font-medium text-ai"><SumUp size={14} />Summarize</button></span>}
      footer={<>
        {deal && <p className="hidden min-w-0 flex-1 pl-2 text-xs leading-[17px] text-ink-gray sm:block">Created by: <span className="text-brand-link">{deal.createdBy === 'By itself' ? 'Automation' : deal.createdBy}</span><br />Created on: {dayYear(deal.createdAt)}, {clock(deal.createdAt)} (EST)<br /><span className="flex items-center gap-1">Audit log: <button type="button" title="Copy" onClick={() => { void navigator.clipboard?.writeText(deal.id).catch(() => undefined); s.pushToast({ title: 'Copied', variant: 'success' }); }} className="flex items-center gap-1 text-brand-link">{deal.id.replace(/[^a-zA-Z0-9]/g, '').slice(-14)}<Copy size={12} /></button></span></p>}
        <span className="ml-auto flex gap-2">
          {deal && <button onClick={() => { s.removeOpportunity(deal.id); s.pushToast({ title: 'Opportunity deleted', variant: 'success' }); onClose(); }} aria-label="Delete opportunity" className="grid h-11 w-14 place-items-center rounded-lg border border-[#fda29b] text-bad hover:bg-bad-soft sm:w-20"><Trash2 size={19} /></button>}
          <Button variant="secondary" className="!h-11 !rounded-lg !px-6 !text-base sm:!px-9" onClick={onClose}>Cancel</Button>
          <Button className="!h-11 !rounded-lg !px-6 !text-base sm:!px-9" disabled={!ready} onClick={save}>{deal ? 'Update' : 'Create'}</Button>
        </span>
      </>}
    >
      {sum && deal && contact && <SumCard contact={contact} deal={deal} title="Opportunity summary" className="mx-4 mt-3 max-h-[46%] shrink-0 overflow-y-auto" onClose={() => setSum(false)} />}
      <div className="flex min-h-0 flex-1 flex-col px-4 sm:flex-[0_1_626px] sm:flex-row">
        <nav aria-label="Parts of this opportunity" className="no-bar flex shrink-0 gap-1 overflow-x-auto py-3 sm:w-[212px] sm:flex-col sm:gap-0 sm:border-r sm:border-line sm:pr-5">
          {(deal ? PARTS : PARTS.slice(0, 1)).map(([k, label]) => <button key={k} onClick={() => setPart(k)} aria-current={part === k} className={cx('h-8 shrink-0 truncate rounded px-2 text-left text-xs', part === k ? 'bg-[#eff6ff] font-bold text-[#1e40af]' : 'text-ink-gray hover:bg-surface-sunken')}>{label}</button>)}
          <button onClick={onFields} className="mt-auto hidden items-center gap-2 px-1 text-13 font-medium text-brand-link sm:flex"><Settings size={15} />Manage fields</button>
        </nav>
        {part !== 'details' && contact ? <div className="min-h-[320px] min-w-0 flex-1 overflow-hidden sm:ml-2">{part === 'documents' ? <Around contact={contact} deal={deal?.id} /> : <RailPanel wide contact={contact} active={part as RailKey} />}</div> : (
          <div className="min-h-0 min-w-0 flex-1 overflow-y-auto pb-6 pr-1 sm:pl-4">
            <p className="sticky top-0 z-10 flex h-12 items-center gap-2 border-b border-line bg-surface text-base font-medium text-ink-gray">Contact details{contact && <button onClick={() => { onClose(); go('/contacts', ['contact', contact.id]); }} aria-label="Open the contact" title="Open the contact"><CircleUserRound size={17} /></button>}<label className="ml-auto flex cursor-pointer items-center gap-2 text-sm font-normal text-ink-strong"><input type="checkbox" className="tick" checked={hide} onChange={() => setHide(!hide)} />Hide empty fields</label></p>
            <div className="grid gap-x-2.5 gap-y-6 pt-3 sm:grid-cols-2">
              <Box label="Primary contact name" need>{pick(f.contactId, people.map((c) => [c.id, fullName(c)]), (contactId) => { const c = s.contacts.find((x) => x.id === contactId); set({ contactId, ...(!f.name && c && { name: fullName(c) }), businessName: f.businessName || s.companies.find((x) => x.id === c?.companyId)?.name || '' }); setReach({ email: c?.email ?? '', phone: c ? phoneWords(c.phone) : '' }); }, 'Primary contact name', 'Select a contact')}</Box>
              {show(reach.email) && <Box label="Primary email"><input className={BIG} value={reach.email} disabled={!contact} onChange={(e) => setReach({ ...reach, email: e.target.value })} placeholder="Enter email" /></Box>}
              {show(reach.phone) && <Box label="Primary phone"><input className={BIG} value={reach.phone} disabled={!contact} onChange={(e) => setReach({ ...reach, phone: e.target.value })} placeholder="Phone" /></Box>}
              {show(f.more.length) && <Box label="Additional contacts (Max: 10)">{pick('', people.filter((c) => c.id !== f.contactId && !f.more.includes(c.id)).map((c) => [c.id, fullName(c)]), (v) => { if (v && f.more.length < 10) set({ more: [...f.more, v] }); }, 'Additional contacts', 'Add additional contacts')}{chips(f.more, nameOf, (x) => set({ more: f.more.filter((y) => y !== x) }))}</Box>}
            </div>
            <p className="mt-5 flex h-11 items-center border-b border-line text-base font-medium text-ink-gray">Opportunity details</p>
            <div className="grid gap-x-2.5 gap-y-6 pt-3 sm:grid-cols-2">
              <Box label="Opportunity name" need wide><input className={BIG} value={f.name} onChange={(e) => set({ name: e.target.value })} placeholder="Enter opportunity name" /></Box>
              <Box label="Pipeline">{pick(pipeline.id, s.pipelines.map((p) => [p.id, p.name]), (v) => set({ pipelineId: v, stageId: s.pipelines.find((p) => p.id === v)!.stages[0].id }), 'Pipeline')}</Box>
              <Box label="Stage">{pick(f.stageId, [...pipeline.stages].sort((a, b) => a.order - b.order).map((x) => [x.id, x.name]), (stageId) => set({ stageId }), 'Stage')}</Box>
              <Box label="Status">{pick(f.status, STATUSES.map((x) => [x.value, x.label]), (v) => set({ status: v as Opportunity['status'] }), 'Status')}</Box>
              {show(f.value) && <Box label="Value"><span className="relative block"><span className="absolute left-3 top-1/2 -translate-y-1/2 text-base text-ink-gray">$</span><input inputMode="decimal" className={cx(BIG, '!pl-6')} value={f.value} onChange={(e) => set({ value: e.target.value })} placeholder="Enter value" /></span></Box>}
              {show(f.ownerId) && <Box label="Owner">{pick(f.ownerId, s.users.map((u) => [u.id, u.name]), (ownerId) => set({ ownerId }), 'Owner', 'Unassigned')}</Box>}
              {show(f.followers.length) && <Box label="Followers">{pick('', s.users.filter((u) => !f.followers.includes(u.id)).map((u) => [u.id, u.name]), (v) => { if (v) set({ followers: [...f.followers, v] }); }, 'Followers', 'Add followers')}{chips(f.followers, nameOf, (x) => set({ followers: f.followers.filter((y) => y !== x) }))}</Box>}
              {show(f.businessName) && <Box label="Business name"><input className={BIG} value={f.businessName} onChange={(e) => set({ businessName: e.target.value })} placeholder="Enter business name" /></Box>}
              {show(f.source) && <Box label="Opportunity source"><input className={BIG} value={f.source} onChange={(e) => set({ source: e.target.value })} placeholder="Enter source" /></Box>}
              {show(f.close) && <Box label="Expected close date"><input type="date" aria-label="Expected close date" className={BIG} value={f.close} onChange={(e) => set({ close: e.target.value })} /></Box>}
              {show(f.tags.length) && <Box label="Tags" wide><span className="flex gap-2"><input ref={tagBox} autoFocus={start === 'tags'} className={BIG} placeholder="Add tags" onKeyDown={(e) => { const x = e.currentTarget.value.trim().toLowerCase(); if (e.key === 'Enter' && x) { set({ tags: [...new Set([...f.tags, x])] }); e.currentTarget.value = ''; } }} /><Button variant="secondary" className="!h-10" aria-label="Add this tag" onClick={(e) => { e.preventDefault(); const x = tagBox.current?.value.trim().toLowerCase(); if (x) { set({ tags: [...new Set([...f.tags, x])] }); tagBox.current!.value = ''; } else if (tagBox.current) tagBox.current.placeholder = 'Write the tag first'; tagBox.current?.focus(); }}><Plus size={16} /></Button></span>{chips(f.tags, (x) => x, (x) => set({ tags: f.tags.filter((y) => y !== x) }))}</Box>}
            </div>
            {mine.length > 0 && <div data-tour="opportunities.ownFields"><p className="mt-5 flex h-11 items-center border-b border-line text-base font-medium text-ink-gray">My fields</p><div className="grid gap-x-2.5 gap-y-6 pt-3 sm:grid-cols-2">{mine.filter((m) => !hide || (own[m.id] !== undefined && own[m.id] !== '')).map((m) => <div key={m.id} data-id={m.id} data-part={`own/${m.id}`}><Input f={{ id: m.id, name: m.name, type: m.field?.type ?? 'text', options: m.field?.options }} value={own[m.id] ?? ''} onChange={(v) => setOwn((x) => ({ ...x, [m.id]: v }))} /></div>)}</div></div>}
            {deal && <Own on="deals" id={deal.id} mine fields={false} className="mt-5" />}
          </div>
        )}
      </div>
    </Window>
  );
}

/** "Associated objects": the company this contact is with, and the papers. */
function Around({ contact, deal }: { contact: Contact; deal?: string }) {
  const s = useStore(), go = useGo(), [shut, setShut] = useState<string[]>([]), [adding, setAdding] = useState(false), firm = s.companies.find((c) => c.id === contact.companyId), papers = s.papers.filter((p) => p.contactId === contact.id);
  const part = (name: string, n: number, add: (() => void) | undefined, body: ReactNode) => { const on = !shut.includes(name); return <section className="mt-3 overflow-hidden rounded-lg border border-line"><p className="flex h-11 items-center gap-2 bg-surface-sunken px-3 text-sm font-medium text-ink"><button type="button" aria-expanded={on} onClick={() => setShut(on ? [...shut, name] : shut.filter((x) => x !== name))} className="flex flex-1 items-center gap-2 text-left"><ChevronDown size={16} className={cx('text-ink-gray transition-transform', !on && '-rotate-90')} />{name} ({n})</button>{add && <button type="button" onClick={() => { setShut((l) => l.filter((x) => x !== name)); add(); }} className="flex h-8 items-center gap-1 px-1 text-13"><Plus size={14} />Add</button>}</p>{on && <div className="p-3">{body}</div>}</section>; };
  return (
    <div className="h-full overflow-y-auto px-3 pb-4 pt-3"><p className="text-base font-medium text-ink">Related objects</p>
      {part('Companies', firm ? 1 : 0, () => setAdding(true), adding ? <Pick label="Company" value={firm?.id ?? ''} empty="Select a company" options={s.companies.map((c) => [c.id, c.name])} onPick={(v) => { s.setContactCompany(contact.id, v || undefined); setAdding(false); }} />
        : firm ? <p className="flex items-center gap-2 text-sm text-ink"><button type="button" onClick={() => go('/contacts?tab=companies', ['company', firm.id])} className="min-w-0 flex-1 truncate text-left font-medium hover:text-brand">{firm.name}</button><button type="button" aria-label={`Take ${firm.name} off`} onClick={() => s.setContactCompany(contact.id, undefined)} className="text-ink-gray hover:text-bad"><X size={15} /></button></p>
        : <div className="py-6 text-center"><Boxes size={48} strokeWidth={1} className="mx-auto text-[#cdd5df]" /><p className="mt-2 text-sm font-medium text-ink">No Company associated</p><button type="button" onClick={() => setAdding(true)} className="mt-3 inline-flex h-9 items-center gap-1.5 rounded-md bg-[#eff4ff] px-3.5 text-sm font-medium text-brand-link hover:bg-brand-soft"><Plus size={15} />Associate new Company</button></div>)}
      {part('Documents', papers.length, undefined, papers.length ? papers.map((p) => <button key={p.id} type="button" data-id={p.id} onClick={() => go('/payments?tab=documents', ['document', p.id])} className="flex h-9 w-full items-center gap-2 text-left text-sm text-ink hover:text-brand"><FileText size={15} className="text-ink-gray" /><span className="min-w-0 flex-1 truncate">{p.title}</span><span className="text-13 capitalize text-ink-gray">{p.status}</span></button>) : <p className="py-3 text-center text-sm text-ink-gray">No documents associated</p>)}
      {deal && <div className="mt-3 overflow-hidden rounded-lg border border-line"><Related object="deals" id={deal} title="" skip={['contacts']} /></div>}
    </div>);
}
