import { X } from 'lucide-react';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import type { OwnList, Step } from '@/types';
import { cx } from '@/utils';
import { LABEL } from '../shared';
import { stepsFromWords } from '@/data/rules';
import { LineField, WordsField } from './fields';

type P = { step: Step; change: (patch: Partial<Step>) => void };
type Field = OwnList['fields'][number];
/** "Orders: Who asked": the customer who stands on that line. */
export const onLists = (lists: OwnList[]) => lists.flatMap((l) => l.fields.filter((f) => f.type === 'customer').map((f) => `${l.many}: ${f.name}`)).slice(0, 8);
/** What can happen to one field, in plain words. The value is what the step keeps. */
const ways = (f: Field): { value: string; label: string }[] => f.type === 'number' ? [{ value: '-1', label: 'One less' }, { value: '+1', label: 'One more' }] : f.type === 'choice' ? (f.options ?? []).map((o) => ({ value: o, label: o })) : f.type === 'yesno' ? [{ value: 'Yes', label: 'Yes' }, { value: 'No', label: 'No' }] : f.type === 'date' ? [{ value: 'today', label: 'Today' }] : f.type === 'money' ? [{ value: '0', label: 'Nothing yet' }] : [{ value: '-{last}', label: 'Take the name out' }, { value: '+{last}', label: 'Put the name in' }, { value: '{wish}', label: 'What was asked for' }];
const usable = (l?: OwnList) => (l?.fields ?? []).filter((f) => f.type !== 'customer' && f.type !== 'sum');

/** Which list, a new line or the one that's there, and field by field what changes. */
export function ListFields({ step, change }: P) {
  const lists = useStore((s) => s.lists), list = lists.find((l) => l.many.toLowerCase() === (step.list ?? '').toLowerCase()), set = step.set ?? {}, find = (name: string) => list?.fields.find((f) => f.name.toLowerCase() === name.toLowerCase()), free = usable(list).filter((f) => !Object.keys(set).some((k) => k.toLowerCase() === f.name.toLowerCase()));
  if (!lists.length) return <p className="text-sm text-ink-muted">There&apos;s no list of your own yet. Make one first, then it can be changed from here.</p>;
  return (
    <>
      <div><span className={LABEL}>Which list</span><SelectField label="Which list" tall value={list?.many ?? ''} options={[...(list ? [] : [{ value: '', label: 'Choose a list' }]), ...lists.map((l) => ({ value: l.many, label: l.many }))]} onChange={(many) => change({ list: many, set: {} })} className="w-full" /></div>
      {list && <div role="group" aria-label="New or there already" className="flex gap-1 rounded-lg bg-[#f2f4f7] p-1">{[false, true].map((add) => <button key={String(add)} type="button" aria-pressed={!!step.add === add} onClick={() => change({ add: add || undefined })} className={cx('min-h-9 flex-1 rounded-md px-2 py-1.5 text-[13px]', !!step.add === add ? 'bg-surface font-medium text-ink shadow-xs' : 'text-ink-muted')}>{add ? 'Add a new line' : "Change the customer's line"}</button>)}</div>}
      {list && Object.entries(set).map(([name, how]) => { const f = find(name), l = f ? ways(f) : []; return (
        <div key={name}>
          <div className="flex items-center justify-between"><span className={LABEL}>{f?.name ?? name}</span><button type="button" aria-label={`Leave ${name} as it is`} title="Leave it as it is" onClick={() => change({ set: Object.fromEntries(Object.entries(set).filter(([k]) => k !== name)) })} className="mb-1 grid h-6 w-6 place-items-center rounded text-ink-gray hover:bg-surface-sunken"><X size={14} /></button></div>
          <SelectField label={f?.name ?? name} tall value={how} options={[...(l.some((x) => x.value === how) ? [] : [{ value: how, label: how }]), ...l]} onChange={(v) => change({ set: { ...set, [name]: v } })} className="w-full" />
        </div>); })}
      {list && free.length > 0 && <div><p className="mb-1.5 text-[13px] text-ink-gray">Also change</p><div className="flex flex-wrap gap-1.5">{free.map((f) => <button key={f.id} type="button" onClick={() => change({ set: { ...set, [f.name]: ways(f)[0]?.value ?? '' } })} className="h-7 rounded bg-[#f2f4f7] px-2 text-[13px] text-ink-muted hover:bg-line">{f.name}</button>)}</div></div>}
    </>
  );
}

/** Who gets asked, how many at most, and what happens with the one who's taken. */
export function CrowdFields({ step, change }: P) {
  const contacts = useStore((s) => s.contacts), tags = [...new Set(contacts.flatMap((c) => c.tags))].slice(0, 6), max = step.max ?? 8, yes = (step.then ?? []).find((x) => x.kind === 'sms');
  return (
    <>
      <LineField label="Who gets asked" value={step.who ?? ''} options={['Who fits', ...tags.map((t) => `Tag: ${t}`)]} placeholder="Tag: free" onChange={(who) => change({ who })} />
      <div><span className={LABEL}>How many at most</span><div className="flex gap-1.5">{[3, 5, 8].map((n) => <button key={n} type="button" aria-pressed={max === n} onClick={() => change({ max: n })} className={cx('h-9 flex-1 rounded border text-sm', max === n ? 'border-brand bg-brand-soft font-medium text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}>{n}</button>)}</div></div>
      <WordsField label="The one you take gets" value={yes?.text ?? ''} rows={3} placeholder="You're in, {first}. Thank you!" onChange={(text) => change({ then: yes ? step.then!.map((x) => (x.id === yes.id ? { ...x, text } : x)) : [...(step.then ?? []), ...stepsFromWords([`Text: ${text}`])] })} />
      <WordsField label="The others get" value={step.others ?? ''} rows={2} placeholder="It's filled, {first}. Thank you for answering!" onChange={(others) => change({ others })} />
    </>
  );
}
