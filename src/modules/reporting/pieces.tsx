/** His numbers, one at a time and big. */
import { useMemo, useState } from 'react';
import type { Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { usd } from '../office/kit';
import { Picks, Sheet } from '../office/Big';
import { numbers } from './numbers';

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
export const pieces: Piece[] = [
  { name: 'report', label: 'Reports', shows: 'one number of his business, big: money, new customers, where they come from, the team', needs: { 'about?': 'money, new customers, where they come from, or the team', 'time?': 'week, month, quarter, year' }, at: '/reporting', wide: 380, draw: (a) => <Report key={`${a.about ?? ''}/${a.time ?? ''}`} about={String(a.about ?? '')} time={String(a.time ?? '')} />,
    try: 'press a bar, the names behind it come out, or Money, New, Where, Team', for: ['report.*', 'numbers.*'], next: ['invoice.pay', 'site.way', 'ad'] },
];
