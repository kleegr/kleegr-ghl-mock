/** Points: what the office sets and sees, and the page of it in the portal. */
import { useState } from 'react';
import { Gift, Plus, X } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { usePref } from '@/modules/settings/usePref';
import { cx, fullName } from '@/utils';
import { Box, day, INPUT, onColor, Pill, say } from '../../office/kit';
import { Pick } from '../../marketing/more/bits';
import { perDollar, perVisit, pointsOf, rewardsOf, takeReward, tookOf, usualRewards, type Reward } from '../loyalty';

const num = (n: number) => n.toLocaleString('en-US');
export function LoyaltyOffice() {
  const s = useStore(), [raw, setRaw] = usePref<string>('loyalty.rewards', ''), l: Reward[] = raw ? (JSON.parse(raw) as Reward[]) : usualRewards, put = (x: Reward[]) => setRaw(JSON.stringify(x)), took = tookOf(s), top = s.contacts.map((c) => ({ c, p: pointsOf(s, c.id) })).filter((x) => x.p.got > 0).sort((x, y) => y.p.now - x.p.now).slice(0, 6);
  return (
    <div className="mt-5 grid items-start gap-5 md:grid-cols-2" data-tour="portal.loyalty"><Box title="Loyalty"><div className="divide-y divide-line"><Pick id="loyalty.dollar" usual="1" title="Points for every dollar" of={['0', '1', '2', '5']} /><Pick id="loyalty.visit" usual="0" title="Points for a visit" of={['0', '10', '25', '50']} /></div>
      <div className="border-t border-line p-4"><p className="mb-2 text-sm font-medium text-ink">What they get</p><div className="space-y-2">{l.map((r, i) => <div key={i} className="flex items-center gap-2"><input aria-label={`Points for reward ${i + 1}`} inputMode="numeric" className={cx(INPUT, '!w-20 shrink-0 text-right')} value={r.points || ''} onChange={(e) => put(l.map((x, k) => (k === i ? { ...x, points: Number(e.target.value.replace(/\D/g, '')) || 0 } : x)))} /><input aria-label={`Reward ${i + 1}`} className={INPUT} value={r.what} onChange={(e) => put(l.map((x, k) => (k === i ? { ...x, what: e.target.value } : x)))} /><button type="button" aria-label={`Reward ${i + 1} out`} onClick={() => put(l.filter((_, k) => k !== i))} className="grid h-9 w-8 shrink-0 place-items-center text-ink-gray"><X size={15} /></button></div>)}</div><Button size="sm" variant="ghost" className="mt-2" onClick={() => put([...l, { points: (l[l.length - 1]?.points ?? 0) + 500, what: 'Something from us' }])}><Plus size={14} />Another one</Button></div></Box>
      <Box title="Who has how many"><ul className="divide-y divide-line">{top.map(({ c, p }) => <li key={c.id} data-id={c.id} className="flex items-center gap-3 px-4 py-2.5 text-sm"><span className="flex-1 font-medium text-ink">{fullName(c)}</span><b className="font-semibold text-ink">{num(p.now)}</b></li>)}{!top.length && <li className="px-4 py-8 text-center text-sm text-ink-gray">Nobody has points yet. They come with the first payment.</li>}</ul>
        {took.length > 0 && <div className="border-t border-line p-4" data-tour="portal.took"><p className="mb-2 text-sm font-medium text-ink">Taken</p>{took.slice(0, 6).map((x, i) => { const c = s.contacts.find((y) => y.id === x.contactId); return <p key={i} className="flex items-center gap-2 py-1.5 text-sm text-ink"><span className="min-w-0 flex-1">{c ? fullName(c) : 'Gone'}<span className="block text-13 text-ink-gray">{x.what}, {day(x.at)}</span></span>{x.given ? <Pill tone="green">Given</Pill> : <Button size="sm" variant="secondary" onClick={() => { s.setPref('loyalty.took', JSON.stringify(took.map((y, k) => (k === i ? { ...y, given: true } : y)))); say('Given', x.what); }}>Give it</Button>}</p>; })}</div>}</Box></div>
  );
}
/** His own points, and what he can take for them. */
export function LoyaltyView({ id }: { id: ID }) {
  const s = useStore(), p = pointsOf(s, id), l = rewardsOf(s), a = s.account, next = l.find((r) => r.points > p.now), mine = tookOf(s).filter((x) => x.contactId === id), [did, setDid] = useState('');
  return (
    <div className="space-y-4" data-tour="portal.points"><div className="rounded-xl p-5" style={{ background: `${a.color}14` }}><p className="text-13 text-ink-gray">Your points</p><p className="text-4xl font-semibold text-ink">{num(p.now)}</p><p className="mt-1 text-sm text-ink-muted">{[perDollar(s) && `${perDollar(s)} for every dollar`, perVisit(s) && `${perVisit(s)} for a visit`].filter(Boolean).join(', ')}{next ? `. ${num(next.points - p.now)} more, and you get ${next.what}` : ''}.</p>{next && <span className="mt-3 block h-2 overflow-hidden rounded-full bg-white"><span className="block h-full rounded-full" style={{ width: `${Math.min(100, (p.now / next.points) * 100)}%`, background: a.color }} /></span>}</div>
      {l.map((r) => <div key={`${r.points}${r.what}`} className="flex flex-wrap items-center gap-3 rounded-xl border border-line px-4 py-3"><Gift size={18} className="text-ink-gray" /><span className="min-w-0 flex-1"><b className="block text-sm font-semibold text-ink">{r.what}</b><span className="text-13 text-ink-gray">{num(r.points)} points</span></span><button type="button" disabled={p.now < r.points} onClick={() => { if (takeReward(useStore.getState, id, r)) { setDid(r.what); say('It\'s yours', 'The office knows.'); } }} className="rounded-lg px-4 py-2 text-sm font-semibold disabled:opacity-40" style={{ background: a.color, color: onColor(a.color) }}>Take it</button></div>)}
      {did && <p role="status" className="text-sm font-medium text-good">{did} is yours. We take care of it.</p>}{mine.length > 0 && <p className="text-13 text-ink-gray">Taken so far: {mine.map((x) => x.what).join(', ')}</p>}</div>
  );
}
