/** The board, more of it: a job that's lost, and why, and what this month brings when they say yes. */
import { BigClose, BigInsights, BigPaint } from './Big';
import { useState } from 'react';
import { CalendarClock } from 'lucide-react';
import { canvas } from '@/canvas/state';
import type { Piece } from '@/canvas/types';
import type { ID, Opportunity } from '@/types';
import { useStore } from '@/store/useStore';
import { workday } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { usd } from '../office/kit';
import { Dot, Go, Row, Sheet } from '../office/Big';
import { boardOf, called, meant, shownOn, stepsOf } from './those';

const S = () => useStore.getState(), WHY = ['Too expensive', 'Somebody was faster', 'Went quiet'];
const what = (o: Opportunity, who: string) => { const w = o.name.split(/, | - /).filter((x) => !who.includes(x) && !x.includes(who)).join(', '); return w || o.name; };
/** One job. He says why it's gone, and Kleegr asks again when the time is right. */
function Lost({ id }: { id: ID }) {
  const o = useStore((s) => s.opportunities.find((x) => x.id === id)), c = useStore((s) => s.contacts.find((x) => x.id === o?.contactId)), [task, setTask] = useState<string | null>(null); if (!o || !c) return null;
  const gone = o.status === 'lost' && !!o.lostWhy, name = fullName(c).trim();
  const lose = (why: string) => { const p = S().pipelines.find((x) => x.id === o.pipelineId), st = p?.stages.find((x) => /lost|\bno\b/i.test(x.name)) ?? p?.stages[p.stages.length - 1]; S().updateOpportunity(id, { status: 'lost', lostWhy: why, ...(st ? { stageId: st.id } : {}) }); };
  const again = () => { const t = S().addTask({ title: `Ask ${name} again: ${what(o, name)}`, dueDate: new Date(workday(64) + 10 * 36e5).toISOString(), contactId: c.id }); setTask(t.dueDate); };
  return <Sheet><div className={cx('transition-opacity duration-500', gone && 'opacity-45')}><p className="text-[24px] font-semibold leading-8">{name}</p><p className="truncate text-lg text-ink-muted">{what(o, name)}</p><b className={cx('mt-1 block text-[40px] font-semibold leading-[48px] tabular-nums', gone && 'line-through decoration-[3px]')}>{usd(o.monetaryValue)}</b></div>
    {gone ? <div className="animate-in mt-4 space-y-4"><p className="rounded-2xl bg-bad-soft px-5 py-3.5 text-lg font-semibold text-bad">Lost: {o.lostWhy![0].toLowerCase() + o.lostWhy!.slice(1)}</p><Go run={again} done={task && `On your list for ${new Date(task).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })}`}><CalendarClock size={22} />Ask again in 3 months</Go></div>
      : <div className="mt-4 space-y-2.5">{WHY.map((w) => <button key={w} type="button" onClick={() => lose(w)} className="flex h-[58px] w-full items-center rounded-2xl border-2 border-line px-5 text-left text-lg font-medium">{w}</button>)}</div>}</Sheet>;
}
/** The biggest ones that are close to a yes. A press is the yes: it's won, and the sum under it is sure. */
function Month() {
  const all = useStore((s) => s.opportunities), contacts = useStore((s) => s.contacts), steps = useStore((s) => s.pipelines), [ids] = useState(() => { const at = (o: Opportunity) => { const p = steps.find((x) => x.id === o.pipelineId), l = p?.stages ?? []; return l.findIndex((x) => x.id === o.stageId) / Math.max(1, l.length); }; return [...all].filter((o) => o.status === 'open' && o.monetaryValue > 0).sort((a, b) => b.monetaryValue * (0.4 + at(b)) - a.monetaryValue * (0.4 + at(a))).filter((o, i, l) => l.findIndex((x) => x.contactId === o.contactId) === i).slice(0, 3).sort((a, b) => b.monetaryValue - a.monetaryValue).map((o) => o.id); });
  const l = ids.map((id) => all.find((o) => o.id === id)!).filter(Boolean), sum = l.reduce((n, o) => n + o.monetaryValue, 0), sure = l.filter((o) => o.status === 'won').reduce((n, o) => n + o.monetaryValue, 0);
  const yes = (o: Opportunity) => { const p = S().pipelines.find((x) => x.id === o.pipelineId), st = p?.stages.find((x) => /won|signed/i.test(x.name)) ?? p?.stages[Math.max(0, (p?.stages.length ?? 2) - 2)]; if (o.status === 'open') S().updateOpportunity(o.id, { status: 'won', ...(st ? { stageId: st.id } : {}) }); };
  return <Sheet><b className="block text-[50px] font-semibold leading-[56px] tracking-tight tabular-nums">{usd(sum)}</b><p className="text-lg text-ink-muted">this month, if they all say yes</p><p className="relative mt-4 h-4 overflow-hidden rounded-full bg-surface-sunken"><span className="absolute inset-y-0 left-0 rounded-full bg-[#12b76a] transition-[width] duration-700" style={{ width: `${sum ? (sure / sum) * 100 : 0}%` }} /></p><p className={cx('mt-2 text-lg font-semibold transition-colors', sure ? 'text-good' : 'text-ink-gray')}>{sure ? `${usd(sure)} is sure` : 'Nothing is sure yet'}</p>
    <div className="mt-2">{l.map((o) => { const c = contacts.find((x) => x.id === o.contactId), name = c ? fullName(c).trim() : o.name; return <button key={o.id} type="button" data-id={o.id} onClick={() => yes(o)} className="flex min-h-[66px] w-full items-center gap-3 border-b border-line text-left last:border-0"><span className="min-w-0 flex-1"><span className="block truncate text-lg font-medium leading-6">{name}</span><span className="block truncate text-base leading-5 text-ink-muted">{what(o, name)}</span></span><b className="text-lg font-semibold tabular-nums">{usd(o.monetaryValue)}</b><Dot on={o.status === 'won'} /></button>; })}{!l.length && <p className="py-8 text-center text-lg text-ink-muted">No open jobs right now.</p>}</div></Sheet>;
}
/** The ones he asked for, one under the other, and what they're worth together. Said nothing: what the board shows, in its order. */
function Deals({ said }: { said: string }) {
  const s = useStore(), l = said ? meant(s, said) : shownOn(s), sum = l.reduce((n, o) => n + o.monetaryValue, 0), step = (o: Opportunity) => s.pipelines.find((p) => p.id === o.pipelineId)?.stages.find((x) => x.id === o.stageId)?.name;
  return <Sheet><p className="text-lg text-ink-muted"><b className="mr-2 text-[40px] font-semibold leading-[48px] tracking-tight text-ink tabular-nums">{l.length}</b>{called(s, l.length)}, {usd(Math.round(sum))}</p><div className="mt-2">{l.slice(0, 5).map((o) => <div key={o.id} className="cv-line"><Row id={o.id} head={o.name.split(', ')[0]} sub={step(o)} run={() => void canvas.show('deal.card', { who: o.id }).catch(() => undefined)} right={<b className="text-lg font-semibold tabular-nums">{usd(o.monetaryValue)}</b>} /></div>)}{!l.length && <p className="py-8 text-center text-lg text-ink-muted">Nothing here now.</p>}</div></Sheet>;
}
/** The steps of his board. A new one stands there in purple; a press shows who stands in it. */
function Steps() {
  const s = useStore(), p = boardOf(s), [had] = useState(() => new Set(s.pipelines.flatMap((x) => x.stages.map((y) => `${y.id}${y.name}`)))), l = stepsOf(p);
  return <Sheet><p className="text-[24px] font-semibold leading-8">{p.name}</p><div className="mt-2">{l.slice(0, 9).map((x) => { const n = s.opportunities.filter((o) => o.stageId === x.id).length, fresh = !had.has(`${x.id}${x.name}`); return <button key={`${x.id}${x.name}`} type="button" data-id={x.id} onClick={() => void canvas.show('deals', { which: `everything in ${x.name}` }).catch(() => undefined)} className={cx('cv-line flex h-[46px] w-full items-center gap-3 border-b border-line text-left text-lg last:border-0', fresh && 'font-semibold text-[#6d28d9]')}><span className="min-w-0 flex-1 truncate">{x.name}</span><b className="font-semibold tabular-nums">{n}</b></button>; })}</div></Sheet>;
}
export const pieces: Piece[] = [
  { name: 'deal.lost', label: 'Lost, and why', shows: 'one job that is lost: three reasons to pick from', needs: { 'who?': 'the customer', 'why?': 'the reason, when he said it' }, at: '/opportunities', wide: 375,
    draw: (a, k) => { const o = k.deal(a.who ?? meant(k.s, a.which)[0]?.id); return <Lost key={o.id} id={o.id} />; }, try: 'press why, then Ask again in 3 months', for: ['deal.lost'], next: ['month', 'deal.board'] },
  { name: 'month', label: 'This month', shows: 'what comes in this month if they all say yes, and the three jobs behind it', at: '/opportunities', wide: 380, draw: () => <Month />, try: 'press a job: he said yes, and that part is sure', next: ['deal.board', 'invoice.owing'] },
  { name: 'deals', label: 'Jobs', shows: 'the jobs he asked for, one under the other, with their sum', needs: { 'which?': 'which ones, in his words: urgent, over 5000, everything in New' }, at: '/opportunities', wide: 380, draw: (a) => <Deals said={String(a.which ?? '')} />, try: 'press one, and it stands there alone', for: ['deal.list', 'deal.show', 'deal.sort'], next: ['deal.card', 'deal.board'] },
  { name: 'board.steps', label: 'The steps', shows: 'the steps of his board, and how many stand in each', at: '/opportunities', wide: 380, draw: () => <Steps />, try: 'press a step, and you see who stands in it', for: ['board.step', 'board.make', 'board.add', 'board.change', 'board.open'], next: ['deal.board', 'deals'] },
  { name: 'board.colors', label: 'Stage colors', shows: 'the steps of his board, each in its own color', at: '/opportunities', wide: 370, draw: () => <BigPaint />, try: 'press a step, and it gets another color', for: ['board.color'], next: ['deal.all', 'board.said'] },
  { name: 'board.said', label: 'Dashboard insights', shows: 'what the numbers of the board say: where jobs stand still, who closes the most, where the yeses come from', at: '/opportunities', wide: 388, draw: () => <BigInsights />, try: 'press a line, and you see which jobs it means', for: ['board.insights'], next: ['deals', 'month'] },
  { name: 'deal.close', label: 'Expected close date', shows: 'one job and the day he expects a yes', needs: { 'who?': 'the customer, or a word on the card' }, at: '/opportunities', wide: 378, draw: (a, k) => { const o = k.deal(a.who ?? meant(k.s, a.which)[0]?.id); return <BigClose key={o.id} id={o.id} />; }, try: 'press another day, the forecast goes along', for: ['deal.change close'], next: ['month', 'deal.board'] },
];
