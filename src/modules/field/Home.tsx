import { dueOf, takings } from '@/store/money';
import { useState } from 'react';
import { AlertCircle, Banknote, CalendarCheck, CalendarPlus, ChevronRight, Clock, FileText, Inbox, MessageSquareWarning, Receipt, UserX, Wrench, type LucideIcon } from 'lucide-react';
import { addDays, dayKey, MIN, startOfDay, workday } from '@/data/hours';
import { isJob, jobStatus, live } from '@/store/fieldMath';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { Face, Page, Seg } from './bits';
import { waiting } from './schedule/JobsToSchedule';
import { Status } from './Status';
import { useField, useNow } from './useField';
import { cash, clock, longDay, many, nameOf, shortDay, span, zone } from './words';

const Icon = ({ of: I }: { of: LucideIcon }) => <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg bg-brand-soft text-brand"><I size={16} /></span>;
const Tag = ({ children }: { children: React.ReactNode }) => <span className="inline-flex h-[22px] shrink-0 items-center rounded-full bg-[#f2f4f7] px-2 text-xs font-medium text-ink-strong">{children}</span>;

/** The first page: what came in, what goes out today, and what waits for somebody. */
export function Home() {
  const d = useField(), go = useGo(), now = useNow(60_000), [when, setWhen] = useState<'today' | 'week'>('today'); usePagePath('Home');
  const from = when === 'today' ? startOfDay(now) : addDays(startOfDay(now), -new Date(now).getDay()), to = addDays(from, when === 'today' ? 1 : 7), inside = (t?: string) => !!t && +new Date(t) >= from && +new Date(t) < to, word = when === 'today' ? 'Today' : 'This week';
  const paid = takings(d.invoices).filter((v) => v.jobId && inside(v.paidAt)), open = d.invoices.filter((v) => v.jobId && (v.status === 'sent' || v.status === 'overdue')), status = new Map(d.jobs.map((j) => [j.id, jobStatus(d, j)])), of = (...s: string[]) => d.jobs.filter((j) => isJob(j) && s.includes(status.get(j.id)!));
  const visits = d.visits.filter((v) => live(v) && inside(v.start)).sort((a, b) => +new Date(a.start) - +new Date(b.start)), done = visits.filter((v) => v.status === 'completed').length, on = visits.filter((v) => v.status === 'onway' || v.status === 'checkedin').length, missed = visits.filter((v) => v.status === 'noshow').length, rest = visits.length - done - on - missed;
  const lost = d.visits.filter((v) => live(v) && !v.userIds.length && v.status === 'pending').length, times = d.timeEntries.filter((t) => inside(t.start)), hours = [...new Set(times.map((t) => t.userId))].map((u) => ({ u: d.user(u), min: times.filter((t) => t.userId === u).reduce((s, t) => s + (+new Date(t.end ?? now) - +new Date(t.start)) / MIN, 0) })).sort((a, b) => b.min - a.min);
  const steps = [d.crew.length > 0, d.services.length > 0, d.areas.length > 0, !!d.rules.phoneSeen], ready = steps.filter(Boolean).length, next = steps.indexOf(false);
  const card = 'rounded-xl border border-line bg-surface shadow-card', link = 'text-13 font-medium text-brand-link hover:underline';

  return (
    <Page>
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3"><div><h1 className="text-xl font-semibold text-ink">Overview</h1><p className="mt-0.5 text-sm text-ink-strong">{longDay(now)} · {zone()}</p></div><Seg value={when} onChange={setWhen} options={[{ value: 'today', label: 'Today' }, { value: 'week', label: 'This week' }]} tour="field.home.when" /></div>
      {next >= 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3 rounded-[10px] border border-brand-line bg-[#f5f8ff] px-4 py-2.5" data-tour="field.home.setup">
          <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden><circle cx="16" cy="16" r="13" fill="#fff" stroke="#d1e0ff" strokeWidth="3" /><circle cx="16" cy="16" r="13" fill="none" stroke="#155eef" strokeWidth="3" strokeDasharray={`${(ready / 4) * 81.7} 81.7`} transform="rotate(-90 16 16)" strokeLinecap="round" /><text x="16" y="20" textAnchor="middle" fontSize="10" fontWeight="600" fill="#155eef">{ready}/4</text></svg>
          <p className="min-w-0 flex-1 basis-52 text-sm text-ink-muted"><b className="font-semibold text-ink">{next === 3 ? 'You are ready to schedule a job' : 'Get ready to schedule jobs'}</b> · {many(4 - ready, 'recommended step')} left</p>
          <Button variant="secondary" data-tour="field.home.next" onClick={() => (next === 3 ? go('/field-services/schedule', ['worker', `${d.crew[0]?.id}|${dayKey(workday(0, now, d.account.hours))}`]) : go(`/field-services/services?tab=${['staff', 'services', 'areas'][next]}`))}>Next: {['Add your staff', 'Add a service', 'Draw a service area', "See the worker's phone"][next]}</Button>
        </div>)}
      <div className={cx(card, 'mb-4 grid grid-cols-2 overflow-hidden md:grid-cols-4')} data-tour="field.home.money">
        {([[Banknote, 'Payments collected', word, cash(paid.reduce((t, v) => t + v.total, 0)), many(paid.length, 'payment'), '/payments?tab=transactions'], [Receipt, 'Awaiting payment', 'All time', cash(open.reduce((t, v) => t + dueOf(v), 0)), many(open.length, 'unpaid invoice'), '/field-services/invoices'], [Wrench, 'Jobs awaiting invoices', 'All time', String(of('ready').length), 'Done, with no invoice yet', '/field-services/jobs?tab=ready'], [FileText, 'Estimates awaiting response', 'All time', String(d.estimates.filter((e) => e.status === 'sent').length), 'Sent, awaiting response', '/field-services/estimates']] as [LucideIcon, string, string, string, string, string][]).map(([i, l, tag, n, sub, path], k) => (
          <button key={l} type="button" onClick={() => go(path)} data-tour={`field.home.money.${k}`} className={cx('flex flex-col p-4 text-left hover:bg-surface-sunken', k % 2 === 1 && 'border-l border-line', k > 1 && 'border-t border-line md:border-t-0', k === 2 && 'md:border-l')}>
            <span className="flex w-full flex-wrap items-start gap-x-2.5 gap-y-1.5 sm:flex-nowrap"><Icon of={i} /><span className="order-1 basis-full pt-1 text-13 font-medium text-ink-muted sm:order-none sm:min-w-0 sm:flex-1 sm:basis-0">{l}</span><Tag>{tag}</Tag></span><b className="mt-3 text-[26px] font-semibold leading-8 text-ink">{n}</b><span className="mt-1 text-xs text-ink-gray">{sub}</span></button>))}
      </div>
      <div className="mb-4 grid gap-4 md:grid-cols-2">
        <section className={cx(card, 'flex flex-col')} data-tour="field.home.dispatch">
          <header className="flex items-center gap-2.5 border-b border-line px-4 py-3"><Icon of={CalendarCheck} /><h2 className="text-[15px] font-semibold text-ink">Scheduling &amp; dispatch</h2><Tag>{word}</Tag><button type="button" className={cx(link, 'ml-auto')} onClick={() => go('/field-services/schedule')}>View schedule</button></header>
          <div className="flex flex-1 items-center gap-6 p-4"><Rounds total={visits.length} parts={[[done, '#12b76a'], [on, '#155eef'], [missed, '#f04438'], [rest, '#d0d5dd']]} />
            <ul className="min-w-0 flex-1 space-y-2.5 text-sm">{([['Completed', done, '#12b76a'], ['In progress', on, '#155eef'], ['No-show', missed, '#f04438'], ['Remaining', rest, '#d0d5dd']] as const).map(([l, n, c]) => <li key={l} className="flex items-center gap-2.5"><i className="h-2.5 w-2.5 rounded-sm" style={{ background: c }} /><span className="flex-1 text-ink-strong">{l}</span><b className="font-semibold text-ink">{n}</b><span className="w-10 text-right text-xs text-ink-subtle">{visits.length ? Math.round((n / visits.length) * 100) : 0}%</span></li>)}</ul></div>
          <button type="button" onClick={() => go('/field-services/visits?tab=unassigned')} className="mx-4 mb-4 flex items-center gap-2.5 rounded-lg bg-surface-sunken px-3 py-3 text-left text-sm text-ink-muted hover:bg-[#f2f4f7]"><UserX size={16} /><span className="flex-1"><b className="font-semibold text-ink">{lost}</b> Unassigned {lost === 1 ? 'visit' : 'visits'}</span><ChevronRight size={16} /></button>
        </section>
        <section className={card} data-tour="field.home.attention">
          <header className="flex items-center gap-2.5 border-b border-line px-4 py-3"><Icon of={AlertCircle} /><h2 className="text-[15px] font-semibold text-ink">Work requiring attention</h2><Tag>All time</Tag></header>
          <div className="grid grid-cols-2 gap-3 p-4">{([[Wrench, 'Jobs requiring action', of('action').length, 'Awaiting staff action', '/field-services/jobs?tab=action'], [CalendarPlus, 'Jobs to schedule', waiting(d).length, 'No visits scheduled', '/field-services/schedule?tab=jobs'], [MessageSquareWarning, 'Requests requiring action', d.requests.filter((r) => r.status === 'action').length, 'Awaiting staff action', '/field-services/requests?tab=action'], [Inbox, 'New requests', d.requests.filter((r) => r.status === 'new').length, 'Not reviewed yet', '/field-services/requests?tab=new']] as [LucideIcon, string, number, string, string][]).map(([i, l, n, sub, path]) => (
            <button key={l} type="button" onClick={() => go(path)} className="flex items-start gap-2.5 rounded-lg border border-line p-3 text-left hover:bg-surface-sunken"><Icon of={i} /><span className="min-w-0 flex-1"><span className="block text-13 font-medium text-ink-muted">{l}</span><b className="block text-xl font-semibold leading-7 text-ink">{n}</b><span className="block text-xs text-ink-gray">{sub}</span></span><ChevronRight size={16} className="text-ink-gray" /></button>))}</div>
        </section>
      </div>
      <div className="grid gap-4 md:grid-cols-[1.9fr_1fr]">
        <section className={card} data-tour="field.home.visits">
          <header className="flex items-center gap-2.5 border-b border-line px-4 py-3"><Icon of={CalendarCheck} /><h2 className="text-[15px] font-semibold text-ink">{when === 'today' ? "Today's visits" : "This week's visits"}</h2><button type="button" className={cx(link, 'ml-auto')} onClick={() => go('/field-services/schedule')}>View schedule</button></header>
          {!visits.length ? <p className="px-4 py-14 text-center"><b className="block text-base font-semibold text-ink">No visits scheduled {when === 'today' ? 'today' : 'this week'}</b><span className="text-sm text-ink-gray">Booked visits show up here with their staff and status.</span></p>
            : <ul>{visits.slice(0, 12).map((v) => <li key={v.id} data-id={v.id} className="flex items-center gap-3 border-b border-line px-4 py-2.5 last:border-b-0"><Face user={d.user(v.userIds[0])} size={28} /><button type="button" className="min-w-0 flex-1 text-left" onClick={() => go('/field-services/schedule', ['visit', v.id])}><b className="block truncate text-sm font-semibold text-ink">{nameOf(d.customer(v.jobId))}</b><span className="block truncate text-xs text-ink-gray">{when === 'week' ? `${shortDay(v.start)}, ` : ''}{clock(v.start)} · {v.title} · {d.user(v.userIds[0])?.name ?? 'Nobody yet'}</span></button><span className="w-[150px] shrink-0"><Status visit={v} tour="field.home.status" /></span></li>)}{visits.length > 12 && <li className="px-4 py-3 text-13 text-ink-gray">And {visits.length - 12} more on the schedule</li>}</ul>}
        </section>
        <section className={card} data-tour="field.home.hours">
          <header className="flex items-center gap-2.5 border-b border-line px-4 py-3"><Icon of={Clock} /><h2 className="text-[15px] font-semibold text-ink">{when === 'today' ? "Today's timesheets" : 'Timesheets'}</h2><button type="button" className={cx(link, 'ml-auto')} onClick={() => go('/field-services/timesheets')}>View timesheets</button></header>
          {!hours.length ? <p className="px-4 py-14 text-center"><b className="block text-base font-semibold text-ink">No time tracked {when === 'today' ? 'today' : 'this week'}</b><span className="text-sm text-ink-gray">Staff appear here once they log time.</span></p> : <ul className="py-1">{hours.map(({ u, min }) => <li key={u?.id} className="flex items-center gap-3 px-4 py-2.5 text-sm"><Face user={u} size={28} /><span className="min-w-0 flex-1 truncate text-ink">{u?.name}</span><b className="font-semibold text-ink">{span(min)}</b></li>)}</ul>}
        </section>
      </div>
    </Page>
  );
}

function Rounds({ total, parts }: { total: number; parts: [number, string][] }) {
  const r = 44, all = 2 * Math.PI * r; let at = 0;
  return (
    <svg width="116" height="116" viewBox="0 0 116 116" className="shrink-0" role="img" aria-label={`${total} visits`}><circle cx="58" cy="58" r={r} fill="none" stroke="#f2f4f7" strokeWidth="13" />
      {total > 0 && parts.map(([n, c]) => { const len = (n / total) * all, el = n > 0 && <circle key={c} cx="58" cy="58" r={r} fill="none" stroke={c} strokeWidth="13" strokeDasharray={`${Math.max(0, len - (n < total ? 2 : 0))} ${all}`} strokeDashoffset={-at} transform="rotate(-90 58 58)" />; at += len; return el; })}
      <text x="58" y="60" textAnchor="middle" fontSize="22" fontWeight="600" fill="#101828">{total}</text><text x="58" y="76" textAnchor="middle" fontSize="11" fill="#667085">visits</text></svg>
  );
}
