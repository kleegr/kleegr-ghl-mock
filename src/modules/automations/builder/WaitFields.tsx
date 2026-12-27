/** "Wait": for how long, or for what. "Goal event": what has to happen, and what's with whoever gets here without it. */
import { SelectField } from '@/components/ui/SelectField';
import { OPEN } from '@/data/hours';
import { useStore } from '@/store/useStore';
import type { Hours, Step } from '@/types';
import { cx } from '@/utils';
import { clock, DAYS } from '../hours';
import { LABEL, Switch } from '../shared';
import { CondList } from './Conds';
import { LineField, TimeField } from './fields';

type P = { step: Step; change: (patch: Partial<Step>) => void; stops?: boolean };
type For = 'time' | 'reply' | 'appointment' | 'date' | 'so';
const FOR: { value: For; label: string }[] = [{ value: 'time', label: 'Time delay' }, { value: 'reply', label: 'Contact reply' }, { value: 'appointment', label: 'Appointment time' }, { value: 'date', label: 'A date and time' }, { value: 'so', label: 'Conditions' }];
const forOf = (x: Step): For => (x.kind === 'wait.reply' ? 'reply' : x.test ? 'so' : x.until ? 'date' : x.before || x.after ? 'appointment' : 'time');
/** The next working day at nine, the way the field of a browser wants it. */
const morning = () => { const d = new Date(); do d.setDate(d.getDate() + 1); while (d.getDay() === 6); d.setHours(9, 0, 0, 0); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}T09:00`; };

export function WaitFields({ step, change, stops }: P) {
  const at = forOf(step), tag = useStore((s) => s.contacts.find((c) => c.tags.length)?.tags[0]), none = { before: undefined, after: undefined, until: undefined, test: undefined, tests: undefined, any: undefined }, label = (kind: 'wait' | 'wait.reply') => (kind === 'wait' ? 'Wait' : 'Wait for an answer');
  const to = (v: For) => change({ ...none, kind: v === 'reply' ? 'wait.reply' : 'wait', label: label(v === 'reply' ? 'wait.reply' : 'wait'), ...(v === 'appointment' ? { before: true, minutes: step.minutes ?? 1440 } : v === 'date' ? { until: morning() } : v === 'so' ? { test: { of: 'tag', value: tag }, minutes: 4320 } : { minutes: step.minutes ?? 1440 }) });
  const w = step.window, days = w ?? OPEN, first = days.find(Boolean) ?? [540, 1080], put = (h: Hours) => change({ window: h }), times = (from: number, until: number) => Array.from({ length: (until - from) / 30 + 1 }, (_, i) => from + i * 30).map((m) => ({ value: String(m), label: clock(m) }));
  return (
    <>
      <div><span className={LABEL}>Wait for</span><SelectField label="Wait for" tall value={at} options={FOR} onChange={to} className="w-full" /></div>
      {at === 'time' && <TimeField label="Wait" minutes={step.minutes ?? 1440} onChange={(minutes) => change({ minutes })} />}
      {at === 'reply' && <><TimeField label="Wait for an answer, at most" minutes={step.minutes ?? 1440} onChange={(minutes) => change({ minutes })} /><p className="text-sm text-ink-gray">{stops ? 'When the customer answers, this workflow stops for them. When nothing comes, it goes on with the next step.' : 'It goes on when the customer answers, or when the time is up.'}</p></>}
      {at === 'appointment' && <><div role="group" aria-label="From when" className="flex gap-1 rounded-lg bg-[#f2f4f7] p-1">{([['before', 'Before the appointment'], ['after', 'After the appointment']] as const).map(([k, l]) => <button key={k} type="button" aria-pressed={!!step[k]} onClick={() => change({ before: undefined, after: undefined, [k]: true })} className={cx('min-h-9 flex-1 rounded-md px-2 py-1.5 text-[13px]', step[k] ? 'bg-surface font-medium text-ink shadow-xs' : 'text-ink-muted')}>{l}</button>)}</div><TimeField label={step.before ? 'How long before the appointment' : 'How long after the appointment'} minutes={step.minutes ?? 1440} onChange={(minutes) => change({ minutes })} /><p className="text-sm text-ink-gray">It counts from the customer's next appointment. Without one it goes right on.</p></>}
      {at === 'date' && <label className={LABEL}>Until<input type="datetime-local" aria-label="Until which day and time" value={step.until ?? ''} onChange={(e) => change({ until: e.target.value || undefined })} className="field mt-1.5 h-10 font-normal" /></label>}
      {at === 'so' && <><div><span className={LABEL}>Wait until</span><CondList conds={[step.test!, ...(step.tests ?? [])]} any={step.any} least={1} onChange={([test, ...tests], any) => change({ test, tests: tests.length ? tests : undefined, any })} /></div>
        <div className="flex items-center gap-3"><span className="flex-1 text-sm font-medium text-ink">Go on after a while, even if it didn't happen</span><Switch on={!!step.minutes} onChange={(v) => change({ minutes: v ? 4320 : undefined })} label="Go on after a while" /></div>
        {!!step.minutes && <TimeField label="At most" minutes={step.minutes} onChange={(minutes) => change({ minutes })} />}</>}
      {(at === 'time' || at === 'date' || step.after) && <div className="rounded-lg border border-line p-3"><div className="flex items-center gap-3"><span className="min-w-0 flex-1"><span className="block text-sm font-medium text-ink">Advanced window</span><span className="block text-13 text-ink-gray">{w ? 'It only goes on at these times.' : 'It goes on as soon as the time is up.'}</span></span><Switch on={!!w} onChange={(v) => change({ window: v ? OPEN : undefined })} label="Advanced window" /></div>
        {w && <><div role="group" aria-label="On which days" className="mt-3 flex gap-1.5">{DAYS.slice(0, 6).map((d, i) => <button key={d} type="button" aria-label={d} aria-pressed={!!w[i]} onClick={() => { const n = w.map((x, k) => (k === i ? (x ? null : i === 5 ? ([first[0], Math.min(first[1], 780)] as [number, number]) : first) : x)); if (n.some(Boolean)) put(n); }} className={cx('h-9 flex-1 rounded-md border text-13 font-medium', w[i] ? 'border-brand-line bg-brand-soft text-brand-link' : 'border-line text-ink-gray')}>{d.slice(0, 3)}</button>)}</div>
          <div className="mt-2.5 flex items-center gap-2"><SelectField label="From what time" tall value={String(first[0])} options={times(360, 1200).filter((o) => Number(o.value) < first[1])} onChange={(v) => put(w.map((x) => (x ? [Number(v), Math.max(Number(v) + 30, x[1])] : x)))} className="flex-1" /><span className="text-sm text-ink-gray">to</span><SelectField label="Until what time" tall value={String(first[1])} options={times(390, 1320).filter((o) => Number(o.value) > first[0])} onChange={(v) => put(w.map((x, i) => (x ? [x[0], i === 5 ? Math.max(x[0] + 30, Math.min(Number(v), 780)) : Number(v)] : x)))} className="flex-1" /></div></>}</div>}
    </>);
}

const MISS: { value: NonNullable<Step['miss']>; label: string }[] = [{ value: 'on', label: 'Continue anyway' }, { value: 'end', label: 'End this workflow' }, { value: 'wait', label: 'Wait until the goal is met' }];
export function GoalFields({ step, change }: P) {
  const s = useStore(), kind = step.what ?? 'appointment.booked';
  return (
    <>
      <p className="text-sm text-ink-muted">As soon as it happens, the customer jumps right here, wherever they stand in this workflow. What lies in between is left out.</p>
      {kind === 'tag.added' && <LineField label="Which tag" value={step.only ?? ''} options={[...new Set(s.contacts.flatMap((c) => c.tags))].slice(0, 8)} placeholder="Any tag" onChange={(v) => change({ only: v || undefined })} />}
      {kind === 'link.clicked' && <div><span className={LABEL}>Which link</span><SelectField label="Which link" tall value={step.only ?? ''} options={[{ value: '', label: 'Any link' }, ...s.links.map((x) => ({ value: x.name, label: x.name }))]} onChange={(v) => change({ only: v || undefined })} className="w-full" /></div>}
      {kind === 'form.submitted' && <div><span className={LABEL}>Which form</span><SelectField label="Which form" tall value={step.only ?? ''} options={[{ value: '', label: 'Any form' }, ...s.forms.map((x) => ({ value: x.name, label: x.name }))]} onChange={(v) => change({ only: v || undefined })} className="w-full" /></div>}
      <div><span className={LABEL}>If the customer gets here without it</span><SelectField label="If the customer gets here without it" tall value={step.miss ?? 'on'} options={MISS} onChange={(miss) => change({ miss: miss === 'on' ? undefined : miss })} className="w-full" /></div>
    </>);
}
