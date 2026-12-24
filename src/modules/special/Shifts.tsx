/** Staffing, home care: every order with a round spot for each person asked for, and beside it who fits. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { CalendarClock, Mail, MessageSquare, Phone, UserPlus, X } from 'lucide-react';
import { Mine } from '@/parts/Own';
import { callOut } from '@/people';
import { useGo } from '@/components/shell/useGo';
import { Avatar } from '@/components/ui/primitives';
import type { Clash } from '@/data/industries';
import { rowsOf, type Part, type Row } from '@/data/industries/kit';
import { whoFits } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { asksFor, askWhoCan, dayWord, notComing, notNow, stayHome, putOn, sendNames, without } from './acts';
import { press, pressMain, Spot, useSay } from './bits';
import { Columns } from './Columns';
import { keepOpen, keptOpen } from './kept';
import { useShown } from './shown';
import { useAsked, Talk } from './Talk';

const STATE = { Yes: 'yes', Came: 'yes', Asked: 'asked' } as Record<string, 'yes' | 'asked' | 'no'>;
export function Shifts({ uses, clashes, below }: { uses: Record<string, string>; clashes: Clash[]; below?: Part[] }) {
  const lists = useStore((s) => s.lists), contacts = useStore((s) => s.contacts), focus = useStore((s) => s.focus);
  const d = useMemo(() => rowsOf(useStore.getState()), [lists, contacts]); // eslint-disable-line react-hooks/exhaustive-deps
  const orders = d.rows(uses.orders).filter((o) => d.day(o.Day) >= 0).sort((a, b) => d.day(a.Day) - d.day(b.Day) || clock(a.From) - clock(b.From)), seats = d.rows(uses.seats);
  // the order that's open stays open when what was red on it is settled
  const was = useRef<string | undefined>(keptOpen());
  const [picked, setPicked] = useState<string>(), fromOutside = focus?.kind === 'row' ? orders.find((o) => o.id === focus.id)?.Order : undefined, held = orders.some((o) => String(o.Order) === was.current) ? was.current : undefined, no = String(picked ?? fromOutside ?? held ?? orders.find((o) => clashes.some((c) => c.records.some((r) => r.id === o.id)))?.Order ?? orders[0]?.Order ?? ''), open = orders.find((o) => String(o.Order) === no); was.current = no; keepOpen(no);
  const lit = useShown((q) => q.n); useEffect(() => { const f = orders.find((o) => o.id === useShown.getState().ids[0]); if (f) setPicked(String(f.Order)); }, [lit]); // eslint-disable-line react-hooks/exhaustive-deps
  const days = Array.from(new Set(orders.map((o) => d.day(o.Day)))), bad = (o: Row, who: unknown) => clashes.some((c) => c.records.some((r) => r.id === o.id) && c.records.some((r) => r.id === who));
  return (
    <Columns below={below} side={open && <Beside key={no} o={open} d={d} seats={seats.filter((s) => String(s.Order) === no)} uses={uses} bad={(id) => bad(open, id)} close={() => setPicked(undefined)} />}>
        {days.map((day) => (
          <section key={day}>
            <h2 className="mb-2 flex items-baseline gap-2 text-sm font-semibold text-ink"><span>{cap(dayWord(orders.find((o) => d.day(o.Day) === day)!.Day))}</span><span className="text-13 font-normal text-ink-subtle">{places(orders.filter((o) => d.day(o.Day) === day))}</span></h2>
            <div className="space-y-2">
              {orders.filter((o) => d.day(o.Day) === day).map((o) => {
                const there = seats.filter((s) => String(s.Order) === String(o.Order) && s.Said !== 'No' && s.Said !== "Didn't come").sort((a, b) => (STATE[String(a.Said)] === 'yes' ? 0 : 1) - (STATE[String(b.Said)] === 'yes' ? 0 : 1)), left = Math.max(0, Number(o['Asks for']) - there.length), full = Number(o.Has) >= Number(o['Asks for']);
                return (
                  <article key={o.id} data-id={o.id} data-tour={`special.order.${o.Order}`} onClick={() => setPicked(String(o.Order))} className={cx('flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-3 rounded-xl xl:gap-x-5 border bg-surface px-4 py-3 shadow-xs', no === String(o.Order) ? 'border-brand ring-1 ring-brand' : 'border-line hover:border-line-strong')}>
                    <div className="w-[84px] shrink-0 xl:w-[92px]"><p className="text-sm font-semibold tabular-nums text-ink">{String(o.From)}</p><p className="text-xs tabular-nums text-ink-gray">to {String(o.To)}</p></div>
                    <div className="min-w-[130px] flex-1 basis-32"><p className="line-clamp-2 text-sm font-semibold leading-5 text-ink">{String(o.Client)}</p><p className="line-clamp-2 text-13 text-ink-gray">{String(o.Job)}{o['Everybody needs'] !== 'Nothing' ? ', needs the card' : ''}</p>{Number(o['Wants now']) > 0 && <p className="mt-1 inline-block animate-in rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand-link">{d.first(o['Who asked'])} asks for {String(o['Wants now'])}</p>}</div>
                    <div className="flex min-w-0 flex-[2] basis-60 flex-wrap gap-x-1 gap-y-2">
                      {there.map((s) => <Spot key={s.id} id={s.id} name={d.name(s.Worker)} state={STATE[String(s.Said)] ?? 'no'} bad={bad(o, s.Worker)} />)}
                      {Array.from({ length: left }, (_, i) => <span key={i} className="animate-in"><Spot state="open" /></span>)}
                    </div>
                    <span className={cx('shrink-0 rounded-full px-2.5 py-1 text-xs font-semibold tabular-nums', Number(o.Has) > Number(o['Asks for']) ? 'bg-warn-soft text-warn' : full ? 'bg-good-soft text-good' : Number(o.Has) ? 'bg-warn-soft text-warn' : 'bg-bad-soft text-bad')}>{String(o.Has)} of {String(o['Asks for'])}</span>
                  </article>
                );
              })}
            </div>
          </section>))}
    </Columns>
  );
}
function Beside({ o, d, seats, uses, bad, close }: { o: Row; d: ReturnType<typeof rowsOf>; seats: Row[]; uses: Record<string, string>; bad: (id: unknown) => boolean; close: () => void }) {
  const go = useGo(), toast = useSay(), [sure, setSure] = useState(false), short = without(String(o.Order)), no = String(o.Order), today = d.day(o.Day) <= 0, on = seats.filter((s) => STATE[String(s.Said)] === 'yes'), fits = whoFits(no).filter((f) => !seats.some((s) => s.Worker === f.contactId && s.Said === 'Asked')), asked = seats.filter((s) => s.Said === 'Asked'), cards = d.rows(uses.cards), full = Number(o.Has) >= Number(o['Asks for']), running = !full && asked.length >= 4, live = useAsked(asked[0] && String(asked[0].Worker));
  return (
    <aside data-tour="special.beside" data-talk={o.id} className="w-full rounded-xl border border-line bg-surface shadow-xs">
      <header className="flex items-start gap-2 border-b border-line px-4 py-3">
        <div className="min-w-0 flex-1"><h3 className="truncate text-base font-semibold text-ink">{String(o.Client)}</h3><p className="text-13 text-ink-gray">Order {no}, {dayWord(o.Day)}, {String(o.From)} to {String(o.To)}</p>{o['Good to know'] && <p className="mt-1 text-13 text-ink-muted">{String(o['Good to know'])}</p>}</div>
        <button type="button" aria-label="Close" onClick={close} className="rounded-md p-1 text-ink-gray hover:bg-surface-sunken lg:hidden"><X className="h-4 w-4" /></button>
      </header>
      {Number(o['Wants now']) > 0 && <div data-tour="special.wants" className="animate-in border-b border-line bg-brand-soft px-4 py-3 text-sm text-ink">
        <p className="font-semibold">{d.first(o['Who asked'])} asks for {String(o['Wants now'])}, not {String(o['Asks for'])}</p>
        <div className="mt-2 flex flex-wrap gap-2"><button type="button" data-press="yes" className={cx(pressMain, 'h-9')} onClick={() => { asksFor(no, Number(o['Wants now'])); toast(`${d.first(o['Who asked'])} knows it's written down`); }}>Yes, {String(o['Wants now'])}</button><button type="button" className={cx(press, 'h-9')} onClick={() => notNow(no)}>Not now</button></div>
      </div>}
      {on.length > Number(o['Asks for']) && <div data-tour="special.over" className="animate-in border-b border-line bg-warn-soft px-4 py-3 text-sm text-ink">
        <p className="font-semibold">{on.length - Number(o['Asks for']) === 1 ? 'One too many now. Who stays home?' : `${['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six'][on.length - Number(o['Asks for'])] ?? on.length - Number(o['Asks for'])} too many now. Who stays home?`}</p>
        <div className="mt-2 flex flex-wrap gap-2">{[...on].sort((a, b) => Number(bad(b.Worker)) - Number(bad(a.Worker))).map((s) => <button key={s.id} type="button" className={cx(press, 'h-9')} onClick={() => { stayHome(no, String(s.Worker)); toast(`${d.first(s.Worker)} knows it, with a kind word`); }}>{d.first(s.Worker)}</button>)}</div>
      </div>}
      <div className="flex flex-wrap gap-2 border-b border-line px-4 py-3">
        <button type="button" data-tour="special.ask" disabled={full || !fits.length || running} className={full || running ? press : pressMain} onClick={() => { const n = askWhoCan(no); toast(`${n} asked at once`); }}><MessageSquare className="h-4 w-4" />{running ? `${asked.length} are asked` : 'Ask who can'}</button>
        <button type="button" data-tour="special.names" className={press} disabled={!on.length} onClick={() => { if (short.length && !sure) { setSure(true); return; } sendNames(no); toast(`The names are with ${d.first(o['Who asked'])}`); }}><Mail className="h-4 w-4" />Send the names</button>
        {sure && short.length > 0 && <div role="alert" data-tour="special.short" className="w-full rounded-lg bg-bad-soft px-3 py-2.5 text-sm text-ink">
          <p className="font-medium">{short.map((x) => x.words).join(', ')}, and the order is {dayWord(o.Day)}.</p>
          <div className="mt-2 flex flex-wrap gap-2"><button type="button" className={cx(pressMain, 'h-8 px-2.5 text-xs')} onClick={() => { short.forEach((x) => useStore.getState().write(x.id, `Hi ${d.first(x.id)}, your ${x.card} has to be good on ${dayWord(o.Day)} for ${o.Client}. Do you have the new one? Send us a picture.`)); setSure(false); toast(`${short.map((x) => d.first(x.id)).join(', ')} got a text, the names wait`); }}>Ask {d.first(short[0].id)} first</button><button type="button" className={cx(press, 'h-8 px-2.5 text-xs')} onClick={() => { sendNames(no); setSure(false); toast(`The names are with ${d.first(o['Who asked'])}, with a line about the card`); }}>Send, and say it</button></div>
        </div>}
        <Talk place={o.id} open className="empty:hidden" />
      </div>
      <h4 className="px-4 pb-1 pt-3 text-13 font-semibold text-ink-gray">On it</h4>
      <ul className="px-2">
        {on.map((s) => { const card = cards.find((c) => c.Worker === s.Worker && c.Card === o['Everybody needs']), wrong = bad(s.Worker); return (
          <li key={s.id} className={cx('group flex items-center gap-3 rounded-lg px-2 py-2', wrong && 'bg-bad-soft')}>
            <Avatar name={d.name(s.Worker)} size="sm" />
            <button type="button" className="min-w-0 flex-1 text-left" onClick={() => go('/contacts', ['contact', String(s.Worker)])}><span className="block truncate text-sm font-medium text-ink">{d.name(s.Worker)}</span><span className={cx('line-clamp-2 text-xs', wrong ? 'text-bad' : 'text-ink-gray')}>{card ? `Card until ${d.say(card.Ends).split(', ')[1]}` : String(s['Gets there'])}{card && s['Gets there'] ? `, ${low(s['Gets there'])}` : ''}</span></button>
            <button type="button" aria-label={`Call ${d.first(s.Worker)}`} className="rounded-md p-2 text-ink-gray hover:bg-surface-sunken" onClick={() => void callOut(String(s.Worker), { about: `${dayWord(o.Day)}, ${o.From}, ${o.Client}` })}><Phone className="h-4 w-4" /></button>
            <button type="button" className="rounded-md px-2 py-1.5 text-xs font-semibold text-ink-gray hover:bg-bad-soft hover:text-bad" onClick={() => notComing(no, String(s.Worker))}>{today ? "Didn't come" : "Can't come"}</button>
          </li>); })}
        {!on.length && <li className="px-2 py-2 text-13 text-ink-subtle">Nobody yet.</li>}
      </ul>
      {asked.length > 0 && !live && <><h4 className="px-4 pb-1 pt-3 text-13 font-semibold text-ink-gray">Asked, no answer yet</h4><ul className="px-2">{asked.map((s) => <li key={s.id} className="flex items-center gap-3 px-2 py-2"><Avatar name={d.name(s.Worker)} size="sm" /><span className="min-w-0 flex-1 truncate text-sm text-ink">{d.name(s.Worker)}</span><button type="button" className="text-xs font-semibold text-brand-link" onClick={() => putOn(no, String(s.Worker))}>He said yes</button></li>)}</ul></>}
      <Mine id={o.id} className="px-4 pt-3" />
      <h4 className="flex items-center gap-2 px-4 pb-1 pt-3 text-13 font-semibold text-ink-gray"><CalendarClock className="h-4 w-4" />Fits, and free that day</h4>
      <ul className="max-h-[420px] overflow-y-auto px-2 pb-3">
        {fits.map((f) => (
          <li key={f.contactId} data-id={`fits_${f.contactId}`} className="flex items-center gap-3 rounded-lg px-2 py-2 hover:bg-surface-sunken">
            <Avatar name={f.name} size="sm" /><span className="min-w-0 flex-1"><span className="block truncate text-sm font-medium text-ink">{f.name}</span><span className={cx('line-clamp-2 text-xs', f.but ? 'text-warn' : 'text-ink-gray')}>{f.but ?? f.why.slice(1).join(', ')}</span></span>
            <button type="button" aria-label={`Put ${f.name} on`} disabled={full} className={cx(press, 'h-8 px-2.5 text-xs')} onClick={() => { putOn(no, f.contactId); toast(`${f.name.split(' ')[0]} is on, the text went out`); }}><UserPlus className="h-3.5 w-3.5" />Put on</button>
          </li>))}
        {!fits.length && <li className="px-2 py-2 text-13 text-ink-subtle">Nobody else has what this needs and is free.</li>}
      </ul>
    </aside>
  );
}
const cap = (s: string) => s[0].toUpperCase() + s.slice(1), low = (s: unknown) => String(s).toLowerCase();
const places = (l: Row[]) => { const asks = l.reduce((t, o) => t + Number(o['Asks for']), 0), has = l.reduce((t, o) => t + Math.min(Number(o.Has), Number(o['Asks for'])), 0); /* one too many here doesn't fill a place there */ return asks > has ? `${has} of ${asks} people, ${asks - has} open` : `${asks} people, all set`; };
const clock = (v: unknown) => { const m = String(v).match(/(\d+):(\d+) (A|P)M/); return m ? (Number(m[1]) % 12) * 60 + Number(m[2]) + (m[3] === 'P' ? 720 : 0) : 0; };
