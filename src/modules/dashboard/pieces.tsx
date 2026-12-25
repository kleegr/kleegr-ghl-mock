/** What he sees first: one number in the morning, what just happened, and all of it on his own phone. */
import { useMemo, useState } from 'react';
import { CalendarDays, MessageSquare, PhoneMissed, Send, Star, UserPlus, Wallet, X, type LucideIcon } from 'lucide-react';
import type { Piece } from '@/canvas/types';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import { cx, fullName, relativeTime } from '@/utils';
import { onColor, usd } from '../office/kit';
import { Sheet } from '../office/Big';
import { makeWidget, type WidgetKind } from './dashboardData';
import { computeMetrics, useDashboardData, type MetricsCtx } from './metrics';

const S = () => useStore.getState();
type Num = [WidgetKind, string, (k: MetricsCtx['kpis']) => string | number, (k: MetricsCtx['kpis']) => string];
/** The numbers that stand on the dashboard as one card each. */
const NUM: Num[] = [
  ['kpiUnread', 'Messages', (k) => k.unread, () => 'wait for an answer'], ['kpiRevenue', 'Money in', (k) => usd(Math.round(k.revenue)), () => 'came in, 30 days'], ['kpiTasks', 'Tasks', (k) => k.openTasks, (k) => (k.overdueTasks ? `to do, ${k.overdueTasks} late` : 'to do, all on time')],
  ['kpiPipelineValue', 'Open jobs', (k) => usd(Math.round(k.pipelineValue)), (k) => `in ${k.openOpps} open jobs`], ['kpiAppointments', 'Appointments', (k) => k.upcomingAppts, () => 'ahead'], ['kpiReviews', 'Stars', (k) => k.avgRating, (k) => `out of ${k.reviewCount} reviews`],
];
/** One number, big. Out with it, and another one stands there from now on: on his real first page too. */
function Morning() {
  const d = useDashboardData(), k = useMemo(() => computeMetrics(d, 'last30'), [d]).kpis, boards = useStore((s) => s.dashboards), on = useStore((s) => s.dashboardOn), b = boards.find((x) => x.id === on) ?? boards[0], kind = b?.widgets.map((w) => w.kind).find((x) => NUM.some((n) => n[0] === x)), n = NUM.find((x) => x[0] === kind), me = useStore((s) => (s.users.find((u) => u.isCurrentUser) ?? s.users[0])?.name.split(' ')[0]), color = useStore((s) => s.account.color);
  const out = () => b && S().changeDashboard(b.id, { widgets: b.widgets.filter((w) => w.kind !== kind) }), put = (x: WidgetKind) => b && S().changeDashboard(b.id, { widgets: [makeWidget(x), ...b.widgets] });
  return <Sheet><p className="text-lg text-ink-muted">Good morning, {me}</p>{n ? <div key={n[0]} className="animate-in relative mt-4 rounded-3xl px-6 pb-7 pt-6" style={{ background: color, color: onColor(color) }}><button type="button" aria-label="Take it out" onClick={out} className="absolute right-3 top-3 grid h-14 w-14 place-items-center rounded-full bg-white/20"><X size={28} /></button><b className={cx('block font-semibold leading-[70px] tracking-tight tabular-nums', String(n[2](k)).length > 6 ? 'text-[52px]' : 'text-[62px]')}>{n[2](k)}</b><span className="text-xl font-medium">{n[3](k)}</span></div>
    : <div className="animate-in mt-3"><p className="text-[24px] font-semibold leading-8">What do you want to see first?</p><div className="mt-4 grid grid-cols-2 gap-2.5">{NUM.map(([x, w]) => <button key={x} type="button" onClick={() => put(x)} className="h-[64px] rounded-2xl border-2 border-line text-lg font-semibold">{w}</button>)}</div></div>}</Sheet>;
}
interface Line { id: string; at: string; who: ID; I: LucideIcon; tone: string; head: string; sub: string; act: string; did: string; words: (first: string) => string }
/** The newest of each kind, one line each, and the one thing to do about it. */
function lines(): Line[] {
  const s = S(), name = (id?: ID) => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c).trim() : ''; }, newest = <T,>(l: T[], at: (x: T) => string | undefined) => [...l].filter((x) => at(x) && +new Date(at(x)!) <= Date.now()).sort((a, b) => at(b)!.localeCompare(at(a)!))[0], biz = s.account.name;
  const pay = newest(s.invoices.filter((v) => v.status === 'paid' && name(v.contactId)), (v) => v.paidAt ?? v.issuedAt), call = newest(s.calls.filter((c) => c.direction === 'missed' && name(c.contactId)), (c) => c.createdAt), book = newest(s.appointments.filter((a) => a.status === 'confirmed' && !a.blocked && name(a.contactId)), (a) => a.createdAt), rev = newest(s.reviews.filter((r) => r.rating > 3), (r) => r.createdAt), revBy = rev && s.contacts.find((c) => fullName(c).trim() === rev.author), fresh = newest(s.contacts, (c) => c.createdAt);
  const l: (Line | undefined)[] = [
    pay && { id: `p${pay.id}`, at: (pay.paidAt ?? pay.issuedAt)!, who: pay.contactId, I: Wallet, tone: '#12b76a', head: `${name(pay.contactId)} paid`, sub: usd(pay.total), act: 'Thank', did: 'Thanked', words: (f) => `Thank you ${f}, we got it. ${biz}` },
    call && { id: `c${call.id}`, at: call.createdAt, who: call.contactId!, I: PhoneMissed, tone: '#f04438', head: name(call.contactId), sub: 'Nobody picked up', act: 'Text', did: 'Text is out', words: (f) => `Hi ${f}, sorry we missed you. What can we do for you? ${biz}` },
    book && { id: `b${book.id}`, at: book.createdAt!, who: book.contactId, I: CalendarDays, tone: '#2e90fa', head: `${name(book.contactId)} booked`, sub: new Date(book.startTime).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' }), act: 'Confirm', did: 'Confirmed', words: (f) => `Hi ${f}, see you ${new Date(book.startTime).toLocaleDateString('en-US', { weekday: 'long' })} at ${new Date(book.startTime).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}. ${biz}` },
    rev && revBy && { id: `r${rev.id}`, at: rev.createdAt, who: revBy.id, I: Star, tone: '#f79009', head: `${rev.author}`, sub: `${rev.rating} stars`, act: 'Thank', did: 'Thanked', words: (f) => `Thank you for the kind words, ${f}! ${biz}` },
    fresh && { id: `n${fresh.id}`, at: fresh.createdAt, who: fresh.id, I: UserPlus, tone: '#6938ef', head: name(fresh.id), sub: 'A new customer', act: 'Say hello', did: 'Said hello', words: (f) => `Hi ${f}, thanks for writing to us! What do you need? ${biz}` },
  ];
  return l.filter((x): x is Line => !!x).sort((a, b) => b.at.localeCompare(a.at)).filter((x, i, a) => a.findIndex((y) => y.who === x.who) === i).slice(0, 4);
}
function Just() {
  const [l] = useState(lines), [did, setDid] = useState<string[]>([]), contacts = useStore((s) => s.contacts), color = useStore((s) => s.account.color);
  return <Sheet>{l.map((x, i) => { const on = did.includes(x.id); return <div key={x.id} className="animate-in flex min-h-[86px] items-center gap-3.5 border-b border-line last:border-0" style={{ animationDelay: `${i * 180}ms`, animationFillMode: 'backwards' }}><span className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white" style={{ background: x.tone }}><x.I size={25} /></span><span className="min-w-0 flex-1"><span className="line-clamp-2 text-lg font-semibold leading-6">{x.head}</span><span className="block truncate text-base leading-5 text-ink-muted">{on ? x.did : x.sub}</span></span>
    {on ? <span className="animate-in text-base font-semibold text-good">{x.did === 'Text is out' ? 'Sent' : 'Done'}</span> : <button type="button" onClick={() => { const c = contacts.find((y) => y.id === x.who); if (c) S().write(c.id, x.words(c.firstName || fullName(c))); setDid([...did, x.id]); }} className="h-12 shrink-0 rounded-full px-4 text-base font-semibold" style={{ background: `${color}18`, color }}>{x.act}</button>}</div>; })}<p className="hidden">{relativeTime(l[0]?.at ?? new Date().toISOString())}</p></Sheet>;
}
/** His own phone: the next day's three, and one message he answers with one press. */
function Pocket() {
  const s = useStore(), contacts = s.contacts, first = (id?: ID) => { const c = contacts.find((x) => x.id === id); return c ? fullName(c).trim() : ''; };
  const [day] = useState(() => { const at = [...s.visits.filter((v) => !v.anytime && v.status !== 'cancelled').map((v) => v.start), ...s.appointments.filter((a) => a.status !== 'cancelled' && !a.blocked).map((a) => a.startTime)]; for (let i = 0; i < 9; i++) { const d = dayKey(addDays(startOfDay(Date.now()), i)); if (at.filter((x) => dayKey(+new Date(x)) === d && +new Date(x) > Date.now() - (i ? 0 : 36e5)).length > 1) return addDays(startOfDay(Date.now()), i); } return startOfDay(Date.now()); });
  const l = [...s.visits.filter((v) => !v.anytime && v.status !== 'cancelled').map((v) => ({ id: v.id, at: v.start, who: first(s.jobs.find((j) => j.id === v.jobId)?.contactId) })), ...s.appointments.filter((a) => a.status !== 'cancelled' && !a.blocked).map((a) => ({ id: a.id, at: a.startTime, who: first(a.contactId) }))].filter((x) => x.who && dayKey(+new Date(x.at)) === dayKey(day)).sort((a, b) => a.at.localeCompare(b.at)).filter((x, i, a) => a.findIndex((y) => y.who === x.who || y.at === x.at) === i).slice(0, 3);
  const [who] = useState(() => { const asks = (id: ID) => /\?/.test([...s.messages].filter((y) => y.conversationId === id && !y.event && !y.draft).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).pop()?.body ?? ''), v = [...s.conversations].filter((x) => x.unread && !x.group && first(x.contactId)).sort((a, b) => +asks(b.id) - +asks(a.id) || b.lastMessageAt.localeCompare(a.lastMessageAt)).find((x) => { const m = [...s.messages].filter((y) => y.conversationId === x.id && !y.event && !y.draft).sort((a, b) => a.createdAt.localeCompare(b.createdAt)).pop(); return m?.direction === 'inbound' && m.channel !== 'call' && m.body.length < 90; }); return v; }), last = who && [...s.messages].filter((y) => y.conversationId === who.id && !y.event && !y.draft && y.direction === 'inbound').sort((a, b) => a.createdAt.localeCompare(b.createdAt)).pop();
  const [said, setSaid] = useState(''), today = dayKey(day) === dayKey(Date.now()), c = s.account.color;
  const [quick] = useState(() => { const w = who && S().answerFor(who.contactId)?.split(/(?<=[.!?]) /).slice(0, 2).join(' '); return [...(w && w.length < 95 ? [w] : []), 'I’ll call you in ten minutes']; });
  return <div className="bg-surface p-4 text-ink"><div className="rounded-[34px] border-[9px] border-[#101828] bg-surface-sunken px-4 pb-4 pt-3"><p className="flex items-baseline justify-between px-1"><b className="text-[22px] font-semibold leading-8">{today ? 'Today' : new Date(day).toLocaleDateString('en-US', { weekday: 'long' })}</b><span className="text-base font-medium text-ink-muted">{l.length} to see</span></p>
    <div className="mt-1.5 rounded-2xl bg-surface px-3.5">{l.map((x) => <p key={x.id} className="flex h-10 items-center gap-2 border-b border-line text-[17px] last:border-0"><b className="w-[86px] shrink-0 whitespace-nowrap font-semibold tabular-nums">{new Date(x.at).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '')}</b><span className="truncate">{x.who}</span></p>)}</div>
    {who && last && <div className="mt-3 rounded-2xl bg-surface p-3.5"><p className="flex items-center gap-2 text-base font-semibold" style={{ color: c }}><MessageSquare size={20} />{first(who.contactId)}</p><p className="mt-1 line-clamp-3 text-[17px] leading-[22px]">{last.body}</p>
      {said ? <p className="animate-in ml-auto mt-3 flex w-fit items-center gap-2 rounded-2xl rounded-br-sm px-4 py-2.5 text-[17px] font-medium" style={{ background: c, color: onColor(c) }}>{said}<Send size={18} /></p> : <div className="mt-3 flex flex-col gap-2">{quick.map((w) => <button key={w} type="button" onClick={() => { S().write(who.contactId, w, { channel: last.channel }); setSaid(w); }} className="min-h-[48px] rounded-xl border-2 px-3 py-1.5 text-[17px] font-semibold leading-[22px]" style={{ borderColor: c, color: c }}>{w}</button>)}</div>}</div>}</div></div>;
}
export const pieces: Piece[] = [
  { name: 'morning', label: 'Dashboard', shows: 'the one number he sees first in the morning, big', at: '/dashboard', wide: 375, ready: (_, k) => { const b = k.s.dashboards.find((x) => x.id === k.s.dashboardOn) ?? k.s.dashboards[0]; if (b && !b.widgets.some((w) => NUM.some((n) => n[0] === w.kind))) k.s.changeDashboard(b.id, { widgets: [makeWidget('kpiUnread'), ...b.widgets] }); }, draw: () => <Morning />, try: 'press the X, then pick another number', for: ['dashboard.*'], next: ['just', 'report', 'day'] },
  { name: 'just', label: 'Just now', shows: 'what just happened, one line each: paid, missed, booked, a new one', at: '/dashboard', wide: 390, draw: () => <Just />, try: 'press what stands at the right, the text goes out', next: ['talk', 'pocket'] },
  { name: 'pocket', label: 'On his phone', shows: 'his own phone: the three of the day and one message', at: '/dashboard', wide: 365, draw: () => <Pocket />, try: 'answer the message with one press', next: ['day', 'talk', 'just'] },
];
