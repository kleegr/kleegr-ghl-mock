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
  const update = useStore((s) => s.updateWorkflow), any = isAnyHour(w.hours), hours = w.hours ?? ANY_HOUR;
  const day = (i: number, h: Hours[number]) => update(w.id, { hours: hours.map((x, k) => (k === i ? h : x)) });
  const row = (title: string, about: string, on: boolean, change: (v: boolean) => void) => <div className="flex items-start gap-4 p-5"><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-ink">{title}</p><p className="mt-0.5 text-sm text-ink-gray">{about}</p></div><Switch on={on} onChange={change} label={title} /></div>;
  return (
    <div className="mx-auto max-w-[720px] space-y-4 px-4 py-6" data-tour="automations.settings">
      <section className="divide-y divide-line rounded-lg border border-line bg-surface shadow-card">
        {row('Stop when the customer answers', 'Somebody wrote back? Then a person takes over, and nothing more goes out from here.', !!w.stopOnReply, (stopOnReply) => update(w.id, { stopOnReply }))}
        <div>
          {row('Only in office hours', any ? `Now: ${hoursLine(w.hours)}.` : `${hoursLine(w.hours)}. What comes up in between waits and goes out when it opens again.`, !any, (v) => update(w.id, { hours: v ? OPEN : ANY_HOUR }))}
          {!any && (
            <div className="space-y-1 px-5 pb-5">
              {DAYS.map((name, i) => {
                const h = hours[i], sat = i === 6;
                return (
                  <div key={name} className="flex min-h-10 items-center gap-3">
                    <span className={cx('w-24 text-sm', h ? 'text-ink' : 'text-ink-gray')}>{name}</span>
                    {sat ? <span className="text-sm text-ink-gray">Closed, nothing goes out</span> : (
                      <>
                        <Switch on={!!h} onChange={(v) => day(i, v ? OPEN[i] : null)} label={`Send on ${name}`} />
                        {h ? <span className="flex items-center gap-2"><SelectField label={`${name} from`} value={String(h[0])} options={steps(360, i === 5 ? 720 : 1200).filter((o) => Number(o.value) < h[1])} onChange={(v) => day(i, [Number(v), h[1]])} className="w-28" /><span className="text-sm text-ink-gray">to</span><SelectField label={`${name} until`} value={String(h[1])} options={steps(480, i === 5 ? 780 : 1320).filter((o) => Number(o.value) > h[0])} onChange={(v) => day(i, [h[0], Number(v)])} className="w-28" /></span> : <span className="text-sm text-ink-gray">Closed</span>}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
