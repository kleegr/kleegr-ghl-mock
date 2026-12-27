/** Conditions: one row for each, AND or OR between them. Used by If / else, by the filters of a trigger and by a wait that waits for something. */
import { useMemo } from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2 } from 'lucide-react';
import { SelectField } from '@/components/ui/SelectField';
import { CARD, COMES, condWords, DEAL, OPS, ownFields, WEEK, YEAR } from '@/data/conds';
import { ANGRY, GLAD, starsLine, URGENT } from '@/data/spoken';
import { useStore } from '@/store/useStore';
import type { Cond, Step } from '@/types';
import { cx } from '@/utils';
import { addWay, condsLine, dropWay, fromWays, isSplit, otherName, setWay, swapWay, wayName, waysOf, type Ways } from '../branches';
import { LABEL } from '../shared';
import { LineField } from './fields';

type Of = Cond['of'];
const OF: { value: Of; label: string }[] = [
  { value: 'tag', label: 'Contact tag' }, { value: 'field', label: 'Contact details: any field' }, { value: 'source', label: 'Contact source' }, { value: 'owner', label: 'Assigned user' }, { value: 'town', label: 'Where the customer lives' }, { value: 'new', label: "It's a new customer" }, { value: 'custom', label: 'Something in tags or notes' },
  { value: 'answered', label: 'The customer answered' }, { value: 'says', label: 'The customer wrote a word' }, { value: 'about', label: 'What the customer wants' }, { value: 'ai', label: 'The AI decides' }, { value: 'us', label: 'One of us wrote back' }, { value: 'opened', label: 'Email opened' }, { value: 'link', label: 'Trigger link clicked' },
  { value: 'booked', label: 'The customer booked' }, { value: 'appointment', label: 'Appointment status' }, { value: 'calendar', label: 'In calendar' }, { value: 'stage', label: 'Opportunity stage' }, { value: 'deal', label: 'Opportunity status' }, { value: 'amount', label: 'How much it\'s about' },
  { value: 'paid', label: 'The invoice is paid' }, { value: 'signed', label: "It's signed" }, { value: 'stars', label: 'How many stars the customer gave' }, { value: 'done', label: 'The ticket or the job is done' }, { value: 'day', label: 'Day of the week' }, { value: 'time', label: 'Time of the day' }, { value: 'month', label: 'Month' }, { value: 'pressed', label: 'What the caller pressed' }, { value: 'closed', label: "We're closed right now" }, { value: 'start', label: 'Workflow trigger' }, { value: 'half', label: 'Every second one goes left' },
];
/** A start knows nothing yet of what comes later. */
const LATER = new Set<Of>(['pressed', 'answered', 'us', 'opened', 'start', 'half', 'done']);
const STARS = ['<2', '<3', '<4', '<5', '=5', '>=4', '>=3'], FIRST: Partial<Record<Of, string>> = { stars: '<4', amount: '>500', deal: 'won', appointment: 'confirmed', day: 'Tuesday', time: '>17:00', month: 'December', pressed: '1' };
const TIMES = ['>17:00', '>18:00', '>21:00', '<8:00', '<9:00', '12:00-13:00', '9:00-17:00'];
/** Yes or no is all it knows: the turned one has words of its own. */
const PLAIN: Partial<Record<Of, [string, string]>> = { answered: ['Yes', 'No'], paid: ['Yes', 'No'], booked: ['Yes', 'No'], signed: ['Yes', 'No'], us: ['Yes', 'No'], new: ['Yes', 'No'], closed: ['Yes', 'No'], done: ['Yes', 'No'], opened: ['Yes', 'No'], ai: ['Yes', 'No'], stars: ['Is', 'Is not'], says: ['Contains', 'Does not contain'], about: ['Yes', 'No'], custom: ['Contains', 'Does not contain'] };
const options = (l: string[], now?: string, hint = 'Choose') => [...(now && l.includes(now) ? [] : [{ value: now ?? '', label: now || hint }]), ...l.map((x) => ({ value: x, label: x }))];

function CondRow({ cond, onChange, onDrop, start, n }: { cond: Cond; onChange: (c: Cond) => void; onDrop?: () => void; start?: boolean; n: number }) {
  const s = useStore(), tags = useMemo(() => [...new Set(s.contacts.flatMap((c) => c.tags))].slice(0, 10), [s.contacts]), sources = useMemo(() => [...new Set(s.contacts.map((c) => c.source).filter(Boolean))].slice(0, 12), [s.contacts]), own = useMemo(() => ownFields(s.contacts), [s.contacts]), put = (p: Partial<Cond>) => onChange({ ...cond, ...p });
  const { of } = cond, stages = [...new Set(s.pipelines.flatMap((p) => p.stages.map((x) => x.name)))], list = (label: string, l: string[], hint?: string) => <SelectField label={label} tall value={cond.value ?? ''} options={options(l, cond.value, hint)} onChange={(value) => put({ value })} className="w-full" />, pairs = (label: string, l: [string, string][]) => <SelectField label={label} tall value={cond.value ?? l[0][0]} options={l.map(([value, name]) => ({ value, label: name }))} onChange={(value) => put({ value })} className="w-full" />;
  const line = (label: string, hint: string, l?: string[]) => <LineField label={label} value={cond.value ?? ''} options={l} placeholder={hint} onChange={(value) => put({ value })} />;
  return (
    <div data-tour="automations.condition" className="space-y-2.5 rounded-lg border border-line bg-[#f9fafb] p-3">
      <div className="flex items-center gap-2">
        <SelectField label="What to look at" tall value={of} options={OF.filter((x) => (!start || !LATER.has(x.value)) && (x.value !== 'half' || of === 'half'))} onChange={(x) => onChange({ of: x, value: x === 'tag' ? tags[0] : x === 'source' ? sources[0] : x === 'stage' ? stages[0] : x === 'owner' ? s.users[0]?.name : x === 'calendar' ? s.calendars[0]?.name : FIRST[x], ...(x === 'field' ? { field: 'email', op: 'filled' } : {}) })} className="min-w-0 flex-1" />
        {of !== 'field' && of !== 'half' && <SelectField label="Which way round" tall value={cond.not ? 'not' : 'is'} options={[{ value: 'is', label: PLAIN[of]?.[0] ?? 'Is' }, { value: 'not', label: PLAIN[of]?.[1] ?? 'Is not' }]} onChange={(v) => put({ not: v === 'not' || undefined })} className={/^(says|custom)$/.test(of) ? 'w-[160px]' : 'w-[96px]'} />}
        {onDrop && <button type="button" onClick={onDrop} aria-label={`Take condition ${n} out`} title="Take this condition out" className="grid h-10 w-8 shrink-0 place-items-center rounded text-ink-gray hover:text-bad"><Trash2 size={16} /></button>}
      </div>
      {of === 'field' && <div className="flex gap-2"><SelectField label="Which field" tall value={cond.field ?? 'email'} options={[...CARD.map(([value, label]) => ({ value, label })), ...own.map((x) => ({ value: x, label: x }))]} onChange={(field) => put({ field })} className="min-w-0 flex-1" /><SelectField label="How it compares" tall value={cond.op ?? 'is'} options={OPS.map(([value, label]) => ({ value, label }))} onChange={(op) => put({ op })} className="min-w-0 flex-1" /></div>}
      {of === 'field' && !/^(empty|filled)$/.test(cond.op ?? 'is') && <input aria-label="Value" value={cond.value ?? ''} placeholder="Type a value" onChange={(e) => put({ value: e.target.value })} className="field h-10" />}
      {of === 'tag' && line('Which tag', 'Type a tag', tags)}{of === 'source' && list('From where', sources)}{of === 'stage' && list('Which stage', stages)}{of === 'owner' && list('Which user', s.users.map((u) => u.name))}
      {of === 'deal' && pairs('Which status', DEAL)}{of === 'appointment' && pairs('Which status', COMES)}{of === 'day' && list('Which day', WEEK)}{of === 'month' && list('Which month', YEAR)}{of === 'pressed' && list('Which number', ['1', '2', '3', '4', '5', '0'])}{of === 'time' && <SelectField label="What time" tall value={cond.value ?? '>17:00'} options={[...new Set([...TIMES, cond.value ?? '>17:00'])].map((value) => ({ value, label: (condWords({ of: 'time', value }) ?? '').replace(/^It's (.)/, (_, x: string) => x.toUpperCase()) }))} onChange={(value) => put({ value })} className="w-full" />}{of === 'calendar' && list('Which calendar', s.calendars.map((x) => x.name))}{of === 'link' && <SelectField label="Which link" tall value={cond.value ?? ''} options={[{ value: '', label: 'Any link' }, ...s.links.map((x) => ({ value: x.name, label: x.name }))]} onChange={(value) => put({ value: value || undefined })} className="w-full" />}
      {of === 'stars' && <SelectField label="How many" tall value={cond.value ?? '<4'} options={[...new Set([...STARS, cond.value ?? '<4'])].map((value) => ({ value, label: starsLine(value) }))} onChange={(value) => put({ value })} className="w-full" />}
      {of === 'amount' && <div className="flex items-center gap-2"><SelectField label="More or less" tall value={(cond.value ?? '>')[0]} options={[{ value: '>', label: 'More than' }, { value: '<', label: 'Less than' }]} onChange={(x) => put({ value: `${x}${(cond.value ?? '>500').slice(1)}` })} className="flex-1" /><input aria-label="Dollars" type="number" min={0} value={Number((cond.value ?? '>500').slice(1)) || ''} onChange={(e) => put({ value: `${(cond.value ?? '>')[0]}${Math.max(0, Number(e.target.value) || 0)}` })} className="field h-10 w-28" /></div>}
      {of === 'ai' && line('What it has to find out', 'is he upset?', ['is he upset?', 'does he want a price?', 'is it urgent?', 'does he want an appointment?'])}{of === 'town' && line('Which town', s.account.town)}{of === 'about' && line('What', s.products[0]?.name ?? 'price', s.products.slice(0, 4).map((p) => p.name))}
      {of === 'says' && line('Which word', 'price', ['yes', 'no', 'price', ...[ANGRY, GLAD, URGENT].filter((x) => x === cond.value)])}{of === 'custom' && line('Which word', 'family')}{of === 'start' && line('Which trigger', 'The name of the trigger')}
    </div>);
}

/** Several of them. `least`: this many have to stand there. */
export function CondList({ conds, any, onChange, start, least = 0, add = 'Add condition' }: { conds: Cond[]; any?: boolean; onChange: (conds: Cond[], any?: boolean) => void; start?: boolean; least?: number; add?: string }) {
  const tag = useStore((s) => s.contacts.find((c) => c.tags.length)?.tags[0]);
  return (
    <div>
      {conds.map((c, i) => <div key={i}>
        {i > 0 && <div role="group" aria-label="And or or" className="my-2 flex justify-center"><span className="flex overflow-hidden rounded-md border border-line-strong text-xs font-semibold">{([['AND', false], ['OR', true]] as const).map(([l, v]) => <button key={l} type="button" aria-pressed={!!any === v} onClick={() => onChange(conds, v || undefined)} className={cx('h-7 w-12', !!any === v ? 'bg-brand text-white' : 'bg-surface text-ink-muted hover:bg-surface-sunken')}>{l}</button>)}</span></div>}
        <CondRow cond={c} n={i + 1} start={start} onChange={(x) => onChange(conds.map((y, k) => (k === i ? x : y)), any)} onDrop={conds.length > least ? () => onChange(conds.filter((_, k) => k !== i), any) : undefined} />
      </div>)}
      <button type="button" data-tour="automations.addCondition" onClick={() => onChange([...conds, { of: 'tag', value: tag }], any)} className="mt-2.5 flex h-9 items-center gap-1.5 text-sm font-semibold text-brand-link"><Plus size={16} />{add}</button>
    </div>);
}

/** "If / else": its branches one below the other, each with a name and conditions, and the one for everybody else. "Split": the same with percent. */
export function BranchFields({ step, change }: { step: Step; change: (patch: Partial<Step>) => void }) {
  const w = waysOf(step), put = (n: Ways) => change(fromWays(step, n)), split = isSplit(w), many = w.list.length > 1, left = 100 - w.list.reduce((n, x) => n + (Number(x.conds[0]?.value) || (split ? 50 : 0)), 0), icon = 'grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-ink disabled:pointer-events-none disabled:text-line-strong';
  const kind = (on: boolean) => put({ ...w, list: w.list.map((x, i) => ({ ...x, conds: on ? [{ of: 'half', value: String(Math.floor(100 / (w.list.length + 1)) + (i ? 0 : 100 % (w.list.length + 1))) }] : [{ of: 'answered' }] })) });
  return (
    <>
      {split && <p className="text-sm text-ink-muted">It counts, so the parts come out right: with 50% every second one goes this way.</p>}
      {w.list.map((b, i) => (
        <section key={b.id} data-id={b.id} data-tour="automations.branch" className="rounded-xl border border-line p-3">
          <div className="flex items-center gap-1.5">
            <input aria-label={many || b.name ? 'Branch name' : 'Name of this branch'} value={b.name ?? wayName(w, i)} onChange={(e) => put(setWay(w, i, { name: e.target.value }))} className="field h-9 min-w-0 flex-1 font-medium" />
            {many && <><button type="button" aria-label={`Move ${wayName(w, i)} up`} title="Move up" disabled={!i} onClick={() => put(swapWay(w, i, -1))} className={icon}><ArrowUp size={15} /></button><button type="button" aria-label={`Move ${wayName(w, i)} down`} title="Move down" disabled={i === w.list.length - 1} onClick={() => put(swapWay(w, i, 1))} className={icon}><ArrowDown size={15} /></button><button type="button" aria-label={`Delete ${wayName(w, i)}`} title="Delete this branch" onClick={() => put(dropWay(w, i))} className={cx(icon, 'hover:!text-bad')}><Trash2 size={15} /></button></>}
          </div>
          <div className="mt-2.5">{split ? <label className="flex items-center gap-2 text-sm text-ink"><input aria-label={`Percent for ${wayName(w, i)}`} type="number" min={0} max={100} value={b.conds[0]?.value ?? 50} onChange={(e) => put(setWay(w, i, { conds: [{ of: 'half', value: String(Math.min(100, Math.max(0, Math.round(Number(e.target.value)) || 0))) }] }))} className="field h-10 w-24 text-center" />% go this way</label>
            : <CondList conds={b.conds} any={b.any} least={1} onChange={(conds, any) => put(setWay(w, i, { conds, any }))} />}</div>
        </section>))}
      <button type="button" data-tour="automations.addBranch" onClick={() => put(addWay(w))} className="flex h-10 w-full items-center justify-center gap-1.5 rounded-lg border border-dashed border-[#53b1fd] bg-[#eff8ff] text-sm font-semibold text-brand-link hover:bg-[#e0f2fe]"><Plus size={16} />{split ? 'Add path' : 'Add branch'}</button>
      <section className="rounded-xl border border-line bg-[#f9fafb] p-3"><label className={LABEL}>{split ? 'Everybody else' : 'When none of the conditions is met'}<input aria-label="Name of the last branch" value={w.other ?? otherName(w)} onChange={(e) => put({ ...w, other: e.target.value || undefined })} className="field mt-1.5 h-9 font-normal" /></label><p className="text-sm text-ink-gray">{split ? `${Math.max(0, left)}% go this way.` : `${many ? 'It looks at the branches from the top and takes the first one that fits.' : `"${condsLine(w.list[0].conds, w.list[0].any)}"? Then the way of "${wayName(w, 0)}", otherwise the way of "${otherName(w)}".`} Put steps in with the + under each branch.`}</p></section>
      <button type="button" onClick={() => kind(!split)} className="text-sm font-medium text-brand-link hover:underline">{split ? 'Use conditions instead' : 'Split by percent instead'}</button>
    </>);
}
