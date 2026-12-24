import { useState } from 'react';
import { CalendarCheck, ExternalLink, ListChecks, MessageSquareText, Pencil, Plus, Tags, Trash2, X } from 'lucide-react';
import type { ID, TriggerKind } from '@/types';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { useStore } from '@/store/useStore';
import { VISIT_WORDS, type Checklist } from '@/store/fieldMath';
import { useTab } from '@/utils/useTab';
import { box, Confirm, Dot, Field, Group, Head, Panel, Seg, Switch, Tick } from './bits';
import { List } from './List';
import { Side } from './Side';
import { act, useField } from './useField';
import { DOT, many, span, VISIT_GROUPS } from './words';

const TABS = [{ id: 'rules', label: 'Booking rules' }, { id: 'messages', label: 'Messages' }, { id: 'statuses', label: 'Visit statuses' }, { id: 'checklists', label: 'Checklists' }];

export function FieldSettings() {
  const [tab, setTab] = useTab('Field Services Settings', TABS);
  return <Side active={tab} onPick={setTab} groups={[{ name: 'Booking', items: [{ id: 'rules', label: 'Booking rules', icon: CalendarCheck }, { id: 'messages', label: 'Messages', icon: MessageSquareText }] }, { name: 'Operations', items: [{ id: 'statuses', label: 'Visit statuses', icon: Tags }, { id: 'checklists', label: 'Checklists', icon: ListChecks }] }]}>{tab === 'rules' ? <Rules /> : tab === 'messages' ? <Messages /> : tab === 'statuses' ? <Statuses /> : <Checklists />}</Side>;
}

/** Each of these counts at once: in "Find available time", on the schedule and in the texts. */
function Rules() {
  const { rules } = useField(), set = act().setFieldRules, row = 'flex flex-wrap items-center justify-between gap-3 border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0', words = (a: string, b: string) => <span className="min-w-0 max-w-[460px]"><b className="block text-sm font-medium text-ink">{a}</b><span className="text-13 text-ink-gray">{b}</span></span>;
  return (
    <Panel title="Booking rules" sub="Which times are offered, and what the customer is told" tour="field.rules">
      <div className={row}>{words('What the customer hears', rules.window ? 'A window: "between 9:00 AM and 9:30 AM". Easier to keep.' : 'The exact time: "at 9:00 AM".')}<Seg value={rules.window ? 'window' : 'time'} onChange={(v) => set({ window: v === 'window' ? 30 : 0 })} options={[{ value: 'window', label: 'Arrival window' }, { value: 'time', label: 'Exact time' }]} tour="field.rules.window" /></div>
      {rules.window > 0 && <div className={row}>{words('Arrival window', 'How long after the start somebody may still arrive.')}<select aria-label="Arrival window" className={`${box} !w-40`} value={rules.window} onChange={(e) => set({ window: Number(e.target.value) })}>{[15, 30, 60, 120, 180].map((m) => <option key={m} value={m}>{span(m)}</option>)}</select></div>}
      <div className={row}>{words('Time between slots', 'Start times are offered this far apart.')}<select aria-label="Time between slots" data-tour="field.rules.step" className={`${box} !w-40`} value={rules.step} onChange={(e) => set({ step: Number(e.target.value) })}>{[15, 30, 60, 120].map((m) => <option key={m} value={m}>{span(m)}</option>)}</select></div>
      <div className={row}>{words('Soonest', 'How much notice your staff needs before a visit.')}<select aria-label="Soonest" data-tour="field.rules.lead" className={`${box} !w-40`} value={rules.lead} onChange={(e) => set({ lead: Number(e.target.value) })}>{[20, 60, 120, 240, 1440, 2880].map((m) => <option key={m} value={m}>{m === 20 ? 'Right away' : m < 1440 ? `${span(m)} ahead` : many(m / 1440, 'day')}</option>)}</select></div>
      <div className={row}>{words('Working hours', "Nothing is offered outside of the business's hours. They stand in the Business Profile.")}<span className="text-right text-13 text-ink">{hourWords(act().account.hours).map((x) => <span key={x} className="block">{x}</span>)}</span></div>
    </Panel>
  );
}
function hourWords(h: ([number, number] | null)[]) {
  const D = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'], t = (m: number) => new Date(2026, 0, 5, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }), say = (x: [number, number] | null) => (x ? `${t(x[0])} – ${t(x[1])}` : 'Closed'), out: string[] = [];
  for (let i = 0; i < 7;) { let j = i; while (j < 6 && say(h[j + 1]) === say(h[i])) j++; out.push(`${D[i]}${j > i ? ` – ${D[j]}` : ''}: ${say(h[i])}`); i = j + 1; } return out;
}

/* ── messages: every one is a real automation ───────── */
const TEXTS: { kind: TriggerKind; only?: string; name: string; about: string; auto: string; label: string; words: string }[] = [
  { kind: 'request.created', name: 'Request submitted', about: 'Right after somebody asks for something', auto: 'Request came in', label: 'A new request', words: 'Hi {first}, we got your request. You hear from us today.' },
  { kind: 'visit.scheduled', name: 'Visit scheduled', about: 'When a visit gets its day and hour', auto: 'Visit scheduled', label: 'A visit is scheduled', words: "Hi {first}, you're in for {when}. {worker} is coming. You'll get a text when we're on the way." },
  { kind: 'visit.status', only: 'onway', name: 'Staff en route', about: 'When somebody presses "On my way"', auto: 'On the way', label: 'A worker presses "On my way"', words: 'Hi {first}, {worker} is on the way.' },
  { kind: 'visit.status', only: 'completed', name: 'Visit completed', about: 'When the work is done', auto: 'Visit completed', label: 'A visit is completed', words: 'Hi {first}, all done. Thank you for having us!' },
];
function Messages() {
  const workflows = useStore((s) => s.workflows), go = useGo(), [edit, setEdit] = useState<{ id: ID; step: ID; text: string } | null>(null);
  const of = (t: (typeof TEXTS)[number]) => workflows.find((w) => w.triggers?.some((x) => x.kind === t.kind && (x.only ?? '') === (t.only ?? '')));
  const flip = (t: (typeof TEXTS)[number], on: boolean) => { const w = of(t); if (w) act().switchWorkflow(w.id, on); else if (on) act().addWorkflow({ name: t.auto, triggers: [{ id: `tr_${t.kind}_${t.only ?? ''}`, kind: t.kind, label: t.label, only: t.only }], steps: [`Text: ${t.words}`], on: true }); };
  return (
    <Panel title="Messages to the customer" sub="Each one is an automation. Off until you switch it on." tour="field.messages">
      {TEXTS.map((t) => { const w = of(t), on = w?.status === 'published', step = w?.steps?.find((s) => s.kind === 'sms' || s.kind === 'whatsapp' || s.kind === 'email'); return (
        <div key={t.name} data-id={w?.id} className="border-t border-line py-4 first:border-t-0 first:pt-0 last:pb-0">
          <div className="flex items-start gap-3"><span className="min-w-0 flex-1"><b className="block text-sm font-medium text-ink">{t.name}</b><span className="text-13 text-ink-gray">{t.about}</span></span><Switch on={on} label={t.name} tour="field.messages.switch" onChange={(x) => flip(t, x)} /></div>
          <div className="mt-2 flex items-start gap-2 rounded-md bg-surface-sunken px-3 py-2 text-sm text-ink-muted"><span className="min-w-0 flex-1">{step?.text ?? t.words}</span>{w && step && <button type="button" aria-label={`Change the words of ${t.name}`} onClick={() => setEdit({ id: w.id, step: step.id, text: step.text ?? '' })} className="text-ink-gray hover:text-ink"><Pencil size={14} /></button>}{w && <button type="button" aria-label="Open the automation" title="Open the automation" onClick={() => go('/automations', ['workflow', w.id])} className="text-ink-gray hover:text-ink"><ExternalLink size={14} /></button>}</div>
        </div>); })}
      {edit && <Modal open onClose={() => setEdit(null)} title="The words" size="sm" footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button disabled={!edit.text.trim()} onClick={() => { act().updateStep(edit.id, edit.step, { text: edit.text.trim() }); setEdit(null); }}>Save</Button></>}><Field label="Text" hint="{first} is the customer, {worker} who comes, {when} the time."><textarea className={`${box} h-28 resize-none py-2`} value={edit.text} onChange={(e) => setEdit({ ...edit, text: e.target.value })} /></Field></Modal>}
    </Panel>
  );
}

function Statuses() {
  const { rules } = useField();
  return (
    <Panel title="Visit statuses" sub="The six states are fixed. What your team calls them is yours." tour="field.statuses">
      <div className="space-y-2">{VISIT_GROUPS.map((g) => <div key={g.name} className="rounded-lg border border-line p-3"><p className="mb-2 flex items-center gap-2 text-sm"><Dot color={DOT[g.of[0]]} /><b className="font-semibold text-ink">{g.name}</b><span className="text-ink-gray">{g.about}</span></p>{g.of.map((s) => <label key={s} className="mb-1.5 flex items-center gap-3 last:mb-0"><input aria-label={`Word for ${VISIT_WORDS[s]}`} className={`${box} !w-60`} value={rules.words[s]} onChange={(e) => act().setFieldRules({ words: { ...rules.words, [s]: e.target.value } })} onBlur={(e) => { if (!e.target.value.trim()) act().setFieldRules({ words: { ...rules.words, [s]: VISIT_WORDS[s] } }); }} />{rules.words[s] !== VISIT_WORDS[s] && <button type="button" className="text-13 text-brand-link hover:underline" onClick={() => act().setFieldRules({ words: { ...rules.words, [s]: VISIT_WORDS[s] } })}>Back to “{VISIT_WORDS[s]}”</button>}</label>)}</div>)}</div>
    </Panel>
  );
}

function Checklists() {
  const { rules, product } = useField(), [open, setOpen] = useState<Checklist | null>(null), [gone, setGone] = useState<Checklist | null>(null), put = (l: Checklist[]) => act().setFieldRules({ checklists: l });
  const where = (c: Checklist) => (c.for === 'all' ? 'Every job' : c.for.map((id) => product(id)?.name).filter(Boolean).join(', ') || 'No service picked');
  return (
    <>
      <Head title="Checklists" sub="They go on every new visit, or only on the services you pick"><Button data-tour="field.checklists.new" onClick={() => setOpen({ id: '', name: '', items: [{ id: 'i1', title: '' }], for: 'all' })}><Plus size={16} />New checklist</Button></Head>
      <List tour="field.checklists" rows={rules.checklists} onOpen={setOpen} empty={{ title: 'No checklists yet', body: 'What has to be done before somebody leaves the place.' }} menu={(c) => [{ label: 'Change', icon: Pencil, onPick: () => setOpen(c) }, { label: 'Delete', icon: Trash2, danger: true, onPick: () => setGone(c) }]} columns={[{ head: 'Name', cell: (c) => <b className="font-medium text-ink">{c.name}</b> }, { head: 'Items', cell: (c) => c.items.length }, { head: 'Applies to', cell: (c) => <span className="block max-w-[380px] truncate">{where(c)}</span> }]} />
      {open && <ChecklistForm c={open} onClose={() => setOpen(null)} onSave={(c) => put(c.id ? rules.checklists.map((x) => (x.id === c.id ? c : x)) : [...rules.checklists, { ...c, id: `cl_${rules.checklists.length + 1}_${c.name.length}${c.items.length}` }])} />}
      {gone && <Confirm title="Delete this checklist?" yes="Delete" danger onClose={() => setGone(null)} onYes={() => put(rules.checklists.filter((x) => x.id !== gone.id))}>{gone.name}. Visits that have it already keep it.</Confirm>}
    </>
  );
}
function ChecklistForm({ c, onClose, onSave }: { c: Checklist; onClose: () => void; onSave: (c: Checklist) => void }) {
  const { services } = useField(), [name, setName] = useState(c.name), [items, setItems] = useState(c.items), [on, setOn] = useState<'all' | ID[]>(c.for), real = items.filter((i) => i.title.trim());
  return (
    <Modal open onClose={onClose} title={c.id ? c.name : 'New checklist'} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!name.trim() || !real.length || (on !== 'all' && !on.length)} data-tour="field.checklists.save" onClick={() => { onSave({ ...c, name: name.trim(), items: real, for: on }); onClose(); }}>Save</Button></>}>
      <div className="space-y-4">
        <Field label="Name" must><input className={box} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Group label="Items">{items.map((i, n) => <div key={i.id} className="mb-2 flex items-center gap-3"><input aria-label={`Item ${n + 1}`} className={box} value={i.title} onChange={(e) => setItems((l) => l.map((x) => (x.id === i.id ? { ...x, title: e.target.value } : x)))} placeholder="What has to be done" /><Tick className="shrink-0" on={!!i.must} onChange={(must) => setItems((l) => l.map((x) => (x.id === i.id ? { ...x, must } : x)))}>Must</Tick><button type="button" aria-label="Take out" onClick={() => setItems((l) => l.filter((x) => x.id !== i.id))} className="grid h-8 w-8 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={15} /></button></div>)}<button type="button" onClick={() => setItems((l) => [...l, { id: `i${l.length + 1}_${l.reduce((t, x) => t + x.title.length, 0)}`, title: '' }])} className="inline-flex h-8 items-center gap-1 text-sm font-semibold text-brand-link"><Plus size={15} />Add item</button></Group>
        <Group label="Applies to"><Seg value={on === 'all' ? 'all' : 'some'} onChange={(v) => setOn(v === 'all' ? 'all' : [])} options={[{ value: 'all', label: 'Every job' }, { value: 'some', label: 'Only some services' }]} />{on !== 'all' && <div className="mt-2 grid gap-x-4 sm:grid-cols-2">{services.map((s) => <Tick key={s.id} on={on.includes(s.id)} onChange={(x) => setOn((l) => (l === 'all' ? l : x ? [...l, s.id] : l.filter((y) => y !== s.id)))}>{s.name}</Tick>)}</div>}</Group>
      </div>
    </Modal>
  );
}
