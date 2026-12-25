/** Three parts of the board, big: the colors of its steps, what its numbers say, the day one job is expected to close. */
import type { ID } from '@/types';
import { canvas, useCanvas } from '@/canvas/state';
import { at, dayKey, workday } from '@/data/hours';
import { daysHere, round } from '@/store/cardRules';
import { closeOf, closeOn, slippedBy } from '@/store/closes';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { Picks, Sheet } from '../office/Big';
import { insightsOf } from './insights';
import { colorOf, lightOf, STEP_COLORS } from './paint';
import { boardOf, stepsOf } from './those';

/** A press gives a step its next color. */
export function BigPaint() {
  const s = useStore(), p = boardOf(s), l = stepsOf(p).slice(0, 6), next = (id: ID, now: string) => { const i = STEP_COLORS.findIndex(([h]) => h === now); s.updatePipeline(p.id, { paint: p.paint ?? 'tint', stages: p.stages.map((x) => (x.id === id ? { ...x, color: STEP_COLORS[(i + 1) % STEP_COLORS.length][0] } : x)) }); };
  return <Sheet><Picks of={[['tint', 'Whole step'], ['dot', 'A dot'], ['', 'No color']] as const} now={p.paint ?? ''} put={(x) => s.updatePipeline(p.id, { paint: x || undefined })} /><div className="mt-4 space-y-2">{l.map((x) => { const c = colorOf(p, x), n = s.opportunities.filter((o) => o.stageId === x.id).length; return <button key={x.id} type="button" data-id={x.id} data-tour="paint.step" onClick={() => next(x.id, c ?? '')} className="flex h-[56px] w-full items-center gap-3 rounded-xl border border-line px-4 text-left transition-colors duration-300" style={{ backgroundColor: c && p.paint === 'tint' ? lightOf(c, 0.16) : undefined }}>{c && <i className="h-4 w-4 shrink-0 rounded-full" style={{ background: c }} />}<span className="min-w-0 flex-1 truncate text-lg font-medium">{x.name}</span><b className="text-lg font-semibold tabular-nums">{n}</b></button>; })}</div></Sheet>;
}
const show = (piece: string, args: Record<string, unknown>) => { if (useCanvas.getState().on) void canvas.show(piece, args).catch(() => undefined); };
export function BigInsights() {
  const s = useStore(), p = boardOf(s), x = insightsOf(s, p), name = (id: string) => p.stages.find((y) => y.id === id)?.name ?? '';
  const press = (i: number) => { const q = x.said[i]; if (q.open) show('deal.card', { which: s.opportunities.find((o) => o.id === q.open)?.name }); else show('deals', { which: q.id === 'slow' ? `everything in ${name(q.f?.conds[0]?.value[0] ?? '')}` : q.id === 'late' ? 'past their close date' : q.id === 'none' ? 'without a close date' : q.id === 'why' ? 'lost' : 'won' }); };
  return <Sheet><div className="flex gap-3">{x.numbers.slice(0, 3).map(([n, v]) => <p key={n} className="min-w-0 flex-1 rounded-xl bg-surface-sunken px-3 py-2.5"><span className="block truncate text-base text-ink-muted">{n === 'Conversion rate' ? 'Say yes' : n}</span><b className="block truncate text-xl font-semibold tabular-nums">{v}</b></p>)}</div>
    <div className="mt-3">{x.said.slice(0, 4).map((q, i) => <button key={q.id} type="button" data-id={`insight_${q.id}`} onClick={() => press(i)} className="flex w-full items-start gap-3 border-b border-line py-3 text-left last:border-0"><i className={cx('mt-2 h-3 w-3 shrink-0 rounded-full', q.tone === 'good' ? 'bg-[#12b76a]' : q.tone === 'bad' ? 'bg-[#f04438]' : 'bg-[#98a2b3]')} /><span><b className="line-clamp-2 text-lg font-medium leading-6">{q.head}</b><span className="line-clamp-2 text-base leading-5 text-ink-muted">{q.line}</span></span></button>)}</div></Sheet>;
}
/** One job, and the day he expects a yes. */
export function BigClose({ id }: { id: ID }) {
  const s = useStore(), o = s.opportunities.find((x) => x.id === id); if (!o) return null; const c = s.contacts.find((x) => x.id === o.contactId), day = closeOf(o), late = slippedBy(o), noon = (n: number) => new Date(at(workday(0, Date.now() + n * 864e5), 720)).toISOString(), PICK = [[3, 'This week'], [14, 'In 2 weeks'], [30, 'In a month']] as const;
  return <Sheet><p className="flex items-center gap-4"><Avatar name={c ? fullName(c) : o.name} size="lg" /><span className="min-w-0 flex-1"><b className="block truncate text-2xl font-semibold leading-8">{o.name.split(', ')[0]}</b><span className="block truncate text-lg leading-6 text-ink-muted">{o.monetaryValue ? `${round(o.monetaryValue)}, ` : ''}{daysHere(o)} days in its step</span></span></p>
    <div className={cx('mt-5 rounded-2xl p-5 text-center', late ? 'bg-bad-soft' : 'bg-surface-sunken')}><p className="text-base text-ink-muted">Expected close date</p><b key={day} className="animate-in block text-[30px] font-semibold leading-10">{day ? new Date(day).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }) : 'Not set yet'}</b>{late > 0 && <span className="text-lg font-medium text-bad">{late} {late === 1 ? 'day' : 'days'} late</span>}</div>
    <div className="mt-4 flex gap-2">{PICK.map(([n, w]) => { const to = noon(n), on = !!day && dayKey(day) === dayKey(to); return <button key={n} type="button" aria-pressed={on} onClick={() => s.updateOpportunity(o.id, closeOn(o, to))} className={cx('h-12 min-w-0 flex-1 truncate rounded-full px-2 text-base font-semibold', on ? 'bg-ink text-white' : 'bg-surface-sunken text-ink-strong')}>{w}</button>; })}</div></Sheet>;
}
