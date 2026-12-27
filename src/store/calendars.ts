/**
 * Calendars: what kind each one is, and what follows from it. Who takes the next booking, which hours are
 * really open, how many places a class has left, what a customer pays while he books. The booking page, the
 * window in the calendar, the assistant and the AI all ask here.
 */
import type { Invoice, Appointment, Calendar, CalendarKind, CalendarPay, DemoData, ID, User } from '@/types';
import { addDays, at, dayKey, MIN, minuteOf, overRest, startOfDay, weekday } from '@/data/hours';
import { cardsOn } from '@/modules/payments/lib/billing';
import { againDays, againWords, titleFor, whereOf, type Again } from './calNotes';
import { taxNow, type CommerceSlice } from './commerce';
import { does, isCrew } from './fieldMath';
import { newId, nowIso, spoken, usd, type Get, type Set as Put } from './base';

type D = Pick<DemoData, 'users' | 'visits' | 'appointments' | 'account' | 'products' | 'calendars'>;

/* ── the kinds ─────────────────────────────────────────────────────────── */
export const KINDS: { id: CalendarKind; name: string; line: string }[] = [
  { id: 'one', name: 'Personal booking', line: 'Always the same person' },
  { id: 'turn', name: 'Round robin', line: 'The team in turn: the next one goes to whoever has the fewest' },
  { id: 'together', name: 'Collective booking', line: 'Everybody together, only when all of them are free' },
  { id: 'class', name: 'Class booking', line: 'Many customers at one time, until the places are taken' },
  { id: 'service', name: 'Service booking', line: 'The customer picks a service, and who does it' },
];
/** Nobody said: with one person on it it's his, otherwise the team takes turns. */
export const kindOf = (c?: Calendar): CalendarKind => c?.kind ?? (c?.userIds?.length === 1 ? 'one' : 'turn');
export const kindName = (c?: Calendar) => KINDS.find((k) => k.id === kindOf(c))!.name;
export const minutesOf = (c?: Calendar) => c?.minutes ?? (/visit|estimate|service|walk|site/i.test(c?.name ?? '') ? 60 : 30);
export const seatsOf = (c: Calendar) => Math.max(1, c.seats ?? 10);
export const classDays = (c: Calendar) => c.days ?? [2];
export const classStart = (c: Calendar) => c.starts ?? 660;
/** The end of its address: "/book/free-estimate". */
export const slugOf = (c: Pick<Calendar, 'name' | 'slug'>) => (c.slug || c.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'calendar';
export const pageOf = (c: Pick<Calendar, 'name' | 'slug'>) => `/book/${slugOf(c)}`;

/** "Mendy, Rivky and Ari" */
export const and = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`);

/** Closed from Friday at one until Sunday, whatever the hours say. */
export const rests = (from: number, to: number) => overRest(from) !== from || (new Date(from).getDay() === 5 && (dayKey(from) !== dayKey(to) || minuteOf(to) > 780));

/* ── who takes it ──────────────────────────────────────────────────────── */
const works = (u: User) => u.status !== 'disabled';
/** Who is on this calendar. Nobody picked = the office, not the ones on the road. */
export function teamOf(d: Pick<D, 'users'>, c?: Calendar, serviceId?: ID): User[] {
  const all = d.users.filter(works), office = all.filter((u) => !isCrew(u)), picked = c?.userIds?.map((id) => all.find((u) => u.id === id)).filter((u): u is User => !!u) ?? [];
  const l = picked.length ? picked : office.length ? office : all, team = kindOf(c) === 'one' || kindOf(c) === 'class' ? (picked.length ? picked.slice(0, 1) : [l.find((u) => u.isCurrentUser) ?? l[0]].filter(Boolean)) : l;
  return kindOf(c) === 'service' && serviceId ? team.filter((u) => does(u, [serviceId])) : team;
}
export const isThere = (a: Pick<Appointment, 'userId' | 'withIds'>, userId: ID) => a.userId === userId || !!a.withIds?.includes(userId);
/** How many bookings that person still has on this calendar, from today on. */
export const bookedFor = (d: Pick<D, 'appointments'>, calendarId: ID, userId: ID, except?: ID) => { const from = startOfDay(Date.now()); return d.appointments.filter((a) => a.calendarId === calendarId && a.id !== except && !a.blocked && a.status !== 'cancelled' && isThere(a, userId) && +new Date(a.startTime) >= from).length; };
/** The team in turn: the fewest first, and of two with the same number the one who stands first. By rank: whoever stands higher first. */
const inTurn = (d: Pick<D, 'appointments'>, calendarId: ID, team: User[], except?: ID, c?: Pick<Calendar, 'turn' | 'ranks'>): User[] => { const rank = (u: User) => (c?.turn === 'rank' ? c.ranks?.[u.id] ?? 2 : 0); return team.map((u, i) => ({ u, i, n: bookedFor(d, calendarId, u.id, except) })).sort((a, b) => rank(b.u) - rank(a.u) || a.n - b.n || a.i - b.i).map((x) => x.u); };
/** Whose turn it is. */
export const nextInTurn = (d: Pick<D, 'appointments'>, calendarId: ID, team: User[], except?: ID, c?: Pick<Calendar, 'turn' | 'ranks'>): User | undefined => inTurn(d, calendarId, team, except, c)[0];

/* ── classes ───────────────────────────────────────────────────────────── */
/** Everybody in the class that starts then. */
export const inClass = (d: Pick<D, 'appointments'>, c: Calendar, start: number): Appointment[] => d.appointments.filter((a) => a.calendarId === c.id && !a.blocked && a.status !== 'cancelled' && +new Date(a.startTime) === start);
/** The days it's held, the full ones too. */
function classDates(d: Pick<D, 'users'>, c: Calendar, from: number, days: number): number[] {
  const out: number[] = [], host = teamOf(d, c)[0], on = classDays(c), long = minutesOf(c) * MIN;
  for (let i = 0; i <= days; i++) { const day = addDays(from, i), own = c.dates?.find((x) => x.day === dayKey(day)), s = at(day, own?.at ?? classStart(c)); if (!own?.off && (own || on.includes(new Date(day).getDay())) && !rests(s, s + long) && !host?.daysOff?.includes(dayKey(day))) out.push(s); }
  return out;
}

/* ── open hours ────────────────────────────────────────────────────────── */
export interface Opening { start: number; end: number; /** Who takes it when nobody was asked for. */ userId?: ID; withIds?: ID[]; /** Places left, of how many. */ left?: number; of?: number }
export interface Asking { minutes?: number; serviceId?: ID; /** Only with this person. */ userId?: ID; /** The first day, today when nothing is said. */ from?: number; days?: number; /** Minutes between two starts. */ step?: number; /** The soonest, in minutes from now. */ lead?: number; /** This appointment doesn't count: it's the one being moved. */ except?: ID; /** Full classes too. */ full?: boolean; /** For the customer's eyes: not further ahead than it may be booked, and Look Busy hides some. */ shown?: boolean }
/** When somebody works on that day, on this calendar: the hours of the calendar or the business, his own inside of them, without the breaks. One single day can have its own. */
export function blocksOn(d: Pick<D, 'account'>, u: User, day: number, c?: Pick<Calendar, 'hours'>): [number, number][] {
  const key = dayKey(day), wd = new Date(day).getDay(); if (u.daysOff?.includes(key)) return []; const one = u.dayHours?.[key]; if (one) return one;
  const h = d.account.hours[wd] && (c?.hours ?? d.account.hours)[wd], own = u.hours ? u.hours[wd] : h; if (!h || !own) return []; let l: [number, number][] = [[Math.max(h[0], own[0]), Math.min(h[1], own[1])]];
  for (const [a, b] of u.breaks?.[wd] ?? []) l = l.flatMap(([p, q]): [number, number][] => (b <= p || a >= q ? [[p, q]] : [[p, a], [b, q]])); return l.filter(([p, q]) => q > p);
}
/** The same start is hidden for everybody, every time. */
const hidden = (c: Calendar, start: number) => { if (!c.lookBusy) return false; let h = 11; for (const x of `${c.id}${start / MIN}`) h = (h * 31 + x.charCodeAt(0)) % 9973; return h % 100 < c.lookBusy; };

/** What each one of them has already, in numbers: appointments, visits, and the classes they hold. */
function taken(d: D, team: User[], c: Calendar, from: number, days: number, except?: ID): Map<ID, [number, number][]> {
  const m = new Map<ID, [number, number][]>(team.map((u) => [u.id, []])), end = addDays(from, days + 1);
  const put = (id: ID | undefined, s: string | number, e: string | number) => { const l = id && m.get(id); if (!l) return; const a = +new Date(s), b = +new Date(e); if (b > from && a < end) l.push([a, b]); };
  for (const a of d.appointments) if (a.status !== 'cancelled' && a.id !== except && !((c.together ?? 1) > 1 && a.calendarId === c.id && !a.blocked)) { put(a.userId, a.startTime, a.endTime); a.withIds?.forEach((u) => put(u, a.startTime, a.endTime)); }
  for (const v of d.visits) if (!v.anytime && v.status !== 'cancelled' && v.status !== 'invalid') v.userIds.forEach((u) => put(u, v.start, v.end));
  for (const x of d.calendars) if (x.id !== c.id && kindOf(x) === 'class' && !x.off) { const host = teamOf(d, x)[0]; if (host && m.has(host.id)) classDates(d, x, from, days).forEach((s) => put(host.id, s, s + minutesOf(x) * MIN)); }
  return m;
}
/** Every start that's really open on this calendar, the way its kind works. */
export function openings(d: D, c: Calendar, o: Asking = {}): Opening[] {
  const kind = kindOf(c), now = Date.now(), soon = now + Math.max(o.lead ?? 0, c.notice ?? 0) * MIN, gap = (c.gap ?? 0) * MIN, front = (c.gapBefore ?? 0) * MIN, latest = o.shown && c.ahead ? addDays(startOfDay(now), c.ahead + 1) : Infinity, from = startOfDay(o.from ?? now), days = o.days ?? 14, minutes = o.minutes ?? minutesOf(c), out: Opening[] = [];
  if (kind === 'class') {
    const of = seatsOf(c), host = teamOf(d, c)[0]?.id;
    for (const start of classDates(d, c, from, days)) { const left = of - inClass(d, c, start).filter((a) => a.id !== o.except).length; if (start > soon && start < latest && (left > 0 || o.full)) out.push({ start, end: start + minutesOf(c) * MIN, userId: host, left: Math.max(0, left), of }); }
    return out;
  }
  const team = teamOf(d, c, o.serviceId).filter((u) => kind === 'together' || !o.userId || u.id === o.userId); if (!team.length) return out;
  const busy = taken(d, team, c, from, days, o.except), order = kind === 'together' ? team : inTurn(d, c.id, team, o.except, c), step = (o.shown ? c.step ?? o.step : o.step ?? c.step) ?? 30;
  for (let i = 0; i <= days; i++) {
    const day = addDays(from, i), blocks = new Map(order.map((u) => [u.id, blocksOn(d, u, day, c)])), here = order.filter((u) => blocks.get(u.id)!.length); if (!here.length || (kind === 'together' && here.length < team.length)) continue;
    // the starts: from the beginning of every stretch somebody works, step by step
    const starts = new Set<number>(); for (const u of here) for (const [a, b] of blocks.get(u.id)!) for (let m = a; m + minutes <= b; m += step) starts.add(m);
    for (const m of [...starts].sort((a, b) => a - b)) {
      const s = at(day, m), e = s + minutes * MIN; if (s <= soon || s >= latest || (o.shown && hidden(c, s)) || rests(s, e) || ((c.together ?? 1) > 1 && d.appointments.filter((a) => a.calendarId === c.id && a.id !== o.except && !a.blocked && a.status !== 'cancelled' && +new Date(a.startTime) < e && +new Date(a.endTime) > s).length >= c.together!)) continue;
      const free = here.filter((u) => blocks.get(u.id)!.some(([a, b]) => m >= a && m + minutes <= b) && !busy.get(u.id)!.some(([a, b]) => a < e + Math.max(gap, front) && b + Math.max(gap, front) > s)); if (!free.length || (kind === 'together' && free.length < team.length)) continue;
      out.push({ start: s, end: e, userId: free[0].id, ...(kind === 'together' && free.length > 1 ? { withIds: free.slice(1).map((u) => u.id) } : {}) });
    }
  }
  return out;
}
/** Who gets an appointment at that hour: whoever's turn it is and is free. When nobody is, still whoever's turn it is. */
export function whoTakes(d: D, c: Calendar, start: number, end: number, o: Pick<Asking, 'serviceId' | 'except'> = {}): Pick<Appointment, 'userId' | 'withIds'> {
  const team = teamOf(d, c, o.serviceId), kind = kindOf(c); if (!team.length) return {}; if (kind === 'together') return { userId: team[0].id, ...(team.length > 1 ? { withIds: team.slice(1).map((u) => u.id) } : {}) }; if (kind === 'one' || kind === 'class' || team.length === 1) return { userId: team[0].id };
  const day = startOfDay(start), busy = taken(d, team, c, day, 0, o.except), free = team.filter((u) => !u.daysOff?.includes(dayKey(day)) && !busy.get(u.id)!.some(([a, b]) => a < end && b > start));
  return { userId: nextInTurn(d, c.id, free.length ? free : team, o.except, c)?.id };
}

/* ── paying while booking ──────────────────────────────────────────────── */
const cents = (n: number) => Math.round(n * 100) / 100;
export interface Due { part: 'deposit' | 'full'; /** What he pays now, the tax in it. */ now: number; tax: number; /** The whole price, 0 when nobody knows it yet. */ price: number; left: number }
/** What a customer pays here while he books. Nothing when it isn't asked, there's no price, or no card can be taken. */
export function dueNow(d: Pick<D, 'products' | 'account'> & Pick<CommerceSlice, 'commerce'>, c?: Calendar, serviceId?: ID): Due | undefined {
  const p = c?.pay; if (!p || !cardsOn(d.account)) return undefined; const own = d.products.find((x) => x.id === serviceId)?.price ?? 0, price = kindOf(c) === 'service' ? own : p.price || own;
  const part = p.part === 'deposit' ? cents(p.of === '%' ? (price * p.deposit) / 100 : p.deposit) : 0; if (p.part === 'deposit' && part > 0 && (!price || part < price)) return { part: 'deposit', now: part, tax: 0, price, left: price ? cents(price - part) : 0 };
  if (!price || (p.part === 'deposit' && !part)) return undefined; const rate = taxNow(d.commerce)?.rate ?? 0, tax = cents((price * rate) / 100); return { part: 'full', now: cents(price + tax), tax, price, left: 0 };
}
/** "$50 deposit", "25% deposit", "$180 paid in full" */
export const payWords = (p?: CalendarPay) => (!p ? '' : p.part === 'full' ? (p.price ? `${usd(p.price)}, paid when booking` : 'Paid when booking') : `${p.of === '%' ? `${p.deposit}%` : usd(p.deposit)} deposit${p.price && p.of === '%' ? ` of ${usd(p.price)}` : ''}`);

/* ── changing it ───────────────────────────────────────────────────────── */
export interface NewBooking { calendarId: ID; contactId: ID; start: number; minutes?: number; title?: string; serviceId?: ID; userId?: ID; location?: string; notes?: string; /** The customer did it himself. */ online?: boolean; /** His card was taken for what's due now. */ paid?: boolean; /** Again and again from then on. */ again?: Again }
export interface CalendarSlice {
  addCalendar: (x: Partial<Calendar> & { name: string }) => Calendar;
  updateCalendar: (id: ID, patch: Partial<Calendar>) => void;
  /** With everything that stands on it. */
  removeCalendar: (id: ID) => void;
  /** Books an hour that's open, the way the calendar's kind works, and takes what's due now. Nothing when it isn't open any more. */
  bookOn: (x: NewBooking) => Appointment | undefined;
  /** The same one again and again: all the later ones of it, quietly. How many there are now. */
  /** Asks for what's left after the deposit: one bill, the deposit is its first part. */
  billRest: (id: ID) => Invoice | undefined;
  repeatOn: (id: ID, x: Again) => number;
  /** This one, or this and every one after it: cancelled with a reason, or taken out. */
  endSeries: (id: ID, how: 'cancel' | 'delete', all: boolean, why?: string) => void;
  /** What was booked in the days before now: it stands there, and nobody gets a text about it. */
  bookedBefore: (l: Pick<NewBooking, 'calendarId' | 'contactId' | 'start' | 'title' | 'minutes'>[]) => void;
  /** These go to another day, each to its own hour when that's free there, else the nearest one. Everybody gets a text. Whoever has no room there stays where he is. */
  moveDay: (ids: ID[], day: number) => MovedDay;
}
export interface MovedDay { moved: { id: ID; from: string; to: string }[]; stay: ID[]; /** How many texts really went out. */ texts: number }
const dayAt = (t: number | string) => `${new Date(t).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })} at ${new Date(t).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
/** How these stand on the calendar when they were booked in the days before now. */
export const asBooked = (s: D, l: Pick<NewBooking, 'calendarId' | 'contactId' | 'start' | 'title' | 'minutes'>[]): Appointment[] => {
  const now = Date.now(); return l.flatMap((x, i): Appointment[] => { const c = s.calendars.find((y) => y.id === x.calendarId); if (!c) return []; const end = x.start + (x.minutes ?? minutesOf(c)) * MIN; return [{ id: newId('appt'), calendarId: c.id, contactId: x.contactId, title: x.title ?? c.name, startTime: new Date(x.start).toISOString(), endTime: new Date(end).toISOString(), status: 'confirmed', ...whoTakes(s, c, x.start, end), online: kindOf(c) === 'class' || undefined, location: kindOf(c) === 'class' ? `${s.account.street}, ${s.account.town}` : undefined, createdAt: new Date(weekday(now - (l.length - i) * 19 * 60 * MIN)).toISOString() }]; });
};
/** Where that one can stand on the other day: with the same person, at its own hour, else the nearest. */
export function roomOn(d: D, a: Appointment, day: number): Opening | undefined {
  const c = d.calendars.find((x) => x.id === a.calendarId), from = startOfDay(day), want = at(from, minuteOf(+new Date(a.startTime))); if (!c || kindOf(c) === 'class') return undefined;
  const ask = (userId?: ID) => openings(d, c, { minutes: Math.max(5, Math.round((+new Date(a.endTime) - +new Date(a.startTime)) / MIN)), serviceId: a.serviceId, userId, from, days: 0, step: 15, except: a.id }), l = ask(a.userId), all = l.length ? l : ask();
  return all.sort((x, y) => Math.abs(x.start - want) - Math.abs(y.start - want) || x.start - y.start)[0];
}
export const CALENDAR_COLORS = ['#039be5', '#7b61ff', '#0e9384', '#c4320a', '#fb8c00', '#d53f8c', '#33691e', '#616161'];

export const calendarSlice = (set: Put, get: Get): CalendarSlice => ({
  addCalendar: (x) => {
    const c: Calendar = { color: CALENDAR_COLORS[get().calendars.length % CALENDAR_COLORS.length], kind: 'turn', minutes: 30, ...x, id: newId('cal'), updatedAt: nowIso() };
    set((s) => ({ calendars: [...s.calendars, c] })); return c;
  },
  updateCalendar: (id, patch) => set((s) => ({ calendars: s.calendars.map((c) => (c.id === id ? { ...c, ...patch, id, updatedAt: nowIso() } : c)) })),
  removeCalendar: (id) => set((s) => ({ calendars: s.calendars.filter((c) => c.id !== id), appointments: s.appointments.filter((a) => a.calendarId !== id) })),
  bookOn: (x) => {
    const c = get().calendars.find((y) => y.id === x.calendarId); if (!c) return undefined;
    const minutes = x.minutes ?? minutesOf(c), open = openings(get(), c, { minutes, serviceId: x.serviceId, userId: x.userId, from: x.start, days: 0, step: 5 }).find((o) => o.start === x.start); if (!open) return undefined;
    const due = x.paid ? dueNow(get(), c, x.serviceId) : undefined, p = get().contacts.find((y) => y.id === x.contactId), title = titleFor(c, x.title ?? c.name, p);
    const a = get().addAppointment({ calendarId: c.id, contactId: x.contactId, title, startTime: new Date(open.start).toISOString(), endTime: new Date(open.end).toISOString(), userId: open.userId, withIds: open.withIds, serviceId: x.serviceId, location: x.location ?? whereOf(get(), c, undefined, p), notes: x.notes, online: x.online, ...(x.online && c.sure === false ? { status: 'unconfirmed' as const } : {}) });
    if (x.again && x.again.times > 1) get().repeatOn(a.id, x.again);
    if (!due) return a;
    // the same way a payment link does it: a bill, paid with the card that second
    const name = due.part === 'deposit' ? `Deposit, ${title}` : title, when = `${new Date(open.start).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })} at ${new Date(open.start).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' })}`;
    const v = get().addInvoice({ contactId: x.contactId, name, items: [{ name, unitPrice: due.part === 'deposit' ? due.now : due.price, ...(due.part === 'full' && x.serviceId ? { productId: x.serviceId } : {}) }], status: 'sent', dueInDays: 0, note: `Paid while booking, for ${when}.${due.left ? ` ${usd(due.left)} is left to pay then.` : ''}`, ...(due.part === 'deposit' ? { tax: null } : {}) });
    set((s) => ({ appointments: s.appointments.map((y) => (y.id === a.id ? { ...y, invoiceId: v.id, ...(due.left ? { left: due.left } : {}) } : y)) }));
    get().payInvoice(v.id, 'card'); return get().appointments.find((y) => y.id === a.id);
  },
  /* the deposit he paid while booking grows into the bill for all of it, and he's asked for what's left */
  billRest: (id) => {
    const a = get().appointments.find((y) => y.id === id), d = get().invoices.find((v) => v.id === a?.invoiceId); if (!a?.left || !d) return undefined; const name = d.name?.replace(/^Deposit, /, '') ?? a.title, v = get().fromDeposit(d.id, { contactId: a.contactId, name, items: [{ name, unitPrice: Math.round((d.total + a.left) * 100) / 100, productId: a.serviceId }], tax: null, dueInDays: 0 });
    if (v) { get().sendInvoice(v.id); set((s) => ({ appointments: s.appointments.map((y) => (y.id === id ? { ...y, left: undefined } : y)) })); } return v;
  },
  repeatOn: (id, x) => {
    const a = get().appointments.find((y) => y.id === id); if (!a) return 0; const long = +new Date(a.endTime) - +new Date(a.startTime), u = get().users.find((y) => y.id === a.userId), days = againDays(+new Date(a.startTime), x, (t) => !rests(t, t + long) && !!get().account.hours[new Date(t).getDay()] && !u?.daysOff?.includes(dayKey(t))), series = newId('series'), words = againWords(x);
    const more = days.slice(1).map((t, i): Appointment => ({ ...a, id: newId('appt'), startTime: new Date(t).toISOString(), endTime: new Date(t + long).toISOString(), invoiceId: undefined, left: undefined, moved: undefined, told: undefined, series: { id: series, no: i + 2, of: days.length, words }, createdAt: nowIso() }));
    set((s) => ({ appointments: [...s.appointments.map((y) => (y.id === id ? { ...y, series: { id: series, no: 1, of: days.length, words } } : y)), ...more].sort((p, q) => +new Date(p.startTime) - +new Date(q.startTime)) })); return days.length;
  },
  endSeries: (id, how, all, why) => {
    const a = get().appointments.find((y) => y.id === id); if (!a) return; const l = all && a.series ? get().appointments.filter((y) => y.series?.id === a.series!.id && y.startTime >= a.startTime && y.status !== 'cancelled').map((y) => y.id) : [id];
    if (how === 'delete') { set((s) => ({ appointments: s.appointments.filter((y) => !l.includes(y.id)) })); return; }
    // one word to the customer, not one for each of them
    const rest = l.filter((y) => y !== id); if (rest.length) set((s) => ({ appointments: s.appointments.map((y) => (rest.includes(y.id) ? { ...y, status: 'cancelled' as const, why } : y)) })); get().updateAppointment(id, { status: 'cancelled', ...(why ? { why } : {}) });
  },
  bookedBefore: (l) => set((s) => { const more = asBooked(s, l); return more.length ? { appointments: [...s.appointments, ...more].sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)) } : {}; }),
  moveDay: (ids, day) => {
    const out: MovedDay = { moved: [], stay: [], texts: 0 };
    for (const a of get().appointments.filter((x) => ids.includes(x.id) && x.status !== 'cancelled' && !x.blocked)) {
      if (dayKey(a.startTime) === dayKey(day)) continue; const to = roomOn(get(), a, day), p = get().contacts.find((c) => c.id === a.contactId); if (!to) { out.stay.push(a.id); continue; }
      const start = new Date(to.start).toISOString(); get().updateAppointment(a.id, { startTime: start, endTime: new Date(to.end).toISOString(), ...(to.userId ? { userId: to.userId } : {}) }, { quiet: true }); out.moved.push({ id: a.id, from: a.startTime, to: start });
      if (p && !p.dnd && get().write(p.id, `Hi ${p.firstName || p.lastName}, we have to move your time on ${dayAt(a.startTime)}. Your new time is ${dayAt(start)}. If that doesn't work for you, just write back.`, { channel: 'sms', auto: 'Day moved' })) out.texts += 1;
    }
    return out;
  },
});
/** "Tuesday at 11:00 AM, 4 of 12 places left" */
export const openWords = (o: Opening) => `${spoken(o.start)}${o.of ? `, ${o.left ? `${o.left} of ${o.of} places left` : 'full'}` : ''}`;
