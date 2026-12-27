import { useMemo, useRef, useState } from 'react';
import { ChevronDown, ChevronUp, Trash2, TriangleAlert } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { moreStep, realName, type MoreStep } from '@/data/moreSteps';
import { allSteps, STEP_LABEL, stepLine } from '@/data/rules';
import { useStore } from '@/store/useStore';
import type { ID, Step, Workflow } from '@/types';
import { cx, fullName } from '@/utils';
import { last as about } from '@/canvas/list';
import { somebody as fits } from '../cast';
import { KindIcon, STEP_LOOK, TALKS } from '../kinds';
import { Halves, LABEL, Panel, WIDE } from '../shared';
import { HEAD, MessageField, StepStats, StepTest } from './StepParts';
import { shareLine, USUAL } from '../words';
import { LineField, PersonField, TimeField, WordsField } from './fields';
import { BranchFields } from './Conds';
import { CrowdFields, ListFields, onLists } from './ListFields';
import { GoalFields, WaitFields } from './WaitFields';
import type { BoxDeeds } from './Boxes';

/** The short name on top, and what it does, where Kleegr says it in its own way. */
const CALLED: Partial<Record<Step['kind'], string>> = { sms: 'SMS', email: 'Email' };
const SAYS: Partial<Record<Step['kind'], string>> = { sms: 'Sends a text message to the contact', email: 'Sends an email to the contact', whatsapp: 'Sends a WhatsApp message to the contact', tag: 'Adds a tag to the contact', untag: 'Removes a tag from the contact', wait: 'Waits before the next action', notify: 'Sends a notification to your team', task: 'Adds a task to the contact', assign: 'Assigns the contact to a user', note: 'Adds a note to the contact', if: 'Goes on in one of two ways', 'deal.add': 'Creates an opportunity for the contact', 'deal.move': 'Updates the opportunity of the contact', invoice: 'Sends an invoice to the contact', review: 'Sends a review request to the contact' };
/** Everything about one box, changed right where it stands. */
export function StepPanel({ workflow, step, first, last, deeds, onClose, onDrop }: { workflow: Workflow; step: Step; first: boolean; last: boolean; deeds: Pick<BoxDeeds, 'copy' | 'move' | 'remove'>; onClose: () => void; /** It was only just put in: "Cancel" takes it out. */ onDrop?: () => void }) {
  const s = useStore(), contacts = s.contacts, people = s.users, change = (patch: Partial<Step>) => s.updateStep(workflow.id, step.id, patch);
  const tags = useMemo(() => [...new Set(contacts.flatMap((c) => c.tags))].slice(0, 10), [contacts]);
  const somebody = useMemo(() => fits(workflow, about.who), [workflow.id, contacts.length]) /* eslint-disable-line react-hooks/exhaustive-deps */;
  const { kind } = step, more = moreStep(kind), text = step.text ?? '';

  const [part, setPart] = useState<'setup' | 'test'>('setup'), [look, setLook] = useState<'edit' | 'stats'>('edit'), [who, setWho] = useState<ID>(), was = useRef(step), real = realName(kind) ?? STEP_LABEL[kind], usual = CALLED[kind] ?? real;
  if (was.current.id !== step.id) was.current = step;
  // "Cancel": as it was when it was opened
  const cancel = () => { if (onDrop) { onDrop(); return; } if (was.current !== step) change({ ...Object.fromEntries(Object.keys(step).map((k) => [k, undefined])), ...was.current }); onClose(); };
  const move = 'grid h-8 w-8 place-items-center rounded-md text-ink-muted hover:bg-surface-sunken hover:text-ink disabled:pointer-events-none disabled:text-line-strong', tab = (on: boolean) => cx('-mb-px h-11 border-b-2 px-1 text-sm font-medium', on ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted hover:text-ink');

  return (
    <Panel width={WIDE} title={step.name || usual} line={SAYS[kind] ?? `${STEP_LOOK[kind].about}`} icon={<KindIcon step={kind} size={45} />} onClose={onClose} tour="automations.nodeDrawer" learn={`${SAYS[kind] ?? STEP_LOOK[kind].about}. ${STEP_LABEL[kind]}.`}
      lead={<><button type="button" aria-label="Move up" title="Move up" disabled={first} onClick={() => deeds.move(step.id, -1)} className={cx(move, '-ml-2')}><ChevronUp size={18} /></button><button type="button" aria-label="Move down" title="Move down" disabled={last} onClick={() => deeds.move(step.id, 1)} className={move}><ChevronDown size={18} /></button></>}
      foot={<div className="flex items-center gap-2"><Button variant="secondary" className="mr-auto border-[#fda29b] text-[#b42318]" onClick={() => deeds.remove(step.id)}><Trash2 size={15} />Delete</Button><Button variant="secondary" onClick={cancel}>Cancel</Button><Button onClick={onClose}>Save action</Button></div>}>
      <div role="tablist" aria-label="Setup or test" className="flex gap-5 border-b border-line px-4">{([['setup', 'Setup'], ['test', 'Test']] as const).map(([id, l]) => <button key={id} type="button" role="tab" aria-selected={part === id} onClick={() => setPart(id)} className={tab(part === id)}>{l}{id === 'test' && <TriangleAlert size={14} strokeWidth={1.8} aria-label="Not tested yet" className="ml-1.5 inline-block align-[-2px] text-[#f79009]" />}</button>)}</div>
      {part === 'setup' && <Halves label="Edit or numbers" className="mx-4 mt-4" list={[['edit', 'Edit action'], ['stats', 'Statistics']]} at={look} set={setLook} />}
      {part === 'test' ? <StepTest workflow={workflow} step={step} who={who ?? somebody?.id} onWho={setWho} /> : look === 'stats' ? <StepStats workflow={workflow} step={step} /> : <div className="space-y-5 p-4">
        <div><label className={HEAD} htmlFor={`name-${step.id}`}>Action name</label><input id={`name-${step.id}`} aria-label="Action name" value={step.name ?? usual} onChange={(e) => change({ name: e.target.value === usual ? undefined : e.target.value })} className="field h-10" /></div>
        {kind === 'invoice' && <div><span className={LABEL}>How much</span><SelectField label="How much" tall value={step.what ?? ''} options={[...new Set(['', 'First half, 50%', 'Deposit, 30%', 'Deposit, 20%', step.what ?? ''])].map((value) => ({ value, label: shareLine(value) }))} onChange={(v) => change({ what: v || undefined })} className="w-full" /></div>}
        {TALKS.includes(kind) && <MessageField step={step} onChange={(v) => change({ text: v })} change={change} />}
        {(kind === 'wait' || kind === 'wait.reply') && <WaitFields step={step} change={change} stops={workflow.stopOnReply} />}
        {kind === 'if' && <BranchFields step={step} change={change} />}
        {kind === 'notify' && <><div><span className={LABEL}>Type of notification</span><SelectField label="Type of notification" tall value={step.what ?? 'app'} options={[{ value: 'app', label: 'Notification' }, { value: 'email', label: 'Email' }, { value: 'sms', label: 'SMS' }]} onChange={(v) => change({ what: v === 'app' ? undefined : v })} className="w-full" /></div><PersonField label="Who hears it" value={step.userId} nobody="Everybody" onChange={(userId) => change({ userId })} />
          <LineField label={step.what === 'email' ? 'Subject' : 'Title'} value={step.subject ?? ''} placeholder={workflow.name} onChange={(v) => change({ subject: v || undefined })} /><WordsField label="What they hear" value={text} placeholder="Please have a look" rows={3} onChange={(v) => change({ text: v })} /></>}
        {kind === 'task' && <><WordsField label="Title" value={text} placeholder={USUAL.task ?? ''} rows={1} onChange={(v) => change({ text: v })} /><WordsField pills={false} label="Description" value={step.body ?? ''} placeholder="What has to be done" rows={2} onChange={(v) => change({ body: v || undefined })} /><PersonField label="Assign to" value={step.userId} nobody="Whoever has the customer" onChange={(userId) => change({ userId })} /><TimeField label="Due in" minutes={step.minutes ?? 60} onChange={(minutes) => change({ minutes })} /></>}
        {kind === 'assign' && !step.userIds && <PersonField label="Who takes the customer" value={step.userId} nobody="Nobody yet" onChange={(userId) => change({ userId, text: '' })} />}
        {kind === 'assign' && <label className="flex min-h-[40px] items-center gap-3 text-sm text-ink"><input type="checkbox" checked={step.set?.only === 'free'} onChange={(e) => change({ set: e.target.checked ? { only: 'free' } : undefined })} />Only apply to unassigned contacts</label>}
        {kind === 'assign' && step.userIds && <fieldset><legend className={LABEL}>Users</legend><div className="space-y-1">{people.map((u) => { const on = step.userIds!.includes(u.id); return <label key={u.id} className="flex min-h-[40px] items-center gap-3 text-sm text-ink"><input type="checkbox" checked={on} onChange={() => change({ userIds: on ? step.userIds!.filter((x) => x !== u.id) : [...step.userIds!, u.id] })} />{u.name}</label>; })}</div><p className="mt-2 text-sm text-ink-muted">One after the other, evenly. Whoever is off that day is skipped.</p></fieldset>}
        {(kind === 'tag' || kind === 'untag') && <LineField label="Which tag" value={text} options={tags} placeholder="Type a tag" onChange={(v) => change({ text: v })} />}
        {(kind === 'deal.add' || kind === 'deal.move') && <DealFields step={step} change={change} />}
        {(kind === 'note' || kind === 'ticket') && <WordsField label={kind === 'note' ? 'What to write down' : 'What the ticket is about'} value={text} rows={3} onChange={(v) => change({ text: v })} />}
        {kind === 'appointment' && <LineField label="What for" value={text} options={s.calendars.map((c) => c.name)} placeholder={s.calendars[0]?.name ?? 'Appointment'} onChange={(v) => change({ text: v })} />}
        {kind === 'list' && <ListFields step={step} change={change} />}
        {kind === 'crowd' && <CrowdFields step={step} change={change} />}
        {kind === 'draft' && <LineField label="Who gets it" value={step.who ?? ''} options={onLists(s.lists)} placeholder="The customer" onChange={(who) => change({ who: who || undefined })} />}
        {more && <MoreFields more={more} step={step} change={change} />}
        {kind === 'goal' && <GoalFields step={step} change={change} />}
        {(kind === 'format' || kind === 'webhook') && HOW[kind === 'webhook' ? 'webhook' : step.what ?? 'date'] && <div><span className={LABEL}>{kind === 'webhook' ? 'Method' : 'To format'}</span><SelectField label={kind === 'webhook' ? 'Method' : 'To format'} tall value={step.only ?? HOW[kind === 'webhook' ? 'webhook' : step.what ?? 'date'][0][0]} options={HOW[kind === 'webhook' ? 'webhook' : step.what ?? 'date'].map(([value, label]) => ({ value, label }))} onChange={(only) => change({ only })} className="w-full" /></div>}
        {GIVES.has(kind) && <p className="rounded-lg bg-surface-sunken px-3 py-2 text-13 text-ink-muted">What comes out can stand in the steps after it: press "What a step before gave" under their message.</p>}
        {kind === 'ai' && <p className="text-sm text-ink-muted">The AI reads the last message, looks into what it knows about {s.account.name} and writes an answer. It waits in the chat until one of your people sends it.</p>}
        {kind === 'stop' && <p className="text-sm text-ink-muted">Here it ends for this customer. Nothing more goes out.</p>}
        <LineField label="Notes" value={step.remark ?? ''} placeholder="Only your team sees it" onChange={(v) => change({ remark: v || undefined })} />
      </div>}
    </Panel>
  );
}

const HOW: Record<string, [string, string][]> = { webhook: [['POST', 'POST'], ['GET', 'GET'], ['PUT', 'PUT'], ['DELETE', 'DELETE']], date: [['long', 'Tuesday, January 5, 3:00 PM'], ['short', '1/5/2027'], ['day', 'Tuesday'], ['time', '3:00 PM']], number: [['money', '$1,250'], ['comma', '1,250'], ['round', '1250, without cents']], text: [['title', 'First Letters Big'], ['upper', 'ALL BIG'], ['lower', 'all small'], ['first', 'Only the first word']] };
/** Steps that hand something on. */
const GIVES = new Set<Step['kind']>(['ai.write', 'ai.sum', 'ai.wants', 'ai.translate', 'format', 'math', 'code']);
const STATUS: [string, string][] = [['open', 'Open'], ['won', 'Won'], ['lost', 'Lost'], ['abandoned', 'Abandoned']];
/** "Create opportunity", "Update opportunity": pipeline, stage, name, value and status. */
function DealFields({ step, change }: { step: Step; change: (patch: Partial<Step>) => void }) {
  const s = useStore(), fresh = step.kind === 'deal.add', set = step.set ?? {}, put = (k: string, v: string) => { const n = { ...set, [k]: v }; if (!v) delete n[k]; change({ set: Object.keys(n).length ? n : undefined }); }, stageNow = fresh ? set.Stage ?? '' : step.text ?? '', of = s.pipelines.find((p) => p.name === step.what) ?? s.pipelines.find((p) => p.stages.some((x) => x.name.toLowerCase() === stageNow.toLowerCase())) ?? s.pipelines[0], stages = (of?.stages ?? []).map((x) => ({ value: x.name, label: x.name })), hit = stages.find((x) => x.value.toLowerCase() === stageNow.toLowerCase())?.value ?? '';
  return (
    <>
      <div><span className={LABEL}>Pipeline</span><SelectField label="Pipeline" tall value={of?.name ?? ''} options={s.pipelines.map((p) => ({ value: p.name, label: p.name }))} onChange={(v) => change({ what: v, ...(fresh ? { set: { ...set, Stage: s.pipelines.find((p) => p.name === v)?.stages[0]?.name ?? '' } } : { text: s.pipelines.find((p) => p.name === v)?.stages[0]?.name ?? '' }) })} className="w-full" /></div>
      <div><span className={LABEL}>Stage</span><SelectField label="Stage" tall value={hit} options={[...(fresh && hit ? [] : [{ value: '', label: fresh ? 'The first one' : 'Leave it where it is' }]), ...stages]} onChange={(v) => (fresh ? put('Stage', v) : change({ text: v }))} className="w-full" /></div>
      <LineField label="Opportunity name" value={(fresh ? step.text : set.Name) ?? ''} options={fresh ? s.products.filter((p) => p.kind === 'service').slice(0, 5).map((p) => p.name) : []} placeholder={fresh ? 'What the deal is about' : 'Leave it as it is'} onChange={(v) => (fresh ? change({ text: v }) : put('Name', v))} />
      <LineField label="Opportunity value" value={set.Value ?? ''} placeholder={fresh ? '$1,200' : 'Leave it as it is'} onChange={(v) => put('Value', v)} />
      <div><span className={LABEL}>Status</span><SelectField label="Status" tall value={set.Status ?? ''} options={[...(fresh ? [] : [{ value: '', label: 'Leave it as it is' }]), ...STATUS.map(([value, label]) => ({ value: fresh && value === 'open' ? '' : value, label }))]} onChange={(v) => put('Status', v)} className="w-full" /></div>
    </>);
}

/** The fields of one of the rest: which one, who, what it says. */
function MoreFields({ more, step, change }: { more: MoreStep; step: Step; change: (patch: Partial<Step>) => void }) {
  const s = useStore();
  return <>{more.person && <PersonField label={more.person} value={step.userId} nobody="Whoever has the customer" onChange={(userId) => change({ userId })} />}
    {(more.asks ?? []).map((a) => { const value = step[a.in] ?? '', put = (v: string) => change({ [a.in]: v || undefined }), own = a.from?.(s);
      if (step.kind === 'goto') { const l = (s.workflows.find((w) => allSteps(w.steps).some((x) => x.id === step.id))?.steps ?? []).filter((x) => x.id !== step.id && x.kind !== 'goto'); return <div key={a.in}><span className={LABEL}>{a.label}</span><SelectField label={a.label} tall value={value} options={[{ value: '', label: 'To the beginning' }, ...l.map((x) => ({ value: x.id, label: x.kind.startsWith('wait') ? stepLine(x) : x.label }))]} onChange={put} className="w-full" /></div>; }
      return a.choices ? <div key={a.in}><span className={LABEL}>{a.label}</span><SelectField label={a.label} tall value={a.choices.some(([v]) => v === value) ? value : a.choices[0][0]} options={a.choices.map(([v, label]) => ({ value: v, label }))} onChange={put} className="w-full" /></div>
        : a.words ? <WordsField key={a.in} label={a.label} value={value} placeholder={a.hint} rows={3} onChange={put} /> : <LineField key={a.in} label={a.label} value={value} options={own?.filter(Boolean).slice(0, 8)} placeholder={a.hint} onChange={put} />; })}</>;
}
