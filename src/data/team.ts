/**
 * Alone, or with a team of six: the same business, the way it really stands then. Said once ("six loan officers"), and six names stand there, each one with his own customers, his own
 * cards on the board and his own days; in a trade that goes out, a column for each one on the schedule. Alone means alone: one calendar, one name, nobody else's anywhere.
 * No customer, no job and no sum gets lost: who had it hands it on. It's one new picture of the store, so "take that back" brings the old one back whole.
 */
import type { Appointment, Calendar, Contact, Conversation, ID, Job, Message, Opportunity, OwnList, Task, TimeEntry, User, Visit, WaStatus } from '@/types';
import { workMailOf } from './addresses';
import { addDays, at, dayKey, MIN, minuteOf, startOfDay } from './hours';
import { HERS, HIS, madePeople, NAMES, WOMEN, type Now } from './making';
import { roll } from './rand';

export interface TeamWay { /** How many work for him. 0 = he's alone. */ n: number; /** The names he said. */ names?: string[]; one: string; many: string; /** They go out to customers. */ out?: boolean; /** Each one has a calendar of his own. */ days?: boolean; /** What each of them does. */ does?: string[]; /** His word for customers, and who of them pays. */ people?: string; main?: string; /** Who was there and who had what, before he said anything about a team: "just me" and then "no, four guys" brings the same ones back. */ base?: Base }
export interface Base { users: User[]; calendars: Record<ID, ID[] | undefined>; appointments: Record<ID, ID | undefined> }
export const baseOf = (state: object): Base => { const s = state as unknown as Data; return { users: s.users, calendars: Object.fromEntries(s.calendars.map((c) => [c.id, c.userIds])), appointments: Object.fromEntries(s.appointments.map((a) => [a.id, a.userId])) }; };
/** One thing that really stands there now, and where. */
export interface Made { say: string; path: string; id?: ID }
/** Work that's done from a desk. */
const INSIDE = /\b(dispatch|phones?|papers?|bills?|books|desk|office|rent|leases?|owners?|shows?|sales|orders?|front)\b/i;
interface Data extends Now { appointments: Appointment[]; calendars: Calendar[]; opportunities: Opportunity[]; conversations: Conversation[]; messages: Message[]; visits: Visit[]; jobs: Job[]; timeEntries: TimeEntry[]; tasks: Task[]; statuses: WaStatus[]; areas: { userIds: ID[] }[]; teamChats: { with: ID[]; said: { by: ID }[] }[]; rights: { id: ID }[]; phoneNumbers: { forward?: string }[] }
type Any = Record<string, unknown>;

/** More than that on one screen is a wall of names. */
export const MOST = 40;
const HUES = ['#166cbf', '#0e9384', '#c4320a', '#6e54a4', '#3b7c0f', '#dd2590', '#8396c3', '#b54708', '#4e5ba6', '#067647', '#9f1ab1', '#175cd3', '#a15c07', '#107569', '#c01048', '#5925dc', '#344f7c', '#7a5c2e', '#2e7d6b', '#8a3ffc'];
/** What belongs to a team only stands there as long as the team does. */
const OURS = /_t\d+$/, TALK = /\b(?:calls?|talks?|meetings?|sessions?|one to one|owners|fittings?)\b/i, first = (n: string) => n.trim().split(/\s+/)[0] ?? '', cap = (w: string) => w.charAt(0).toUpperCase() + w.slice(1), esc = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), whole = (c: Contact) => `${c.firstName} ${c.lastName}`, iso = (t: number) => new Date(t).toISOString();

/** Who works there: the ones who fit stay, the ones he named come in, and the rest are names nobody in this business has yet. */
function crew(s: Data, w: TeamWay, me: User): User[] {
  const was = [...s.users, ...(w.base?.users ?? []).filter((u) => !s.users.some((x) => x.id === u.id))].filter((u) => u.id !== me.id), n = Math.min(MOST, Math.max(w.n, w.names?.length ?? 0)); if (!n) return [];
  const said = (w.names ?? []).map((x) => x.trim()).filter(Boolean).slice(0, n), named = said.map((x) => was.find((u) => u.name.toLowerCase() === x.toLowerCase() || first(u.name).toLowerCase() === x.toLowerCase()));
  const same = new RegExp(`\\b${esc(w.one)}s?\\b`, 'i'), fits = was.filter((u) => !named.includes(u) && (w.out ? u.field : !u.field && (same.test(u.title ?? '') || !/\b(?:papers?|phones?|bills?|desk|front|register|books|office|kitchen|storage|stockroom|supplies|bus|van)\b/i.test(u.title ?? ''))));
  const used = new Set([...[me, ...was].map((u) => first(u.name)), ...s.contacts.map((c) => c.firstName), ...said.map(first)]), lasts = new Set([...s.contacts.map((c) => c.lastName), ...s.users.map((u) => u.name.split(' ').slice(1).join(' '))]), key = `${s.account.name}team`, women = w.out ? 0 : was.filter((u) => WOMEN.has(first(u.name))).length / Math.max(1, was.length), pools = new Map<string, string[]>();
  const next = (kind: string, l: string[], not: Set<string>) => { if (!pools.has(kind)) { const all = [...l].sort((a, b) => roll(key + kind + a) - roll(key + kind + b)); pools.set(kind, [...all.filter((x) => !not.has(x)), ...all.filter((x) => not.has(x))]); } const p = pools.get(kind)!, x = p.shift()!; p.push(x); return x; };
  let seq = Math.max(0, ...s.users.map((u) => Number(u.id.match(/^u_t(\d+)$/)?.[1] ?? 0)));
  const fresh = (i: number, name?: string): User => {
    const g = i % 3 === 2 ? 1 : 0, her = !name && roll(`${key}w${i}`) < women, full = name ? name.split(/\s+/).map(cap).join(' ') : `${next(`${her ? 'h' : 'm'}${g}`, (her ? HERS : HIS)[g], used)} ${next(`l${g}`, NAMES[g], lasts)}`; seq++;
    return { id: `u_t${seq}`, name: full, email: workMailOf(full, s.account.name), avatarColor: HUES[0], role: 'user', phone: `(845) 555-01${String(20 + ((seq * 7) % 79)).padStart(2, '0')}`, status: 'active', home: [{ x: 40, y: 46 }, { x: 58, y: 40 }, { x: 46, y: 64 }, { x: 64, y: 56 }, { x: 36, y: 58 }, { x: 54, y: 32 }][seq % 6], sees: w.out ? 'no-money' : 'all' };
  };
  const team = [...said.map((x, i) => named[i] ?? fresh(i, x)), ...fits]; for (let i = team.length; i < n; i++) team.push(fresh(i));
  return team.slice(0, n).map((u, i): User => ({ ...u, title: u.title && w.does && w.does.length > 1 && !OURS.test(u.id) ? u.title : w.does?.length ? w.does[i % w.does.length] : cap(w.one), avatarColor: HUES[i % HUES.length], ...(w.out ? { field: true } : {}) }));
}

/** Hands things out evenly. Who has one keeps it as long as it isn't more than his share. `ok`: he can take this one. */
function share<T>(l: T[], to: ID[], has: (x: T) => ID | undefined, ok: (x: T, id: ID) => boolean = () => true, took: (x: T, id: ID) => void = () => undefined, all = new Map<ID, number>()): Map<T, ID> {
  const out = new Map<T, ID>(), load = new Map(to.map((id) => [id, 0])), most = Math.ceil(l.length / Math.max(1, to.length)), sum = [...all.values()].reduce((a, b) => a + b, 0), whole1 = Math.ceil((sum + l.length) / Math.max(1, to.length)), give = (x: T, id: ID) => { out.set(x, id); load.set(id, load.get(id)! + 1); all.set(id, (all.get(id) ?? 0) + 1); took(x, id); }, rest: T[] = [];
  for (const x of l) { const id = has(x); if (id !== undefined && load.has(id) && load.get(id)! < most && (all.get(id) ?? 0) < whole1 && ok(x, id)) give(x, id); else rest.push(x); }
  for (const x of rest) { const by = [...to].sort((a, b) => (sum ? 0 : load.get(a)! - load.get(b)!) || (all.get(a) ?? 0) - (all.get(b) ?? 0)); give(x, by.find((id) => ok(x, id)) ?? by[0]); }
  return out;
}

/** Nobody is at two places at once. What doesn't fit any more goes to the nearest free hour, the same day if there is one: what's over stays behind him, what comes stays ahead. */
function hours(now: number) {
  const busy = new Map<ID, [number, number][]>(), of = (id: ID) => busy.get(id) ?? busy.set(id, []).get(id)!, free = (id: ID, a: number, b: number) => !of(id).some(([x, y]) => x < b && y > a), put = (id: ID, a: number, b: number) => { of(id).push([a, b]); };
  const near = (id: ID, start: number, long: number): number | undefined => {
    const over = start < now, wants = minuteOf(start);
    for (let k = 0; k < 60; k++) {
      const d = addDays(startOfDay(start), over ? -k : k), g = new Date(d).getDay(), close = g === 5 ? 780 : 1080; if (g === 6) continue; let best: number | undefined;
      for (let m = 480; m + long / MIN <= close; m += 15) { const t = at(d, m); if ((over ? t + long <= now : t > now) && (best === undefined || Math.abs(m - wants) < Math.abs(minuteOf(best) - wants)) && free(id, t, t + long)) best = t; }
      if (best !== undefined) return best;
    }
  };
  return { free, put, seat: (id: ID, start: number, long: number): number => { const t = free(id, start, start + long) ? start : near(id, start, long) ?? start; put(id, t, t + long); return t; } };
}

/** The same sentence with somebody else's name in it, everywhere at once. What doesn't change stays the very same thing, so no page is drawn for nothing. */
function said(x: unknown, l: [RegExp, string][], id: Map<string, string>): unknown {
  if (typeof x === 'string') { const u = id.get(x); if (u) return u; let t = x; for (const [from, to] of l) t = t.replace(from, () => to); return t; }
  if (Array.isArray(x)) { let same = true, users = false; const y = x.map((v) => { const n = said(v, l, id); if (n !== v) { same = false; if (typeof v === 'string' && id.has(v)) users = true; } return n; }); return same ? x : users ? [...new Set(y)] : y; }
  if (x && typeof x === 'object' && Object.getPrototypeOf(x) === Object.prototype) { let same = true; const y: Any = {}; for (const [k, v] of Object.entries(x)) { const key = id.get(k) ?? k, n = k === 'id' ? v : said(v, l, id); if (n !== v || key !== k) same = false; y[key] = n; } return same ? x : y; }
  return x;
}
/** What stands beside the business: its plan, how his own menu looks. And where a customer can have the same first name as somebody who works there. */
const ASIDE = new Set(['plan', 'account', 'parts', 'made', 'brought', 'pins', 'focus', 'users', 'toasts']), THEIRS = new Set(['contacts', 'companies', 'runs', 'messages', 'conversations', 'opportunities', 'appointments', 'invoices', 'estimates', 'papers', 'reviews', 'reviewRequests', 'notifications', 'campaigns', 'written', 'askTalks']);

/** The business with this team in it: only what's different from now. */
export function teamOf(state: object, w: TeamWay, now = Date.now()): { patch: Any; made: Made[]; team: User[] } {
  const s0 = state as unknown as Data, kept = new Set([...s0.conversations.map((c) => c.contactId), ...s0.invoices.map((c) => c.contactId), ...s0.tasks.map((t) => t.contactId ?? '')]), mine = <T extends { id: ID }>(l: T[]) => (l.some((x) => OURS.test(x.id)) ? l.filter((x) => !OURS.test(x.id)) : l);
  // first the business without what the team before had brought along
  const gone0 = s0.contacts.filter((c) => OURS.test(c.id) && !kept.has(c.id)).map((c) => c.id), own0 = s0.calendars.filter((c) => OURS.test(c.id)), whoseCal = (l: Calendar[]) => { const shared = l.filter((c) => ((w.base?.calendars[c.id] ?? c.userIds)?.length ?? 2) > 1 && !c.off && c.kind !== 'class' && c.kind !== 'service'), n = (c: Calendar) => s0.appointments.filter((a) => a.calendarId === c.id).length, rest = shared.filter((c) => c !== l[0]); return (rest.length ? rest : shared).sort((a, b) => Number(TALK.test(b.name)) - Number(TALK.test(a.name)) || n(b) - n(a))[0]; };
  const calendars0 = mine(s0.calendars), from = calendars0.find((c) => c.id === own0[0]?.group) ?? whoseCal(calendars0) ?? calendars0[0];
  const s: Data = { ...s0, contacts: gone0.length ? s0.contacts.filter((c) => !gone0.includes(c.id)) : s0.contacts, calendars: calendars0, opportunities: mine(s0.opportunities), visits: mine(s0.visits), jobs: mine(s0.jobs), appointments: mine(s0.appointments).map((a) => (OURS.test(a.calendarId) ? { ...a, calendarId: from.id } : a)) };
  // managers, drivers: nobody said "guys", and still somebody has to go out to the customers. Whoever sits inside stays inside
  const me0 = s.users.find((u) => u.isCurrentUser) ?? s.users[0], team0 = crew(s, w, me0), sent = !w.out && team0.length > 0 && s.visits.length > 0 && s.users.some((u) => u.field) && !team0.some((u) => u.field), goes = sent ? (team0.filter((u) => !INSIDE.test(u.title ?? '')).length ? team0.filter((u) => !INSIDE.test(u.title ?? '')) : team0) : [], team = sent ? team0.map((u) => (goes.includes(u) ? { ...u, field: true, home: u.home ?? { x: 50, y: 50 } } : u)) : team0, alone = !team.length, me: User = alone && (w.out || s.users.some((u) => u.field)) ? { ...me0, field: true } : me0.field && !alone ? { ...me0, field: undefined } : me0, users = [me, ...team], ids = team.map((u) => u.id), gone = s.users.filter((u) => u !== me0 && !ids.includes(u.id));

  // the names: whoever isn't there any more is said by the one who has his work now
  const outside = gone.filter((u) => u.field), next = new Map<ID, User>(gone.map((u, i) => [u.id, alone || (w.out && !u.field) ? me : team[(w.out ? outside.indexOf(u) : team.length - 1 - (i % team.length)) % team.length]])), names = gone.map((u): [RegExp, string] => [new RegExp(`(?<![\\p{L}])${esc(u.name)}(?![\\p{L}])`, 'gu'), next.get(u.id)!.name]), firsts = gone.map((u): [string, RegExp, string] => [first(u.name), new RegExp(`(?<![\\p{L}])${esc(first(u.name))}(?![\\p{L}])`, 'gu'), first(next.get(u.id)!.name)]), theirs = new Set(s.contacts.map((c) => c.firstName)), id = new Map(gone.map((u) => [u.id, next.get(u.id)!.id]));
  const olds = new Set(s.users.map((u) => first(u.name))), hadAll = new Map(s.lists.flatMap((l) => l.fields.filter((f) => f.type === 'choice' && f.options?.length && f.options.every((o) => olds.has(o))).map((f) => [f.id, f.options!.includes(first(me.name))] as const)));
  const patch: Any = {}; if (gone.length) for (const [k, v] of Object.entries({ ...state, ...s })) if (v && typeof v === 'object' && !ASIDE.has(k)) patch[k] = said(k === 'rights' ? (v as Data['rights']).filter((r) => !id.has(r.id)) : v, [...names, ...firsts.filter(([f]) => !theirs.has(f) || !THEIRS.has(k)).map(([, a, b]): [RegExp, string] => [a, b])], id);
  const d = { ...s, ...patch } as Data;

  // whose customer is it
  const part = w.out ? [me.id] : users.map((u) => u.id), up = new Map<ID, Appointment[]>(), clock = hours(now), len = (a: { startTime: string; endTime: string }) => +new Date(a.endTime) - +new Date(a.startTime), hour = new Map<string, number>(), /** One hour with several people in it, a class: same calendar, same time, same person in front. */ sat = (a: Appointment) => `${a.calendarId}|${a.startTime}|${w.base?.appointments[a.id] ?? a.userId}`; d.appointments.forEach((a) => hour.set(sat(a), (hour.get(sat(a)) ?? 0) + 1));
  const crowd = (a: Appointment) => hour.get(sat(a))! > 1, there = d.appointments.filter((a) => a.status !== 'cancelled' && !a.blocked), open = new Set(d.opportunities.filter((o) => o.status === 'open').map((o) => o.contactId)), talks = new Set(d.conversations.filter((c) => !c.group).map((c) => c.contactId));
  const classes = new Map<string, { u: ID; t: number }>(); if (!w.out) for (const a of there) {
    if (!crowd(a) || classes.has(sat(a))) continue; const start = +new Date(a.startTime), long = Math.max(...there.filter((x) => sat(x) === sat(a)).map(len)), n = (u: ID) => [...classes.values()].filter((x) => x.u === u).length, had = a.userId && part.includes(a.userId) ? a.userId : undefined, by = [...part].sort((x, y) => n(x) - n(y)), most = Math.ceil((new Set(there.filter(crowd).map(sat)).size || 1) / part.length);
    const u = (had && n(had) < most && clock.free(had, start, start + long) ? had : by.find((x) => clock.free(x, start, start + long))) ?? by[0]; classes.set(sat(a), { u, t: clock.seat(u, start, long) });
  }
  if (!w.out) for (const a of there) if (!crowd(a)) (up.get(a.contactId) ?? up.set(a.contactId, []).get(a.contactId)!).push(a);
  const soon = (c: Contact) => up.get(c.id)?.some((a) => +new Date(a.startTime) > now), rank = (c: Contact) => (soon(c) ? 0 : open.has(c.id) ? 1 : talks.has(c.id) ? 2 : 3), whose = new Map<ID, ID>(), each = new Map<ID, number>();
  for (const r of [0, 1, 2, 3]) share(d.contacts.filter((c) => rank(c) === r), part, (c) => c.ownerId, (c, u) => !up.get(c.id)?.some((a) => !clock.free(u, +new Date(a.startTime), +new Date(a.endTime))), (c, u) => { whose.set(c.id, u); if (part.length > 1) up.get(c.id)?.forEach((a) => clock.put(u, +new Date(a.startTime), +new Date(a.endTime))); }, each);
  const of = (c: ID, or = me.id) => whose.get(c) ?? or; let contacts = d.contacts.map((c) => (c.ownerId === of(c.id) ? c : { ...c, ownerId: of(c.id) })), opportunities = d.opportunities.map((o) => (o.ownerId === of(o.contactId) ? o : { ...o, ownerId: of(o.contactId), followers: o.followers.filter((f) => f !== of(o.contactId)) }));
  const conversations = d.conversations.filter((c) => !(alone && c.group && c.group.members.every((x) => users.some((u) => u.name === x) || x === me.name))).map((c) => (c.group ? { ...c, group: { ...c.group, members: [...new Set([...c.group.members, ...(c.contactId === 'group_1' && !alone ? team.slice(0, 11).map((u) => u.name) : [])])] } } : c.assignedTo && c.assignedTo !== of(c.contactId) ? { ...c, assignedTo: of(c.contactId) } : c)), talked = new Set(conversations.map((c) => c.id));

  // who goes out to whom
  let visits = d.visits, jobs = d.jobs, timeEntries = d.timeEntries; const outs = w.out ? (alone ? [me.id] : ids) : users.filter((u) => u.field).map((u) => u.id);
  if (visits.length && (w.out || sent || alone || !outs.length)) {
    const go = outs.length ? outs : part, perDay = new Map<string, number>(), day = (t: string, u: ID) => perDay.get(dayKey(t) + u) ?? 0, total = new Map<ID, number>(), spoken = new Set(d.conversations.map((c) => c.contactId)), to = new Map(jobs.map((j) => [j.id, j.contactId])), many = new Map<string, number>(); visits.forEach((v) => many.set(dayKey(v.start), (many.get(dayKey(v.start)) ?? 0) + 1));
    const moved = new Map<ID, Visit>();
    for (const v of [...visits].sort((a, b) => Number(spoken.has(to.get(b.jobId)!)) - Number(spoken.has(to.get(a.jobId)!)) || +new Date(a.start) - +new Date(b.start))) {
      if (v.status === 'cancelled') { moved.set(v.id, { ...v, userIds: [go[0]] }); continue; }
      const a = +new Date(v.start), long = +new Date(v.end) - a, most = Math.ceil(many.get(dayKey(v.start))! / go.length), by = [...go].sort((x, y) => day(v.start, x) - day(v.start, y) || (total.get(x) ?? 0) - (total.get(y) ?? 0)), had = v.userIds.filter((u) => go.includes(u) && day(v.start, u) < most && clock.free(u, a, a + long)), free = by.filter((u) => !had.includes(u) && clock.free(u, a, a + long)), who = [...had, ...free].slice(0, Math.max(1, Math.min(v.userIds.length, go.length)));
      const t = who.length ? a : clock.seat(by[0], a, long), us = who.length ? who : [by[0]]; if (who.length) us.forEach((u) => clock.put(u, a, a + long));
      const n: Visit = { ...v, start: iso(t), end: iso(t + long), userIds: us }; us.forEach((u) => { perDay.set(dayKey(n.start) + u, day(n.start, u) + 1); total.set(u, (total.get(u) ?? 0) + 1); }); moved.set(v.id, n);
    }
    const was = new Map(visits.map((v) => [v.id, v])), nth = new Map<ID, number>(); visits = visits.map((v) => moved.get(v.id)!);
    timeEntries = timeEntries.flatMap((e) => { const v = moved.get(e.visitId), k = nth.get(e.visitId) ?? 0; if (!v) return [e]; if (k >= v.userIds.length && !e.edited) return []; nth.set(e.visitId, k + 1); const by = +new Date(v.start) - +new Date(was.get(v.id)!.start); return [{ ...e, userId: v.userIds[k % v.userIds.length], start: iso(+new Date(e.start) + by), ...(e.end ? { end: iso(+new Date(e.end) + by) } : {}) }]; });
    jobs = jobs.map((j) => { const l = visits.filter((v) => v.jobId === j.id), t = Math.min(...l.map((v) => +new Date(v.start))); return l.length && +new Date(j.createdAt) > t ? { ...j, createdAt: iso(t - 36e5) } : j; });
    if (!alone) {                                                                        // everyone has something to do: the next two days nobody's column is empty
      const like = visits.filter((v) => v.status === 'pending' && jobs.some((j) => j.id === v.jobId && j.lines.length && !j.siteOf)), busy = new Set(visits.filter((v) => v.status === 'pending').map((v) => to.get(v.jobId))), who = contacts.filter((c) => !busy.has(c.id) && c.street && !/supplier|works with|worker|partner/i.test(`${c.customFields.type ?? ''} ${c.tags.join(' ')}`)), want = team.length > 8 ? 1 : 2; let k = 0, no = Math.max(0, ...jobs.map((j) => Number(j.number.replace(/\D/g, '')) || 0));
      const more: [Visit, Job][] = [];
      if (like.length && who.length) for (let n = 0, done = 0; n < 6 && done < 2; n++) {
        const day0 = addDays(startOfDay(now), n), g = new Date(day0).getDay(), close = g === 5 ? 780 : 1020; if (g === 6 || at(day0, close - 90) < now) continue; done++;
        for (const u of sent ? outs : ids) for (let has = visits.filter((v) => v.userIds.includes(u) && dayKey(v.start) === dayKey(day0)).length; has < want; has++) {
          const v = like[k % like.length], j = jobs.find((x) => x.id === v.jobId)!, c = who[k % who.length], long = Math.min(+new Date(v.end) - +new Date(v.start), 180 * MIN); let t: number | undefined; for (let m = 480 + ((k * 45) % 120); m + long / MIN <= close; m += 15) if (at(day0, m) > now + 20 * MIN && clock.free(u, at(day0, m), at(day0, m) + long)) { t = at(day0, m); break; } if (t === undefined) break;
          k++; no++; clock.put(u, t, t + long); more.push([{ id: `vis_t${k}`, jobId: `job_t${k}`, title: v.title, start: iso(t), end: iso(t + long), userIds: [u], status: 'pending', notes: [], checklist: v.checklist.map((x, i) => ({ ...x, id: `ck_t${k}_${i}`, done: false })) }, { id: `job_t${k}`, number: `JOB-${String(no).padStart(6, '0')}`, title: j.title, contactId: c.id, lines: j.lines.map((x, i) => ({ ...x, id: `jl_t${k}_${i}` })), createdAt: iso(now - (3 + k) * 36e5), createdBy: me.id, notes: [], invoiceIds: [] }]);
        }
      }
      if (more.length) { visits = [...more.map(([v]) => v), ...visits]; jobs = [...more.map(([, j]) => j), ...jobs]; }
    }
  }

  // the calendar: everyone his own days
  const field = w.out ? new Map(share(there.filter((a) => (w.base && a.id in w.base.appointments ? w.base.appointments[a.id] : a.userId) !== me.id || alone).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), outs, (a) => a.userId, (a, u) => clock.free(u, +new Date(a.startTime), +new Date(a.endTime)), alone ? undefined : (a, u) => clock.put(u, +new Date(a.startTime), +new Date(a.endTime)))) : undefined;
  const spokenOf = (a: Appointment) => Number(talks.has(a.contactId)), at1 = new Map<ID, number>(); if (alone) for (const a of [...there].filter((x) => !crowd(x)).sort((x, y) => spokenOf(y) - spokenOf(x) || +new Date(x.startTime) - +new Date(y.startTime))) at1.set(a.id, clock.seat(me.id, +new Date(a.startTime), len(a)));
  let appointments = d.appointments.map((a): Appointment => { const group = classes.get(sat(a)), u = field ? field.get(a) ?? me.id : group?.u ?? of(a.contactId, a.userId ?? me.id), t = group?.t ?? at1.get(a.id), withIds = a.withIds?.filter((x) => x !== u && users.some((y) => y.id === x)); return a.userId === u && !a.withIds && (t === undefined || t === +new Date(a.startTime)) ? a : { ...a, userId: a.blocked ? me.id : u, ...(a.withIds ? { withIds: withIds!.length ? withIds : undefined } : {}), ...(t !== undefined ? { startTime: iso(t), endTime: iso(t + len(a)) } : {}) }; });
  const everyone = w.out ? ids : users.map((u) => u.id); let calendars = d.calendars.map((c): Calendar => { const had = w.base?.calendars[c.id] ?? s.calendars.find((x) => x.id === c.id)?.userIds; if (!had) return c; const l = alone ? [me.id] : had.length > 1 || (w.out && had.some((u) => (w.base?.users ?? s.users).find((x) => x.id === u)?.field)) ? everyone : c.userIds?.length ? c.userIds : [me.id]; return l.join() === c.userIds?.join() ? c : { ...c, userIds: l }; });

  if (!alone && !w.out) {                                                                // nobody of them sits there with an empty desk
    const count = <T>(l: T[], by: (x: T) => ID | undefined) => { const n = new Map<ID, number>(); l.forEach((x) => { const u = by(x); if (u) n.set(u, (n.get(u) ?? 0) + 1); }); return n; }, few = ids.flatMap((u) => Array.from({ length: Math.max(0, 3 - (count(contacts, (c) => c.ownerId).get(u) ?? 0)) }, () => u)), kind = (c: Contact) => !/supplier|works with|worker|partner|bank|lawyer|moved out/i.test(`${c.customFields.type ?? ''}`), his = (u: ID) => { const l = contacts.filter((c) => c.ownerId === u), k = l.filter(kind); return k.length ? k : l; };
    if (few.length) contacts = [...madePeople(few.length, { ...d, contacts }, { main: w.main, now }).map((c, i) => ({ ...c, id: `c_t${i + 1}`, ownerId: few[i], createdAt: iso(now - (i + 2) * 7 * 36e5), lastActivityAt: iso(now - (i + 1) * 5 * 36e5), notes: c.notes?.map((x, j) => ({ ...x, id: `note_c${i}_${j}`, by: few[i] })) })), ...contacts];
    const byId = new Map(contacts.map((c) => [c.id, c])), cards = opportunities.filter((o) => o.status === 'open' && byId.get(o.contactId) && o.name.includes(byId.get(o.contactId)!.lastName)), has = count(opportunities.filter((o) => o.status === 'open'), (o) => o.ownerId), more: Opportunity[] = [], busy = new Set(opportunities.map((o) => o.contactId));
    if (cards.length) for (const u of ids) for (let n = has.get(u) ?? 0; n < (ids.length > 12 ? 1 : 2); n++) {
      const l = his(u), c = l.find((x) => !busy.has(x.id)) ?? l[n % Math.max(1, l.length)], o = cards[(more.length * 3 + 1) % cards.length], was = byId.get(o.contactId)!; if (!c) break; busy.add(c.id);
      const word = (t: string, a: string, b: string) => t.split(a).join(b), name = word(word(word(o.name, was.street ?? '\u0000', c.street ?? ''), was.lastName, c.lastName), was.firstName, c.firstName).replace(/\b\d+ [A-Z]\w+ (?:Road|Lane|Street|Drive|Court|Avenue|Boulevard)\b/, c.street ?? '$&');
      more.push({ ...o, id: `opp_t${more.length + 1}`, name, contactId: c.id, businessName: undefined, ownerId: u, followers: [], urgent: undefined, ...(o.customFields ? { customFields: Object.fromEntries(Object.entries(o.customFields).filter(([k]) => k !== 'row')) } : {}), createdBy: 'Website', createdAt: iso(now - (more.length + 3) * 9 * 36e5), updatedAt: iso(now - (more.length + 1) * 6 * 36e5), lastActivityAt: iso(now - (more.length + 1) * 6 * 36e5), activity: { calls: 1, sms: 2, emails: 0, notes: 0, tasks: 0, appointments: 0 } } as Opportunity);
    }
    if (more.length) opportunities = [...more, ...opportunities];
    if (w.days) {
      const own = team.map((u, i): Calendar => ({ id: `cal_t${i + 1}`, name: u.name, color: u.avatarColor, kind: 'one', userIds: [u.id], ...(from.minutes ? { minutes: from.minutes } : {}), group: from.id })), calOf = new Map(own.map((c) => [c.userIds![0], c.id])); calendars = [...calendars, ...own]; appointments = appointments.map((a) => (a.calendarId === from.id && a.userId && calOf.has(a.userId) && !crowd(a) ? { ...a, calendarId: calOf.get(a.userId)! } : a));
      const next0 = count(appointments.filter((a) => a.status !== 'cancelled' && +new Date(a.startTime) > now && own.some((c) => c.id === a.calendarId)), (a) => a.userId), days = [1, 2, 3, 4, 5, 6].map((n) => addDays(startOfDay(now), n)).filter((d) => ![5, 6].includes(new Date(d).getDay())), titles = appointments.filter((a) => a.userId && a.title.length < 34 && !contacts.some((c) => a.title.includes(c.lastName)) && !/\d/.test(a.title)).map((a) => a.title), extra: Appointment[] = [];
      for (const u of ids) for (let n = next0.get(u) ?? 0; n < 2; n++) { const l = his(u), c = l[n % Math.max(1, l.length)]; if (!c) break; const k = extra.length, start = clock.seat(u, at(days[k % 3], 540 + ((k * 75) % 420)), (from.minutes ?? 30) * MIN); extra.push({ id: `appt_t${k + 1}`, calendarId: calOf.get(u)!, contactId: c.id, title: titles[(k * 3) % Math.max(1, titles.length)] ?? calendars[0].name, startTime: iso(start), endTime: iso(start + (from.minutes ?? 30) * MIN), status: 'confirmed', userId: u, createdAt: iso(now - (k + 2) * 4 * 36e5) }); }
      if (extra.length) appointments = [...appointments, ...extra];
    }
  }

  // his own lists that say who has it
  const whoIs = new Map(users.map((u) => [u.id, first(u.name)])), lists = hadAll.size ? d.lists.map((l) => { const f = l.fields.filter((x) => hadAll.has(x.id)); if (!f.length) return l; const who = l.fields.find((x) => x.type === 'customer')?.id; return { ...l, fields: l.fields.map((x) => (hadAll.has(x.id) ? { ...x, options: alone ? [first(me.name)] : [...(hadAll.get(x.id) || w.out === undefined && !team.length ? [first(me.name)] : []), ...team.map((u) => first(u.name))] } : x)), rows: l.rows.map((r, i) => { const v = { ...r.values }; for (const x of f) if (v[x.id]) { const o = who && !w.out ? whoIs.get(of(String(v[who]))) : undefined, all = alone ? [first(me.name)] : team.map((u) => first(u.name)); v[x.id] = o && (all.includes(o) || hadAll.get(x.id)) ? o : all[i % all.length]; } return { ...r, values: v }; }) }; }) : d.lists;
  // and the same on the customer himself: "Loan handled by"
  const hands = new Map<string, boolean>(); for (const c of s.contacts) for (const [k, v] of Object.entries(c.customFields)) if (k !== 'type') hands.set(k, (hands.get(k) ?? true) && olds.has(String(v)));
  const byHand = [...hands].filter(([, yes]) => yes).map(([k]) => k); if (byHand.length) contacts = contacts.map((c, i) => { const l = byHand.filter((k) => k in c.customFields); if (!l.length) return c; const now1 = alone ? first(me.name) : w.out ? first(team[i % team.length].name) : first(users.find((u) => u.id === c.ownerId)?.name ?? me.name); return l.every((k) => c.customFields[k] === now1) ? c : { ...c, customFields: { ...c.customFields, ...Object.fromEntries(l.map((k) => [k, now1])) } }; });
  const does = share(d.tasks, users.map((u) => u.id), (t) => t.assigneeId), chatWith = new Set<ID>();
  const teamChats = alone ? [] : d.teamChats.map((t) => { if (t.with.length > 1) return { ...t, with: ids }; const had = t.with[0], u = ids.includes(had) && !chatWith.has(had) ? had : ids.find((x) => !chatWith.has(x)) ?? had; chatWith.add(u); return u === had ? t : { ...t, with: [u], said: t.said.map((x) => (x.by === me.id ? x : { ...x, by: u })) }; });
  Object.assign(patch, { users, contacts, opportunities, conversations, messages: d.messages.filter((x) => talked.has(x.conversationId)), appointments, calendars, visits, jobs, timeEntries, lists, teamChats, tasks: d.tasks.map((t) => (does.get(t) === t.assigneeId ? t : { ...t, assigneeId: does.get(t) })), areas: w.out || sent ? d.areas.map((a) => ({ ...a, userIds: outs })) : d.areas });
  if (alone) { const names1 = gone.map((u) => first(u.name)), l = d.statuses.filter((_, i) => !names1.some((n) => new RegExp(`\\b${esc(n)}\\b`).test(String((s.statuses[i] as unknown as Any)?.words ?? '')))); patch.statuses = l.length > 3 ? l : d.statuses; patch.phoneNumbers = d.phoneNumbers.map((p) => (/office|everybody/i.test(p.forward ?? '') ? { ...p, forward: 'Your cell' } : p)); }
  for (const [k, v] of Object.entries(patch)) if (v === (state as Any)[k]) delete patch[k];

  const word = (w.people ?? 'customers').replace(/^people$/, 'contacts'), made: Made[] = alone ? [{ say: 'Just you, nobody else', path: '/settings/staff', id: me.id }] : [{ say: `${team.length} ${team.length === 1 ? w.one : w.many}`, path: '/settings/staff', id: ids[0] }];
  if (w.out) made.push({ say: alone ? 'Your whole day in one column' : `${team.length === 1 ? 'A column' : 'A column for each one'} on the schedule`, path: '/field-services/schedule' }); else if (alone) made.push({ say: 'One calendar day, yours', path: '/calendars' }); else if (w.days) made.push({ say: team.length === 1 ? 'A second calendar' : 'A calendar for each one', path: '/calendars' });
  if (alone) made.push({ say: `All ${contacts.length} ${word} are yours`, path: '/contacts' }); else if (!w.out) { const n = ids.map((u) => contacts.filter((c) => c.ownerId === u).length), o = ids.map((u) => opportunities.filter((x) => x.ownerId === u && x.status === 'open').length), span = (l: number[]) => { const a = Math.min(...l), b = Math.max(...l); return a === b ? `${a}` : `${a} to ${b}`; }; made.push({ say: `Their own ${word}, ${span(n)} each`, path: '/contacts' }, { say: `Their own cards on the board, ${span(o)} each`, path: '/opportunities' }); }
  else { const l = visits.filter((v) => v.status === 'pending'), n = new Set(l.flatMap((v) => v.userIds)).size; if (l.length && n) made.push({ say: `${l.length} visits ahead, shared out`, path: '/field-services/schedule' }); }
  return { patch, made, team };
}
