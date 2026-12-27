/** When: the hours of the business, of one of his people and of one calendar; closed hours again; calendars in groups; hours somebody worked. */
import type { Args, Command, Ctx } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { Big, cut, onDay, plainKind, rows, str, whenFor, yes } from '@/assistant/rows';
import { which } from '@/assistant/which';
import { lastSaid } from '@/assistant/ask/head';
import { write } from '@/modules/automations/write';
import { num } from '@/assistant/num';
import { clock, readDay, readTime } from '@/assistant/time';
import { person } from '@/modules/settings/commands';
import { useMore } from '@/modules/calendars/more';
import { dayKey } from '@/data/hours';
import type { Appointment, Calendar, Hours, TimeEntry } from '@/types';
import type { StoreState } from '@/store/useStore';

type S = StoreState;
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], AVAIL = '/calendars?tab=settings', MANAGE = '/calendars?tab=settings';
const at = (w: string) => readTime(w) ?? readTime(`at ${w}`), say = (m: number) => clock(new Date(new Date().setHours(0, m, 0, 0))), long = (m: number) => (m % 1440 === 0 && m ? `${m / 1440} day${m === 1440 ? '' : 's'}` : m >= 60 && m % 60 === 0 ? `${m / 60} hour${m === 60 ? '' : 's'}` : `${m} minutes`);
/** "Sunday to Thursday", "Monday; Wednesday", "every day", "Friday": as numbers of the week. */
export function daysSaid(words: string): number[] {
  const w = words.toLowerCase(), l = DAYS.map((d) => d.toLowerCase()), i = (x: string) => l.findIndex((d) => d.startsWith(x.slice(0, 3))), out = new Set<number>(); if (!w || /\b(every ?day|all days|the whole week|all week|each day|always)\b/.test(w)) return [0, 1, 2, 3, 4, 5];
  if (/\bweek ?days?\b|\bworking days\b/.test(w)) [1, 2, 3, 4, 5].forEach((x) => out.add(x)); const D = '(sun|mon|tue|wed|thu|fri|sat)[a-z]*';
  for (const m of w.matchAll(new RegExp(`\\b${D}\\s*(?:to|till|until|through|-)\\s*${D}\\b`, 'g'))) for (let k = i(m[1]), n = 0; n < 7; k = (k + 1) % 7, n++) { out.add(k); if (k === i(m[2])) break; }
  for (const m of w.matchAll(new RegExp(`\\b${D}\\b`, 'g'))) out.add(i(m[1])); if (!out.size) throw new Problem(`Which days is "${words}"?`); return [...out].sort();
}
/** The week with these days changed. Friday ends at one, and Saturday stays closed. */
function week(was: Hours, a: Args): { hours: Hours; line: string } {
  const days = daysSaid(str(a.days)), closed = yes(a.closed) || /^(closed|off|no|none)$/i.test(str(a.from)), only = yes(a.only), from = str(a.from) && !closed ? at(str(a.from)) : undefined; let to = str(a.to) ? at(str(a.to)) : undefined; if (!closed && str(a.from) && from === undefined) throw new Problem(`What time is "${str(a.from)}"?`); if (!closed && str(a.to) && to === undefined) throw new Problem(`What time is "${str(a.to)}"?`);
  if (!closed && from === undefined && to === undefined && !only) throw new Problem('From when until when?'); if (days.length === 1 && days[0] === 6 && !closed) throw new Problem('Saturday stays closed here.');
  if (from !== undefined && to !== undefined && to <= from && to < 720) to += 720; if (from !== undefined && to !== undefined && to <= from) throw new Problem('That ends before it begins.');
  const hours = was.map((h, i): [number, number] | null => { if (!days.includes(i)) return only ? null : h; if (closed || i === 6) return null; const b = from ?? h?.[0] ?? 540, e = Math.min(i === 5 ? 780 : 1440, to ?? h?.[1] ?? 1020); return e > b ? [b, e] : null; });
  const on = days.filter((d) => d !== 6), first = hours[on[0]], name = on.length > 2 && on[on.length - 1] - on[0] === on.length - 1 ? `${DAYS[on[0]]} to ${DAYS[on[on.length - 1]]}` : on.map((d) => DAYS[d]).join(', '); return { hours, line: closed ? `${name} closed` : `${name} ${first ? `${say(first[0])} to ${say(first[1])}` : 'closed'}${on.length > 1 && on.includes(5) && hours[5] && first && hours[5][1] !== first[1] ? `, Friday until ${say(hours[5][1])}` : ''}` };
}
const HOURS = { 'days?': '"Sunday to Thursday", "Friday", every day if he said nothing', 'from?': '', 'to?': '', 'closed?': 'yes for days off', 'only?': 'yes: closed on all other days' };
const same = (a?: Hours, b?: Hours) => JSON.stringify(a) === JSON.stringify(b);

/* ── calendars ── */
/** A calendar, or one service that has none yet: then it gets its own, with the hours of the business. "No root canals on Thursdays" */
const calsFor = (c: Ctx, w: string): Calendar[] => { const s = c.store(); try { return which(cals(s), w); } catch (e) { const low = w.toLowerCase().replace(/^(the|all|a|an) /, '').replace(/s$/, ''), p = low.length > 3 ? s.products.find((x) => x.name.toLowerCase().includes(low)) : undefined; if (!p) throw e; const made = s.addCalendar({ name: p.name, serviceIds: [p.id], ...(p.minutes ? { minutes: p.minutes } : {}), hours: s.account.hours }); return [c.store().calendars.find((x) => x.id === made.id) ?? made]; } };
const cals = (s: S) => plainKind<Calendar>('calendar', 'calendars', s.calendars, (x) => x.name, { nouns: 'calendar|calendars' });
const minutes = (w: string) => { if (/^(no|none|0)$/i.test(w)) return 0; const n = num(w) ?? (/\b(an?|one)\b/i.test(w) ? 1 : undefined); if (n === undefined) throw new Problem(`How long is "${w}"?`); return Math.round(n * (/day/i.test(w) ? 1440 : /week/i.test(w) ? 10080 : /hour|hr/i.test(w) ? 60 : 1)); };

/* ── closed hours ── */
const shut = (s: S) => { const now = Date.now(); return plainKind<Appointment>('closed time', 'closed times', s.appointments.filter((x) => x.blocked && +new Date(x.endTime) > now && x.status !== 'cancelled').sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), (x) => x.title, { also: (x) => `${onDay(x.startTime)} ${DAYS[new Date(x.startTime).getDay()]}`, came: (x) => +new Date(x.startTime), nouns: 'closed time|closed times|closed hours|blocked time|blocks|block', rule: (w) => { const d = readDay(w); return d ? s.appointments.filter((x) => x.blocked && dayKey(x.startTime) === dayKey(+d)) : undefined; } }); };

/* ── groups of calendars ── */
interface Group { id: string; name: string; has: number }
const groups = (s: S): Group[] => [...new Set([...useMore.getState().groups, ...s.calendars.map((c) => c.group ?? '').filter(Boolean)])].map((name) => ({ id: `group:${name}`, name, has: s.calendars.filter((c) => c.group === name).length }));
const groupKind = (s: S) => plainKind<Group>('group of calendars', 'groups of calendars', groups(s), (x) => x.name, { nouns: 'group|groups' });
const inGroup = (s: S, name: string) => s.calendars.filter((c) => c.group === name);
const setGroups = (f: (l: string[]) => string[]) => useMore.setState((x) => ({ groups: [...new Set(f(x.groups))] }));

/* ── hours worked ── */
const worked = (s: S) => plainKind<TimeEntry>('worked time', 'worked times', [...s.timeEntries].sort((a, b) => +new Date(b.start) - +new Date(a.start)), (x) => `${s.users.find((u) => u.id === x.userId)?.name ?? ''}, ${onDay(x.start)}`, { also: (x) => s.visits.find((v) => v.id === x.visitId)?.title ?? '', whose: (x) => s.users.find((u) => u.id === x.userId)?.name ?? '', came: (x) => +new Date(x.start), nouns: 'time|times|hours|entry|entries' });
const move = (iso: string, w: string) => { const m = at(w); if (m === undefined) throw new Problem(`What time is "${w}"?`); const d = new Date(iso); d.setHours(0, m, 0, 0); return d.toISOString(); };

/** He himself wants to be left alone on that day. The business stays open: his calls go somewhere else. */
const MYSELF = /\b(?:phones?|calls?|call me|rings?|ringing|reach(?:ed)?|bothered?|disturb\w*|leave me|let me|without me|i'?m (?:in|not|off|out|away|at|on)|i am|i (?:don't|do not|can't|won't|want|have|go|measure|sit|travel|exist)|my (?:day|kids|wife|family|cell|own))\b/i, SHUT = /\b(?:we(?:'re| are)? (?:closed|off|not open|don't (?:work|open))|we close|(?:store|office|shop|business|warehouse|place)(?:'s| is| stays)? (?:closed|shut|not open)|closed (?:on|every|all)|nobody (?:works|is here)|no work|don't open)\b/i;
export const commands: Command[] = [
  { name: 'business.hours', does: 'when the business is open: nobody can book outside of it, and the AI on the phone says it', needs: HOURS, screen: AVAIL,
    async run(a, c) {
      const his = lastSaid(); if (yes(a.closed) && str(a.days) && his && MYSELF.test(his) && !SHUT.test(his)) { const d = str(a.days), r = await write.run({ name: `Quiet ${d.replace(/,? and /g, ' and ')}`.slice(0, 40), when: `A call comes in on ${d.replace(/s\b/g, '')}`, start: 'ivr', steps: [{ do: 'phoneai', words: 'He\'s not in today, but I can help you. What do you need?' }, { do: 'tell', who: 'me', words: '{name} called: {said}' }] }, c); return { ...r, did: `the business stays open, only his phone is quiet. ${r.did}` }; }
      const s = c.store(), w = week(s.account.hours, a); if (same(w.hours, s.account.hours)) throw Problem.already('It stands like that already.'); s.setAccount({ hours: w.hours }); return { did: `open: ${w.line}` };
    } },
  { name: 'staff.hours', does: 'when one of his people works, other than the business: "Rivky only works until two". Nobody gets booked with that person outside of it', needs: { who: 'the name', ...HOURS, 'usual?': 'yes: like the business again' }, screen: AVAIL,
    run(a, c) { const s = c.store(), u = /^(me|i|myself)$/i.test(str(a.who)) ? s.users.find((x) => x.isCurrentUser)! : person(c, str(a.who)); if (yes(a.usual)) { if (!u.hours) throw Problem.already(`${u.name} works like the business already.`); c.patch({ users: s.users.map((x) => (x.id === u.id ? { ...x, hours: undefined } : x)) }); return { did: `${u.name} works when the business is open` }; } const was = u.hours ?? s.account.hours, w = week(was, a); if (same(w.hours, was)) throw Problem.already(`${u.name} works like that already.`); c.patch({ users: s.users.map((x) => (x.id === u.id ? { ...x, hours: w.hours } : x)) }); return { did: `${u.name} works ${w.line}`, point: { id: u.id } }; } },
  { name: 'calendar.hours', does: 'when one, some or all calendars can be booked, other than the hours of the business', needs: { which: '', ...HOURS, 'usual?': 'yes: like the business again' }, screen: MANAGE,
    run(a, c) { const l = calsFor(c, str(a.which)); if (yes(a.usual)) { l.forEach((x) => c.store().updateCalendar(x.id, { hours: undefined })); return { did: `${l.map((x) => x.name).join(', ')}: open like the business` }; } let line = ''; l.forEach((x) => { const w = week(x.hours ?? c.store().account.hours, a); line = w.line; c.store().updateCalendar(x.id, { hours: w.hours }); }); return { did: `${l.map((x) => x.name).join(', ')} can be booked ${line}`, point: { id: l[0].id } }; } },
  { name: 'calendar.limits', does: 'how a calendar fills up: time kept free after each one, how long before at the latest, the most in a day, how many at the same hour (tables, chairs)', needs: { which: '', 'between?': '"15 minutes", none', 'notice?': '"4 hours", "a day", none', 'per_day?': 'a number, none', 'at_once?': 'how many at the same hour, one = one at a time' }, screen: MANAGE,
    run(a, c) {
      const l = which(cals(c.store()), a.which), p: Partial<Calendar> = { ...(str(a.between) ? { gap: minutes(str(a.between)) || undefined } : {}), ...(str(a.notice) ? { notice: minutes(str(a.notice)) || undefined } : {}), ...(str(a.per_day) ? { most: /^(no|none|any)/i.test(str(a.per_day)) ? undefined : Math.round(num(a.per_day) ?? 0) || undefined } : {}), ...(str(a.at_once) ? { together: Math.round(num(a.at_once) ?? 1) > 1 ? Math.round(num(a.at_once)!) : undefined } : {}) }; if (!Object.keys(p).length) throw new Problem('What should hold: time between two, how long before, or how many a day?');
      l.forEach((x) => c.store().updateCalendar(x.id, p)); return { did: `${l.map((x) => x.name).join(', ')}: ${['gap' in p && (p.gap ? `${long(p.gap)} free after each one` : 'nothing kept free in between'), 'notice' in p && (p.notice ? `at the latest ${long(p.notice)} before` : 'also at the last minute'), 'most' in p && (p.most ? `${p.most} a day at most` : 'as many a day as fit'), 'together' in p && (p.together ? `${p.together} at the same hour` : 'one at a time')].filter(Boolean).join(', ')}`, point: { id: l[0].id } };
    } },
  ...rows<Appointment>({ area: 'closed', kind: shut, screen: '/calendars', like: '"lunch", "on Tuesday"', gone: 'that time can be booked again', line: (x) => `"${x.title}", ${onDay(x.startTime)}, ${long(Math.round((+new Date(x.endTime) - +new Date(x.startTime)) / 6e4))}`, put: (c, id, p) => c.patch({ appointments: c.store().appointments.map((x) => (x.id === id ? { ...x, ...p } : x)) }), drop: (c, id) => c.patch({ appointments: c.store().appointments.filter((x) => x.id !== id) }),
    set: { when: ['another day or hour', (v, x) => { const s = whenFor(v, +new Date(x.startTime)); return { startTime: s, endTime: new Date(+new Date(s) + (+new Date(x.endTime) - +new Date(x.startTime))).toISOString() }; }], minutes: ['how long', (v, x) => ({ endTime: new Date(+new Date(x.startTime) + minutes(v) * 6e4).toISOString() })], what: ['what for', (v) => ({ title: Big(v) })], who: ['whose time', (v, _x, c) => ({ userId: person(c, v).id })] } }),
  { name: 'calgroup.make', does: 'puts calendars together in a group', needs: { name: '', 'calendars?': 'which ones' }, screen: MANAGE,
    run(a, c) { const name = Big(str(a.name)); if (groups(c.store()).some((g) => g.name.toLowerCase() === name.toLowerCase())) throw new Problem(`There's a group ${name} already.`); const l = str(a.calendars) ? which(cals(c.store()), a.calendars) : []; setGroups((x) => [...x, name]); l.forEach((x) => c.store().updateCalendar(x.id, { group: name })); return { did: `the group ${name} is there${l.length ? `, with ${l.map((x) => x.name).join(', ')}` : ', still empty'}`, point: { text: name } }; } },
  ...rows<Group>({ area: 'calgroup', kind: groupKind, screen: MANAGE, like: 'by its name', gone: 'its calendars stay, without a group', line: (x, s) => `${x.name}: ${inGroup(s, x.name).map((c) => c.name).join(', ') || 'empty'}`,
    put: (c, id, p) => { const was = id.slice(6), name = p.name ?? was; if (name !== was) { setGroups((l) => (l.includes(was) ? l.map((x) => (x === was ? name : x)) : [...l, name])); inGroup(c.store(), was).forEach((x) => c.store().updateCalendar(x.id, { group: name })); } }, drop: (c, id) => { const was = id.slice(6); setGroups((l) => l.filter((x) => x !== was)); inGroup(c.store(), was).forEach((x) => c.store().updateCalendar(x.id, { group: undefined })); },
    set: { name: ['', (v) => ({ name: Big(v) })], in: ['calendars to put in', (v, x, c) => { which(cals(c.store()), v).forEach((y) => c.store().updateCalendar(y.id, { group: x.name })); return {}; }], out: ['calendars to take out', (v, x, c) => { which(cals(c.store()), v).filter((y) => y.group === x.name).forEach((y) => c.store().updateCalendar(y.id, { group: undefined })); return {}; }] } }),
  { name: 'worked.add', does: 'writes down by hand how long somebody worked: "Luis worked from 8 to 4 yesterday"', needs: { who: 'the worker', 'day?': 'today if he said nothing', from: '', to: '', 'at?': 'at which customer' }, screen: '/field-services/timesheets',
    run(a, c) {
      const s = c.store(), u = person(c, str(a.who)), d = (str(a.day) && readDay(str(a.day))) || new Date(), k = dayKey(+d), from = at(str(a.from)); let to = at(str(a.to)); if (from === undefined || to === undefined) throw new Problem('From when until when?'); if (to <= from) to += 720; if (to <= from) throw new Problem('That ends before it begins.');
      const p = str(a.at) ? c.find(str(a.at)) : undefined, near = (v: S['visits'][number]) => Math.abs(+new Date(v.start) - +d), mine = s.visits.filter((v) => v.userIds.includes(u.id) && (!p || s.jobs.find((j) => j.id === v.jobId)?.contactId === p.id)).sort((x, y) => near(x) - near(y)), v = mine.find((x) => dayKey(x.start) === k) ?? mine[0]; if (!v) throw new Problem(`${u.name} has no visit to write it on.`);
      const on = (m: number) => { const x = new Date(d); x.setHours(0, m, 0, 0); return x.toISOString(); }; s.addTime({ visitId: v.id, userId: u.id, start: on(from), end: on(to) }); return { did: `${u.name}, ${onDay(on(from))} until ${say(to % 1440)}, ${long(to - from)}` };
    } },
  ...rows<TimeEntry>({ area: 'worked', kind: worked, screen: '/field-services/timesheets', like: '"Luis\'s last one"', line: (x, s) => `${worked(s).name(x)}, ${x.end ? long(Math.round((+new Date(x.end) - +new Date(x.start)) / 6e4)) : 'still running'}`, put: (c, id, p) => c.store().updateTime(id, p), drop: (c, id) => c.store().removeTime(id), set: { from: ['', (v, x) => ({ start: move(x.start, v) })], to: ['', (v, x) => ({ end: move(x.end ?? x.start, v) })], note: ['', (v) => ({ note: v })] } }),
];
void cut;
