/**
 * Everything the system knows about one customer, top to bottom: who it is, the
 * company, who takes care of it, the tags, and then every field in boxes that
 * fold. A press on a value changes it right there.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDownLeft, ArrowLeft, Building2, ChevronDown, ChevronLeft, ChevronRight, ChevronUp, CirclePlus, ExternalLink, ListFilter, Plus, Search, Trash2, User, X } from 'lucide-react';
import { INBOUND, shutIn } from '@/data/shut';
import type { Contact, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { Flag } from '@/components/shell/icons';
import { Avatar, Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { SelectField } from '@/components/ui/SelectField';
import { useGo } from '@/components/shell/useGo';
import { COUNTRIES, countryOf, stateOf } from '@/data/where';
import { cx, fullName } from '@/utils';
import { clock, dayYear, phoneWords } from '@/components/talk/channels';
import { Own } from '@/parts/Own';
import { arranged, useView } from '@/modules/contacts/more/boxes';

interface Field { key: string; label: string; value: string; save?: (v: string) => void; pick?: string[]; words?: string; also?: (v: string) => void; kind?: { value: string; save: (v: string) => void } }

export function ContactDetails({ contact, onClose, page }: {
  contact: Contact; onClose?: () => void;
  /** On the contact's own page: an arrow back and the place in the list. */
  page?: { at: number; of: number; onBack: () => void; onStep: (by: 1 | -1) => void; onDeleted: () => void };
}) {
  const s = useStore();
  const go = useGo();
  const [tab, setTab] = useState<'fields' | 'dnd' | 'actions'>('fields');
  const [q, setQ] = useState('');
  const [filled, setFilled] = useState(false);
  const [shut, setShut] = useState<string[]>([]);
  const [asking, setAsking] = useState(false);
  const name = fullName(contact), view = useView();
  const company = s.companies.find((c) => c.id === contact.companyId);
  const owner = s.users.find((u) => u.id === contact.ownerId);
  const followers = (contact.customFields.followers as string | undefined)?.split(',').filter(Boolean) ?? [];
  const custom = (key: string) => String(contact.customFields[key] ?? '');
  const setCustom = (key: string) => (v: string) => s.updateContact(contact.id, { customFields: { ...contact.customFields, [key]: v } });
  const set = (key: keyof Contact) => (v: string) => s.updateContact(contact.id, { [key]: v });

  const groups = useMemo(() => {
    const own = Object.keys(contact.customFields).filter((k) => !['dob', 'type', 'state', 'country', 'timezone', 'followers', 'phone_type', 'ai_off', 'wa_calls', 'leadScore'].includes(k));
    const list: { id: string; label: string; fields: Field[] }[] = [
      { id: 'contact', label: 'Contact', fields: [
        { key: 'firstName', label: 'First name', value: contact.firstName, save: set('firstName') },
        { key: 'lastName', label: 'Last name', value: contact.lastName, save: set('lastName') },
        { key: 'email', label: 'Email', value: contact.email, save: set('email'), also: (v) => setCustom('second_email')(v) },
        { key: 'phone', label: 'Phone', value: contact.phone, words: phoneWords(contact.phone), save: set('phone'), also: (v) => setCustom('second_phone')(v), kind: { value: custom('phone_type'), save: setCustom('phone_type') } },
        { key: 'dob', label: 'Date of birth', value: custom('dob'), save: setCustom('dob') },
        { key: 'source', label: 'Contact source', value: contact.source, save: set('source') },
        { key: 'type', label: 'Contact type', value: custom('type') || (contact.tags.includes('new') ? 'Lead' : 'Customer'), save: setCustom('type'), pick: Array.from(new Set([...useStore.getState().contacts.flatMap((c) => (typeof c.customFields.type === 'string' && c.customFields.type ? [c.customFields.type] : [])), 'Lead', 'Customer', 'Supplier', 'Partner'])) },
      ] },
      { id: 'general', label: 'General Info', fields: [
        { key: 'street', label: 'Street address', value: contact.street ?? '', save: set('street') },
        { key: 'town', label: 'City', value: contact.town ?? '', save: set('town') },
        { key: 'state', label: 'State', value: stateOf(contact) ?? '', save: setCustom('state') },
        { key: 'zip', label: 'Postal code', value: contact.zip ?? '', save: set('zip') },
        { key: 'country', label: 'Country', value: countryOf(contact) ?? '', save: setCustom('country'), pick: COUNTRIES },
        { key: 'timezone', label: 'Time zone', value: custom('timezone') || 'GMT-05:00 New York', save: setCustom('timezone') },
      ] },
      { id: 'more', label: 'Additional Info', fields: [
        ...own.map((k): Field => ({ key: k, label: k.replace(/[_-]+/g, ' ').replace(/^./, (c) => c.toUpperCase()), value: custom(k), save: setCustom(k) })),
        { key: 'createdAt', label: 'Created', value: dayYear(contact.createdAt) },
        { key: 'lastActivityAt', label: 'Last activity', value: dayYear(contact.lastActivityAt) },
      ] },
    ];
    const w = q.trim().toLowerCase();
    return arranged(list, (g) => g.id, view).map((g) => ({ ...g, fields: g.fields.filter((f) => (!filled || f.value) && (!w || `${g.label} ${f.label}`.toLowerCase().includes(w))) })).filter((g) => g.fields.length > 0);
  }, [contact, q, filled, view]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <aside aria-label="Contact details" data-id={contact.id} className="flex h-full min-w-0 flex-col overflow-hidden bg-surface-panel">
      <header className="flex h-12 shrink-0 items-center gap-1.5 px-4">
        {page && <button onClick={page.onBack} aria-label="Back to all contacts" className="-ml-1.5 grid h-7 w-7 place-items-center rounded text-ink-strong hover:bg-surface-behind"><ArrowLeft size={17} /></button>}
        <h2 className={cx('min-w-0 flex-1 truncate text-ink', page ? 'text-base font-medium' : 'text-sm font-medium')}>Contact Details</h2>
        {page && (
          <span className="flex items-center text-sm text-ink-strong">{page.at}/{page.of}
            <button onClick={() => page.onStep(-1)} disabled={page.at <= 1} aria-label="The one before" className="ml-1 grid h-7 w-6 place-items-center rounded hover:bg-surface-behind disabled:text-ink-subtle"><ChevronLeft size={17} /></button>
            <button onClick={() => page.onStep(1)} disabled={page.at >= page.of} aria-label="The next one" className="grid h-7 w-6 place-items-center rounded hover:bg-surface-behind disabled:text-ink-subtle"><ChevronRight size={17} /></button>
          </span>
        )}
        {onClose && <button onClick={onClose} aria-label="Close" className="grid h-7 w-7 place-items-center rounded text-ink-strong hover:bg-surface-behind"><X size={16} /></button>}
      </header>

      <div className="min-h-0 flex-1 overflow-y-auto px-4 pb-6">
        <div className="rounded-lg border border-line bg-surface px-3 pb-4 pt-3">
          <div className="flex items-center gap-3">
            <Avatar name={name} size="sm" /><p className="min-w-0 flex-1 truncate text-sm font-semibold text-ink">{name}</p>
            {page
              ? <button onClick={() => setAsking(true)} aria-label={`Delete ${name}`} title="Delete" className="grid h-7 w-7 place-items-center rounded text-ink-muted hover:text-bad"><Trash2 size={17} /></button>
              : <button onClick={() => go('/contacts', ['contact', contact.id])} aria-label="Open the contact" title="Open the contact" className="grid h-7 w-7 place-items-center rounded text-ink-muted hover:text-ink"><ExternalLink size={16} /></button>}
          </div>
          <p className="mb-1 mt-3 text-sm font-medium text-ink-muted">Company</p>
          <Pill icon={<Building2 size={14} />} label="Company" value={company?.id ?? ''} shown={company?.name ?? 'Select'} options={[['', 'None'], ...s.companies.map((c) => [c.id, c.name] as [string, string])]} onPick={(id) => s.setContactCompany(contact.id, id || undefined)} />
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-3">
            <div><p className="mb-1 text-sm font-medium text-ink-muted">Owner</p><Pill icon={owner ? <Avatar name={owner.name} size="xs" className="!h-4 !w-4 !text-[7px]" /> : <User size={14} />} label="Owner" value={owner?.id ?? ''} shown={owner?.name ?? 'Unassigned'} options={s.users.map((u) => [u.id, u.name])} onPick={(id) => s.assignOwnerToContacts([contact.id], id)} /></div>
            <div><p className="mb-1 text-sm font-medium text-ink-muted">Followers</p><Pill icon={followers.length ? <Avatar name={s.users.find((u) => u.id === followers[0])?.name} size="xs" className="!h-4 !w-4 !text-[7px]" /> : <User size={14} />} label="Followers" value={followers[0] ?? ''} shown={followers.length ? s.users.find((u) => u.id === followers[0])?.name.split(' ')[0] ?? '' : ''} options={[['', 'Nobody'], ...s.users.map((u) => [u.id, u.name] as [string, string])]} onPick={setCustom('followers')} /></div>
          </div>
          <Tags contact={contact} />
        </div>

        <div role="tablist" className="mt-2 flex h-[25px] rounded bg-surface text-sm">
          {([['fields', 'All fields'], ['dnd', 'DND'], ['actions', 'Actions']] as const).map(([id, label]) => <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)} className={cx('flex-1 whitespace-nowrap rounded px-1.5', tab === id ? 'bg-[#eaecf0] font-medium text-ink' : 'text-ink-strong hover:bg-surface-sunken')}>{label}</button>)}
        </div>

        {tab === 'fields' && (
          <>
            <label className="mt-2 flex h-9 items-center gap-1.5 rounded-md border border-line-strong bg-surface px-2 text-sm text-ink-gray focus-within:border-brand"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search fields and folders" className="min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-muted" /><button onClick={() => setFilled(!filled)} aria-pressed={filled} aria-label="Only fields that are filled in" title="Only fields that are filled in" className={cx(filled && 'text-brand')}><ListFilter size={16} /></button></label>
            {!q && <Own on="customers" id={contact.id} side mine />}
            {groups.map((g) => {
              const open = !!q || !shut.includes(g.id);
              return (
                <section key={g.id} className="mt-3 overflow-hidden rounded border border-line bg-surface">
                  <button onClick={() => setShut(open ? [...shut, g.id] : shut.filter((x) => x !== g.id))} aria-expanded={open} className="flex h-11 w-full items-center justify-between bg-[#f2f4f7] px-4 text-sm font-medium text-ink">{g.label}{open ? <ChevronUp size={16} className="text-ink-gray" /> : <ChevronDown size={16} className="text-ink-gray" />}</button>
                  {open && <div className="space-y-4 px-4 py-4">{g.fields.map((f) => <Value key={contact.id + f.key} field={f} />)}</div>}
                </section>
              );
            })}
            {groups.length === 0 && <p className="py-8 text-center text-sm text-ink-gray">No field with that name.</p>}
          </>
        )}

        {tab === 'dnd' && (
          <div className="mt-3 rounded border border-line bg-surface">
            <label className="flex h-12 cursor-pointer items-center justify-between border-b border-line px-4 text-sm font-medium text-ink">DND all channels<Switch on={contact.dnd} onFlip={() => s.updateContact(contact.id, { dnd: !contact.dnd })} label="DND all channels" /></label>
            {['Email', 'Text messages', 'Calls and voicemail', 'WhatsApp'].map((c) => { const key = `dnd ${c}`; const on = contact.dnd || contact.customFields[key] === true; return <label key={c} className="flex h-11 cursor-pointer items-center justify-between px-4 text-sm text-ink-strong">{c}<Switch on={on} disabled={contact.dnd} label={c} onFlip={() => s.updateContact(contact.id, { customFields: { ...contact.customFields, [key]: !on } })} /></label>; })}
            <p className="border-t border-line px-4 py-3 text-13 text-ink-gray">What's on here gets nothing from the system: no campaign, no reminder.</p>
            <label data-tour="contacts.dndIn" className="flex min-h-[48px] cursor-pointer items-center justify-between gap-3 border-t border-line px-4 text-sm text-ink-strong"><span className="flex items-center gap-2"><ArrowDownLeft size={15} className="text-ink-gray" />Inbound calls and texts</span><Switch on={shutIn(contact)} label="Inbound calls and texts" onFlip={() => s.updateContact(contact.id, { customFields: { ...contact.customFields, [INBOUND]: !shutIn(contact) } })} /></label>
            <p className="px-4 pb-3 text-13 text-ink-gray">{shutIn(contact) ? `Blocked. What ${contact.firstName || 'this contact'} calls or texts doesn't come in.` : 'On: calls and texts from this contact don\'t come in any more.'}</p>
          </div>
        )}

        {tab === 'actions' && <Actions contact={contact} />}
      </div>

      <Modal open={asking} onClose={() => setAsking(false)} title={`Delete ${name}?`} size="sm" footer={<><Button variant="secondary" onClick={() => setAsking(false)}>Cancel</Button><Button variant="danger" onClick={() => { s.removeContacts([contact.id]); s.pushToast({ title: `${name} deleted`, variant: 'success' }); page?.onDeleted(); }}>Delete</Button></>}><p className="text-sm text-ink-muted">The contact goes with its talk, tasks and appointments.</p></Modal>
    </aside>
  );
}

/** A small round choice: sign, words, arrow. */
function Pill({ icon, label, value, shown, options, onPick }: { icon: React.ReactNode; label: string; value: string; shown: string; options: [string, string][]; onPick: (v: string) => void }) {
  return (
    <span className="relative inline-flex h-[22px] max-w-[190px] items-center gap-1 rounded-full border border-line-strong bg-surface px-2 text-13 text-ink-strong hover:bg-surface-sunken">
      {icon}<span className="truncate">{shown}</span><ChevronDown size={14} className="shrink-0" />
      <select aria-label={label} value={value} onChange={(e) => onPick(e.target.value)} className="absolute inset-0 cursor-pointer opacity-0">{options.map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
    </span>
  );
}

function Tags({ contact }: { contact: Contact }) {
  const { addTagToContacts, removeTagFromContacts } = useStore.getState();
  const [adding, setAdding] = useState(false);
  const [text, setText] = useState('');
  const add = () => { if (text.trim()) addTagToContacts([contact.id], text.trim()); setText(''); setAdding(false); };
  return (
    <>
      <p className="mt-3 flex items-center gap-1.5 text-sm font-medium text-ink-muted">Tags{contact.tags.length > 0 && ` (${contact.tags.length})`}<button onClick={() => setAdding(true)} aria-label="Add a tag" className="text-[#528bff] hover:text-brand"><CirclePlus size={15} /></button></p>
      <p className="mt-1.5 flex flex-wrap gap-1.5">
        {contact.tags.map((t) => <span key={t} className="inline-flex h-5 items-center gap-1 rounded-full bg-[#f2f4f7] pl-2 pr-1.5 text-xs text-ink-strong">{t}<button onClick={() => removeTagFromContacts([contact.id], t)} aria-label={`Take ${t} off`} className="text-ink-gray hover:text-bad"><X size={11} /></button></span>)}
        {adding && <input autoFocus value={text} onChange={(e) => setText(e.target.value)} onBlur={add} onKeyDown={(e) => { if (e.key === 'Enter') add(); if (e.key === 'Escape') { setText(''); setAdding(false); } }} aria-label="New tag" className="h-5 w-28 rounded-full border border-brand px-2 text-xs outline-none" />}
      </p>
    </>
  );
}

function Value({ field: f }: { field: Field }) {
  const [edit, setEdit] = useState(false);
  const [more, setMore] = useState(false);
  const [v, setV] = useState(f.value);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!edit) setV(f.value); }, [f.value, edit]);
  useEffect(() => { if (edit) input.current?.select(); }, [edit]);
  const done = (keep: boolean) => { setEdit(false); if (keep && v.trim() !== f.value) f.save?.(v.trim()); };
  if (f.pick) return <div><p className="text-sm text-ink-gray">{f.label}</p><span className="relative mt-0.5 flex items-center text-sm font-medium text-ink"><select aria-label={f.label} value={f.value} onChange={(e) => f.save?.(e.target.value)} className="w-full cursor-pointer appearance-none bg-transparent outline-none">{[...new Set([f.value, ...f.pick])].map((o) => <option key={o}>{o}</option>)}</select><ChevronDown size={15} className="pointer-events-none absolute right-0 text-ink-gray" /></span></div>;
  const plain = 'block min-w-0 flex-1 truncate rounded text-left text-sm font-medium text-ink enabled:hover:bg-surface-sunken';
  return (
    <div>
      <p className="flex items-center gap-1 text-sm text-ink-gray">{f.label}{f.also && <button onClick={() => setMore(!more)} aria-label={`Add another ${f.label.toLowerCase()}`} title={`Add another ${f.label.toLowerCase()}`} className="text-brand"><CirclePlus size={14} strokeWidth={1.5} /></button>}</p>
      {edit
        ? <input ref={input} autoFocus aria-label={f.label} value={v} onChange={(e) => setV(e.target.value)} onBlur={() => done(true)} onKeyDown={(e) => { if (e.key === 'Enter') done(true); if (e.key === 'Escape') { setV(f.value); setEdit(false); } }} className="field -ml-2 mt-0.5 w-[calc(100%+8px)] !px-2 font-medium" />
        : (
          <span className={cx('mt-0.5 flex items-center', f.kind && !f.kind.value ? 'gap-1.5 xl:gap-2' : 'gap-2')}>
            {f.kind && <Flag />}
            <button disabled={!f.save} onClick={() => setEdit(true)} title={f.save ? 'Change' : undefined} className={plain}>{f.words ?? (f.value || '--')}</button>
            {f.kind && <span className="relative flex shrink-0 items-center text-13 font-medium text-ink"><select aria-label="Kind of phone" value={f.kind.value} onChange={(e) => f.kind!.save(e.target.value)} className={cx('cursor-pointer appearance-none bg-transparent pr-5 outline-none', !f.kind.value && 'w-4 text-transparent xl:w-auto xl:text-ink')}>{['', 'Mobile', 'Home', 'Work'].map((k) => <option key={k} value={k}>{k || 'Select'}</option>)}</select><ChevronDown size={14} className="pointer-events-none absolute right-0" /></span>}
          </span>
        )}
      {more && f.also && <input autoFocus aria-label={`Another ${f.label.toLowerCase()}`} placeholder={`Another ${f.label.toLowerCase()}`} onKeyDown={(e) => { if (e.key === 'Enter') e.currentTarget.blur(); if (e.key === 'Escape') setMore(false); }} onBlur={(e) => { const x = e.target.value.trim(); if (x) f.also!(x); setMore(false); }} className="field mt-1.5 h-9" />}
    </div>
  );
}

export function Switch({ on, onFlip, label, disabled }: { on: boolean; onFlip: () => void; label: string; disabled?: boolean }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={onFlip} className={cx('relative h-5 w-9 shrink-0 rounded-full transition-colors disabled:opacity-50', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute left-0.5 top-0.5 h-4 w-4 rounded-full bg-white shadow-xs transition-transform', on && 'translate-x-4')} /></button>;
}

/** What one can start with this contact, and who made it when. */
function Actions({ contact }: { contact: Contact }) {
  const s = useStore(), go = useGo();
  const [flow, setFlow] = useState<ID | null>(null);
  const done = (title: string) => s.pushToast({ title, variant: 'success' });
  const deals = s.opportunities.filter((o) => o.contactId === contact.id), runs = s.runs.filter((r) => r.contactId === contact.id), inside = s.portal.find((x) => x.contactId === contact.id), by = s.users.find((u) => u.id === contact.ownerId)?.name ?? s.account.name;
  const box = 'overflow-hidden rounded border border-line bg-surface', head = 'flex h-11 items-center bg-[#f2f4f7] px-4 text-sm font-medium text-ink', add = 'ml-auto flex items-center gap-1 text-sm font-medium text-brand-link hover:underline', row = 'flex w-full items-center gap-2 border-t border-line px-4 py-2.5 text-left text-sm text-ink first:border-0', none = 'px-4 py-3 text-sm text-ink-gray';
  return (
    <div className="mt-3 space-y-3">
      <section className={box}>
        <p className={head}>Opportunities<button className={add} aria-label="Add an opportunity" onClick={() => { const p = s.pipelines[0]; s.addOpportunity({ name: fullName(contact), contactId: contact.id, pipelineId: p.id, stageId: p.stages[0].id }); done(`On the board under "${p.stages[0].name}"`); }}><Plus size={15} />Add</button></p>
        {deals.slice(0, 5).map((o) => <button key={o.id} data-id={o.id} onClick={() => go('/opportunities', ['opportunity', o.id])} className={cx(row, 'hover:bg-surface-sunken')}><span className="min-w-0 flex-1 truncate">{o.name}</span><span className="shrink-0 text-13 text-ink-gray">{s.pipelines.find((p) => p.id === o.pipelineId)?.stages.find((x) => x.id === o.stageId)?.name}</span></button>)}
        {!deals.length && <p className={none}>No opportunities yet</p>}
      </section>
      <section className={box}>
        <p className={head}>Workflows<button className={add} aria-label="Add to a workflow" onClick={() => setFlow(flow === null ? s.workflows.find((w) => w.status === 'published')?.id ?? s.workflows[0]?.id ?? '' : null)}><Plus size={15} />Add</button></p>
        {flow !== null && <div className="border-b border-line p-3"><SelectField label="Workflow" className="w-full" value={flow} options={s.workflows.map((w) => ({ value: w.id, label: w.name }))} onChange={setFlow} /><span className="mt-2 flex justify-end gap-2"><Button size="sm" variant="secondary" onClick={() => setFlow(null)}>Cancel</Button><Button size="sm" disabled={!flow} onClick={() => { s.tryWorkflow(flow, contact.id); done(`${contact.firstName} is in "${s.workflows.find((w) => w.id === flow)?.name}"`); setFlow(null); }}>Add</Button></span></div>}
        {runs.slice(0, 5).map((r) => <div key={r.id} data-id={r.id} className={row}><span className="min-w-0 flex-1 truncate">{s.workflows.find((w) => w.id === r.workflowId)?.name}</span>{r.endedAt ? <span className="shrink-0 text-13 text-ink-gray">Finished</span> : <button aria-label="Take out of this workflow" title="Take out" onClick={() => { s.stopRun(r.id); done('Stopped'); }} className="shrink-0 text-ink-gray hover:text-bad"><X size={15} /></button>}</div>)}
        {!runs.length && flow === null && <p className={none}>Not in a workflow</p>}
      </section>
      <section className={box}>
        <p className={head}>Client portal</p>
        <p className={cx(row, 'text-ink-strong')}><span className="min-w-0 flex-1">{inside ? (inside.lastAt ? `Last there on ${dayYear(inside.lastAt)}` : `Invited on ${dayYear(inside.invitedAt)}`) : 'Not invited yet'}</span><button onClick={() => { s.invite(contact.id); done(`${contact.firstName || contact.lastName} is invited`); }} className="shrink-0 font-medium text-brand-link hover:underline">{inside ? 'Send again' : 'Send invite'}</button></p>
      </section>
      <p className="px-1 text-13 leading-5 text-ink-gray">Created by: <span className="text-ink-strong">{contact.source && !/^(manual|by hand)/i.test(contact.source) ? contact.source : by}</span><br />Created on: <span className="text-ink-strong">{dayYear(contact.createdAt)}, {clock(contact.createdAt)}</span><br /><button onClick={() => go('/settings/log')} className="font-medium text-brand-link hover:underline">Audit logs</button></p>
    </div>
  );
}
