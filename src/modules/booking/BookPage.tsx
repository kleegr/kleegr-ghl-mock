/**
 * The page where a customer picks his own time. `/book` has the services and the calendars that stand on it,
 * `/book/first-talk` is one calendar alone. Only what's really open is offered; what he picks stands on the
 * calendar or the field schedule the same second, and a deposit is paid right here.
 */
import { Fragment, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, CalendarCheck, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, CreditCard, Lock, MapPin, Monitor, Send, Smartphone, Users } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { and, dueNow, kindOf, minutesOf, pageOf, teamOf, type Due } from '@/store/calendars';
import { rulesOf, type Asked } from '@/store/fieldRules';
import { minuteOf, startOfDay } from '@/data/hours';
import { useGo } from '@/components/shell/useGo';
import { usePagePath, useShell } from '@/components/shell/useShell';
import { CARD } from '@/modules/payments/components/CustomerPhone';
import { taxNow, taxWords } from '@/store/commerce';
import { usePref } from '@/modules/settings/usePref';
import { guest, useLive } from '@/people';
import { usePhonesOff } from '@/people/phones';
import { useFreshPage } from '@/people/fresh';
import { cx, fullName } from '@/utils';
import { onColor, usd } from '../office/kit';
import { useRules } from '../calendars/more';
import { sendBooking, whenWords, type Sent } from './send';
import { Picture } from '../field/Pictures';
import { calendarAt, named, offers, offerWords, outsideOf, sized, thingsOn, time, titleOf, type Offer, type Thing } from './times';

const long = (m: number) => (m >= 90 ? `${Math.round(m / 30) / 2} hours` : m === 60 ? '1 hour' : `${m} minutes`);
const clock = (m: number) => new Date(2026, 0, 5, 0, m).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' }).replace(':00', '');
/** "Sunday to Thursday 9 AM to 6 PM, Friday until 1 PM" */
function openWords(h: ([number, number] | null)[]): string { const D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], same = (a: number, b: number) => JSON.stringify(h[a]) === JSON.stringify(h[b]), out: string[] = []; for (let i = 0; i < 7;) { let j = i; while (j < 6 && same(i, j + 1)) j++; const x = h[i]; if (x) out.push(`${D[i]}${j > i ? ` to ${D[j]}` : ''} ${i && out.length && x[0] === h[i - 1]?.[0] ? '' : `${clock(x[0])} `}${i && out.length && x[0] === h[i - 1]?.[0] ? 'until' : 'to'} ${clock(x[1])}`); i = j + 1; } return out.join(', '); }
const sameOffer = (a: Offer, b?: Offer | null) => !!b && a.start === b.start && a.from === b.from;

export function BookPage() {
  const { slug } = useParams(); return <Page key={slug ?? ''} slug={slug} />;
}
/** The same page, one question at a time and as big as it goes: for the piece on the empty screen (pieces.tsx). */
export const BookSteps = ({ what }: { what?: string }) => <Page one what={what} />;

function Page({ slug, one, what: said }: { slug?: string; one?: boolean; what?: string }) {
  const off = usePhonesOff(); useFreshPage(!one);
  const go = useGo(), [params] = useSearchParams(), from = params.get('from'), tiny = useShell((s) => s.tiny), state = useStore(), a = state.account, r = rulesOf(state), mine = useLive((s) => s.mine), me = state.contacts.find((c) => c.id === mine);
  const alone = calendarAt(state, slug), direct = params.get('service'), things = thingsOn(state, alone, direct), only = alone && kindOf(alone) !== 'service' ? things[0] : undefined;
  const [what, setWhat] = useState<ID | null>(() => { const w = one && said?.trim().toLowerCase(); return (w && things.find((x) => x.name.toLowerCase().includes(w) || w.includes(x.name.toLowerCase()))?.id) || things.find((x) => named(x, direct))?.id || null; }), [size, setSize] = useState<ID>(), [day, setDay] = useState<number | null>(null), [slot, setSlot] = useState<Offer | null>(null), [person, setPerson] = useState<ID>(''), [name, setName] = useState(me?.firstName ?? ''), [says, setSays] = useState<Record<ID, string>>({}), [paying, setPaying] = useState(false), [gone, setGone] = useState(false), [done, setDone] = useState<Sent | null>(null), [phone, setPhone] = useState(params.get('on') === 'phone'), [n, setN] = useState(0);
  const base = only ?? things.find((x) => x.id === what), t = base && sized(base, size), away = !!t && !t.calendar && outsideOf(state, says.q_address), no = away && r.outside === 'block', on = onColor(a.color), small = phone || tiny, dates = r.pick === 'date' && !t?.own, klass = !!t?.calendar && kindOf(t.calendar) === 'class', workers = t?.calendar && kindOf(t.calendar) === 'service' ? teamOf(state, t.calendar, t.service?.id) : [];
  usePagePath('Booking page'); const sunday = useRules((x) => x.start); useRules((x) => x.clock);
  const [picks] = usePref('svc.pick', true), [every] = usePref('svc.step', 'Every 30 minutes'), gap = /15/.test(every) ? 15 : /hour/.test(every) ? 60 : 30;
  const free = useMemo(() => { const l = t ? offers(t, person || undefined) : [], on = t?.own || gap < 60 ? l : l.filter((x) => minuteOf(x.start) % gap === 0); return on.length ? on : l; }, [gap, t?.id, t?.minutes, t?.calendar, person, state.appointments, state.visits, state.users, state.calendars, state.fieldRules]); // eslint-disable-line react-hooks/exhaustive-deps
  // somebody else took it while he was typing
  useEffect(() => { if (slot && !done && !free.some((x) => sameOffer(x, slot) && x.left !== 0)) { setSlot(null); setPaying(false); setGone(true); } }, [free]); // eslint-disable-line react-hooks/exhaustive-deps

  const full = !!t && !free.some((x) => x.left !== 0), request = !t?.own && (r.how === 'request' || (full && r.askWhenFull) || away), stuck = full && !request, asks = r.form.filter((f) => f.on && f.label.trim() && (f.id !== 'q_address' || (t && !t.calendar) || request)), missing = no || !name.trim() || asks.some((f) => f.must && !says[f.id]?.trim()), last = full ? request : !!slot;
  const due = t?.calendar && !request && !t.look ? dueNow(state, t.calendar, t.service?.id) : undefined;
  const days = new Set(free.map((x) => startOfDay(x.start))), first = new Date(); first.setDate(1); first.setMonth(first.getMonth() + n); first.setHours(0, 0, 0, 0); const start = new Date(first); const before = (first.getDay() - sunday + 7) % 7; start.setDate(1 - before); const weeks = Math.ceil((before + new Date(first.getFullYear(), first.getMonth() + 1, 0).getDate()) / 7), more = free.some((x) => x.start >= +new Date(first.getFullYear(), first.getMonth() + 1, 1));
  const send = (paid = false) => {
    if (!t || missing || (!slot && !request)) return; if (due && !paid) return setPaying(true);
    const c = me && me.firstName.toLowerCase() === name.trim().toLowerCase() ? me : guest(name), sent = sendBooking({ contact: c, thing: t, offer: slot ?? undefined, userId: person || undefined, request, paid, answers: asks.map((f) => ({ id: f.id, label: f.label, value: says[f.id] ?? '' })) });
    if (sent) setDone(sent); else { setSlot(null); setGone(true); } setPaying(false);
  };
  const clear = () => { setDay(null); setSlot(null); setPaying(false); setGone(false); }, pick = (x: Offer | null) => { setSlot(x); setGone(false); };
  const pickDay = (d: number) => { setDay(d); pick(dates ? free.find((x) => startOfDay(x.start) === d) ?? null : null); }, again = () => { setDone(null); setWhat(null); setPerson(''); setSays({}); clear(); };
  const cats = [...new Set(things.map((x) => x.service?.category ?? ''))]; let k = 0; const step = (label: string, on_ = true) => <p className="mb-3 flex items-center gap-2.5 text-[15px] font-semibold text-ink"><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full text-xs font-bold" style={on_ ? { background: a.color, color: on } : { background: '#f2f4f7', color: '#667085' }}>{++k}</span>{label}</p>;
  const later = r.pay.part === 'deposit' && t?.service ? Math.round(t.service.price * r.pay.percent) / 100 : t?.service?.price ?? 0, pays = !due && !!t?.service?.price && (!t.own || t.look) && !request && (t.look ? 'Nothing to pay now. We come and look, and you get the price in writing.' : r.pay.how === 'online' ? `You get a link to pay ${r.pay.part === 'deposit' ? `the deposit, ${usd(later)}` : usd(later)}, right after this.` : r.pay.how === 'file' ? 'A card is kept with your booking. Nothing is charged now.' : 'You pay when the work is done.');
  const talk = done && state.conversations.find((v) => v.contactId === done.contactId && !v.group), bill = done?.invoice?.id ?? done?.paid?.invoiceId, at = done && (done.kind === 'visit' ? state.visits.find((v) => v.id === done.id)?.start : undefined), iso = at ? new Date(+new Date(at) - new Date(at).getTimezoneOffset() * 60_000).toISOString().slice(0, 10) : '';
  const links: [string, string, string, ID][] = !done ? [] : [...(done.kind === 'visit' ? [['Schedule', '/field-services/schedule', 'visit', done.id], ['Calendar', '/calendars', 'day', iso], ['Job', '/field-services/jobs', 'job', done.jobId!]] : done.kind === 'request' ? [['Request', '/field-services/requests', 'request', done.id]] : [['Calendar', '/calendars', 'appointment', done.id]]) as [string, string, string, ID][], ...(bill ? [['Invoice', '/payments?tab=invoices', 'invoice', bill] as [string, string, string, ID]] : []), ...(talk ? [['Conversation', '/conversations', 'conversation', talk.id] as [string, string, string, ID]] : []), ['Contact', '/contacts', 'contact', done.contactId]];
  const back = from === 'field' ? () => go('/field-services/settings') : () => go('/calendars?tab=settings');
  const about: [ReactNode, ReactNode][] = alone && !alone.off ? [...(kindOf(alone) === 'service' ? [] : [[<Clock size={15} key="c" />, long(minutesOf(alone))] as [ReactNode, ReactNode]]), ...(kindOf(alone) === 'service' || kindOf(alone) === 'turn' ? [] : [[<Users size={15} key="u" />, `With ${and(teamOf(state, alone).map((u) => u.name))}`] as [ReactNode, ReactNode]]), ...(due && only ? [[<CreditCard size={15} key="p" />, due.part === 'deposit' ? `${due.price ? `${usd(due.price)}. ` : ''}${usd(due.now)} deposit to book` : usd(due.price)] as [ReactNode, ReactNode]] : [])] : [];

  if (one) {
    const long_ = klass || (dates && !!slot), at_ = !t ? 'what' : paying ? 'pay' : !full && !day ? 'day' : !full && !slot && !klass ? 'time' : 'you', back_ = () => (paying ? setPaying(false) : at_ === 'you' && slot && !long_ ? pick(null) : at_ !== 'day' && day ? clear() : (setWhat(null), clear())), title = at_ === 'what' ? 'What is it about?' : at_ === 'day' ? 'Which day?' : at_ === 'time' ? new Date(day!).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }) : at_ === 'pay' ? 'The deposit' : slot ? whenWords(slot, t!.own).replace(/^./, (x) => x.toUpperCase()) : 'Ask for a time';
    const next = ok(free, n);
    return (
      <div className="bg-white text-ink" data-tour="book.page" data-id={`book_${done ? 'done' : at_}`}>
        <p className="flex h-14 items-center gap-3 px-4 text-lg font-semibold" style={{ background: a.color, color: on }}>{!done && at_ !== 'what' && <button type="button" aria-label="Back" onClick={back_} className="-ml-1 grid h-10 w-9 place-items-center"><ChevronLeft size={26} /></button>}{done ? a.name : title}</p>
        {done && t ? <Thanks done={done} what={titleOf(t)} name={name.trim()} color={a.color} on={on} onAgain={again} />
          : <div className="animate-in p-4" key={at_}>
            {at_ === 'what' && <div className="space-y-2.5">{things.slice(0, 5).map((x) => <button key={x.id} type="button" data-id={x.id} onClick={() => { setWhat(x.id); setPerson(''); clear(); }} className="flex min-h-[58px] w-full items-center gap-3 rounded-xl border border-line-strong px-4 py-2 text-left"><span className="min-w-0 flex-1 text-lg font-medium leading-6">{x.name}</span><ChevronRight size={22} className="shrink-0 text-ink-gray" /></button>)}</div>}
            {gone && at_ !== 'pay' && <p role="status" className="mb-3 rounded-lg bg-warn-soft px-3.5 py-2.5 text-base text-warn" data-tour="book.gone">Somebody just took that time.</p>}
            {at_ === 'day' && (klass ? <Classes list={free.slice(0, 5)} slot={slot} color={a.color} on={on} onPick={(x) => { setDay(startOfDay(x.start)); pick(x); }} /> : <div className="grid grid-cols-3 gap-2.5">{next.map((d) => { const x = new Date(d); return <button key={d} type="button" data-id={`day_${x.getMonth() + 1}_${x.getDate()}`} onClick={() => pickDay(d)} className="flex h-[104px] flex-col items-center justify-center rounded-2xl" style={{ background: `${a.color}14` }}><span className="text-base text-ink-muted">{x.toLocaleDateString('en-US', { weekday: 'short' })}</span><b className="text-[34px] font-semibold leading-10">{x.getDate()}</b><span className="text-base text-ink-muted">{x.toLocaleDateString('en-US', { month: 'short' })}</span></button>; })}</div>)}
            {at_ === 'time' && <Hours list={free.filter((x) => startOfDay(x.start) === day)} color={a.color} onPick={pick} />}
            {at_ === 'pay' && due && slot && t && <Pay due={due} what={t.name} when={whenWords(slot, t.own)} who={name.trim()} color={a.color} on={on} onBack={() => setPaying(false)} onPaid={() => send(true)} />}
            {at_ === 'you' && t && <>{stuck ? <p className="py-6 text-lg">Call us and we&apos;ll find one: {a.phone}</p> : <><label className="block text-base font-medium text-ink-muted">Your first name<input data-tour="book.name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} autoComplete="off" className="mt-2 h-14 w-full rounded-xl border border-line-strong px-4 text-xl font-normal text-ink outline-none focus:ring-2 focus:ring-black/10" /></label>{asks.filter((f) => f.must).map((f) => <Question key={f.id} f={f} value={says[f.id] ?? ''} onChange={(v) => setSays((x) => ({ ...x, [f.id]: v }))} />)}
              <button type="button" data-tour="book.send" disabled={missing} onClick={() => send()} className="mt-4 flex h-14 w-full items-center justify-center gap-2.5 rounded-xl text-lg font-semibold disabled:opacity-40" style={{ background: a.color, color: on }}><CalendarCheck size={21} />{request ? 'Send request' : due ? `Book, ${usd(due.now)} now` : 'Book it'}</button></>}</>}
          </div>}
      </div>);
  }
  return (
    <div className="flex h-full flex-col bg-surface-behind" data-tour="book.page">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line bg-surface px-3"><button type="button" onClick={back} aria-label={from === 'field' ? 'Back to the settings' : 'Back to the calendars'} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><ArrowLeft size={17} /></button><div className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-full bg-surface-behind px-3.5 text-13 text-ink-muted"><Lock size={12} className="shrink-0" /><span className="truncate">{a.website}{alone ? pageOf(alone) : '/book'}</span></div><div className="flex rounded-md border border-line-strong p-0.5">{([[false, Monitor, 'Computer'], [true, Smartphone, 'Phone']] as const).map(([is, I, label]) => <button key={label} type="button" aria-label={label} aria-pressed={phone === is} onClick={() => setPhone(is)} className={cx('grid h-7 w-8 place-items-center rounded', phone === is ? 'bg-brand-soft text-brand-link' : 'text-ink-gray')}><I size={15} /></button>)}</div></div>
      {done && <div role="status" data-tour="book.came" className="animate-in flex shrink-0 flex-wrap items-center gap-2 border-b border-[#a6f4c5] bg-good-soft px-4 py-2 text-13 text-good"><b className="mr-1 font-semibold">{done.kind === 'visit' ? 'It stands on the schedule.' : done.kind === 'request' ? 'The request came in.' : 'It stands in the calendar.'}</b>{links.map(([l, path, kind, id]) => <button key={l} type="button" onClick={() => go(path, [kind, id])} className="inline-flex h-7 items-center rounded-full border border-[#a6f4c5] bg-surface px-3 font-medium">{l}</button>)}</div>}
      <div className="min-h-0 flex-1 overflow-y-auto p-4 sm:p-8">
        <div className={cx('mx-auto overflow-hidden rounded-2xl bg-white text-ink shadow-pop', small ? 'max-w-[400px]' : 'max-w-[920px]')}>
          <div className={cx('flex items-center gap-4', small ? 'px-5 py-5' : 'px-5 py-5 sm:px-8 sm:py-7')} style={{ background: `linear-gradient(135deg, ${a.color}, ${a.color}cc)`, color: on }}><span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-white/20 text-base font-bold">{a.logoText}</span><div className="min-w-0"><h1 className="text-xl font-semibold">{r.page.title.trim() || a.name}</h1><p className="flex flex-wrap gap-x-4 text-sm opacity-90">{r.page.line.trim() ? <span>{r.page.line}</span> : <><span className="flex items-center gap-1.5"><MapPin size={14} />{a.street}, {a.town}</span><span className="flex items-center gap-1.5"><Clock size={14} />{openWords(a.hours)}</span></>}</p></div></div>
          {done && t ? <Thanks done={done} what={titleOf(t)} name={name.trim()} color={a.color} on={on} onAgain={again} />
            : <div className={cx('grid gap-8', small ? 'p-5' : 'p-5 sm:p-8 md:grid-cols-2')}>
              <div>
                {alone && things.length > 0 && <div className="mb-6" data-tour="book.calendar"><p className="text-lg font-semibold">{alone.name}</p>{alone.about?.trim() && <p className="mt-1 whitespace-pre-line text-sm leading-6 text-ink-muted">{alone.about}</p>}<ul className="mt-3 space-y-1.5 text-sm text-ink-muted">{about.map(([icon, words], i) => <li key={i} className="flex items-center gap-2">{icon}<span>{words}</span></li>)}</ul></div>}
                {!only && things.length > 0 && <>{step('What is it about?')}<div className="space-y-2">{(cats.length > 1 ? cats.flatMap((c) => things.filter((x) => (x.service?.category ?? '') === c)) : things).map((x, i, l) => <Fragment key={x.id}>{cats.length > 1 && (x.service?.category ?? '') !== (i ? l[i - 1].service?.category ?? '' : null) && <p className="pt-1 text-13 font-semibold text-ink-muted">{x.service?.category ?? 'Appointments'}</p>}<button type="button" data-id={x.id} aria-pressed={t?.id === x.id} onClick={() => { setWhat(x.id); setSize(undefined); setPerson(''); clear(); }} style={t?.id === x.id ? { borderColor: a.color, background: `${a.color}12` } : undefined} className={cx('flex min-h-[52px] w-full items-center gap-3 rounded-xl border px-4 py-2.5 text-left', t?.id === x.id ? '' : 'border-line-strong hover:bg-surface-sunken')}>{x.service?.photo && <Picture id={x.service.photo} size={40} />}<span className="min-w-0 flex-1"><span className="block text-[15px] font-medium">{x.name}</span>{r.page.minutes && (x.service ? !!x.service.minutes : true) ? <span className="text-13 text-ink-gray">{x.look ? 'We come and look first, 1 hour' : long(x.service?.minutes || x.minutes)}{x.calendar && kindOf(x.calendar) === 'class' ? ', a class' : ''}</span> : null}</span>{r.page.prices && <Price x={x.id === t?.id ? t : x} />}</button>{x.id === t?.id && !x.look && !!x.service?.sizes?.length && <div className="flex flex-wrap gap-2 pb-1" data-tour="book.sizes">{x.service.sizes.map((z) => <button key={z.id} type="button" aria-pressed={t.size === z.id} onClick={() => { setSize(z.id); clear(); }} style={t.size === z.id ? { background: a.color, color: on, borderColor: a.color } : undefined} className={cx('h-10 rounded-full border px-4 text-sm font-medium', t.size === z.id ? '' : 'border-line-strong hover:bg-surface-sunken')}>{z.name}{r.page.prices ? `, ${usd(z.price)}` : ''}</button>)}</div>}</Fragment>)}</div></>}
                {!things.length && <p className="text-sm text-ink-gray" data-tour="book.closed">{alone ? `${alone.name} can't be booked online right now.` : 'Nothing can be booked online right now.'} Call us: {a.phone}</p>}
              </div>
              {things.length > 0 && <div className={cx(!t && 'pointer-events-none opacity-40')}>
                {paying && due && slot && t ? <Pay due={due} what={t.name} when={whenWords(slot, t.own)} who={name.trim()} color={a.color} on={on} onBack={() => setPaying(false)} onPaid={() => send(true)} /> : <>
                  {picks && workers.length > 1 && <div className="mb-6">{step('With whom?')}<div className="flex flex-wrap gap-2" data-tour="book.who">{[{ id: '', name: 'Anybody' }, ...workers].map((u) => <button key={u.id} type="button" aria-pressed={person === u.id} onClick={() => { setPerson(u.id); clear(); }} style={person === u.id ? { background: a.color, color: on, borderColor: a.color } : undefined} className={cx('h-10 rounded-full border px-4 text-sm font-medium', person === u.id ? '' : 'border-line-strong hover:bg-surface-sunken')}>{u.name}</button>)}</div></div>}
                  {full ? <div className="rounded-xl border border-line p-5" data-tour="book.full"><p className="text-[15px] font-semibold">{klass ? 'Every class is full right now.' : 'No times are open right now.'}</p><p className="mt-1 text-sm text-ink-muted">{stuck ? `Call us and we'll find one: ${a.phone}` : "Send us a request, and we'll find one for you."}</p></div>
                    : klass ? <>{step('Which day?')}<Classes list={free} slot={slot} color={a.color} on={on} onPick={(x) => { setDay(startOfDay(x.start)); pick(x); }} /></> : <>{step('Which day?', !!t)}
                      <div className="rounded-xl border border-line p-3"><p className="mb-2 flex items-center justify-between px-1 text-sm font-semibold"><button type="button" aria-label="Month before" disabled={n === 0} onClick={() => setN(n - 1)} className="grid h-8 w-8 place-items-center rounded-md hover:bg-surface-sunken disabled:opacity-30"><ChevronLeft size={17} /></button>{first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}<button type="button" aria-label="Next month" disabled={t ? !more : n > 1} onClick={() => setN(n + 1)} className="grid h-8 w-8 place-items-center rounded-md hover:bg-surface-sunken disabled:opacity-30"><ChevronRight size={17} /></button></p><div className="grid grid-cols-7 text-center text-[11px] text-ink-gray">{(sunday ? ['M', 'T', 'W', 'T', 'F', 'S', 'S'] : ['S', 'M', 'T', 'W', 'T', 'F', 'S']).map((d, i) => <span key={i} className="py-1">{d}</span>)}</div><div className="grid grid-cols-7 gap-1">{Array.from({ length: weeks * 7 }, (_, i) => { const d = new Date(start); d.setDate(start.getDate() + i); const ok = days.has(+d) && d.getMonth() === first.getMonth(), is = day === +d; return <button key={i} type="button" disabled={!ok} data-id={`day_${d.getMonth() + 1}_${d.getDate()}`} onClick={() => pickDay(+d)} style={is ? { background: a.color, color: on } : ok ? { background: `${a.color}14` } : undefined} className={cx('grid h-10 place-items-center rounded-lg text-sm', d.getMonth() !== first.getMonth() ? 'invisible' : ok ? 'font-semibold' : 'text-ink-subtle')}>{d.getDate()}</button>; })}</div></div></>}
                  {gone && <p role="status" className="mt-3 rounded-lg bg-warn-soft px-3.5 py-2.5 text-sm text-warn" data-tour="book.gone">Somebody just took that time. Please pick another one.</p>}
                  {day && !dates && !klass && <div className="mt-6">{step(`At what time, ${new Date(day).toLocaleDateString('en-US', { weekday: 'long' })}?`)}<Times list={free.filter((x) => startOfDay(x.start) === day)} slot={slot} color={a.color} on={on} onPick={pick} wide={r.pick === 'window' && !t?.own} /></div>}
                  {last && t && <div className="mt-6">{step(asks.length ? 'About you' : 'Your first name')}
                    <label className="block text-13 font-medium text-ink-muted">Your first name<input data-tour="book.name" value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && send()} autoComplete="off" className="mt-1.5 h-12 w-full rounded-lg border border-line-strong px-3.5 text-base font-normal text-ink outline-none focus:ring-2 focus:ring-black/10" /></label><p className="mt-1.5 text-xs text-ink-gray">{off ? 'No need for your own number.' : 'The text comes to the phone you see on this screen. No need for your own number.'}</p>
                    {asks.map((f) => <Question key={f.id} f={f} value={says[f.id] ?? ''} onChange={(v) => setSays((x) => ({ ...x, [f.id]: v }))} />)}
                    {away && <p role="status" className="mt-3 rounded-lg bg-warn-soft px-3.5 py-2.5 text-sm text-warn" data-tour="book.outside">{no ? `We don't go there. Call us, maybe we can help: ${a.phone}` : "That's outside of where we usually go. Send it as a request, and we'll write to you."}</p>}
                    {(due || pays) && <p className="mt-4 flex items-start gap-2 rounded-lg bg-surface-sunken px-3.5 py-2.5 text-sm text-ink-muted" data-tour="book.pay"><CreditCard size={16} className="mt-0.5 shrink-0" />{due ? `${due.part === 'deposit' ? `A deposit of ${usd(due.now)}` : usd(due.now)} is paid now, by card.${due.left ? ` The other ${usd(due.left)} when you come.` : ''}` : pays}</p>}
                    <button type="button" data-tour="book.send" disabled={missing} onClick={() => send()} className="mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-lg text-base font-semibold disabled:opacity-40" style={{ background: a.color, color: on }}>{request ? <><Send size={17} />Send request</> : due ? <><CreditCard size={18} />Continue to payment</> : <><CalendarCheck size={18} />Book {dates || klass ? whenWords(slot!, t.own) : offerWords(slot!)}</>}</button></div>}
                </>}
              </div>}
            </div>}
        </div>
        {done && <p className="mt-4 text-center text-13 text-ink-gray">{fullName(state.contacts.find((c) => c.id === done.contactId) ?? { firstName: name, lastName: '' })} is in the system, with the {done.kind}.</p>}
      </div>
    </div>
  );
}

/** The next six days that have a free hour, and the free hours of one, never more than nine. */
const ok = (free: Offer[], from: number) => [...new Set(free.filter((x) => x.left !== 0).map((x) => startOfDay(x.start)))].sort((p, q) => p - q).slice(from * 6, from * 6 + 6);
function Hours({ list, color, onPick }: { list: Offer[]; color: string; onPick: (x: Offer) => void }) {
  const l = list.filter((x) => x.left !== 0), wide = l.some((x) => offerWords(x).length > 9), many = wide ? 5 : 9, step = Math.max(1, l.length / many), shown = l.length <= many ? l : Array.from({ length: many }, (_, i) => l[Math.floor(i * step)]);
  return <div className={cx('grid gap-2.5', wide ? 'grid-cols-1' : 'grid-cols-3')}>{shown.map((x) => <button key={`${x.start}${x.from ?? ''}`} type="button" data-tour="book.time" onClick={() => onPick(x)} className="h-[62px] rounded-2xl text-lg font-semibold" style={{ background: `${color}14` }}>{offerWords(x)}</button>)}</div>;
}
/** The price of a service, or what a calendar asks for. */
function Price({ x }: { x: Thing }) {
  const s = useStore(), due = x.service ? undefined : dueNow(s, x.calendar); if (!x.service && !due) return null;
  return <span className="text-sm font-semibold">{x.service ? (x.look ? `From ${usd(x.service.price)}` : x.service.price ? usd(x.service.price) : 'No charge') : due!.price ? usd(due!.price) : `${usd(due!.now)} deposit`}</span>;
}
/** The coming days of a class, with the places that are left. A full one stands there too, closed. */
function Classes({ list, slot, color, on, onPick }: { list: Offer[]; slot: Offer | null; color: string; on: string; onPick: (x: Offer) => void }) {
  const [all, setAll] = useState(false), shown = all ? list : list.slice(0, 6);
  return <div className="space-y-2" data-tour="book.classes">{shown.map((x) => { const is = sameOffer(x, slot), d = new Date(x.start), full = !x.left; return <button key={x.start} type="button" data-tour="book.time" data-id={`class_${d.getMonth() + 1}_${d.getDate()}`} disabled={full} aria-pressed={is} onClick={() => onPick(x)} style={is ? { background: color, color: on, borderColor: color } : undefined} className={cx('flex min-h-[52px] w-full items-center gap-3 rounded-xl border px-4 py-2 text-left text-sm disabled:bg-surface-sunken disabled:text-ink-subtle', is ? '' : 'border-line-strong hover:bg-surface-sunken')}><span className="min-w-0 flex-1"><span className="block text-[15px] font-medium">{d.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</span><span className={is ? 'opacity-90' : 'text-ink-gray'}>{time(x.start)}</span></span><span className="shrink-0 text-right font-medium">{full ? 'Full' : `${x.left} of ${x.of} places left`}</span></button>; })}{list.length > shown.length && <button type="button" onClick={() => setAll(true)} className="h-10 w-full rounded-xl text-sm font-medium text-ink-muted hover:bg-surface-sunken">Show more days</button>}</div>;
}
/** Exact times by the part of the day, windows one under the other. */
function Times({ list, slot, color, on, onPick, wide }: { list: Offer[]; slot: Offer | null; color: string; on: string; onPick: (x: Offer) => void; wide: boolean }) {
  const parts: [string, Offer[]][] = wide ? [['', list]] : [['Morning', list.filter((x) => minuteOf(x.start) < 720)], ['Afternoon', list.filter((x) => minuteOf(x.start) >= 720 && minuteOf(x.start) < 1020)], ['Evening', list.filter((x) => minuteOf(x.start) >= 1020)]];
  return <div className="space-y-3">{parts.filter(([, l]) => l.length).map(([name, l]) => <div key={name}>{name && <p className="mb-1.5 text-13 font-medium text-ink-gray">{name}</p>}<div className={cx('grid gap-2', wide ? 'grid-cols-2' : 'grid-cols-3')}>{l.map((x) => <button key={`${x.start}${x.from ?? ''}`} type="button" data-tour="book.time" aria-pressed={sameOffer(x, slot)} onClick={() => onPick(x)} style={sameOffer(x, slot) ? { background: color, color: on, borderColor: color } : undefined} className={cx('h-11 rounded-lg border text-sm font-medium', sameOffer(x, slot) ? '' : 'border-line-strong hover:bg-surface-sunken')}>{offerWords(x)}</button>)}</div></div>)}</div>;
}
/** The card is there already, as on the customer's phone: nobody types the number of a real one. */
function Pay({ due, what, when, who, color, on, onBack, onPaid }: { due: Due; what: string; when: string; who: string; color: string; on: string; onBack: () => void; onPaid: () => void }) {
  const [busy, setBusy] = useState(false), tax = useStore((s) => taxNow(s.commerce)), row = (a: string, b: string, strong?: boolean) => <p className={cx('flex justify-between gap-3 text-sm', strong ? 'font-semibold text-ink' : 'text-ink-muted')}><span>{a}</span><span className="text-ink">{b}</span></p>;
  useEffect(() => { if (!busy) return; const t = setTimeout(onPaid, 900); return () => clearTimeout(t); }, [busy]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <div data-tour="book.card">
      <p className="text-sm text-ink-gray">You're paying now</p><p className="text-3xl font-semibold leading-10">{usd(due.now)}</p>
      <div className="mt-4 space-y-2 rounded-xl border border-line p-4">{row(what, due.price ? usd(due.price) : '')}{row('When', when[0].toUpperCase() + when.slice(1))}{due.tax > 0 && row(taxWords(tax), usd(due.tax))}{row(due.part === 'deposit' ? 'Deposit now' : 'Total', usd(due.now), true)}{due.part === 'deposit' && row('When you come', due.left ? usd(due.left) : 'The rest')}</div>
      <p className="mb-2 mt-5 text-sm font-medium">Pay with</p>
      <div className="flex items-center gap-3 rounded-xl border-2 p-4" style={{ borderColor: color, background: `${color}0d` }}><span className="grid h-9 w-12 shrink-0 place-items-center rounded-md bg-[#101828] text-white"><CreditCard size={18} /></span><div className="min-w-0 flex-1"><p className="text-sm font-medium">Card ending in {CARD.last}</p><p className="truncate text-xs text-ink-gray">{who}, until {CARD.until}</p></div><CheckCircle2 size={20} style={{ color }} /></div>
      <button type="button" data-tour="book.payNow" disabled={busy} onClick={() => setBusy(true)} className="mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-lg text-base font-semibold disabled:opacity-60" style={{ background: color, color: on }}><Lock size={16} />{busy ? 'One moment…' : `Pay ${usd(due.now)} and book`}</button>
      {!busy && <button type="button" data-tour="book.payBack" onClick={onBack} className="mt-2 h-11 w-full rounded-lg text-sm font-medium text-ink-muted hover:bg-surface-sunken">Back</button>}
    </div>
  );
}
function Question({ f, value, onChange }: { f: Asked; value: string; onChange: (v: string) => void }) {
  const look = 'mt-1.5 w-full rounded-lg border border-line-strong bg-white px-3.5 text-base font-normal text-ink outline-none focus:ring-2 focus:ring-black/10';
  return <label className="mt-3.5 block text-13 font-medium text-ink-muted" data-id={f.id}>{f.label}{f.must ? <span className="text-bad"> *</span> : ''}{f.kind === 'text' ? <textarea value={value} rows={2} onChange={(e) => onChange(e.target.value)} className={cx(look, 'resize-none py-2.5')} /> : f.kind === 'choice' ? <select value={value} onChange={(e) => onChange(e.target.value)} className={cx(look, 'h-12')}><option value="">Pick one</option>{(f.options ?? []).map((o) => <option key={o}>{o}</option>)}</select> : <input value={value} autoComplete="off" onChange={(e) => onChange(e.target.value)} className={cx(look, 'h-12')} />}</label>;
}
function Thanks({ done, what, name, color, on, onAgain }: { done: Sent; what: string; name: string; color: string; on: string; onAgain: () => void }) {
  const a = useStore((s) => s.account), notes = useStore((s) => rulesOf(s).notes.scheduled.on || s.workflows.some((w) => w.status === 'published' && w.triggers?.some((t) => t.kind === 'visit.scheduled' || t.kind === 'appointment.booked'))), text = done.kind !== 'visit' || notes;
  return (
    <div className="flex flex-col items-center gap-3 px-6 py-14 text-center" data-tour="book.thanks"><span className="grid h-16 w-16 place-items-center rounded-full" style={{ background: color, color: on }}><Check size={32} /></span>
      <p className="text-2xl font-semibold">{done.kind === 'request' ? `Thank you, ${name}!` : `See you ${done.when}, ${name}!`}</p>
      <p className="max-w-[380px] text-[15px] leading-6 text-ink-muted">{done.kind === 'request' ? `We have your request: ${what}${done.when ? `, ${done.when}` : ''}. We look at it and write to you today.` : `${what}${done.who ? ` with ${done.who}` : ''}, ${a.name}. ${text ? 'You get a text now.' : ''}`}{done.invoice ? ` The link to pay ${usd(done.invoice.total)} comes too.` : ''}</p>
      {done.paid && <p className="flex items-center gap-2 rounded-lg bg-good-soft px-3.5 py-2 text-sm font-medium text-good" data-tour="book.paid"><CheckCircle2 size={16} />{usd(done.paid.now)} paid{done.paid.deposit ? ', the deposit' : ''}.{done.paid.left ? ` ${usd(done.paid.left)} when you come.` : ''}</p>}
      <button type="button" onClick={onAgain} className="mt-3 text-sm font-medium text-ink-gray underline underline-offset-4">{done.kind === 'request' ? 'Send another one' : 'Pick another time'}</button></div>
  );
}
