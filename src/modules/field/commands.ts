import { meant } from '@/assistant/one';
import type { Contact, ID, Job, User, Visit, VisitStatus } from '@/types';
import { addDays, at, dayKey, MIN, startOfDay, workday } from '@/data/hours';
import { busyOn, clash, closed, coverFor, dayRoute, does, drive, findTimes, inArea, isCrew, jobMinutes, jobStatus, jobTotal, live, miles, money, over, rulesOf, servicesOf, visitsOn } from '@/store/fieldMath';
import { TOWNS } from '@/data/people';
import { wordOf } from '@/store/fieldRules';
import { bare, fullName, look, sound } from '@/assistant/people';
import { num } from '@/assistant/num';
import { clock, dayName, readDay, readTime, spoken } from '@/assistant/time';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { focus } from '@/assistant/hands/screen';
import { inTown } from './ContactPicker';
import { sayField } from './settings/say';
import { cash, first, INVOICE, JOB, list, many } from './words';

/* Field services by voice: who goes where, when, and what's true afterwards. Every one uses the same store action as its button. */
const str = (v: unknown) => String(v ?? '').trim();
const yes = (v: unknown) => /^(y|true|sure|ok)/i.test(str(v));
const no = (v: unknown) => /^(n|false|don'?t)/i.test(str(v));
const SCHEDULE = '/field-services/schedule', JOBS = '/field-services/jobs';
const D = (t: number | string) => new Date(t);
/** "2 hours", "1 hour 30 minutes": said out loud. */
const long = (m: number) => { const r = Math.round(m), h = Math.floor(r / 60), x = r % 60; return [h && `${h} hour${h > 1 ? 's' : ''}`, (x || !h) && `${x} minute${x === 1 ? '' : 's'}`].filter(Boolean).join(' '); };
const customer = (c: Ctx, v?: Visit) => { const j = c.store().jobs.find((x) => x.id === v?.jobId); return c.store().contacts.find((x) => x.id === j?.contactId); };
const nameFor = (c: Ctx, v?: Visit) => { const p = customer(c, v); return p ? fullName(p) : 'the customer'; };
const names = (c: Ctx, v: Visit) => list(v.userIds.map((u) => first(c.store().users.find((x) => x.id === u))));
const crew = (c: Ctx) => { const l = c.store().users.filter(isCrew); if (!l.length) throw new Problem('Nobody stands on the field schedule yet. Who goes out to the customers?'); return l; };
const jobLine = (c: Ctx, id: ID) => { const s = c.store(), j = s.jobs.find((x) => x.id === id)!; return `${j.number}, ${j.title}, ${jobTotal(j) ? cash(jobTotal(j)).replace(/\.00$/, '') : j.lines.some((l) => l.productId) ? 'no charge' : 'no price yet'}, ${JOB[jobStatus(s, j)].label.toLowerCase()}`; };
const visitLine = (c: Ctx, id: ID) => { const v = c.store().visits.find((x) => x.id === id)!; return `${nameFor(c, v)}, ${v.anytime ? `${dayName(D(v.start))}, any time` : spoken(D(v.start))}, ${v.title}, ${v.userIds.length ? `with ${names(c, v)}` : 'nobody goes yet'}`; };

/** One of his people. A new name works here from now on, and somebody from the office can be sent too. */
function person(c: Ctx, name: unknown): User {
  const n = bare(str(name)), w = n.toLowerCase().split(' ')[0], all = c.store().users.filter((u) => u.status !== 'disabled'); if (!n) throw new Problem('Who goes?');
  const hit = all.find((u) => u.name.toLowerCase().split(' ').includes(w)) ?? all.find((u) => sound(u.name.split(' ')[0]) === sound(w)) ?? (/^(me|myself|i)$/i.test(n) ? all.find((u) => u.isCurrentUser) : undefined);
  if (!hit) return c.store().addStaff({ name: n.replace(/\b\p{L}/gu, (x) => x.toUpperCase()), title: 'Field', field: true });
  if (!hit.field) c.store().putOnSchedule(hit.id, true); return c.store().users.find((u) => u.id === hit.id)!;
}
/** Is this one of his people, and not a customer? */
const staff = (c: Ctx, name: unknown) => { const w = bare(str(name)).toLowerCase().split(' ')[0]; return w ? c.store().users.find((u) => u.name.toLowerCase().split(' ')[0] === w || sound(u.name.split(' ')[0]) === sound(w)) : undefined; };
const dayOf = (c: Ctx, words: unknown, or = workday(0, Date.now(), c.store().account.hours)) => { const d = readDay(str(words)); return d ? startOfDay(+d) : or; };

const jobsOf = (c: Ctx, p: Contact) => c.store().jobs.filter((j) => j.contactId === p.id && !j.cancelled).sort((a, b) => +D(b.createdAt) - +D(a.createdAt));
/** The job he means: by its number, by what it is, or the one that waits for this step. */
function job(c: Ctx, a: Args, want: (j: Job) => boolean = () => true): Job {
  const it = meant(c.store().jobs); if (it) return it;
  const s = c.store(), w = str(a.which || a.job || a.what).toLowerCase(), n = `${w} ${str(a.who)}`.match(/\d{2,6}/)?.[0]; if (n) { const j = s.jobs.find((x) => Number(x.number.replace(/\D/g, '')) === Number(n)); if (j) return j; }
  const p = c.find(str(a.who)), l = jobsOf(c, p); if (!l.length) throw new Problem(`${fullName(p)} has no job yet. What has to be done?`); return (w && l.find((j) => j.title.toLowerCase().includes(w))) || l.find(want) || l[0];
}
/** The visit he means: the one that's going on, today's, or the next one. */
function visit(c: Ctx, a: Args, open = true): Visit {
  const it = meant(c.store().visits); if (it) return it;
  const s = c.store(), u = a.with ? staff(c, a.with) : undefined, isStaff = !look(str(a.who), s.contacts).sure && staff(c, a.who), who = isStaff || (!a.who && u) || undefined, p = who ? undefined : c.find(str(a.who)), today = dayKey(Date.now());
  const all = s.visits.filter((v) => live(v) && (p ? customer(c, v)?.id === p.id : who ? v.userIds.includes(who.id) : true) && (!open || !over(v))), day = a.day ? dayKey(dayOf(c, a.day)) : '', l = day ? all.filter((v) => dayKey(v.start) === day) : all;
  const score = (v: Visit) => (v.status === 'checkedin' || v.status === 'onway' ? 0 : dayKey(v.start) === today ? 1 : +D(v.start) > Date.now() ? 2 : 3), one = [...l].sort((x, y) => score(x) - score(y) || (score(x) === 3 ? +D(y.start) - +D(x.start) : +D(x.start) - +D(y.start)))[0];
  if (!one) { const name = p ? fullName(p) : first(who); throw new Problem(p && jobsOf(c, p).some((j) => jobStatus(s, j) === 'unscheduled') ? `${name}'s job has no day yet. Should I find one?` : `${name} has nothing open on the field schedule.`, p ? { name: 'job.plan', args: { who: fullName(p) } } : undefined); } return one;
}

/** His words to services and add-ons out of the store: "boiler tune-up and a filter". */
function linesFor(c: Ctx, what: string, price?: number) {
  const s = c.store(), word = (x: string) => x.toLowerCase().replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !/^(the|and|for|with|his|her|new|has|needs?)$/.test(w));
  const whole = (x: string) => s.products.some((p) => p.name.toLowerCase() === x.replace(/^\d+\s*(x|times)?\s+/i, '').trim().toLowerCase()); // "Air filters, four" is one thing
  const l = what.split(/\s*;\s*/).flatMap((x) => (whole(x) ? [x.trim()] : x.split(/\s*(?:,(?!\s*\d)|\band\b|\bplus\b)\s*/i))).filter(Boolean).map((x) => { const q = x.match(/^(\d+)\s*(?:x|times)?\s+(.+)$/i), name = (q ? q[2] : x).replace(/^(a|an|the|another)\s+/i, '').trim(), mine = word(name), known = s.products.find((p) => p.name.toLowerCase() === name.toLowerCase()) ?? s.products.map((p) => { const his = word(p.name); return { p, n: mine.filter((w) => his.some((h) => h.startsWith(w.slice(0, 5)) || w.startsWith(h.slice(0, 5)))).length / Math.max(1, Math.min(mine.length, his.length)) }; }).filter((y) => y.n >= 0.5).sort((a, b) => b.n - a.n)[0]?.p;
    return { productId: known?.id, name: known?.name ?? name[0].toUpperCase() + name.slice(1), qty: q ? Number(q[1]) : 1, rate: known?.price, kind: known?.kind ?? ('service' as const) }; });
  if (price !== undefined && l.length) l[0] = { ...l[0], rate: price }; return l;
}
/** The job keeps his own words for it, unless they are the service's name anyway. */
const titled = (what: string, l: { name: string }[]) => { const w = what.replace(/\s+/g, ' ').trim(); return !w || /same|last time|again/i.test(w) || l.some((x) => x.name.toLowerCase().includes(w.toLowerCase())) ? undefined : (w[0].toUpperCase() + w.slice(1)).slice(0, 70); };

interface Place { start: number; userId: ID; drive: number; picked: boolean }
/** Where a visit fits: the hour he said, or the best one there is. When it doesn't work it says why, and what does. */
function place(c: Ctx, cmd: string, a: Args, o: { job: Job; minutes: number; user?: User; except?: ID; was?: number }): Place {
  const s = c.store(), w = str(a.when).toLowerCase(), said = /\d|noon|half past|\bat (one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)\b/.test(w) ? readTime(w) : undefined, day = readDay(w), p = s.contacts.find((x) => x.id === o.job.contactId), services = servicesOf(o.job), people = o.user ? [o.user] : crew(c);
  const part = /morning/.test(w) ? 'morning' as const : /afternoon/.test(w) ? 'afternoon' as const : undefined, ask = { minutes: o.minutes, contactId: p?.id, serviceIds: o.user ? undefined : services, userIds: o.user ? [o.user.id] : undefined, except: o.except };
  const again = (start: number, userId: ID) => ({ name: cmd, args: { ...a, when: `${dayKey(start)} at ${clock(D(start))}`, with: s.users.find((u) => u.id === userId)?.name } }), say = (x: { start: number; userId: ID }) => `${spoken(D(x.start))} with ${first(s.users.find((u) => u.id === x.userId))}`;
  const road = (u: User, start: number) => { const before = busyOn(s, u.id, start, o.except).reverse().find((b) => b.e <= start); return drive(before?.at ?? u.home, p?.spot); };
  const fixed = said !== undefined || (o.was !== undefined && !part && !/now|right away|soon|first/.test(w));
  if (fixed) {
    const minute = said ?? D(o.was!).getHours() * 60 + D(o.was!).getMinutes(), base = day ? startOfDay(+day) : o.was !== undefined ? startOfDay(o.was) : at(startOfDay(Date.now()), minute) > Date.now() && s.account.hours[new Date().getDay()] ? startOfDay(Date.now()) : workday(1, Date.now(), s.account.hours), start = at(base, minute), end = start + o.minutes * MIN;
    const near = (users?: ID[]) => findTimes(s, { ...ask, userIds: users ?? ask.userIds, from: base, days: 7 }).sort((x, y) => Math.abs(x.start - start) - Math.abs(y.start - start))[0], shut = closed(s, start, end) || (start < Date.now() - 5 * MIN ? 'That time is over already.' : '');
    if (shut) { const n = near(); throw new Problem(`${shut}${n ? ` ${say(n).replace(/^./, (x) => x.toUpperCase())}?` : ''}`, n && again(n.start, n.userId)); }
    const free = people.filter((u) => !u.daysOff?.includes(dayKey(start)) && !clash(s, u.id, start, end, o.except) && (o.user || does(u, services))).map((u) => ({ u, d: road(u, start) })).sort((x, y) => x.d - y.d); if (free[0]) return { start, userId: free[0].u.id, drive: free[0].d, picked: false };
    if (said === undefined) { const n = near(); if (n && dayKey(n.start) === dayKey(start)) return { ...n, picked: true }; }
    const u = o.user, hit = u && clash(s, u.id, start, end, o.except), why = !u ? `Everybody is out ${spoken(D(start))}.` : u.daysOff?.includes(dayKey(start)) ? `${first(u)} is off that day.` : `${first(u)} is ${hit?.visit ? `at ${nameFor(c, hit.visit)}` : 'taken'} until ${clock(D(hit!.e))}.`;
    const other = u && s.users.filter((x) => isCrew(x) && x.id !== u.id && !x.daysOff?.includes(dayKey(start)) && !clash(s, x.id, start, end, o.except) && does(x, services))[0], n = near(); if (other) throw new Problem(`${why} ${first(other)} is free then. Should ${first(other)} go?`, again(start, other.id));
    throw new Problem(n ? `${why} ${say(n).replace(/^./, (x) => x.toUpperCase())}?` : `${why} And nothing is open that week.`, n && again(n.start, n.userId));
  }
  const week = /next week/.test(w), from = day ? startOfDay(+day) : o.was !== undefined && part ? startOfDay(o.was) : undefined, soon = /\b(now|right away|asap|soon|first)\b/.test(w), l = findTimes(s, { ...ask, from, days: week ? 6 : from ? 1 : undefined, part }), x = soon ? l[0] : l.find((y) => y.best); if (x) return { ...x, picked: true };
  const n = findTimes(s, { ...ask, from: from ? addDays(from, 1) : undefined, days: 14 }).find((y) => y.best); throw new Problem(`${from ? `${dayName(D(from))} is full${part ? ` in the ${part}` : ''}.`.replace(/^./, (y) => y.toUpperCase()) : 'Nothing is open.'}${n ? ` ${say(n).replace(/^./, (y) => y.toUpperCase())}?` : ''}`, n && again(n.start, n.userId));
}
/** "Joel", or "Mrs. Stern" when that's all we have. */
const short = (p: Contact) => (!p.firstName || /^(mr|mrs|ms|miss|dr)\.?$/i.test(p.firstName) ? fullName(p) : p.firstName);
/** What went out to this customer since then: read out of the chat. */
const texted = (c: Ctx, p: Contact | undefined, from: number) => { const s = c.store(), ids = new Set(s.conversations.filter((v) => v.contactId === p?.id).map((v) => v.id)), l = s.messages.slice(from).filter((m) => ids.has(m.conversationId) && m.direction === 'outbound' && !m.event && !m.draft); return l.length ? `. ${short(p!)} got a text: "${l[l.length - 1].body}"` : ''; };
const where = (c: Ctx, p: Contact, a: Args) => { if (!a.where) return; const w = str(a.where), towns = w.split(/,\s*|\bin\b\s*/i).map((x) => x.trim()).filter(Boolean), town = [...towns].reverse().map((x) => inTown(x, p.id)).find((x) => x.spot), street = towns.find((x) => /\d/.test(x)); c.store().updateContact(p.id, { ...(street ? { street } : {}), ...(town ?? {}) }); };
/** The hour somebody was promised already, on the phone or in a text, and no visit stands there yet. */
const promised = (s: ReturnType<Ctx['store']>, id?: ID) => s.appointments.filter((x) => x.contactId === id && x.status !== 'cancelled' && +D(x.startTime) > Date.now() && !s.visits.some((v) => +D(v.start) === +D(x.startTime) && s.jobs.find((y) => y.id === v.jobId)?.contactId === id)).sort((x, y) => +D(x.startTime) - +D(y.startTime))[0];
const plan = (c: Ctx, cmd: string, a: Args, j: Job) => { const s = c.store(), p = s.contacts.find((x) => x.id === j.contactId), n = s.messages.length, long_ = num(a.minutes) ?? jobMinutes(s, j), user = a.with ? person(c, a.with) : undefined, held = str(a.when) ? undefined : promised(s, j.contactId); let kept = false, minutes = long_;
  if (held) c.store().removeAppointment(held.id); // now it's a visit, and it doesn't stand in its own way
  const x = (() => {
    const he = held && s.users.find((u) => u.id === held.userId && isCrew(u)), when = held && `${dayKey(+D(held.startTime))} at ${clock(D(held.startTime))}`;
    if (held) for (const [m, u] of [[long_, user ?? he], [long_, user], [60, user], [45, user]] as [number, User | undefined][]) if (m <= long_) try { const y = place(c, cmd, { ...a, when }, { job: j, minutes: m, user: u }); kept = true; minutes = m; return y; } catch (e) { if (!(e instanceof Problem)) throw e; }
    try { return place(c, cmd, a, { job: j, minutes: long_, user }); } catch (e) { if (held) { const { id: _, createdAt: __, ...rest } = held; c.store().addAppointment(rest); } throw e; }
  })();
  const v = c.store().addVisit({ jobId: j.id, start: x.start, minutes, userIds: [x.userId], tell: !no(a.tell) }); return { v, words: `${visitLine(c, v.id)}, ${long(x.drive)} drive${kept ? '. That\'s the hour that was promised' : x.picked && !a.when ? '. The best time there is, with the shortest drive' : x.picked ? '. No hour was said, so this is the best one' : ''}${texted(c, p, n)}` }; };

const STATUS: [RegExp, VisitStatus][] = [[/not (yet )?start|open again|back to/i, 'pending'], [/not (home|there)|no.?show|nobody/i, 'noshow'], [/cancel|call(ed)? off/i, 'cancelled'], [/way|coming|driving|left|leaving/i, 'onway'], [/done|finish|complete|ready/i, 'completed'], [/there|arriv|check|start|began|working|\bin\b/i, 'checkedin']];
async function status(c: Ctx, a: Args, to: VisitStatus) {
  const v = visit(c, a, to !== 'pending'), p = customer(c, v), n = c.store().messages.length; if (a.with) { const u = person(c, a.with); if (!v.userIds.includes(u.id)) c.store().moveVisit(v.id, { userId: u.id }); } if (!v.userIds.length && to === 'onway') throw new Problem(`Nobody goes to ${nameFor(c, v)} yet. Who should?`);
  c.store().setVisitStatus(v.id, to); await focus(c, 'visit', v.id, { text: nameFor(c, v) }); const s = c.store(), w = s.visits.find((x) => x.id === v.id)!, j = s.jobs.find((x) => x.id === v.jobId)!, t = s.timeEntries.filter((x) => x.visitId === v.id).reduce((m, x) => m + (+D(x.end ?? Date.now()) - +D(x.start)) / MIN, 0);
  const more = to === 'onway' ? `${texted(c, p, n) || '. No text goes out for that right now'}` : to === 'completed' ? `${t >= 1 ? `, ${long(t)} there` : ''}. ${JOB[jobStatus(s, j)].label}${jobStatus(s, j) === 'ready' ? `: ${cash(jobTotal(j))}` : ''}` : ''; const who = names(c, w), is = w.userIds.length > 1 ? 'are' : 'is', at_ = nameFor(c, w), say: Record<VisitStatus, string> = { pending: `the visit at ${at_} is open again`, onway: `${who} ${is} on the way to ${at_}`, checkedin: `${who} ${is} at ${at_}, the clock runs`, completed: `${who} ${is} done at ${at_}`, noshow: `nobody was there at ${at_}. It needs another day`, cancelled: `the visit at ${at_} is cancelled`, invalid: `the visit at ${at_} doesn't count` };
  return { did: `${say[w.status]}${more}`, point: { id: v.id } };
}

export const commands: Command[] = [
  // ── a job, from the first word to the bill ─────────────
  { name: 'job.make', does: 'puts in a new job for a customer. With a day or a worker it also stands on the schedule', needs: { who: 'customer', 'what?': 'what has to be done, his words, several with ; between. "same as last time" works too', 'price?': 'when he said one', 'where?': 'street and town', 'when?': 'his words', 'with?': 'who goes', 'note?': 'what the worker has to know' }, screen: (a) => (a.when || a.with ? SCHEDULE : JOBS),
    async run(a, c) {
      const p = c.make(str(a.who)); where(c, p, a); const what = str(a.what), old = /same|last time|again/i.test(what) ? jobsOf(c, p)[0] : undefined, l = old ? old.lines.map(({ id: _id, ...x }) => x) : what ? linesFor(c, what, num(a.price)) : []; if (!l.length) throw new Problem(`What does ${fullName(p)} need?`);
      const j = c.store().addJob({ contactId: p.id, title: titled(what, l), lines: l }); if (a.note) c.store().addJobNote(j.id, str(a.note)); if (a.when || a.with) { const r = plan(c, 'job.make', a, j); await focus(c, 'visit', r.v.id, { text: fullName(p) }); return { did: `${j.number} for ${r.words}`, point: { id: r.v.id } }; }
      await focus(c, 'job', j.id, { text: j.number }); return { did: `${fullName(p)}: ${jobLine(c, j.id)}, no day yet`, point: { id: j.id, text: j.number } };
    } },
  { name: 'job.plan', does: 'gives a job its day, hour and worker. When he names no time it takes the best one: who is free, does that work and has the shortest drive. The customer gets a text', needs: { who: 'customer', 'when?': 'his words, may be only a day or "morning"', 'with?': 'who goes', 'what?': 'only when there is no job yet: what has to be done', 'minutes?': '', 'tell?': 'no, when the customer should get no text' }, screen: SCHEDULE,
    async run(a, c) {
      const p = c.make(str(a.who)); let l = jobsOf(c, p).filter((j) => !j.closed); const w = str(a.what).toLowerCase(), named = w ? l.filter((j) => j.title.toLowerCase().includes(w) || w.includes(j.title.toLowerCase())) : l;
      if (!named.length && w) { const x = linesFor(c, str(a.what)); l = [c.store().addJob({ contactId: p.id, title: titled(str(a.what), x), lines: x })]; } else l = named; if (!l.length) throw new Problem(`${fullName(p)} has no open job. What has to be done?`);
      const s = c.store(), j = l.find((x) => jobStatus(s, x) === 'unscheduled') ?? l.find((x) => jobStatus(s, x) === 'action') ?? l[0], r = plan(c, 'job.plan', a, j); await focus(c, 'visit', r.v.id, { text: fullName(p) }); return { did: r.words, point: { id: r.v.id } };
    } },
  { name: 'job.move', does: 'moves a visit to another hour, or gives it to somebody else. The customer gets a text', needs: { who: 'customer', 'when?': 'new time in his words', 'with?': 'who goes now', 'day?': 'which visit, when there are several', 'tell?': 'no, when the customer should get no text' }, screen: SCHEDULE,
    async run(a, c) {
      const v = visit(c, { ...a, with: undefined }), p = customer(c, v), was = +D(v.start), minutes = (+D(v.end) - was) / MIN, user = a.with ? person(c, a.with) : c.store().users.find((u) => u.id === v.userIds[0]), j = c.store().jobs.find((x) => x.id === v.jobId)!; if (!a.when && !a.with) throw new Problem('To when, or to whom?');
      // only somebody else goes: it stays at its hour. He said so, also when that one has something then; he hears it
      if (a.with && !a.when && user && !user.daysOff?.includes(dayKey(was))) {
        if (v.userIds[0] === user.id) throw Problem.already(`That's how it stands already: ${visitLine(c, v.id)}.`); const before = names(c, v), hit = clash(c.store(), user.id, was, was + minutes * MIN, v.id); c.store().moveVisit(v.id, { userId: user.id, tell: false }); await focus(c, 'visit', v.id, { text: fullName(p!) });
        return { did: `${visitLine(c, v.id)}${before ? `, was with ${before}` : ''}${hit ? `. ${first(user)} has ${hit.visit ? nameFor(c, hit.visit) : 'something else'} at the same time` : ''}`, point: { id: v.id } };
      }
      const x = place(c, 'job.move', a, { job: j, minutes, user, except: v.id, was }), n = c.store().messages.length, before = names(c, v); if (x.start === was && v.userIds[0] === x.userId) throw new Problem(`That's how it stands already: ${visitLine(c, v.id)}.`);
      c.store().moveVisit(v.id, { start: x.start, userId: x.userId, tell: !no(a.tell) }); await focus(c, 'visit', v.id, { text: fullName(p!) }); return { did: `${visitLine(c, v.id)}, was ${spoken(D(was))}${before && before !== names(c, c.store().visits.find((y) => y.id === v.id)!) ? ` with ${before}` : ''}${x.picked ? '. That hour was taken, so it is the nearest open one' : ''}${texted(c, p, n)}`, point: { id: v.id } };
    } },
  { name: 'job.status', does: 'a worker is on the way, is there, is done, or nobody was home. "On the way" texts the customer', needs: { who: 'customer', is: 'on the way, there, done, no show, cancelled or not started', 'with?': 'who' }, screen: SCHEDULE,
    run(a, c) { const w = str(a.is || a.status), to = STATUS.find(([r]) => r.test(w))?.[1]; if (!to) throw new Problem('Is it on the way, there, or done?'); return status(c, a, to); } },
  { name: 'job.done', does: 'the work at a customer is finished: the clock stops and the job is ready to bill', needs: { who: 'customer', 'note?': 'what was done' }, screen: SCHEDULE,
    async run(a, c) { const v = visit(c, a); if (a.note) c.store().addVisitNote(v.id, str(a.note)); return status(c, a, 'completed'); } },
  { name: 'job.invoice', does: 'makes the invoice out of a job, with everything that stands on it', needs: { who: 'customer', 'which?': 'when there are several', 'send?': 'yes, when it should go out right away' }, screen: JOBS,
    async run(a, c) {
      const s = c.store(), j = job(c, a, (x) => jobStatus(s, x) === 'ready') , open = money(s, j); if (open.invoiced && !open.left) { await focus(c, 'job', j.id, { text: j.number }); const v = s.invoices.find((x) => j.invoiceIds.includes(x.id)); if (v && s.messages.some((m) => m.ref?.id === v.id && m.auto && Date.now() - +D(m.createdAt) < 6e5)) return { did: `${v.number}, ${cash(v.total)}, went out by itself the moment the job was done, with a button to pay`, point: { id: v.id, text: v.number } }; throw new Problem(`That one is billed already: ${v?.number}, ${cash(v?.total ?? 0)}, ${INVOICE[v?.status ?? 'sent'].label.toLowerCase()}.`); }
      const v = c.store().invoiceJob(j.id); if (!v || !v.total) throw new Problem(`There's no price on ${j.number} yet. How much is it?`); if (yes(a.send)) c.store().sendInvoice(v.id); await focus(c, 'job', j.id, { text: j.number }); const now = c.store().invoices.find((x) => x.id === v.id)!; return { did: `${now.number} for ${fullName(c.store().contacts.find((x) => x.id === now.contactId)!)}, ${now.lineItems.map((l) => l.name).join(' and ')}, ${cash(now.total)}, ${now.status === 'draft' ? 'a draft, not sent yet' : 'sent with a button to pay'}`, point: { id: v.id, text: now.number } };
    } },
  { name: 'job.add', does: 'puts something more on a job, or a part that was used', needs: { who: 'customer', what: 'his words, several with ; between', 'price?': '' }, screen: JOBS,
    async run(a, c) { const j = job(c, { who: a.who, which: a.which }, (x) => !x.closed); linesFor(c, str(a.what), num(a.price)).forEach((l) => c.store().addJobLine(j.id, l)); await focus(c, 'job', j.id, { text: j.number }); const n = c.store().jobs.find((x) => x.id === j.id)!; return { did: `on ${jobLine(c, j.id)}: ${n.lines.map((l) => `${l.name} ${cash(l.rate * l.qty).replace(/\.00$/, '')}`).join(', ')}`, point: 'field.job.scope' }; } },
  { name: 'job.note', does: 'writes on a job what the worker has to know: third floor, side door, a dog', needs: { who: 'customer', words: 'the note' }, screen: JOBS,
    async run(a, c) { const j = job(c, { who: a.who, which: a.which }, (x) => !x.closed); c.store().addJobNote(j.id, str(a.words)); await focus(c, 'job', j.id, { text: j.number }); return { did: `note on ${j.number}: "${c.store().jobs.find((x) => x.id === j.id)!.notes[0].body}". It stands on the worker's phone too`, point: 'field.job.notes' }; } },
  { name: 'job.cancel', does: 'cancels a job. What was done stays, what was coming goes off the schedule', needs: { who: 'customer', 'which?': '' }, screen: JOBS,
    async run(a, c) { const v = meant(c.store().visits), j = v ? c.store().jobs.find((x) => x.id === v.jobId)! : job(c, a, (x) => !x.closed && jobStatus(c.store(), x) !== 'closed');
      // only that day of it: the other days of the job stay
      if (v && c.store().visits.some((x) => x.jobId === j.id && x.id !== v.id && !over(x))) { c.store().removeVisit(v.id); return { did: `${nameFor(c, v)}, ${v.title}, ${dayName(D(v.start))}, is off the schedule. The other days of the job stay`, point: { id: j.id } }; }
      c.store().cancelJob(j.id); await focus(c, 'job', j.id, { text: j.number }); return { did: `${jobLine(c, j.id)}`, point: { id: j.id } }; } },
  { name: 'job.open', does: 'opens a job with everything about it', needs: { who: 'customer, or the number of the job', 'which?': 'when there are several' }, screen: JOBS, looks: true,
    async run(a, c) { const j = job(c, a), s = c.store(), m = money(s, j), l = s.visits.filter((v) => v.jobId === j.id && live(v)); await focus(c, 'job', j.id, { text: j.number }); return { did: `${fullName(s.contacts.find((x) => x.id === j.contactId)!)}: ${jobLine(c, j.id)}. ${l.length ? l.map((v) => `${spoken(D(v.start))} with ${names(c, v) || 'nobody yet'}, ${wordOf(rulesOf(s), v).toLowerCase()}`).join('; ') : 'No visit yet'}. ${m.invoiced ? `Billed ${cash(m.invoiced)}, ${m.out ? `${cash(m.out)} still open` : 'all paid'}` : 'Not billed'}`, point: { id: j.id } }; } },
  { name: 'job.waiting', does: 'which jobs have no day yet', screen: SCHEDULE, looks: true,
    run(_a, c) { const s = c.store(), l = s.jobs.filter((j) => jobStatus(s, j) === 'unscheduled' || (!!j.action && !s.visits.some((v) => v.jobId === j.id && v.status === 'pending'))); c.store().setFocus('job'); return { did: l.length ? `${many(l.length, 'job')} without a day: ${l.slice(0, 6).map((j) => `${fullName(s.contacts.find((x) => x.id === j.contactId)!)}, ${j.title}`).join('; ')}` : 'every job has a day' }; } },

  // ── time ───────────────────────────────────────────────
  { name: 'job.find', does: 'who can go, and when: the best and the earliest free time, with the drive', needs: { 'who?': 'customer', 'what?': 'what for', 'when?': 'a day, morning, or "now"', 'with?': 'only this worker', 'minutes?': '' }, screen: SCHEDULE, looks: true,
    async run(a, c) {
      crew(c); const s = c.store(), p = a.who ? c.find(str(a.who)) : undefined, j = p && jobsOf(c, p).find((x) => !x.closed), l = a.what ? linesFor(c, str(a.what)) : [], ids = l.length ? l.filter((x) => x.kind === 'service' && x.productId).map((x) => x.productId!) : servicesOf(j), minutes = num(a.minutes) ?? (l.length ? l.reduce((t, x) => t + (s.products.find((y) => y.id === x.productId)?.minutes ?? 0) * x.qty, 0) || 60 : j ? jobMinutes(s, j) : 60), w = str(a.when), d = readDay(w), u = a.with ? staff(c, a.with) : undefined;
      const t = findTimes(s, { minutes, contactId: p?.id, serviceIds: ids, from: d ? startOfDay(+d) : undefined, days: d ? 1 : undefined, part: /morning/.test(w) ? 'morning' : /afternoon/.test(w) ? 'afternoon' : undefined, userIds: u ? [u.id] : undefined }); if (!t.length) throw new Problem(`Nobody has ${long(minutes)} free ${d ? dayName(d) : 'this week'}.`); const best = t.find((x) => x.best)!, say = (x: typeof best) => `${spoken(D(x.start))}, ${first(s.users.find((y) => y.id === x.userId))}, ${long(x.drive)} drive`;
      const then = /now|right away|asap/i.test(w) ? [...new Map(t.filter((x) => dayKey(x.start) === dayKey(t[0].start)).map((x) => [x.userId, x])).values()].map((x) => t.find((y) => y.userId === x.userId)!) : []; await focus(c, 'day', dayKey((then[0] ?? best).start), { text: '' });
      return { did: then.length ? `who can go first: ${then.sort((x, y) => x.start - y.start).map(say).join('; ')}` : best === t[0] ? `best and earliest: ${say(best)}` : `best: ${say(best)}. Earliest: ${say(t[0])}` };
    } },
  { name: 'job.time', does: 'how long somebody worked, or how long the work at a customer took', needs: { 'who?': 'a worker or a customer, none means everybody', 'when?': 'today, yesterday, this week or last week' }, screen: '/field-services/timesheets', looks: true,
    run(a, c) {
      const s = c.store(), w = str(a.when).toLowerCase(), seen = a.who ? look(str(a.who), s.contacts) : undefined, u = a.who && !seen?.sure ? staff(c, a.who) : undefined, p = a.who && !u ? c.find(str(a.who)) : undefined, today = startOfDay(Date.now()), sunday = addDays(today, -new Date().getDay());
      const [from, to, word] = p && !w ? [0, Infinity, ''] : /last week/.test(w) ? [addDays(sunday, -7), sunday, 'last week'] : /yesterday/.test(w) ? [addDays(today, -1), today, 'yesterday'] : /today/.test(w) ? [today, addDays(today, 1), 'today'] : [sunday, addDays(sunday, 7), 'this week'], min = (l: typeof s.timeEntries) => l.reduce((t, x) => t + (+D(x.end ?? Date.now()) - +D(x.start)) / MIN, 0);
      const l = s.timeEntries.filter((t) => +D(t.start) >= from && +D(t.start) < to && (p ? customer(c, s.visits.find((v) => v.id === t.visitId))?.id === p.id : u ? t.userId === u.id : true)); if (!l.length) throw new Problem(`No time stands there for ${p ? fullName(p) : u ? first(u) : 'anybody'}${word ? ` ${word}` : ''}.`);
      if (p) return { did: `${fullName(p)}: ${l.map((t) => `${first(s.users.find((x) => x.id === t.userId))}, ${dayName(D(t.start))} ${clock(D(t.start))} to ${t.end ? clock(D(t.end)) : 'now'}, ${long(min([t]))}`).join('; ')}` };
      const by = [...new Set(l.map((t) => t.userId))].map((id) => ({ id, m: min(l.filter((t) => t.userId === id)) })).sort((x, y) => y.m - x.m); return { did: `${word}: ${by.map((x) => `${first(s.users.find((y) => y.id === x.id))} ${long(x.m)}`).join(', ')}${by.length > 1 ? `, together ${long(min(l))}` : `, ${many(new Set(l.map((t) => t.visitId)).size, 'visit')}`}` };
    } },

  // ── the day and the people ─────────────────────────────
  { name: 'field.day', does: "what's on the field schedule on a day", needs: { 'when?': 'a day, today when he said none' }, screen: SCHEDULE, looks: true,
    async run(a, c) { const s = c.store(), d = dayOf(c, a.when), l = visitsOn(s, d); await focus(c, 'day', dayKey(d), { text: '' }); return { did: l.length ? `${dayName(D(d))}, ${many(l.length, 'visit')}: ${l.slice(0, 9).map((v) => `${clock(D(v.start))} ${nameFor(c, v)}, ${v.title}, ${names(c, v) || 'nobody yet'}`).join('; ')}${l.length > 9 ? ` and ${l.length - 9} more` : ''}` : `nothing ${dayName(D(d))}` }; } },
  { name: 'job.crew', does: 'who does what on a day, person by person', needs: { 'when?': 'a day, today when he said none', 'who?': 'only this worker' }, screen: SCHEDULE, looks: true,
    async run(a, c) { const s = c.store(), d = dayOf(c, a.when), u = a.who ? staff(c, a.who) : undefined, l = u ? [u] : crew(c); await focus(c, 'day', dayKey(d), { text: '' }); return { did: `${dayName(D(d))}: ${l.map((x) => { const v = visitsOn(s, d, x.id); return `${first(x)}: ${x.daysOff?.includes(dayKey(d)) ? 'off' : v.length ? v.map((y) => `${clock(D(y.start))} ${nameFor(c, y)} (${wordOf(rulesOf(s), y).toLowerCase()})`).join(', ') : 'free'}`; }).join('; ')}`, ...(u ? { point: { id: u.id } } : {}) }; } },
  { name: 'crew.sick', does: "one of his own team isn't coming that day (a builder's sub is house.off): his visits go to who is free and closest. First without sure: then he hears who takes what and how many customers get a text", needs: { who: 'the worker', 'when?': 'a day, today when he said none', 'sure?': 'yes, only after he heard it and said yes' }, screen: SCHEDULE,
    async run(a, c) {
      const u = staff(c, a.who); if (!u) throw new Problem(`There's no ${str(a.who) || 'worker'} on the team. Who isn't coming?`); const s = c.store(), d = dayOf(c, a.when), l = coverFor(s, u.id, d), day = dayName(D(d)); await focus(c, 'day', dayKey(d), { text: '' });
      const say = (x: (typeof l)[number]) => { const v = s.visits.find((y) => y.id === x.visitId)!, n = customer(c, v)?.lastName ?? 'one'; return !x.slot ? `nobody is free for ${n}` : `${n} goes to ${first(s.users.find((y) => y.id === x.slot!.userId))}${x.slot.start === +D(v.start) ? ', same time' : `, ${x.sameDay ? `at ${clock(D(x.slot.start))}` : spoken(D(x.slot.start))}`}`; }, texts = l.filter((x) => { const v = s.visits.find((y) => y.id === x.visitId)!; return x.slot && x.slot.start !== +D(v.start) && !customer(c, v)?.dnd; }).length;
      if (l.length && !yes(a.sure)) throw new Problem(`${first(u)} has ${many(l.length, 'visit')} ${day}: ${l.map(say).join('; ')}. ${texts ? `${many(texts, 'customer')} ${texts > 1 ? 'get' : 'gets'} a text.` : 'Everybody keeps the same time.'} Do it?`, { name: 'crew.sick', args: { ...a, sure: 'yes' } });
      const n = s.messages.length, done = c.store().coverDay(u.id, d, { tell: true }), now = c.store(), sent = now.messages.slice(n).filter((m) => m.direction === 'outbound' && !m.event).length, left = done.filter((x) => !x.userId).length; await focus(c, 'day', dayKey(d), { text: '' });
      return { did: `${first(u)} is off ${day}${done.length ? `. ${done.filter((x) => x.userId).map((x) => { const v = now.visits.find((y) => y.id === x.visitId)!; return `${nameFor(c, v)}: ${names(c, v)}, ${x.sameDay ? clock(D(v.start)) : spoken(D(v.start))}`; }).join('; ')}. ${sent ? `${many(sent, 'text')} went out` : 'Nobody had to be told'}${left ? `, ${many(left, 'visit')} still without anybody` : ''}` : ', nothing stood there'}` };
    } },
  { name: 'crew.back', does: 'somebody who was off that day comes after all', needs: { who: 'the worker', 'when?': '' }, screen: SCHEDULE,
    async run(a, c) { const u = person(c, a.who), d = dayOf(c, a.when), k = dayKey(d); c.store().updateStaff(u.id, { daysOff: (u.daysOff ?? []).filter((x) => x !== k) }); await focus(c, 'day', k, { text: '' }); return { did: `${first(u)} works ${dayName(D(d))}`, point: { id: u.id } }; } },
  { name: 'crew.phone', does: "shows what a worker has on the phone: that day's visits, on my way, check in, done. No prices", needs: { 'who?': 'the worker', 'when?': '' }, screen: SCHEDULE, looks: true,
    async run(a, c) { const all = crew(c), d = dayOf(c, a.when), u = (a.who && staff(c, a.who)) || all.find((x) => visitsOn(c.store(), d, x.id).some((v) => !over(v))) || all[0]; await focus(c, 'worker', `${u.id}|${dayKey(d)}`, 'field.phone'); const l = visitsOn(c.store(), d, u.id); return { did: `${first(u)}'s phone, ${dayName(D(d))}: ${l.length ? l.map((v) => `${clock(D(v.start))} ${nameFor(c, v)}`).join(', ') : 'nothing that day'}. The staff sees the work and the address, never a price`, point: 'field.phone' }; } },
  { name: 'route.best', does: 'puts one worker\'s day in the order with the shortest drive. First without sure: he sees before and after, and how many customers get another time', needs: { 'who?': 'the worker, none means the one who can save the most', 'when?': 'a day', 'sure?': 'yes, only after he heard it and said yes' }, screen: SCHEDULE,
    async run(a, c) {
      const s = c.store(), all = a.who ? [person(c, a.who)] : crew(c), free = (u: User, d: number) => visitsOn(s, d, u.id).filter((v) => v.status === 'pending' && v.userIds.length === 1).map((v) => v.id), first0 = dayOf(c, a.when), days = a.when ? [first0] : Array.from({ length: 6 }, (_, i) => addDays(first0, i));
      const tries = days.flatMap((d) => all.filter((u) => free(u, d).length > 1).map((u) => ({ u, d, p: s.planRoute(u.id, d, free(u, d))! }))), win = (x: (typeof tries)[number]) => (x.p.moves.length ? x.p.before.drive - x.p.after.drive : 0), best = (a.who || a.when ? tries.filter((x) => x.d === (tries[0]?.d ?? 0)) : tries).sort((x, y) => win(y) - win(x))[0];
      if (!best) throw new Problem(`${a.who ? `${first(all[0])} has` : 'Nobody has'} two visits that could change places${a.when ? ` ${dayName(D(first0))}` : ''}.`); const { u, d, p } = best, day = dayName(D(d)); await focus(c, 'route', `${u.id}|${dayKey(d)}`, 'field.route');
      if (win(best) <= 0) return { did: `${first(u)}'s way ${day} is the shortest already: ${long(p.before.drive)} on the road`, point: 'field.route.map' }; const texts = p.moves.filter((m) => !customer(c, s.visits.find((v) => v.id === m.visitId))?.dnd).length, sum = `${long(p.before.drive)} on the road now, ${long(p.after.drive)} in the better order, ${miles(p.before.km - p.after.km)} miles less, home by ${clock(D(p.after.home))} instead of ${clock(D(p.before.home))}`;
      if (!yes(a.sure)) throw new Problem(`${first(u)}, ${day}: ${sum}. ${many(texts, 'customer')} ${texts === 1 ? 'gets' : 'get'} another time and a text. Should I?`, { name: 'route.best', args: { who: u.name, when: dayKey(d), sure: 'yes' } });
      c.store().applyRoute(p, { tell: true }); await focus(c, 'day', dayKey(d), { text: '' }); const now = dayRoute(c.store(), u, d); return { did: `${first(u)}, ${day}: ${now.stops.map((x) => `${clock(D(x.start))} ${x.contact ? x.contact.lastName : ''}`).join(', ')}. ${long(now.drive)} on the road, home by ${clock(D(now.home))}. ${many(texts, 'text')} went out`, point: 'field.map' };
    } },

  // ── before it's a job ──────────────────────────────────
  { name: 'request.make', does: 'writes down what a customer asks for, before it is a job', needs: { who: 'customer', what: 'what for', 'about?': 'the story, in the customer\'s words', 'where?': 'street and town', 'from?': 'how it came in' }, screen: '/field-services/requests',
    async run(a, c) { const p = c.make(str(a.who)); where(c, p, a); const l = linesFor(c, str(a.what)), r = c.store().addRequest({ contactId: p.id, title: l[0]?.name ?? str(a.what), about: str(a.about), serviceIds: l.filter((x) => x.productId && x.kind === 'service').map((x) => x.productId!), from: str(a.from) || 'Phone' }); await focus(c, 'request', r.id, { text: r.number }); return { did: `${r.number}, ${fullName(p)}: ${r.title}${r.about ? `, "${r.about}"` : ''}. New`, point: { id: r.id } }; } },
  { name: 'request.job', does: 'makes a job out of a request', needs: { who: 'customer' }, screen: JOBS,
    async run(a, c) { const p = c.find(str(a.who)), r = c.store().requests.find((x) => x.contactId === p.id && x.status !== 'converted' && x.status !== 'archived'); if (!r) throw new Problem(`${fullName(p)} has no open request.`); const j = c.store().jobFromRequest(r.id)!; await focus(c, 'job', j.id, { text: j.number }); return { did: `${r.number} is ${jobLine(c, j.id)}`, point: { id: j.id } }; } },
  // ── how it all works ───────────────────────────────────
  { name: 'field.setting', does: 'changes one setting of field services: what customers pick on the booking page (time, window, only a date), booked at once or a request, notice, how far ahead, slots, deposit or pay in person, the arrival window, another word for a visit status, who gets which message, drive time, clock, invoice by itself, Book online on Google', needs: { what: 'which setting, in his words, or the old name of a status', to: 'how it should be: on, off, a number, a time, the new name' }, screen: '/field-services/settings',
    async run(a, c) { if (!str(a.what)) throw new Problem('Which setting?'); const r = sayField(c.store, str(a.what), str(a.to)); await focus(c, 'setting', r.tab, `field.side.${r.tab}`); return { did: r.did, point: r.tab === 'page' ? 'field.settings.page' : `field.side.${r.tab}` }; } },
  { name: 'field.area', does: 'how far his people go: the circle around his town in miles, and a travel fee for a job in it. He sees which customers live in it', needs: { 'miles?': 'the new radius', 'fee?': 'the travel fee for a job, 0 takes it off', 'around?': 'the town in the middle' }, screen: '/field-services/services?tab=areas',
    run(a, c) {
      const s = c.store(), x = s.areas[0], t = a.around ? TOWNS.find((y) => y[0].toLowerCase() === str(a.around).toLowerCase()) : undefined, r = num(a.miles), fee = a.fee === undefined ? undefined : num(a.fee) ?? 0; if (!x) throw new Problem('No service area stands there yet.'); if (a.around && !t) throw new Problem(`${str(a.around)} isn't one of the towns on the map: ${TOWNS.map((y) => y[0]).join(', ')}.`); if (r !== undefined && (r < 1 || r > 25)) throw new Problem('Between 1 and 25 miles.');
      const spot = t ? { x: t[2], y: t[3] } : x.spot, radius = r === undefined ? x.radius : Math.round(r), towns = TOWNS.filter((y) => inArea({ ...x, radius, spot }, { spot: { x: y[2], y: y[3] } })).map((y) => y[0]); s.updateArea(x.id, { radius, spot, towns, ...(fee === undefined ? {} : { fee: fee || undefined }) });
      const now = c.store(), l = now.contacts.filter((y) => y.spot), inside = l.filter((y) => now.areas.some((z) => inArea(z, y))).length; return { did: `${many(radius, 'mile')} around ${t?.[0] ?? x.name}: ${towns.join(', ') || 'no whole town'}. ${inside} of ${l.length} customers live in it${fee ? `. Travel fee ${cash(fee)}, it goes on every new job there` : ''}` };
    } },
  { name: 'field.checklist', does: 'makes a checklist for the workers, or changes one: what has to be done on a visit, for every job or only for some services. Visits that are still to come get it at once', needs: { name: 'its name', items: 'what has to be done, ; between. "must" behind one that has to be done', 'for?': 'one of his services, or a customer when it is only for that job. None means every job', 'add?': 'yes, when these come on top of what stands there' }, screen: '/field-services/settings?tab=checklists',
    async run(a, c) {
      const s = c.store(), name = str(a.name), said = str(a.items).split(/\s*[;\n]\s*/).map((x) => x.trim()).filter(Boolean), was = rulesOf(s).checklists.find((l) => l.name.toLowerCase() === name.toLowerCase()) ?? (name ? rulesOf(s).checklists.find((l) => l.name.toLowerCase().includes(name.toLowerCase())) : undefined); if (!said.length) throw new Problem('What has to stand on it?');
      const made = said.map((x, i) => { const must = /\bmust\b|\brequired\b|!$/i.test(x), t = x.replace(/[\s,(]*\b(a |is a )?(must|required)\b[)\s]*|!$/gi, '').trim(); return { id: `i_${s.visits.length}_${Date.now()}_${i}`, title: `${t[0].toUpperCase()}${t.slice(1)}`, must, kind: 'check' as const }; }), items = was && yes(a.add) ? [...was.items, ...made] : made;
      const w = str(a.for), hits = w && !/^(all|every|each|everybody|any)/i.test(w) ? linesFor(c, w).map((l) => l.productId).filter((x): x is ID => !!x) : [], p = w && !hits.length ? look(w, s.contacts) : undefined, forJob = p?.hit && p.sure ? jobsOf(c, p.hit).find((j) => !j.closed) : undefined; if (w && !hits.length && !forJob && !/^(all|every|each|everybody|any)/i.test(w)) throw new Problem(`${w} isn't one of the services. For every job?`, { name: 'field.checklist', args: { ...a, for: 'every job' } });
      const l = c.store().putChecklist({ id: was?.id, name: was?.name ?? (name ? `${name[0].toUpperCase()}${name.slice(1)}` : 'Checklist'), items, for: hits.length ? hits : forJob ? [] : was && !w ? was.for : 'all' }); if (forJob) c.store().attachChecklist(forJob.id, l.id); await focus(c, 'setting', 'checklists', { id: l.id, text: l.name });
      const now = c.store(), on = now.visits.filter((v) => !over(v) && v.checklist.some((x) => x.list === l.id)).length; return { did: `"${l.name}", ${many(l.items.length, 'item')}: ${l.items.map((x) => `${x.title}${x.must ? ' (required)' : ''}`).join(', ')}. ${l.for === 'all' ? 'For every job' : l.for.length ? `For ${list(l.for.map((x) => now.products.find((q) => q.id === x)?.name ?? ''))}` : `Only for ${forJob!.number}`}, it stands on ${many(on, 'visit')} that ${on === 1 ? 'is' : 'are'} still to come`, point: { id: l.id, text: l.name } };
    } },
  { name: 'field.open', does: 'opens a page of field services', needs: { page: 'home, schedule, visits, requests, estimates, jobs, invoices, timesheets, staff, service areas, services or settings' }, looks: true,
    async run(a, c) { const w = str(a.page).toLowerCase(), l: [RegExp, string, string][] = [[/sched|calend|board|map/, SCHEDULE, 'the schedule'], [/visit|list/, '/field-services/visits', 'all visits'], [/request/, '/field-services/requests', 'the requests'], [/estim|quote/, '/field-services/estimates', 'the estimates'], [/job/, JOBS, 'the jobs'], [/invoice|bill/, '/field-services/invoices', 'the invoices from jobs'], [/time|hour/, '/field-services/timesheets', 'the timesheets'], [/setting|check|rule/, '/field-services/settings', 'the field settings'], [/staff|area|service/, '/field-services/services', 'services and staff'], [/./, '/field-services', 'the overview']], hit = l.find(([r]) => r.test(w)) ?? l[l.length - 1]; await c.go(hit[1]); return { did: `${hit[2]} ${/s$/.test(hit[2]) ? 'are' : 'is'} open` }; } },
];
