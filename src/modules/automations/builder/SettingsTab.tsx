import { OPEN } from '@/data/hours';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import type { Hours, Workflow } from '@/types';
import { cx } from '@/utils';
import { ANY_HOUR, clock, DAYS, hoursLine, isAnyHour } from '../hours';
import { Switch } from '../shared';

const steps = (from: number, to: number) => Array.from({ length: (to - from) / 30 + 1 }, (_, i) => from + i * 30).map((m) => ({ value: String(m), label: clock(m) }));

/** When it stops and when it may go out. Holds from the next step on, also for customers who are in it already. */
export function SettingsTab({ workflow: w }: { workflow: Workflow }) {
  const account = useStore((s) => s.account), field = (label: string, k: 'name' | 'email' | 'number', usual: string) => <label className="block text-sm font-medium text-ink">{label}<input value={w.sender?.[k] ?? ''} placeholder={usual} onChange={(e) => update(w.id, { sender: { ...w.sender, [k]: e.target.value || undefined } })} className="field mt-1.5 h-10 font-normal" /></label>;
  const update = useStore((s) => s.updateWorkflow), any = isAnyHour(w.hours), hours = w.hours ?? ANY_HOUR;
  const day = (i: number, h: Hours[number]) => update(w.id, { hours: hours.map((x, k) => (k === i ? h : x)) });
  const row = (title: string, about: string, on: boolean, change: (v: boolean) => void) => <div className="flex items-start gap-4 p-5"><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink">{title}</p><p className="mt-0.5 text-sm text-ink-gray">{about}</p></div><Switch on={on} onChange={change} label={title} /></div>;
  return (
    <div className="mx-auto max-w-[720px] space-y-4 px-4 py-6" data-tour="automations.settings">
      <section className="divide-y divide-line rounded-lg border border-line bg-surface shadow-card">
        {row('Allow re-entry', 'The same customer can go through it again another time. Off: everybody only once.', !w.once, (v) => update(w.id, { once: v ? undefined : true }))}
        {row('Allow multiple opportunities', 'Somebody with two deals goes through it with each of them.', !w.oneDeal, (v) => update(w.id, { oneDeal: v ? undefined : true }))}
        {row('Stop on response', 'Somebody wrote back? Then a person takes over, and nothing more goes out from here.', !!w.stopOnReply, (stopOnReply) => update(w.id, { stopOnReply }))}
        <div>
          {row('Time window', any ? `Any time. Now: ${hoursLine(w.hours)}.` : `Specific time: ${hoursLine(w.hours)}. What comes up in between waits and goes out when it opens again.`, !any, (v) => update(w.id, { hours: v ? OPEN : ANY_HOUR }))}
          {!any && (
            <div className="space-y-1 px-5 pb-5">
              {DAYS.map((name, i) => {
                const h = hours[i]; if (i === 6) return null; // nobody can switch that day on, so it isn't there
                return (
                  <div key={name} className="flex min-h-10 items-center gap-3">
                    <span className={cx('w-24 text-sm', h ? 'text-ink' : 'text-ink-gray')}>{name}</span>
                    <>
                        <Switch on={!!h} onChange={(v) => day(i, v ? OPEN[i] : null)} label={`Send on ${name}`} />
                        {h ? <span className="flex items-center gap-2"><SelectField label={`${name} from`} value={String(h[0])} options={steps(360, i === 5 ? 720 : 1200).filter((o) => Number(o.value) < h[1])} onChange={(v) => day(i, [Number(v), h[1]])} className="w-28" /><span className="text-sm text-ink-gray">to</span><SelectField label={`${name} until`} value={String(h[1])} options={steps(480, i === 5 ? 780 : 1320).filter((o) => Number(o.value) > h[0])} onChange={(v) => day(i, [h[0], Number(v)])} className="w-28" /></span> : <span className="text-sm text-ink-gray">Closed</span>}
                    </>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        <div className="flex items-center gap-4 p-5"><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink">Timezone</p><p className="mt-0.5 text-sm text-ink-gray">{w.zone === 'contact' ? 'By the area code. Whoever has none goes by yours.' : 'Hours and waits go by it.'}</p></div><SelectField label="Timezone" className="w-64" value={w.zone ?? 'account'} onChange={(v) => update(w.id, { zone: v === 'contact' ? 'contact' : undefined })} options={[{ value: 'account', label: `Yours, ${account.timezone.replace(/_/g, ' ')}` }, { value: 'contact', label: 'Each customer\'s own' }]} /></div>
      </section>
      <section className="rounded-lg border border-line bg-surface p-5 shadow-card">
        <p className="text-sm font-semibold text-ink">Sender details</p><p className="mt-0.5 text-sm text-ink-gray">Whose name stands on what goes out from here.</p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">{field('From name', 'name', account.name)}{field('From email', 'email', account.email)}{field('From number', 'number', account.phone)}</div>
      </section>
      <section className="rounded-lg border border-line bg-surface shadow-card">{row('Mark as read', "What this workflow writes itself doesn't leave the chat unread for your people.", !!w.read, (v) => update(w.id, { read: v || undefined }))}</section>
    </div>
  );
}
