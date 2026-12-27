import { useMemo } from 'react';
import { ChevronRight, Clock } from 'lucide-react';
import { MiniStat } from '@/components/tables/SimpleTable';
import { Avatar, Button } from '@/components/ui/primitives';
import { DAY } from '@/data/hours';
import { spoken } from '@/store/base';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx, fullName } from '@/utils';
import { longDate, running, StatusPill } from './shared';
import { wentOut } from './words';

const TEAM = /^(Tell|Make a task|Open a ticket|Give)/;

/** What ran by itself in the last 30 days, counted out of the runs. */
export function Overview({ onOpen, onList }: { onOpen: (id: ID, part?: string) => void; onList: () => void }) {
  const runs = useStore((s) => s.runs), workflows = useStore((s) => s.workflows), contacts = useStore((s) => s.contacts);
  const { rows, all, now } = useMemo(() => {
    const since = Date.now() - 30 * DAY, some = runs.filter((r) => +new Date(r.startedAt) > since && !r.rush), sum = (l: typeof some) => ({ runs: l.length, out: l.reduce((n, r) => n + r.log.filter((x) => wentOut(x.step)).length, 0), answered: l.filter((r) => r.ended === 'Customer answered').length, team: l.reduce((n, r) => n + r.log.filter((x) => TEAM.test(x.step)).length, 0), last: l.map((r) => r.startedAt).sort().pop() });
    return { all: sum(some), now: some.filter(running).sort((a, b) => a.at - b.at), rows: workflows.map((w) => ({ w, ...sum(some.filter((r) => r.workflowId === w.id)) })).sort((a, b) => b.runs - a.runs) };
  }, [runs, workflows]);
  const head = 'h-10 bg-surface-sunken px-3 text-left text-[13px] font-medium text-ink-muted', drafts = workflows.filter((w) => w.status === 'draft').length;
  return (
    <div className="h-full overflow-y-auto px-6 pb-10 pt-6" data-tour="automations.overview">
      <div className="flex flex-wrap items-end gap-3"><div className="mr-auto"><h1 className="text-xl font-semibold text-ink">Overview</h1><p className="text-sm text-ink-gray">The last 30 days</p></div><Button variant="secondary" size="sm" onClick={onList}>{drafts ? `${drafts} ${drafts === 1 ? 'draft is' : 'drafts are'} still off` : 'All workflows'}</Button></div>
      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <MiniStat label="Customers went through" value={all.runs} sub="Each one started by itself" />
        <MiniStat label="Messages went out" value={all.out} sub="Texts, emails, links" />
        <MiniStat label="Customers answered" value={all.answered} sub="And there it stopped" />
        <MiniStat label="Went to your people" value={all.team} sub="Tasks and things to know" />
      </div>
      <div className="mt-6 grid items-start gap-6 xl:grid-cols-[1fr_340px]">
        <div className="overflow-hidden rounded-lg border border-line">
          <table className="w-full table-fixed text-sm">
            <thead><tr className="border-b border-line"><th className={cx(head, 'pl-4')}>Workflow</th><th className={cx(head, 'w-[104px]')}>Status</th><th className={cx(head, 'w-[104px]')}>Went through</th><th className={cx(head, 'w-[90px]')}>Messages</th><th className={cx(head, 'w-[90px]')}>Answered</th><th className={cx(head, 'hidden w-[180px] md:table-cell')}>Last time</th></tr></thead>
            <tbody>{rows.map((r) => <tr key={r.w.id} data-id={r.w.id} onClick={() => onOpen(r.w.id, 'history')} className="h-12 cursor-pointer border-b border-line last:border-0 hover:bg-surface-sunken"><td className="truncate pl-4 pr-3 font-medium text-ink">{r.w.name}</td><td className="px-3"><StatusPill on={r.w.status === 'published'} /></td><td className="px-3 tabular-nums">{r.runs}</td><td className="px-3 tabular-nums">{r.out}</td><td className="px-3 tabular-nums">{r.answered}</td><td className="hidden px-3 text-[13px] text-ink-gray md:table-cell">{r.last ? longDate(r.last) : 'Not yet'}</td></tr>)}</tbody>
          </table>
        </div>
        <section className="rounded-lg border border-line">
          <h2 className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">Going on now</h2>
          <ul className="py-1">
            {now.slice(0, 8).map((r) => { const c = contacts.find((x) => x.id === r.contactId), w = workflows.find((x) => x.id === r.workflowId); return <li key={r.id}><button type="button" data-id={r.id} onClick={() => onOpen(r.workflowId, 'active')} className="flex w-full items-center gap-2.5 px-4 py-2 text-left hover:bg-surface-sunken"><Avatar name={c && fullName(c)} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{c ? fullName(c) : 'Somebody'}</span><span className="flex items-center gap-1 truncate text-xs text-ink-gray"><Clock size={12} className="shrink-0" />{w?.name}, {r.at > Date.now() ? spoken(r.at) : 'right now'}</span></span><ChevronRight size={15} className="text-ink-subtle" /></button></li>; })}
            {!now.length && <li className="px-4 py-6 text-center text-sm text-ink-gray">Nobody is waiting for a next step right now.</li>}
          </ul>
        </section>
      </div>
    </div>
  );
}
