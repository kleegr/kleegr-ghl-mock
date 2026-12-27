import { useMemo, useRef, useState } from 'react';
import { ChevronDown, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { STARTS, startFor } from '@/data/starts';
import { useStore, type StoreState } from '@/store/useStore';
import type { Trigger, Workflow } from '@/types';
import { KindIcon } from '../kinds';
import { cx } from '@/utils';
import { LABEL, Panel, WIDE } from '../shared';
import { clock } from '../hours';
import { triggerKind, triggerLine, upper } from '../words';
import { CondList } from './Conds';
import { LineField, TimeField } from './fields';
import { HEAD } from './StepParts';

/** Which course, which group, which link: his own ones. */
const named = (k: Trigger['kind'], s: StoreState): [string, string, { value: string; label: string }[]] | undefined => {
  const l = (x: { name: string }[]) => [...new Set(x.map((y) => y.name))].map((y) => ({ value: y, label: y }));
  return /^(course|lesson)/.test(k) ? ['Which course', 'Any course', l(s.courses)] : /^group/.test(k) ? ['Which group', 'Any group', l(s.groups)] : k === 'link.clicked' ? ['Which link', 'Any link', l(s.links)] : k === 'event.joined' ? ['Which event', 'Any event', l(s.events)] : k === 'survey.done' ? ['Which survey', 'Any survey', l(s.forms)] : undefined;
};
/** What starts it, and what narrows it down. */
export function TriggerPanel({ workflow, trigger, onClose, onOther, onDrop }: { workflow: Workflow; trigger: Trigger; onClose: () => void; onOther: () => void; onDrop?: () => void }) {
  const s = useStore(), kind = triggerKind(trigger), tags = useMemo(() => [...new Set(s.contacts.flatMap((c) => c.tags))].slice(0, 10), [s.contacts]);
  const change = (patch: Partial<Trigger>) => { const t = { ...trigger, ...patch }, own = Object.keys(patch).every((k) => /^(filters|any|name)$/.test(k)); s.updateWorkflow(workflow.id, { triggers: workflow.triggers!.map((x) => (x.id === trigger.id ? { ...t, label: own ? t.label : triggerLine(t) } : x)) }); };
  const pick = (label: string, any: string, options: { value: string; label: string }[]) => { const now = options.find((o) => o.value.toLowerCase() === (trigger.only ?? '').toLowerCase())?.value ?? ''; return <div><span className={LABEL}>{label}</span><SelectField label={label} tall value={now} options={[{ value: '', label: any }, ...options]} onChange={(v) => change({ only: v || undefined })} className="w-full" /></div>; };
  const more = startFor(trigger), base = more?.real.replace(/,.*$/, '') ?? '', family = STARTS.filter((x) => x.real.replace(/,.*$/, '') === base && x.kind !== 'list.date');
  const usual = base || (kind?.label ?? 'Trigger'), own = kind?.label ?? usual, was = useRef(trigger); if (was.current.id !== trigger.id) was.current = trigger;
  const cancel = () => { if (onDrop) { onDrop(); return; } if (was.current !== trigger) s.updateWorkflow(workflow.id, { triggers: workflow.triggers!.map((x) => (x.id === trigger.id ? was.current : x)) }); onClose(); };
  const names = (l: string[]) => [...new Set(l)].map((x) => ({ value: x, label: x }));

  return (
    <Panel width={WIDE} title={trigger.name || own} line="Starts this workflow for the contact" icon={<KindIcon trigger={trigger.kind} size={45} />} onClose={onClose} tour="automations.triggerPanel" learn={`It starts when ${upper(trigger.label).replace(/^./, (c) => c.toLowerCase())}.`}
      foot={<div className="flex items-center gap-2"><Button variant="secondary" className="mr-auto border-[#fda29b] text-[#b42318]" onClick={() => s.updateWorkflow(workflow.id, { triggers: workflow.triggers!.filter((t) => t.id !== trigger.id) })}><Trash2 size={15} />Delete</Button><Button variant="secondary" onClick={cancel}>Cancel</Button><Button onClick={onClose}>Save trigger</Button></div>}>
      <div className="space-y-5 p-4">
        <div><span className={HEAD}>Choose a workflow trigger</span><button type="button" onClick={onOther} aria-label="Something else" className="flex h-10 w-full items-center gap-2 rounded border border-line-strong bg-surface px-3 text-left text-sm text-ink hover:border-brand"><span className="min-w-0 flex-1 truncate">{usual}</span><ChevronDown size={16} className="text-ink-gray" /></button></div>
        <div><label className={HEAD} htmlFor={`name-${trigger.id}`}>Workflow trigger name</label><input id={`name-${trigger.id}`} aria-label="Workflow trigger name" value={trigger.name ?? own} onChange={(e) => change({ name: e.target.value === own ? undefined : e.target.value })} className="field h-10" /></div>
        <div className="flex items-center justify-between border-t border-line pt-4"><span className={cx(HEAD, '!mb-0')}>Filters</span><span className="text-[13px] text-ink-gray">{upper(trigger.label)}</span></div>
        {family.length > 1 && <div><span className={LABEL}>{base}</span><SelectField label={base} tall value={trigger.kind} options={family.map((x) => ({ value: x.kind, label: x.line }))} onChange={(k) => change({ kind: k as Trigger['kind'], only: undefined, minutes: undefined })} className="w-full" /></div>}
        {trigger.kind === 'appointment.before' && <TimeField label="How long before" minutes={trigger.minutes ?? 1440} onChange={(minutes) => change({ minutes })} />}
        {trigger.kind === 'birthday' && <TimeField label="How long before" least={0} minutes={trigger.minutes ?? 0} onChange={(minutes) => change({ minutes })} />}
        {trigger.kind === 'list.date' && <TimeField label="How long before the date" minutes={trigger.minutes ?? 43200} onChange={(minutes) => change({ minutes })} />}
        {trigger.kind === 'deal.still' && <TimeField label="How long it stands still" minutes={trigger.minutes ?? 10080} onChange={(minutes) => change({ minutes })} />}
        {trigger.kind === 'invoice.overdue' && <TimeField label="How late it is" least={0} minutes={trigger.minutes ?? 0} onChange={(minutes) => change({ minutes })} />}
        {trigger.kind === 'deal.stage' && pick('To which step', 'Any step', names(s.pipelines.flatMap((p) => p.stages.map((x) => x.name))))}
        {trigger.kind === 'form.submitted' && pick('Which form', 'Any form', names(s.forms.map((f) => f.name)))}
        {trigger.kind === 'message.in' && pick('Where they write', 'Anywhere', [{ value: 'sms', label: 'Text' }, { value: 'whatsapp', label: 'WhatsApp' }, { value: 'email', label: 'Email' }, { value: 'webchat', label: 'Website chat' }, { value: 'instagram', label: 'Instagram' }, { value: 'facebook', label: 'Facebook' }])}
        {(trigger.kind === 'message.in' || trigger.kind === 'job.status') && <LineField label={trigger.kind === 'message.in' ? 'Only with one of these words' : 'Only with this word in it'} value={trigger.says ?? ''} options={[]} placeholder={trigger.kind === 'message.in' ? 'price, how much' : 'boiler'} onChange={(v) => change({ says: v.trim() ? v : undefined })} />}
        {['message.in', 'call.missed', 'form.submitted', 'contact.created'].includes(trigger.kind) && <div><span className={LABEL}>At what time</span><SelectField label="At what time" tall value={trigger.closed ? 'closed' : ''} options={[{ value: '', label: 'Any time' }, { value: 'closed', label: "Only while we're closed" }]} onChange={(v) => change({ closed: v ? true : undefined })} className="w-full" /></div>}
        {trigger.kind === 'visit.status' && pick('What happened', 'Any change', [{ value: 'onway', label: 'On the way' }, { value: 'checkedin', label: 'Arrived' }, { value: 'completed', label: 'Done' }, { value: 'noshow', label: 'Nobody was home' }])}
        {trigger.kind === 'review.received' && pick('How many stars', 'Any review', ['1', '2', '3', '4', '5'].map((n) => ({ value: n, label: `${n} star${n === '1' ? '' : 's'}` })))}
        {trigger.kind === 'list.date' && pick('Which date', 'Any date', names(s.lists.flatMap((l) => l.fields.filter((f) => f.type === 'date').map((f) => f.name))))}
        {trigger.kind === 'tag.added' && <LineField label="Which tag" value={trigger.only ?? ''} options={tags} placeholder="Any tag" onChange={(v) => change({ only: v || undefined })} />}
        {more?.narrow && trigger.kind !== 'clock' && pick(more.narrow[0], more.narrow[1], more.narrow[2].map(([value, label]) => ({ value, label })))}
        {trigger.kind === 'clock' && <>{pick('On which day', 'Every day', more!.narrow![2].map(([value, label]) => ({ value, label })))}<div><span className={LABEL}>At what time</span><SelectField label="At what time" tall value={String(trigger.minutes ?? 540)} options={Array.from({ length: trigger.only === 'Friday' || !trigger.only ? 11 : 27 }, (_, i) => 420 + i * 30).map((m) => ({ value: String(m), label: clock(m) }))} onChange={(v) => change({ minutes: Number(v) })} className="w-full" /></div><LineField label="For whom" value={trigger.who ?? ''} options={['everybody', 'everybody who owes us money', 'everybody who never booked', ...tags.slice(0, 3).map((t) => `Tag: ${t}`)]} placeholder="Once, for the office" onChange={(v) => change({ who: v.trim() || undefined })} /></>}
        {trigger.kind === 'tag.removed' && <LineField label="Which tag" value={trigger.only ?? ''} options={tags} placeholder="Any tag" onChange={(v) => change({ only: v || undefined })} />}
        {trigger.kind === 'chat.waits' && <TimeField label="How long he waits" minutes={trigger.minutes ?? 60} onChange={(minutes) => change({ minutes })} />}
        {named(trigger.kind, s) && pick(...named(trigger.kind, s)!)}
        {trigger.kind === 'webhook.in' && <Incoming live={workflow.status === 'published'} id={trigger.id} />}
        {trigger.kind !== 'clock' && <div data-tour="automations.filters">{!!trigger.filters?.length && <p className="mb-2 text-sm text-ink-muted">It only starts when {trigger.any ? 'one of these is' : 'all of this is'} so:</p>}<CondList start conds={trigger.filters ?? []} any={trigger.any} add="Add filters" onChange={(l, any) => change({ filters: l.length ? l : undefined, any })} /></div>}
        {trigger.kind === 'birthday' && <p className="text-sm text-ink-gray">It looks at the field "Birthday" of each customer and starts at 10 in the morning.</p>}
      </div>
    </Panel>
  );
}

/** "Inbound webhook": the address another program sends to, and one request to try it with. */
function Incoming({ id, live }: { id: string; live: boolean }) {
  const s = useStore(), url = `${s.account.website}/hooks/${id.replace(/\W/g, '').slice(-12)}`, [got, setGot] = useState<string | null>(null), c = s.contacts[0];
  const send = () => { if (!c) return; setGot(JSON.stringify({ first_name: c.firstName, last_name: c.lastName, phone: c.phone, email: c.email }, null, 2)); if (live) s.emit('webhook.in', { contactId: c.id, vars: { said: 'From another program' } }); };
  return (
    <div className="space-y-3">
      <div><span className={LABEL}>URL</span><div className="flex gap-2"><input readOnly aria-label="URL" value={url} className="field h-10 min-w-0 flex-1 text-13" /><Button variant="secondary" className="h-10" onClick={() => { void navigator.clipboard?.writeText(url).catch(() => {}); s.pushToast({ title: 'URL copied', variant: 'success' }); }}>Copy</Button></div></div>
      <Button variant="secondary" onClick={send}>Send test request</Button>
      {got && <div><p className="mb-1.5 text-sm text-ink-muted">Received. {live ? 'The workflow started with it.' : 'Publish the workflow, then it starts with every request.'}</p><pre className="overflow-x-auto rounded-lg border border-line bg-surface-sunken p-3 text-xs text-ink">{got}</pre></div>}
    </div>);
}
