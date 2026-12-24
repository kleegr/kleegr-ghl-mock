import { useMemo } from 'react';
import { ArrowDown, ArrowUp, Copy, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { SelectField } from '@/components/ui/SelectField';
import { STEP_LABEL } from '@/data/rules';
import { useStore } from '@/store/useStore';
import type { ID, Step, Workflow } from '@/types';
import { cx, fullName } from '@/utils';
import { KindIcon, STEP_LOOK, TALKS } from '../kinds';
import { LABEL, Panel } from '../shared';
import { testLine, USUAL } from '../words';
import { LineField, PersonField, TimeField, WordsField } from './fields';
import { CrowdFields, ListFields, onLists } from './ListFields';
import type { BoxDeeds } from './Boxes';

type Test = NonNullable<Step['test']>;
const OF: { value: Test['of']; label: string }[] = [{ value: 'answered', label: 'The customer answered' }, { value: 'paid', label: 'The invoice is paid' }, { value: 'tag', label: 'The customer has a tag' }, { value: 'says', label: 'The customer wrote a word' }, { value: 'source', label: 'Where the customer came from' }, { value: 'custom', label: 'Something in tags or notes' }];

/** Everything about one box, changed right where it stands. */
export function StepPanel({ workflow, step, first, last, deeds, onClose }: { workflow: Workflow; step: Step; first: boolean; last: boolean; deeds: Omit<BoxDeeds, 'pick'>; onClose: () => void }) {
  const s = useStore(), contacts = s.contacts, change = (patch: Partial<Step>) => s.updateStep(workflow.id, step.id, patch);
  const tags = useMemo(() => [...new Set(contacts.flatMap((c) => c.tags))].slice(0, 10), [contacts]), sources = useMemo(() => [...new Set(contacts.map((c) => c.source))].slice(0, 8), [contacts]);
  const somebody = contacts.find((c) => !c.dnd && s.invoices.some((v) => v.contactId === c.id && (v.status === 'sent' || v.status === 'overdue'))) ?? contacts[0], stages = s.pipelines.flatMap((p) => p.stages.map((x) => ({ value: x.name, label: s.pipelines.length > 1 ? `${p.name}: ${x.name}` : x.name })));
  const { kind } = step, text = step.text ?? '', test: Test = step.test ?? { of: 'answered' };
  const retest = (patch: Partial<Test>) => { const t = { ...test, ...patch }; change({ test: t, label: testLine(t) }); };

  return (
    <Panel title={STEP_LABEL[kind]} icon={<KindIcon step={kind} size={32} />} onClose={onClose} tour="automations.nodeDrawer"
      foot={
        <div className="flex items-center gap-1.5">
          <Button variant="secondary" size="sm" disabled={first} onClick={() => deeds.move(step.id, -1)} aria-label="Move up" title="Move up"><ArrowUp size={15} /></Button>
          <Button variant="secondary" size="sm" disabled={last} onClick={() => deeds.move(step.id, 1)} aria-label="Move down" title="Move down"><ArrowDown size={15} /></Button>
          <Button variant="secondary" size="sm" onClick={() => deeds.copy(step.id)}><Copy size={14} />Copy</Button>
          <Button variant="secondary" size="sm" className="border-[#fecaca] text-bad" onClick={() => deeds.remove(step.id)}><Trash2 size={14} />Delete</Button>
          <Button size="sm" className="ml-auto" onClick={onClose}>Done</Button>
        </div>
      }>
      <div className="space-y-5 p-4">
        {TALKS.includes(kind) && (
          <>
            <WordsField label={kind === 'email' ? 'What the email says' : 'What it says'} value={text} placeholder={USUAL[kind]} onChange={(v) => change({ text: v })} rows={kind === 'email' ? 7 : 4} />
            {somebody && <div><p className="mb-1.5 text-[13px] text-ink-gray">{fullName(somebody)} would get</p><p className="w-fit max-w-full whitespace-pre-line rounded-2xl rounded-bl-sm bg-[#f2f4f7] px-3 py-2 text-sm text-ink">{s.wordsFor(somebody.id, text || USUAL[kind] || '', workflow.id)}</p></div>}
          </>
        )}
        {(kind === 'wait' || kind === 'wait.reply') && <><TimeField label={kind === 'wait' ? 'Wait' : 'Wait for an answer, at most'} minutes={step.minutes ?? 1440} onChange={(minutes) => change({ minutes })} /><p className="text-sm text-ink-gray">{kind === 'wait' ? 'Then the next step comes.' : workflow.stopOnReply ? 'When the customer answers, this workflow stops for them. When nothing comes, it goes on with the next step.' : 'It goes on when the customer answers, or when the time is up.'}</p></>}
        {kind === 'if' && (
          <>
            <div><span className={LABEL}>What to look at</span><SelectField label="What to look at" tall value={test.of} options={OF} onChange={(of) => retest({ of, value: of === 'tag' ? tags[0] : of === 'source' ? sources[0] : of === 'answered' || of === 'paid' ? undefined : '' })} className="w-full" /></div>
            {test.of === 'tag' && <LineField label="Which tag" value={test.value ?? ''} options={tags} onChange={(value) => retest({ value })} />}
            {test.of === 'source' && <LineField label="From where" value={test.value ?? ''} options={sources} onChange={(value) => retest({ value })} />}
            {(test.of === 'says' || test.of === 'custom') && <LineField label="Which word" value={test.value ?? ''} placeholder={test.of === 'says' ? 'price' : 'family'} onChange={(value) => retest({ value })} />}
            <div role="group" aria-label="Which way round" className="flex gap-1 rounded-lg bg-[#f2f4f7] p-1">{[false, true].map((not) => <button key={String(not)} type="button" aria-pressed={!!test.not === not} onClick={() => retest({ not })} className={cx('min-h-9 flex-1 rounded-md px-2 py-1.5 text-[13px]', !!test.not === not ? 'bg-surface font-medium text-ink shadow-xs' : 'text-ink-muted')}>{testLine({ ...test, not })}</button>)}</div>
            <p className="text-sm text-ink-gray">When this is so, it goes the way of "Yes". Otherwise the way of "No". Put steps in with the + on each side.</p>
          </>
        )}
        {(kind === 'notify' || kind === 'task') && <><PersonField label={kind === 'notify' ? 'Who hears it' : 'Whose list'} value={step.userId} nobody={kind === 'notify' ? 'Everybody' : 'Whoever has the customer'} onChange={(userId) => change({ userId })} /><WordsField label={kind === 'notify' ? 'What they hear' : 'What to do'} value={text} placeholder={USUAL[kind] ?? 'Please have a look'} rows={2} onChange={(v) => change({ text: v })} /></>}
        {kind === 'assign' && <PersonField label="Who takes the customer" value={step.userId} nobody="Nobody yet" onChange={(userId) => change({ userId, text: '' })} />}
        {(kind === 'tag' || kind === 'untag') && <LineField label="Which tag" value={text} options={tags} placeholder="Type a tag" onChange={(v) => change({ text: v })} />}
        {kind === 'deal.move' && <div><span className={LABEL}>To which step of the board</span><SelectField label="To which step of the board" tall value={stages.find((x) => x.value.toLowerCase() === text.toLowerCase())?.value ?? ''} options={[...(stages.some((x) => x.value.toLowerCase() === text.toLowerCase()) ? [] : [{ value: '', label: 'Choose a step' }]), ...stages]} onChange={(v) => change({ text: v })} className="w-full" /></div>}
        {kind === 'deal.add' && <LineField label="What the deal is about" value={text} options={s.products.filter((p) => p.kind === 'service').slice(0, 5).map((p) => p.name)} onChange={(v) => change({ text: v })} />}
        {(kind === 'note' || kind === 'ticket') && <WordsField label={kind === 'note' ? 'What to write down' : 'What the ticket is about'} value={text} rows={3} onChange={(v) => change({ text: v })} />}
        {kind === 'appointment' && <LineField label="What for" value={text} options={s.calendars.map((c) => c.name)} placeholder={s.calendars[0]?.name ?? 'Appointment'} onChange={(v) => change({ text: v })} />}
        {kind === 'list' && <ListFields step={step} change={change} />}
        {kind === 'crowd' && <CrowdFields step={step} change={change} />}
        {kind === 'draft' && <LineField label="Who gets it" value={step.who ?? ''} options={onLists(s.lists)} placeholder="The customer" onChange={(who) => change({ who: who || undefined })} />}
        {kind === 'ai' && <p className="text-sm text-ink-muted">The AI reads the last message, looks into what it knows about {s.account.name} and writes an answer. It waits in the chat until one of your people sends it.</p>}
        {kind === 'stop' && <p className="text-sm text-ink-muted">Here it ends for this customer. Nothing more goes out.</p>}
        {!['ai', 'stop', 'wait', 'wait.reply', 'if'].includes(kind) && <p className="border-t border-line pt-3 text-[13px] text-ink-gray">{STEP_LOOK[kind].about}.</p>}
      </div>
    </Panel>
  );
}
