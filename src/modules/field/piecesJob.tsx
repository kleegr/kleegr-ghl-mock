/** Field services in pieces, one job from the first word to the bill: what the customer asks for, a free time, the list and the clock, done and billed. Lane 1. */
import { useEffect, useMemo, useRef, useState } from 'react';
import { AlarmClock, Check, Star, Truck } from 'lucide-react';
import type { Contact, FieldRequest, ID, Job, Visit } from '@/types';
import type { Args, Kit, Piece } from '@/canvas/types';
import { canvas } from '@/canvas/state';
import { startOfDay } from '@/data/hours';
import { findTimes, isJob, jobMinutes, jobStatus, jobTotal, servicesOf, type Slot } from '@/store/fieldMath';
import { look } from '@/assistant/people';
import { some } from '@/assistant/which';
import { Avatar } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { Dot, Face } from './bits';
import { Big, customer, END, listEnd, NOBODY, next, open, S, SENT, Sent, str, t0, useSent, useTurn, type Store } from './cut';
import { topTimes } from './FindTime';
import { requestKind } from './more.commands';
import { Ticks } from './Ticks';
import { act, useField, useNow } from './useField';
import { BigButton } from './WorkerPhone';
import { between, cash, clock, first, longDay, nameOf, shortDay, span } from './words';

const show = (name: string, args: Args) => void canvas.show(name, args).catch(() => undefined);
/** Whom he named: somebody we know, or a name that comes with the next command. */
const named = (a: Args, k: Kit): { who?: ID; name?: string } => { const w = str(a.who); if (!w) return {}; const c = k.s.contacts.find((x) => x.id === w) ?? look(w, k.s.contacts).hit; return c ? { who: c.id } : { name: w }; };
const byName = (l: Contact[], n?: string) => { const w = n?.toLowerCase().trim(); return w ? l.find((c) => nameOf(c).toLowerCase() === w) ?? l.find((c) => c.firstName.toLowerCase() === w.split(' ')[0] && (!w.includes(' ') || nameOf(c).toLowerCase().includes(w.split(' ').pop()!))) : undefined; };
const calm = (s: string) => s.trim().replace(/^["“]|["”]$/g, '');

/* ── a request: what the customer wrote, and one press makes a job of it ── */
const ASK = /new|scheduled|action/, HEAD = { '[data-head] b': 'font-size:24px;line-height:30px', '[data-head] span': 'font-size:16px;line-height:22px' };
const when = (t: string) => (startOfDay(+new Date(t)) === startOfDay(Date.now()) ? clock(t) : shortDay(t));
function Request({ id, who, name }: { id?: ID; who?: ID; name?: string }) {
  const d = useField(), [had] = useState(() => new Set(S().requests.map((r) => r.id))), he = d.contact(who) ?? byName(d.contacts, name);
  const r: FieldRequest | undefined = d.requests.find((x) => x.id === id) ?? d.requests.find((x) => !had.has(x.id) && (!he || x.contactId === he.id)), c = d.contact(r?.contactId) ?? he, job = d.job(r?.jobId);
  const make = () => { const j = r && act().jobFromRequest(r.id); if (j) window.setTimeout(() => show('work.free', { who: j.contactId, job: j.id }), 700); };
  return (
    <div className="bg-surface p-4" data-tour="work.request">
      <p data-head className="flex items-center gap-3">{c ? <Avatar name={nameOf(c)} size="lg" /> : <span className="h-12 w-12 rounded-full bg-surface-sunken" />}<span className="min-w-0"><b className="block truncate font-semibold text-ink">{c ? nameOf(c) : name}</b><span className="block text-ink-muted">{r ? `${r.from ?? 'By hand'}, ${when(r.createdAt)}` : 'New request'}</span></span></p>
      <div className="mt-3.5 min-h-[104px] rounded-xl bg-surface-sunken px-4 py-3.5">{r && <div key={r.id} className="kl-in"><b className="block text-[17px] font-semibold leading-6 text-ink-muted">{r.title}</b>{r.about && <p className="mt-1 text-[21px] leading-[29px] text-ink">&ldquo;{calm(r.about)}&rdquo;</p>}</div>}</div>
      <div className="pt-4">{job ? <p className="kl-in flex h-[58px] items-center justify-center gap-2.5 rounded-xl bg-good-soft text-[21px] font-semibold text-good"><Check size={24} strokeWidth={3} />It&apos;s a job now</p> : <><Big tour="field.request.job" onClick={make}>Convert to job</Big>{r && <div className="-mb-1.5 mt-1.5 grid grid-cols-2 divide-x divide-line text-[18px] font-semibold text-brand-link"><button type="button" data-tour="work.request.site" className="h-12" onClick={() => show('work.free', { who: r.contactId, request: r.id })}>Site visit</button><button type="button" data-tour="work.request.photos" className="h-12" onClick={() => show('work.photos', { who: r.contactId, request: r.id })}>{r.photos?.length ? `Photos (${r.photos.length})` : 'Photos'}</button></div>}</>}</div>
    </div>
  );
}
const requestFor = (a: Args, k: Kit): Args => {
  const n = named(a, k), l = k.s.requests.filter((r) => ASK.test(r.status)), mine = l.find((r) => r.id === a.request) ?? (n.who ? l.find((r) => r.contactId === n.who) : undefined), comes = !!(a.what || a.about || n.name); // it's being written down right now
  const r = comes ? undefined : mine ?? k.s.requests.find((x) => n.who && x.contactId === n.who) ?? l.sort((x, y) => Number(y.about.length > 30) - Number(x.about.length > 30))[0]; if (r) k.person(r.contactId); return { request: r?.id, he: n.who, name: n.name };
};

/* ── a free time: who can go, the shortest drive on top, one press and he's in ── */
const inFor = (n: number) => (n < 1 ? 'next door' : `${span(n)} drive`);
function Free({ job: j0, visit: v0, who, name, service, request }: { job?: ID; visit?: ID; who?: ID; name?: string; service?: ID; /** somebody only goes and looks */ request?: ID }) {
  const d = useField(), [had] = useState(() => new Set(S().visits.map((v) => v.id))), c = d.contact(who) ?? byName(d.contacts, name), was = d.visit(v0), stood = (v?: Visit) => (v ? `${v.start}${v.userIds[0]}` : ''), [at0] = useState(() => stood(was)), text = useSent(c?.id), [took, setTook] = useState<Slot>();
  const ask = d.requests.find((r) => r.id === request), job: Job | undefined = ask ? undefined : d.job(j0) ?? d.jobs.find((j) => c && j.contactId === c.id && /unscheduled|action/.test(jobStatus(d, j))), done = (was && stood(was) !== at0 ? was : undefined) ?? d.visits.find((v) => !had.has(v.id) && v.userIds.length > 0 && !!c && d.customer(v.jobId)?.id === c.id);
  const minutes = was ? between(was.start, was.end) : ask ? 45 : job ? jobMinutes(d, job) : d.product(service)?.minutes ?? 60, top = useMemo(() => (done || !c ? [] : topTimes(findTimes(d, { minutes, contactId: c.id, serviceIds: job ? servicesOf(job) : ask ? ask.serviceIds : service ? [service] : [], days: 7, except: was?.id }))), [done?.id, c?.id, job?.id, minutes]); // eslint-disable-line react-hooks/exhaustive-deps
  useTurn(done ? startOfDay(t0(done)) : 0);
  const book = (s: Slot) => {
    if (!c) return; setTook(s); if (ask) { act().bookSite({ requestId: ask.id, start: s.start, minutes, userIds: [s.userId], tell: true }); return; } if (was) { act().moveVisit(was.id, { start: s.start, userId: s.userId, tell: true }); return; }
    const p = d.product(service), j = job ?? act().addJob({ contactId: c.id, lines: p ? [{ productId: p.id, name: p.name }] : [] }); act().addVisit({ jobId: j.id, start: s.start, minutes, userIds: [s.userId], tell: true });
  };
  return (
    <div className="bg-surface pb-3" data-tour="work.free">
      <p data-head className="px-4 pb-2.5 pt-4"><b className="block truncate font-semibold text-ink">{c ? nameOf(c) : name}</b><span className="block truncate text-ink-muted">{[ask ? 'Site visit' : job?.title ?? was?.title ?? d.product(service)?.name, c?.town].filter(Boolean).join(', ')}</span></p>
      {done && c ? <>
        <div className="kl-in mx-3 flex items-center gap-3 rounded-xl border border-[#a6f4c5] bg-[#f6fef9] px-4 py-3.5"><span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#12b76a] text-white"><Check size={24} strokeWidth={3} /></span><span className="min-w-0 flex-1"><b className="block text-[21px] font-semibold leading-7 text-ink">{shortDay(done.start)}, {clock(done.start)}</b><span className="flex items-center gap-2 text-[17px] leading-6 text-ink-muted"><Face user={d.user(done.userIds[0])} size={30} />{first(d.user(done.userIds[0]))}{took ? `, ${inFor(took.drive)}` : ''}</span></span></div>
        {text && <Sent c={c} text={text} />}</>
        : top.length ? top.map((s) => (
          <div key={`${s.userId}${s.start}`} data-tour="field.find.slot" className={cx('mx-3 mt-2 flex items-center gap-3 rounded-xl border px-3.5 py-2.5', s.best ? 'border-[#a6f4c5] bg-[#f6fef9]' : 'border-line')}>
            <span className="min-w-0 flex-1">{s.best ? <span className="flex items-center gap-1.5 text-[15px] font-semibold leading-5 text-good"><Star size={15} fill="currentColor" />Best match</span> : s.earliest ? <span className="flex items-center gap-1.5 text-[15px] font-semibold leading-5 text-brand-link"><AlarmClock size={15} />Earliest</span> : null}
              <b className="block text-[19px] font-semibold leading-[26px] text-ink">{shortDay(s.start)}, {clock(s.start)}</b><span className="flex items-center gap-2 text-[16px] leading-6 text-ink-muted"><Face user={d.user(s.userId)} size={30} />{first(d.user(s.userId))}<Truck size={17} className="ml-1" />{inFor(s.drive)}</span></span>
            <button type="button" data-tour={s.best ? 'field.find.best' : 'field.find.book'} onClick={() => book(s)} className={cx('h-[50px] shrink-0 rounded-xl px-5 text-[18px] font-semibold active:opacity-90', s.best ? 'bg-brand text-white' : 'border border-line-strong text-ink')}>{was ? 'Move' : 'Book'}</button>
          </div>)) : <p className="px-4 py-8 text-center text-[18px] leading-7 text-ink-muted">{c ? 'Nobody is free for that long this week.' : '…'}</p>}
    </div>
  );
}
/** Somebody one can write a text to: not one who gets only emails. */
const reads = (s: Store, id?: ID) => !s.contacts.find((c) => c.id === id)?.dnd && [...s.conversations].filter((c) => c.contactId === id && !c.group).sort((a, b) => +new Date(b.lastMessageAt) - +new Date(a.lastMessageAt))[0]?.channel !== 'email';
/** The job without a day he means, a visit of his that can move, or somebody who waits for one. */
const asked = (s: Store, w: string) => { try { return some(requestKind(s), w)[0]; } catch { return s.requests.find((r) => !r.jobId && r.contactId === look(w, s.contacts).hit?.id); } };
function freeFor(a: Args, k: Kit): Args {
  const s = k.s, ask = s.requests.find((r) => r.id === a.request) ?? (a.which ? asked(s, str(a.which)) : undefined); if (ask && !ask.jobId) { k.person(ask.contactId); return { he: ask.contactId, request: ask.id, visit: ask.siteVisitId && s.visits.some((v) => v.id === ask.siteVisitId && v.status === 'pending') ? ask.siteVisitId : undefined }; }
  const n = named(a, k), w = str(a.what).toLowerCase(), off = (j: Job) => isJob(j) && /unscheduled|action/.test(jobStatus(s, j)), fits = (j: Job) => jobMinutes(s, j) <= 360, said = s.jobs.find((j) => j.id === a.job), p = w ? s.products.find((x) => x.kind === 'service' && (x.name.toLowerCase().includes(w) || w.includes(x.name.toLowerCase().split(',')[0]))) : undefined;
  if (n.name) return { name: n.name, service: p?.id };
  const mine = n.who ? s.jobs.filter((j) => isJob(j) && j.contactId === n.who && !j.closed) : [], job = said ?? (w ? mine.find((j) => off(j) && j.title.toLowerCase().includes(w)) : mine.find(off)) ?? (n.who ? undefined : s.jobs.filter((j) => off(j) && fits(j)).find((j) => reads(s, j.contactId))), who = job?.contactId ?? n.who;
  if (who) { k.person(who); const v = job || w ? undefined : open(s, who)[0]; return { he: who, job: job?.id, visit: v?.id, service: p?.id ?? (job || v ? undefined : short(s)?.id) }; }
  const c = k.person(); return { he: c.id, service: short(s)?.id };
}
const short = (s: Store) => s.products.find((p) => p.kind === 'service' && p.price > 0 && (p.minutes ?? 60) >= 45 && (p.minutes ?? 60) <= 120) ?? s.products.find((p) => p.kind === 'service' && (p.minutes ?? 60) <= 120);

/* ── at the customer's: the clock runs, four things to tick, then Done ── */
/** He's in the house already. On a day when nobody is, the next visit starts now: only in the made-up data, no text goes out for it. */
function inside(s: Store, v?: Visit, ticked = false): Visit | undefined {
  if (!v) return undefined; if (/pending|onway/.test(v.status)) { s.updateVisit(v.id, { status: 'checkedin', label: undefined, checklist: v.checklist.map((c, i) => ({ ...c, done: c.done || ticked || (i === 0 && !c.must && (c.kind ?? 'check') === 'check') })) }); if (!s.timeEntries.some((t) => t.visitId === v.id && !t.end)) s.addTime({ visitId: v.id, userId: v.userIds[0], start: new Date(Date.now() - 23 * 60_000 - 41_000).toISOString() }); }
  else if (ticked && v.status === 'checkedin') s.updateVisit(v.id, { checklist: v.checklist.map((c) => ({ ...c, done: true })) });
  return S().visits.find((x) => x.id === v.id);
}
/** The visit of the one he named; else one that's under way, with the most on its bill; else the next one. */
function there(a: Args, k: Kit, good: (v: Visit) => boolean = () => true): Visit | undefined {
  const s = k.s, n = named(a, k), said = s.visits.find((v) => v.id === a.visit), his = n.who ? open(s, n.who).sort((x, y) => Number(y.status === 'checkedin') - Number(x.status === 'checkedin'))[0] : undefined, worth = (v: Visit) => { const j = s.jobs.find((x) => x.id === v.jobId); return (j?.lines.length ?? 0) * 10 + (j && jobTotal(j) ? 1 : 0); };
  const now = s.visits.filter((v) => v.status === 'checkedin' && v.userIds.length && good(v)).sort((x, y) => worth(y) - worth(x)), l = next(s), v = said ?? his ?? now[0] ?? l.find((x) => good(x) && startOfDay(t0(x)) === startOfDay(Date.now())) ?? l.find(good) ?? l[0]; const c = customer(s, v); if (c) k.person(c.id); return v;
}
const two = (n: number) => String(n).padStart(2, '0'), ran = (ms: number) => { const s = Math.max(0, Math.floor(ms / 1000)); return `${Math.floor(s / 3600)}:${two(Math.floor(s / 60) % 60)}:${two(s % 60)}`; };
function OnJob({ id, list }: { id: ID; /** only this list: it was just made */ list?: string }) {
  const d = useField(), now = useNow(1000), v = d.visit(id), c = d.customer(v?.jobId), u = d.user(v?.userIds[0]), was = useRef(v?.status), times = d.timeEntries.filter((t) => t.visitId === id), sum = times.reduce((n, t) => n + +new Date(t.end ?? now) - +new Date(t.start), 0), on = times.some((t) => !t.end);
  useTurn(v ? startOfDay(t0(v)) : 0);
  useEffect(() => { if (was.current !== 'completed' && v?.status === 'completed') show('work.done', { visit: id, who: c?.id }); was.current = v?.status; }, [v?.status]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!v || !c) return NOBODY;
  const only = list ? d.rules.checklists.find((l) => l.name.toLowerCase().includes(list.toLowerCase()))?.id : undefined, some = v.checklist.filter((x) => x.list === only), items = only && some.length ? some : v.checklist;
  return (
    <div className="bg-surface-sunken pb-4" data-tour="work.job">
      <p data-head className="flex items-center gap-3 px-4 pb-3 pt-4"><Face user={u} size={44} /><span className="min-w-0 flex-1"><b className="block truncate font-semibold text-ink">{nameOf(c)}</b><span className="flex items-center justify-between text-ink-muted">{first(u)} is there<strong data-clock className="flex items-center gap-2 font-semibold tabular-nums text-ink">{on && <Dot color="#12b76a" className="animate-pulse" />}{ran(sum)}</strong></span></span></p>
      <div data-list className="mx-3 rounded-xl border border-line bg-surface px-4">{items.length ? <Ticks v={{ ...v, checklist: items }} big /> : <p className="py-5 text-[17px] text-ink-muted">No list for this job yet.</p>}</div>
      <div className="px-3 pt-3.5"><BigButton v={v} /></div>
    </div>
  );
}
const TICKS = { ...HEAD, '[data-clock]': 'font-size:22px;line-height:26px', '[data-list] :is(label,button)': 'min-height:51px', '[data-list] :is(.text-sm,label,label span)': 'font-size:17px;line-height:23px', '[data-list] .text-xs': 'font-size:18px', '[data-list] input[type=checkbox]': 'width:26px;height:26px;border-radius:7px;background-size:22px', '[data-list] label': 'gap:13px', '[data-tour="field.phone.next"]': 'height:58px;font-size:21px', '[data-tour="field.phone.next"] + p': 'font-size:17px;line-height:24px' };

/* ── done, and the bill stands there with everything on it ── */
function Done({ id, prices }: { id: ID; prices?: boolean }) {
  const d = useField(), v = d.visit(id), job = d.job(v?.jobId), c = d.customer(v?.jobId), text = useSent(c?.id), [had] = useState(() => new Set(d.invoices.map((x) => x.id)));
  useTurn(v ? startOfDay(t0(v)) : 0);
  if (!v || !job || !c) return NOBODY;
  const over = v.status === 'completed', bill = d.invoices.find((x) => job.invoiceIds.includes(x.id) && !/^Deposit, /.test(x.name ?? '')) ?? d.invoices.find((x) => !had.has(x.id) && x.jobId === job.id), out = !!bill && bill.status !== 'draft', sees = over || prices, lines = bill ? bill.lineItems.map((l, i) => ({ id: `${i}`, name: l.name, qty: l.qty, sum: l.qty * l.unitPrice })) : job.lines.map((l) => ({ id: l.id, name: l.name, qty: l.qty, sum: l.qty * l.rate })), sum = bill?.total ?? jobTotal(job);
  const money = (n: number) => cash(n).replace(/\.00$/, '');
  return (
    <div className="bg-surface pb-4" data-tour="work.done">
      <p data-head className="flex items-center gap-3 px-4 pt-4"><span className="min-w-0 flex-1"><b className="block truncate font-semibold text-ink">{nameOf(c)}</b><span className="block truncate text-ink-muted">{bill ? `${bill.number}, ${out ? 'sent' : 'not sent yet'}` : over ? longDay(v.start).replace(/, \d{4}$/, '') : `${first(d.user(v.userIds[0]))} is there`}</span></span>{over && !bill && <span className="kl-in shrink-0 rounded-full bg-good-soft px-3 py-1.5 font-semibold text-good" data-pill>Done</span>}{out && <span className="kl-in shrink-0 rounded-full bg-brand-soft px-3 py-1.5 font-semibold text-brand-link" data-pill>Sent</span>}</p>
      <div className="mx-4 mt-3 border-t border-line">{lines.map((l) => <p key={`${bill?.id}${l.id}`} className="flex min-h-[50px] items-center justify-between gap-4 border-b border-line py-2 text-[18px] leading-6 text-ink"><span>{l.qty > 1 ? `${l.qty} × ` : ''}{l.name}</span>{sees && <span className="kl-in font-medium">{money(l.sum)}</span>}</p>)}
        {sees && <p className="kl-in flex items-center justify-between pt-3"><span className="text-[17px] text-ink-muted">Total</span><b className="text-[32px] font-semibold leading-10 text-ink">{money(sum)}</b></p>}</div>
      {!out && <div className="px-4 pt-4">{!over ? <Big green tour="field.phone.next" onClick={() => act().setVisitStatus(v.id, 'completed')}>Done</Big> : bill ? <Big tour="payments.send" onClick={() => act().sendInvoice(bill.id)}>Send</Big> : sum > 0 ? <Big tour="field.job.invoice" onClick={() => act().invoiceJob(job.id)}>Create invoice</Big> : null}</div>}
      {out && text && <Sent c={c} text={text} />}
    </div>
  );
}
const pays = (s: Store, v: Visit) => { const j = s.jobs.find((x) => x.id === v.jobId); return !!j && reads(s, j.contactId) && jobTotal(j) > 0 && !j.invoiceIds.length; };
/** For the bill: the visit he means, also one that's done and not billed yet. The list is ticked, so Done is all that's left. */
function doneFor(a: Args, k: Kit): Args {
  const s = k.s, n = named(a, k), ready = n.who && !a.visit ? s.jobs.find((j) => j.contactId === n.who && jobStatus(s, j) === 'ready') : undefined, past = ready && [...s.visits].reverse().find((v) => v.jobId === ready.id && v.status === 'completed');
  const live = n.who ? open(s, n.who)[0] : undefined, v = past && !live ? past : there(a, k, (v) => pays(s, v)); if (v?.status === 'completed') { k.person(customer(s, v)?.id); return { visit: v.id }; } return { visit: inside(s, v, true)?.id };
}

export const job: Piece[] = [
  { name: 'work.request', shows: 'what one customer asks for, in his own words, and one button that makes a job of it', needs: { 'who?': 'the customer', 'what?': 'only when it is written down now: what for' }, at: '/field-services/requests', wide: 372, end: listEnd('field.requests', [2, 3]),
    ready: requestFor, draw: (a) => <Request key={`${str(a.request)}${str(a.he)}${str(a.name)}`} id={a.request as ID} who={(a.name ? undefined : a.he ?? a.who) as ID} name={a.name as string} />, look: HEAD,
    try: 'press Convert to job: the free times come at once', for: ['request.make', 'request.job'], next: ['work.free', 'talk'] },
  { name: 'work.free', shows: 'three free times for one job: who can go and how far he drives, the best one with a green star', needs: { 'who?': 'the customer', 'what?': 'what has to be done' }, at: '/field-services/schedule', wide: 372, end: END,
    ready: freeFor, draw: (a) => <Free key={`${str(a.request)}${str(a.job)}${str(a.visit)}${str(a.he)}${str(a.name)}`} request={a.request as ID} job={a.job as ID} visit={a.visit as ID} who={(a.name ? undefined : a.he ?? a.who) as ID} name={a.name as string} service={a.service as ID} />, look: { ...HEAD, ...SENT },
    try: 'press Book: it stands on the schedule and the customer gets the text', for: ['job.find', 'job.plan', 'job.make', 'request.visit'], next: ['work.day', 'work.onway', 'talk'] },
  { name: 'work.job', shows: "a worker at the customer's: the clock runs, and the things he has to do before he can press Done", needs: { 'who?': 'the customer, or the worker' }, at: '/field-services/schedule', wide: 372, end: END,
    ready: (a, k) => ({ visit: inside(k.s, there(a, k, (v) => pays(k.s, v)))?.id }), draw: (a) => (a.visit ? <OnJob key={str(a.visit)} id={str(a.visit)} list={str(a.name)} /> : NOBODY), look: TICKS,
    try: 'tick what is done, then press Done', for: ['field.checklist'], next: ['work.done', 'work.day'] },
  { name: 'work.done', shows: 'one job at its end: Done, then the bill with everything on it, then it goes out', needs: { 'who?': 'the customer', 'what?': 'what was put on it' }, at: '/field-services/invoices', wide: 372, end: listEnd('field.invoices', [2, 7, 9]),
    ready: doneFor, draw: (a) => (a.visit ? <Done key={str(a.visit)} id={str(a.visit)} prices={!!a.what} /> : NOBODY), look: { ...HEAD, ...SENT, '[data-pill]': 'font-size:16px!important' },
    try: 'press Done, then Create invoice, then Send', for: ['job.done', 'job.invoice', 'job.add'], next: ['invoice.pay', 'talk'] },
];
