import { useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, BookOpen, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { moreStep, realName, type MoreStep } from '@/data/moreSteps';
import { allSteps, STEP_LABEL, stepLine } from '@/data/rules';
import { starsLine } from '@/data/spoken';
import { useStore } from '@/store/useStore';
import type { ID, Step, Workflow } from '@/types';
import { cx, fullName } from '@/utils';
import { last as about } from '@/canvas/list';
import { somebody as fits } from '../cast';
import { KindIcon, STEP_LOOK, TALKS } from '../kinds';
import { LABEL, Panel } from '../shared';
import { HEAD, MessageField, StepStats, StepTest } from './StepParts';
import { shareLine, testLine, USUAL } from '../words';
import { LineField, PersonField, TimeField, WordsField } from './fields';
import { CrowdFields, ListFields, onLists } from './ListFields';
import type { BoxDeeds } from './Boxes';

type Test = NonNullable<Step['test']>;
const OF: { value: Test['of']; label: string }[] = [{ value: 'answered', label: 'The customer answered' }, { value: 'paid', label: 'The invoice is paid' }, { value: 'tag', label: 'The customer has a tag' }, { value: 'says', label: 'The customer wrote a word' }, { value: 'source', label: 'Where the customer came from' }, { value: 'stars', label: 'How many stars the customer gave' }, { value: 'amount', label: 'How much it\'s about' }, { value: 'booked', label: 'The customer booked' }, { value: 'signed', label: 'It\'s signed' }, { value: 'us', label: 'One of us wrote back' }, { value: 'new', label: 'It\'s a new customer' }, { value: 'closed', label: 'We\'re closed right now' }, { value: 'done', label: 'The ticket or the job is done' }, { value: 'town', label: 'Where the customer lives' }, { value: 'about', label: 'What the customer wants' }, { value: 'custom', label: 'Something in tags or notes' }, { value: 'ai', label: 'The AI decides' }, { value: 'half', label: 'Every second one goes left' }];
const STARS = ['<2', '<3', '<4', '<5', '=5', '>=4', '>=3'], FIRST: Partial<Record<Test['of'], string>> = { stars: '<4', amount: '>500', says: '', custom: '' };

/** The short name on top, and what it does, where Kleegr says it in its own way. */
const CALLED: Partial<Record<Step['kind'], string>> = { sms: 'SMS', email: 'Email' };
const SAYS: Partial<Record<Step['kind'], string>> = { sms: 'Sends a text message to the contact', email: 'Sends an email to the contact', whatsapp: 'Sends a WhatsApp message to the contact', tag: 'Adds a tag to the contact', untag: 'Removes a tag from the contact', wait: 'Waits before the next action', notify: 'Sends a notification to your team', task: 'Adds a task to the contact', assign: 'Assigns the contact to a user', note: 'Adds a note to the contact', if: 'Goes on in one of two ways', 'deal.add': 'Creates an opportunity for the contact', 'deal.move': 'Updates the opportunity of the contact', invoice: 'Sends an invoice to the contact', review: 'Sends a review request to the contact' };
/** Everything about one box, changed right where it stands. */
export function StepPanel({ workflow, step, first, last, deeds, onClose }: { workflow: Workflow; step: Step; first: boolean; last: boolean; deeds: Pick<BoxDeeds, 'copy' | 'move' | 'remove'>; onClose: () => void }) {
  const s = useStore(), contacts = s.contacts, people = s.users, change = (patch: Partial<Step>) => s.updateStep(workflow.id, step.id, patch);
  const tags = useMemo(() => [...new Set(contacts.flatMap((c) => c.tags))].slice(0, 10), [contacts]), sources = useMemo(() => [...new Set(contacts.map((c) => c.source))].slice(0, 8), [contacts]);
  const somebody = useMemo(() => fits(workflow, about.who), [workflow.id, contacts.length]) /* eslint-disable-line react-hooks/exhaustive-deps */, stages = s.pipelines.flatMap((p) => p.stages.map((x) => ({ value: x.name, label: s.pipelines.length > 1 ? `${p.name}: ${x.name}` : x.name })));
  const { kind } = step, more = moreStep(kind), text = step.text ?? '', test: Test = step.test ?? { of: 'answered' };
  const retest = (patch: Partial<Test>) => { const t = { ...test, ...patch }; change({ test: t, label: testLine(t) }); };

  const [part, setPart] = useState<'setup' | 'test'>('setup'), [look, setLook] = useState<'edit' | 'stats'>('edit'), [who, setWho] = useState<ID>(), was = useRef(step), real = realName(kind) ?? STEP_LABEL[kind], usual = CALLED[kind] ?? real;
  if (was.current.id !== step.id) was.current = step;
  // "Cancel": as it was when it was opened
  const cancel = () => { if (was.current !== step) change({ ...Object.fromEntries(Object.keys(step).map((k) => [k, undefined])), ...was.current }); onClose(); };
  const move = 'grid h-8 w-8 place-items-center rounded-md text-ink-muted hover:bg-surface-sunken hover:text-ink disabled:pointer-events-none disabled:text-line-strong', tab = (on: boolean) => cx('-mb-px h-11 border-b-2 px-1 text-sm font-medium', on ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted hover:text-ink');

  return (
    <Panel width="w-[484px]" title={step.name || usual} line={SAYS[kind] ?? `${STEP_LOOK[kind].about}`} icon={<KindIcon step={kind} size={36} />} onClose={onClose} tour="automations.nodeDrawer"
      tools={<span className="flex items-center"><button type="button" aria-label="Move up" title="Move up" disabled={first} onClick={() => deeds.move(step.id, -1)} className={move}><ArrowUp size={16} /></button><button type="button" aria-label="Move down" title="Move down" disabled={last} onClick={() => deeds.move(step.id, 1)} className={move}><ArrowDown size={16} /></button><button type="button" aria-label="Learn more" title={`${usual}: ${STEP_LOOK[kind].about}`} onClick={() => s.pushToast({ title: usual, description: `${SAYS[kind] ?? STEP_LOOK[kind].about}. ${STEP_LABEL[kind]}.`, variant: 'default' })} className={move}><BookOpen size={16} /></button></span>}
      foot={<div className="flex items-center gap-2"><Button variant="secondary" className="mr-auto border-[#fda29b] text-[#b42318]" onClick={() => deeds.remove(step.id)}><Trash2 size={15} />Delete</Button><Button variant="secondary" onClick={cancel}>Cancel</Button><Button onClick={onClose}>Save action</Button></div>}>
      <div role="tablist" aria-label="Setup or test" className="flex gap-5 border-b border-line px-4">{([['setup', 'Setup'], ['test', 'Test']] as const).map(([id, l]) => <button key={id} type="button" role="tab" aria-selected={part === id} onClick={() => setPart(id)} className={tab(part === id)}>{l}</button>)}</div>
      {part === 'setup' && <div role="tablist" aria-label="Edit or numbers" className="mx-4 mt-4 flex w-fit overflow-hidden rounded-lg border border-line-strong">{([['edit', 'Edit action'], ['stats', 'Statistics']] as const).map(([id, l]) => <button key={id} type="button" role="tab" aria-selected={look === id} onClick={() => setLook(id)} className={cx('h-8 px-3.5 text-13 font-semibold', id === 'stats' && 'border-l border-line-strong', look === id ? 'bg-brand-soft text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{l}</button>)}</div>}
      {part === 'test' ? <StepTest workflow={workflow} step={step} who={who ?? somebody?.id} onWho={setWho} /> : look === 'stats' ? <StepStats workflow={workflow} step={step} /> : <div className="space-y-5 p-4">
        <div><label className={HEAD} htmlFor={`name-${step.id}`}>Action name</label><input id={`name-${step.id}`} aria-label="Action name" value={step.name ?? usual} onChange={(e) => change({ name: e.target.value === usual ? undefined : e.target.value })} className="field h-10" /></div>
        {kind === 'invoice' && <div><span className={LABEL}>How much</span><SelectField label="How much" tall value={step.what ?? ''} options={[...new Set(['', 'First half, 50%', 'Deposit, 30%', 'Deposit, 20%', step.what ?? ''])].map((value) => ({ value, label: shareLine(value) }))} onChange={(v) => change({ what: v || undefined })} className="w-full" /></div>}
        {TALKS.includes(kind) && <MessageField step={step} onChange={(v) => change({ text: v })} />}
        {(kind === 'wait' || kind === 'wait.reply') && <>{kind === 'wait' && <div role="group" aria-label="From when" className="flex gap-1 rounded-lg bg-[#f2f4f7] p-1">{[false, true].map((before) => <button key={String(before)} type="button" aria-pressed={!!step.before === before} onClick={() => change({ before: before || undefined })} className={cx('min-h-9 flex-1 rounded-md px-2 py-1.5 text-[13px]', !!step.before === before ? 'bg-surface font-medium text-ink shadow-xs' : 'text-ink-muted')}>{before ? 'Until before the appointment' : 'So long from now'}</button>)}</div>}<TimeField label={kind !== 'wait' ? 'Wait for an answer, at most' : step.before ? 'How long before the appointment' : 'Wait'} minutes={step.minutes ?? 1440} onChange={(minutes) => change({ minutes })} /><p className="text-sm text-ink-gray">{kind === 'wait' ? (step.before ? 'It waits until the appointment is that close, then the next step comes.' : 'Then the next step comes.') : workflow.stopOnReply ? 'When the customer answers, this workflow stops for them. When nothing comes, it goes on with the next step.' : 'It goes on when the customer answers, or when the time is up.'}</p></>}
        {kind === 'if' && (
          <>
            <div><span className={LABEL}>What to look at</span><SelectField label="What to look at" tall value={test.of} options={OF} onChange={(of) => retest({ of, value: of === 'tag' ? tags[0] : of === 'source' ? sources[0] : FIRST[of] })} className="w-full" /></div>
            {test.of === 'tag' && <LineField label="Which tag" value={test.value ?? ''} options={tags} onChange={(value) => retest({ value })} />}
            {test.of === 'source' && <LineField label="From where" value={test.value ?? ''} options={sources} onChange={(value) => retest({ value })} />}
            {test.of === 'stars' && <div><span className={LABEL}>How many</span><SelectField label="How many" tall value={test.value ?? '<4'} options={[...new Set([...STARS, test.value ?? '<4'])].map((value) => ({ value, label: starsLine(value) }))} onChange={(value) => retest({ value })} className="w-full" /></div>}
            {test.of === 'amount' && <div><span className={LABEL}>How much</span><div className="flex items-center gap-2"><SelectField label="More or less" tall value={(test.value ?? '>')[0]} options={[{ value: '>', label: 'More than' }, { value: '<', label: 'Less than' }]} onChange={(x) => retest({ value: `${x}${(test.value ?? '>500').slice(1)}` })} className="flex-1" /><input aria-label="Dollars" type="number" min={0} value={Number((test.value ?? '>500').slice(1)) || ''} onChange={(e) => retest({ value: `${(test.value ?? '>')[0]}${Math.max(0, Number(e.target.value) || 0)}` })} className="field h-10 w-28" /></div></div>}
            {test.of === 'ai' && <LineField label="What it has to find out" value={test.value ?? ''} options={['is he upset?', 'does he want a price?', 'is it urgent?', 'does he want an appointment?']} onChange={(value) => retest({ value })} />}
            {(test.of === 'town' || test.of === 'about') && <LineField label={test.of === 'town' ? 'Which town' : 'What'} value={test.value ?? ''} onChange={(value) => retest({ value })} />}
            {(test.of === 'says' || test.of === 'custom') && <LineField label="Which word" value={test.value ?? ''} placeholder={test.of === 'says' ? 'price' : 'family'} onChange={(value) => retest({ value })} />}
            <div role="group" aria-label="Which way round" className="flex gap-1 rounded-lg bg-[#f2f4f7] p-1">{[false, true].map((not) => <button key={String(not)} type="button" aria-pressed={!!test.not === not} onClick={() => retest({ not })} className={cx('min-h-9 flex-1 rounded-md px-2 py-1.5 text-[13px]', !!test.not === not ? 'bg-surface font-medium text-ink shadow-xs' : 'text-ink-muted')}>{testLine({ ...test, not })}</button>)}</div>
            <p className="text-sm text-ink-gray">When this is so, it goes the way of "Yes". Otherwise the way of "No". Put steps in with the + on each side.</p>
          </>
        )}
        {(kind === 'notify' || kind === 'task') && <><PersonField label={kind === 'notify' ? 'Who hears it' : 'Whose list'} value={step.userId} nobody={kind === 'notify' ? 'Everybody' : 'Whoever has the customer'} onChange={(userId) => change({ userId })} /><WordsField label={kind === 'notify' ? 'What they hear' : 'What to do'} value={text} placeholder={USUAL[kind] ?? 'Please have a look'} rows={2} onChange={(v) => change({ text: v })} /></>}
        {kind === 'assign' && !step.userIds && <PersonField label="Who takes the customer" value={step.userId} nobody="Nobody yet" onChange={(userId) => change({ userId, text: '' })} />}
        {kind === 'assign' && step.userIds && <fieldset><legend className={LABEL}>Users</legend><div className="space-y-1">{people.map((u) => { const on = step.userIds!.includes(u.id); return <label key={u.id} className="flex min-h-[40px] items-center gap-3 text-sm text-ink"><input type="checkbox" checked={on} onChange={() => change({ userIds: on ? step.userIds!.filter((x) => x !== u.id) : [...step.userIds!, u.id] })} />{u.name}</label>; })}</div><p className="mt-2 text-sm text-ink-muted">One after the other, evenly. Whoever is off that day is skipped.</p></fieldset>}
        {(kind === 'tag' || kind === 'untag') && <LineField label="Which tag" value={text} options={tags} placeholder="Type a tag" onChange={(v) => change({ text: v })} />}
        {kind === 'deal.move' && <div><span className={LABEL}>To which step of the board</span><SelectField label="To which step of the board" tall value={stages.find((x) => x.value.toLowerCase() === text.toLowerCase())?.value ?? ''} options={[...(stages.some((x) => x.value.toLowerCase() === text.toLowerCase()) ? [] : [{ value: '', label: 'Choose a step' }]), ...stages]} onChange={(v) => change({ text: v })} className="w-full" /></div>}
        {kind === 'deal.add' && <LineField label="What the deal is about" value={text} options={s.products.filter((p) => p.kind === 'service').slice(0, 5).map((p) => p.name)} onChange={(v) => change({ text: v })} />}
        {(kind === 'note' || kind === 'ticket') && <WordsField label={kind === 'note' ? 'What to write down' : 'What the ticket is about'} value={text} rows={3} onChange={(v) => change({ text: v })} />}
        {kind === 'appointment' && <LineField label="What for" value={text} options={s.calendars.map((c) => c.name)} placeholder={s.calendars[0]?.name ?? 'Appointment'} onChange={(v) => change({ text: v })} />}
        {kind === 'list' && <ListFields step={step} change={change} />}
        {kind === 'crowd' && <CrowdFields step={step} change={change} />}
        {kind === 'draft' && <LineField label="Who gets it" value={step.who ?? ''} options={onLists(s.lists)} placeholder="The customer" onChange={(who) => change({ who: who || undefined })} />}
        {more && <MoreFields more={more} step={step} change={change} />}
        {kind === 'ai' && <p className="text-sm text-ink-muted">The AI reads the last message, looks into what it knows about {s.account.name} and writes an answer. It waits in the chat until one of your people sends it.</p>}
        {kind === 'stop' && <p className="text-sm text-ink-muted">Here it ends for this customer. Nothing more goes out.</p>}
        <LineField label="Notes" value={step.remark ?? ''} placeholder="Only your team sees it" onChange={(v) => change({ remark: v || undefined })} />
      </div>}
    </Panel>
  );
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
