import { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { Stars } from '@/components/shell/TopBar';
import { cx, fullName, money } from '@/utils';
import type { MetricsCtx } from './metrics';

/** "Dashboard summary": the same numbers, said in words. Written from the data on the page, line by line. */
export function Summary({ ctx, onClose }: { ctx: MetricsCtx; onClose: () => void }) {
  const lines = say(ctx);
  const [shown, setShown] = useState(0);
  useEffect(() => {
    if (shown >= lines.length) return;
    const t = window.setTimeout(() => setShown((n) => n + 1), shown === 0 ? 900 : 450);
    return () => window.clearTimeout(t);
  }, [shown, lines.length]);
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="fixed inset-0 z-50">
      <button aria-label="Close" onClick={onClose} className="absolute inset-0 cursor-default bg-ink/30" />
      <section role="dialog" aria-label="Dashboard summary" className="animate-side absolute inset-y-0 right-0 flex w-[440px] max-w-full flex-col bg-surface shadow-pop">
        <header className="flex h-16 shrink-0 items-center gap-2 border-b border-line px-6">
          <Stars size={20} /><h2 className="flex-1 text-lg font-semibold text-ink">Dashboard summary</h2>
          <button onClick={onClose} aria-label="Close" className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><X size={18} /></button>
        </header>
        <div className="min-h-0 flex-1 space-y-5 overflow-y-auto px-6 py-5" aria-live="polite">
          <p className="text-sm text-ink-gray">{ctx.range.label}</p>
          {lines.slice(0, shown).map((l) => (
            <div key={l.head} className="animate-in"><h3 className="text-sm font-semibold text-ink">{l.head}</h3><p className="mt-1 text-sm leading-6 text-ink-strong">{l.text}</p></div>
          ))}
          {shown < lines.length && <p className="flex items-center gap-1.5" aria-label="Writing">{[0, 1, 2].map((i) => <span key={i} className={cx('h-1.5 w-1.5 animate-pulse rounded-full bg-ink-subtle')} style={{ animationDelay: `${i * 0.2}s` }} />)}</p>}
        </div>
        <p className="shrink-0 border-t border-line px-6 py-3 text-xs text-ink-gray">Written by AI. Please check what matters.</p>
      </section>
    </div>
  );
}

const many = (n: number, one: string, more = `${one}s`) => `${n} ${n === 1 ? one : more}`;

function say(ctx: MetricsCtx): { head: string; text: string }[] {
  const deals = ctx.pipelineMetric('all');
  const sales = ctx.pipelineMetric(ctx.primaryPipelineId);
  const full = [...sales.stages].sort((a, b) => b.openValue - a.openValue)[0];
  const best = ctx.sourceReport('all').filter((r) => r.total > 1).sort((a, b) => b.win - a.win || b.total - a.total)[0];
  const k = ctx.kpis;
  const next = ctx.nextAppts[0];
  const person = next && ctx.data.contacts.find((c) => c.id === next.contactId);
  return [
    { head: 'Deals', text: deals.total === 0 ? 'No deal moved in these days.' : `${many(deals.total, 'deal')} moved: ${deals.statusCounts.open} open, ${deals.statusCounts.won} won, ${deals.statusCounts.lost} lost. ${money(deals.openValue)} is still open and ${money(deals.wonValue)} is won.` },
    ...(full && full.openValue > 0 ? [{ head: 'Where the money stands', text: `Most of it waits in "${full.name}" (${sales.pipelineName}): ${money(full.openValue)} in ${many(full.count, 'deal')}. I'd call those first.` }] : []),
    ...(best && best.win > 0 ? [{ head: 'Where good leads come from', text: `${best.source} does best: ${best.won} of ${many(best.total, 'lead')} won.` }] : []),
    { head: 'Waiting on you', text: `${many(k.unread, 'message')} without an answer, ${many(ctx.manual.calls.length, 'missed call')}, and ${many(k.openTasks, 'open task')}${k.overdueTasks ? `, ${k.overdueTasks} of them late` : ''}.` },
    ...(next ? [{ head: 'Coming up', text: `${many(k.upcomingAppts, 'appointment')} ahead. The next one is ${person ? `with ${fullName(person)} ` : ''}on ${new Date(next.startTime).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}.` }] : []),
  ];
}
