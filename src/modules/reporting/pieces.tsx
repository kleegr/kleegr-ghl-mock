/** His numbers, one at a time and big. */
import { useMemo, useState } from 'react';
import type { Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { usd } from '../office/kit';
import { Picks, Sheet } from '../office/Big';
import { numbers } from './numbers';
import { why } from './why';

type Kind = 'money' | 'people' | 'from' | 'team';
const KIND = [['money', 'Money'], ['people', 'New'], ['from', 'Where'], ['team', 'Team']] as const, SAID = { money: 'came in', people: 'new customers', from: 'customers', team: 'done by us' };
const kindOf = (w: string): Kind => (/where|source|from|google|facebook/i.test(w) ? 'from' : /team|who|worker|staff/i.test(w) ? 'team' : /new|customer|people|lead/i.test(w) ? 'people' : 'money');
const daysOf = (w: string) => (/year|12/i.test(w) ? 365 : /quarter|90/i.test(w) ? 90 : /week|7/i.test(w) ? 7 : 30);
function Report({ about, time }: { about: string; time: string }) {
  const [kind, setKind] = useState<Kind>(() => kindOf(about)), [days] = useState(() => daysOf(time)), invoices = useStore((s) => s.invoices), contacts = useStore((s) => s.contacts), color = useStore((s) => s.account.color), [on, setOn] = useState<number | null>(null);
  const n = useMemo(() => numbers(useStore.getState(), days), [days, invoices, contacts]); // eslint-disable-line react-hooks/exhaustive-deps
  const bars = kind === 'money' || kind === 'people', line = kind === 'money' ? n.incomeLine : n.freshLine, top = Math.max(1, ...line.map((x) => x.n)), rows = (kind === 'from' ? [...n.sources].sort((a, b) => b.people - a.people).map((x) => ({ w: x.id, n: x.people })) : n.team.map((t) => ({ w: t.u.name.split(' ')[0], n: t.messages + t.calls + t.apps + t.tasks })).sort((a, b) => b.n - a.n)).filter((x) => x.n).slice(0, 5), most = Math.max(1, ...rows.map((x) => x.n));
  const big = kind === 'money' ? n.income : kind === 'people' ? n.fresh.length : rows.reduce((a, x) => a + x.n, 0), say = (x: number) => (kind === 'money' ? usd(Math.round(x)) : Math.round(x).toLocaleString('en-US')), one = on !== null && bars ? line[on] : undefined, row = on !== null && !bars ? rows[on] : undefined;
  /* the names behind one line: who came from there, or what that one did */
  const behind = !row ? [] : kind === 'from' ? contacts.filter((c) => c.source === row.w).sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4).map((c) => fullName(c)) : (() => { const t = n.team.find((x) => x.u.name.split(' ')[0] === row.w)!; return ([['messages', t.messages], ['calls', t.calls], ['appointments', t.apps], ['tasks', t.tasks]] as const).filter(([, k]) => k).map(([w, k]) => `${k} ${k === 1 ? w.slice(0, -1) : w}`); })();
  return (
    <Sheet><p key={kind + String(on)} className="animate-in"><b className="block text-[50px] font-semibold leading-[56px] tracking-tight tabular-nums">{say(one ? one.n : row ? row.n : big)}</b><span className="text-lg text-ink-muted">{one ? `around ${one.label}` : bars ? `${SAID[kind]}, ${days === 365 ? '12 months' : `${days} days`}` : row ? `${SAID[kind]}: ${row.w}` : SAID[kind]}</span></p>
      {bars ? <div className="mt-4 flex h-[150px] items-end gap-2">{line.map((x, i) => <button key={i} type="button" aria-label={`${x.label}: ${say(x.n)}`} onClick={() => setOn(on === i ? null : i)} className="flex h-full flex-1 items-end"><span className={cx('block w-full rounded-t-lg transition-all duration-500', on !== null && on !== i && 'opacity-30')} style={{ height: `${Math.max(3, (x.n / top) * 100)}%`, background: color }} /></button>)}</div>
        : row ? <button type="button" aria-label="Back to all" onClick={() => setOn(null)} className="mt-3 block h-[163px] w-full space-y-1.5 text-left">{behind.map((w, i) => <span key={w} className="animate-in flex h-9 items-center truncate text-lg" style={{ animationDelay: `${i * 90}ms`, animationFillMode: 'backwards' }}>{w}</span>)}</button>
          : <div className="mt-3 h-[163px] space-y-1.5 overflow-hidden">{rows.slice(0, 4).map((x, i) => <button type="button" key={x.w} onClick={() => setOn(i)} className="flex h-9 w-full items-center text-left gap-3 text-[17px]"><span className="w-[104px] truncate">{x.w}</span><span className="h-4 flex-1 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full rounded-full transition-[width] duration-500" style={{ width: `${(x.n / most) * 100}%`, background: color }} /></span><b className="w-10 text-right font-semibold tabular-nums">{x.n}</b></button>)}</div>}
      <div className="mt-5"><Picks of={KIND} now={kind} put={(k) => { setKind(k); setOn(null); }} /></div></Sheet>
  );
}
/** Two times beside each other, big, and under them why. A press on a reason shows what's behind it. */
function Why({ when }: { when: string }) {
  const s = useStore(), color = s.account.color, w = useMemo(() => why(useStore.getState(), when), [when, s.invoices, s.contacts]), top = Math.max(1, w.a.money, w.b.money), [on, setOn] = useState<'a' | 'b' | null>(null), side = on ? w[on] : undefined, Cap = (x: string) => x.charAt(0).toUpperCase() + x.slice(1); // eslint-disable-line react-hooks/exhaustive-deps
  const who = (id: string) => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c).trim() : 'Somebody'; };
  return <Sheet><p className="flex items-baseline justify-between gap-3"><b className="text-[44px] font-semibold leading-[52px] tracking-tight tabular-nums">{usd(Math.round((side ?? w.a).money))}</b>{!side && w.b.money > 0 && w.diff !== 0 && <span className={cx('text-xl font-semibold tabular-nums', w.diff < 0 ? 'text-bad' : 'text-good')}>{usd(Math.abs(Math.round(w.diff)))} {w.diff < 0 ? 'less' : 'more'}</span>}</p>
    <div className="mt-3 space-y-2.5">{(['b', 'a'] as const).map((k) => <button key={k} type="button" aria-pressed={on === k} onClick={() => setOn(on === k ? null : k)} className="block w-full text-left"><span className="flex justify-between text-base leading-6 text-ink-muted"><span>{Cap(w[k].name)}</span><span className="tabular-nums">{usd(Math.round(w[k].money))}</span></span><span className="block h-9 overflow-hidden rounded-lg bg-surface-sunken"><span className={cx('cv-bar block h-full rounded-lg transition-[width] duration-700', on && on !== k && 'opacity-40')} style={{ width: `${Math.max(2, (w[k].money / top) * 100)}%`, background: k === 'a' ? color : '#98a2b3' }} /></span></button>)}</div>
    <div key={on ?? ''} className="animate-in mt-4">{side ? [...side.bills].sort((x, y) => y.total - x.total).slice(0, 4).map((v) => <p key={v.id} className="flex min-h-[46px] items-center justify-between gap-3 border-b border-line text-lg last:border-0"><span className="truncate">{who(v.contactId)}</span><b className="font-semibold tabular-nums">{usd(Math.round(v.total))}</b></p>) : w.reasons.slice(0, 3).map((x) => <p key={x} className="border-b border-line py-2.5 text-lg leading-6 last:border-0">{Cap(x)}</p>)}</div></Sheet>;
}
export const pieces: Piece[] = [
  { name: 'report.why', label: 'More or less', shows: 'how much came in beside the time before it, and why it is more or less', needs: { 'when?': 'last month, this month, this week' }, at: '/reporting', wide: 385, draw: (a) => <Why key={String(a.when ?? '')} when={String(a.when ?? '')} />, try: 'press one of the two bars, and the bills behind it come out', for: ['report.why'], next: ['report', 'invoice.owing'] },
  { name: 'report', label: 'Reports', shows: 'one number of his business, big: money, new customers, where they come from, the team', needs: { 'about?': 'money, new customers, where they come from, or the team', 'time?': 'week, month, quarter, year' }, at: '/reporting', wide: 380, draw: (a) => <Report key={`${a.about ?? ''}/${a.time ?? ''}`} about={String(a.about ?? '')} time={String(a.time ?? '')} />,
    try: 'press a bar, the names behind it come out, or Money, New, Where, Team', for: ['report.*', 'numbers.*'], next: ['invoice.pay', 'site.way', 'ad'] },
];
