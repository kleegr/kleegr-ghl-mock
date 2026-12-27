/** Big and one at a time: rent out a hall or a machine, who has what, his other calendar connects, other hours for a while. */
import { useState } from 'react';
import { CalendarCheck, Minus, Plus } from 'lucide-react';
import type { LinkWith, Rental } from '@/data/more/book';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { broughtBy, LINKS, linkUp, planFor, setLink } from '@/store/plans';
import { extrasOf, howLong, longOf, nextFree, priceWords, rentOut, setRented, spanOf, sumOf, whenRent } from '@/store/rent';
import { openLine } from '@/data/hours';
import { PhotoArt } from '../../sites/PhotoArt';
import { usd } from '../../office/kit';
import { Dot, Go, Picks, Row, Sheet, useNew } from '../../office/Big';
import { cx, fullName } from '@/utils';
import { LinkMark } from './Links';

const wd = (t: number) => new Date(t).toLocaleDateString('en-US', { weekday: 'long' }), hour = (t: number) => new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
/** One thing to rent: a day out of three, longer or shorter, what goes with it, and the price that counts along. */
export function RentBig({ id, who, online, onDone }: { id: ID; who: ID; online?: boolean; onDone?: () => void }) {
  const s = useStore(), r = s.rentals.find((x) => x.id === id), [long, setLong] = useState(() => (r ? Math.max(r.least, r.per === 'day' ? 1 : 2) : 1)), [free] = useState(() => (r ? nextFree(useStore.getState(), r, long) : [])), [at, setAt] = useState(0), [extras, setExtras] = useState<ID[]>([]), made = useNew((x) => x.rented), pays = s.prefs.find((p) => p.id === 'rent.pay')?.value !== false;
  if (!r) return <p className="p-10 text-center text-lg text-ink-muted">Nothing to rent yet.</p>; const f = free[at], mine = made?.rentalId === r.id ? made : undefined;
  if (!f && !mine) return <Sheet><p className="text-[24px] font-semibold">{r.name}</p><p className="mt-1 text-lg text-ink-muted">Not free in the next weeks.</p></Sheet>;
  const d = f ? new Date(f.start) : new Date(), span = spanOf(r, +d, d.getHours() * 60 + d.getMinutes(), long), sum = sumOf(s, r, mine ? longOf(r, mine) : long, mine ? mine.extras : extras), round = 'grid h-14 w-14 shrink-0 place-items-center rounded-full bg-surface-sunken text-ink disabled:opacity-30';
  const take = () => { if (rentOut({ rentalId: r.id, contactId: who, start: span.start, end: span.end, extras, online, paid: pays })) onDone?.(); };
  return (
    <Sheet><PhotoArt words={`${r.name} ${r.category}`} color={s.account.color} height={76} /><p className="mt-3 text-[24px] font-semibold leading-8">{r.name}</p><p className="text-lg text-ink-muted">{priceWords(r)}</p>
      {mine ? <p className="my-4 rounded-2xl bg-good-soft px-4 py-3 text-lg leading-7 text-good">{whenRent(r, mine)}</p> : <>
        <div className="mt-4"><Picks of={free.map((q, i) => [String(i), new Date(q.start).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }).replace(',', '')] as const)} now={String(at)} put={(v) => setAt(Number(v))} /></div>
        <div className="mt-4 flex items-center justify-between"><button type="button" aria-label="Shorter" disabled={long <= r.least} onClick={() => setLong(long - 1)} className={round}><Minus size={26} /></button><p className="text-center"><b className="block text-[30px] font-semibold leading-9 tabular-nums">{howLong(r, long)}</b><span className="text-base text-ink-muted">{r.per === 'hour' ? `${wd(span.start)}, ${hour(span.start)} to ${hour(span.end)}` : `back on ${wd(span.end)}`}</span></p><button type="button" aria-label="Longer" disabled={long >= (r.per === 'hour' ? 8 : 30)} onClick={() => setLong(long + 1)} className={round}><Plus size={26} /></button></div>
        <div className="mt-2">{extrasOf(s, r).slice(0, 2).map((e) => <Row key={e.id} id={e.id} head={e.name} sub={`${usd(e.price)}${e.per === 'hour' ? ' an hour' : ''}`} on={extras.includes(e.id)} run={() => setExtras(extras.includes(e.id) ? extras.filter((q) => q !== e.id) : [...extras, e.id])} right={<Dot on={extras.includes(e.id)} />} />)}</div></>}
      <div className="mt-4"><Go tour="rent.take" done={mine && 'It’s yours, nobody else gets it'} run={take}><CalendarCheck size={22} />{pays ? 'Pay' : 'Take it for'} {usd(sum.total)}</Go></div></Sheet>
  );
}
/** Who has what. One press, and it's back. */
export function OutBig() {
  const s = useStore(), [ids] = useState(() => { const l = useStore.getState().rented.filter((x) => x.status === 'out' || x.status === 'booked').sort((a, b) => (a.status === 'out' ? 0 : 1) - (b.status === 'out' ? 0 : 1) || a.start.localeCompare(b.start)); return l.slice(0, 4).map((x) => x.id); }), l = ids.map((id) => s.rented.find((x) => x.id === id)).filter((x) => !!x);
  if (!l.length) return <p className="p-10 text-center text-lg text-ink-muted">Everything is here. Nothing is out.</p>;
  return <Sheet>{l.map((x) => { const r = s.rentals.find((q) => q.id === x.rentalId), c = s.contacts.find((q) => q.id === x.contactId), out = x.status === 'out'; return <div key={x.id} data-id={x.id} className="flex min-h-[76px] items-center gap-3 border-b border-line py-2.5 last:border-0"><span className="min-w-0 flex-1"><b className="block truncate text-lg font-semibold leading-6">{r?.name}</b><span className="block truncate text-base text-ink-muted">{c ? fullName(c) : ''}</span><span className={cx('block truncate text-base', out ? 'text-warn' : 'text-ink-muted')}>{x.status === 'back' ? 'It’s back' : out ? `Out, back on ${wd(+new Date(x.end))}` : r && whenRent(r, x)}</span></span><button type="button" disabled={x.status === 'back' || x.status === 'cancelled'} onClick={() => setRented(x.id, out ? 'back' : 'out')} className={cx('h-12 shrink-0 rounded-full px-4 text-base font-semibold', x.status === 'back' ? 'bg-good-soft text-good' : out ? 'bg-ink text-white' : 'bg-surface-sunken text-ink')}>{x.status === 'back' ? 'Back' : out ? 'It’s back' : 'Hand it out'}</button></div>; })}</Sheet>;
}
/** His other calendar: one press, and what stands there closes the hours here. */
export function LinkBig({ w }: { w: LinkWith }) {
  const s = useStore(), me = s.users.find((u) => u.isCurrentUser) ?? s.users[0], l = s.calendarLinks.find((x) => x.with === w && x.userId === me.id), k = LINKS[w], shut = l?.on && l.busy ? broughtBy(l.id) : [], on = !!l?.on;
  const flip = () => { if (!l) linkUp(w, me.id, `${me.name.split(' ')[0].toLowerCase()}@${s.account.website.replace(/^https?:\/\//, '').split('/')[0]}`); else setLink(l.id, { on: !l.on, ...(!l.on && !k.video ? { busy: true } : {}) }); };
  return <Sheet><p className="flex items-center gap-3.5"><LinkMark w={w} size={54} /><span className="min-w-0"><b className="block text-[24px] font-semibold leading-8">{k.name}</b><span className="block truncate text-base text-ink-muted">{on ? me.name : 'Not connected'}</span></span></p>
    {on && !k.video && <div className="mt-4">{shut.length ? shut.slice(0, 3).map((a) => <p key={a.id} className="animate-in flex min-h-[58px] items-center gap-3 border-b border-line text-lg last:border-0"><span className="h-9 w-1.5 rounded-full bg-ink-subtle" /><span className="flex-1">{wd(+new Date(a.startTime))}, {hour(+new Date(a.startTime))}</span><span className="text-base text-ink-muted">closed</span></p>) : <p className="text-lg text-ink-muted">Both calendars know about each other.</p>}</div>}
    {on && k.video && <p className="mt-4 rounded-2xl bg-surface-sunken px-4 py-3 text-lg leading-7">Every talk by video gets a link of its own, in the text and in the email.</p>}
    <div className="mt-5">{on ? <button type="button" onClick={flip} className="h-14 w-full rounded-xl bg-surface-sunken text-lg font-semibold text-ink">Switch it off</button> : <Go tour="link.connect" run={flip}>Connect it</Go>}</div></Sheet>;
}
/** Summer hours, winter hours: a press, and every calendar goes by them. */
export function PlanBig({ id }: { id?: ID }) {
  const s = useStore(), l = s.plans.slice(0, 3), all = s.calendars.map((c) => c.id), now = l.find((p) => p.calendarIds.length && p.calendarIds.length >= all.length / 2);
  void id; const put = (p?: ID) => { if (p) planFor(p, all); else l.forEach((x) => x.calendarIds.length && planFor(x.id, [])); };
  return <Sheet><Row head="The usual hours" sub={openLine(s.account.hours)} on={!now} run={() => put()} right={<Dot on={!now} />} />{l.map((p) => <Row key={p.id} id={p.id} head={p.name} sub={openLine(p.hours)} on={now?.id === p.id} run={() => put(p.id)} right={<Dot on={now?.id === p.id} />} />)}{now && <p key={now.id} className="animate-in mt-4 rounded-2xl bg-good-soft px-4 py-3 text-lg leading-7 text-good">{all.length === 1 ? 'Your calendar offers' : `All ${all.length} calendars offer`} only these hours now.</p>}</Sheet>;
}
export const rentalFor = (l: Rental[], w: string): Rental | undefined => { const q = w.toLowerCase().replace(/\b(the|a|an|our|my)\b/g, '').trim(), on = l.filter((r) => r.on); return (q && (on.find((r) => r.name.toLowerCase().includes(q)) ?? on.find((r) => q.split(/\s+/).some((x) => x.length > 3 && r.name.toLowerCase().includes(x))))) || on[0]; };
