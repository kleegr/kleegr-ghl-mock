/** What the AI can do with the calendars themselves: make one, say what kind it is, ask for a deposit, fill a class. Booking, moving and cancelling stand in assistant/hands/office.ts. */
import { meant } from '@/assistant/one';
import type { Args, Command, Ctx, Done } from '@/assistant/types';
import { Problem } from '@/assistant/types';
import { focus } from '@/assistant/hands/screen';
import { day, sameDay as onIt, worker } from '@/assistant/hands/office';
import { num } from '@/assistant/num';
import { readDay, readTime } from '@/assistant/time';
import type { Calendar, CalendarKind, CalendarPay, ID, User } from '@/types';
import { spoken, usd } from '@/store/base';
import { KINDS, and, classDays, classStart, inClass, kindName, kindOf, minutesOf, openWords, openings, pageOf, payWords, rests, seatsOf, teamOf } from '@/store/calendars';
import { cardsOn } from '@/modules/payments/lib/billing';
import { fullName } from '@/utils';
import { at, clockWords, midnight, sameDay } from './time';
import { forCustomers, onDay, threeFree } from './hours';
import { Big, plainKind, rows, yes } from '@/assistant/rows';
import { byUser, ruled } from '@/assistant/which';
import { ahead, days } from '@/tools/which';
import { colorOf } from '@/modules/sites/builder';
import { booking } from './more/commands';
import { asked } from './asked.commands';

const str = (v: unknown) => String(v ?? '').trim();
const DAY = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
const KIND: [CalendarKind, RegExp][] = [['class', /class|course|lesson|group|workshop|places|seats|many/i], ['turn', /turn|round|robin|rotat|fewest/i], ['together', /together|collective|both|all of them|everybody|everyone/i], ['service', /service|worker/i], ['one', /\b(one|single|personal|only|alone|same)\b/i]];
const SAYS: Record<string, string> = { kind: 'one person, team in turn, everybody together, class, or services', who: 'who is on it, names with and between', places: 'how many places a class has', days: 'the days a class is held: Tuesday and Thursday', hour: 'when a class starts', minutes: 'how long', price: 'what it costs', deposit: '$50, 25%, the full price, or nothing' };
const needs = (...k: string[]) => Object.fromEntries(k.map((x) => [`${x}?`, SAYS[x]]));

/** The calendar he means. None named: the only one of that kind, or the newest he made. */
function which(c: Ctx, words: unknown, kind?: CalendarKind): Calendar {
  const it = meant(c.store().calendars); if (it) return it;
  const l = c.store().calendars.filter((x) => !kind || kindOf(x) === kind), w = str(words).toLowerCase().replace(/^(the|my|our) /, '').replace(/ calendar$/, ''), flat = (x: string) => x.toLowerCase().replace(/s\b/g, '');
  const hit = w ? l.find((x) => x.name.toLowerCase() === w) ?? l.find((x) => flat(x.name).includes(flat(w)) || flat(w).includes(flat(x.name))) ?? l.find((x) => flat(w).split(/\W+/).some((y) => y.length > 3 && flat(x.name).split(/\W+/).includes(y))) : [...l].reverse().find((x) => x.id.includes('_new_')) ?? l[0];
  if (hit) return hit; if (kind === 'class') throw new Problem(l.length ? `There's no class called ${str(words)}. There's ${and(l.map((x) => x.name))}.` : 'There\'s no class yet. Should I make one?', l.length ? undefined : { name: 'calendar.add', args: { name: str(words) || 'Class', kind: 'class' } });
  throw new Problem(`There's no calendar called ${str(words)}. There's ${and(l.map((x) => x.name))}. Should I make it?`, { name: 'calendar.add', args: { name: str(words) } });
}
/** Everything he said about how it works, checked. */
function shape(c: Ctx, a: Args, was?: Calendar): Partial<Calendar> {
  const said = str(a.kind), kind = KIND.find(([, re]) => re.test(said))?.[0] ?? (a.places || a.days || a.hour ? 'class' : undefined); if (said && !kind) throw new Problem(`Which kind? ${and(KINDS.map((k) => k.name))}.`);
  const p: Partial<Calendar> = {}, now = kind ?? (was ? kindOf(was) : 'turn'); if (kind) p.kind = kind;
  if (a.minutes) p.minutes = Math.min(480, Math.max(5, num(a.minutes) ?? 30));
  if (/^(all|everybody|everyone|the (whole )?(team|office))$/i.test(str(a.who))) p.userIds = c.store().users.filter((u) => u.status !== 'disabled').map((u) => u.id); else if (a.who) p.userIds = str(a.who).split(/\s*(?:,|;|&|\band\b)\s*/i).filter(Boolean).map((n) => worker(c, n).id);
  else if (kind && was && kind !== kindOf(was) && (kindOf(was) === 'one' || kindOf(was) === 'class') && kind !== 'one' && kind !== 'class') p.userIds = undefined;
  if (now === 'class') {
    const every = /every ?day|all days|daily/i.test(str(a.days)), days = every ? [0, 1, 2, 3, 4] : DAY.map((d, i) => (new RegExp(`\\b${d.slice(0, 3)}`, 'i').test(str(a.days)) ? i : -1)).filter((i) => i >= 0), hour = a.hour ? readTime(str(a.hour)) : undefined;
    if (/\bsat|shabb/i.test(str(a.days)) && !days.length) throw new Problem('Saturday is closed. Which other day?'); if (a.hour && (hour === undefined || hour < 480 || hour > 1290)) throw new Problem('At what time does it start? Between 8 in the morning and 9:30 at night.');
    if (a.places) p.seats = Math.min(500, Math.max(1, Math.round(num(a.places) ?? 10))); else if (!was?.seats) p.seats = 10; if (days.length) p.days = days; else if (!was?.days) p.days = [2]; if (hour !== undefined) p.starts = hour; else if (was?.starts === undefined) p.starts = 660; if (!p.minutes && !was?.minutes) p.minutes = 60;
    const all = p.days ?? was!.days!, from = p.starts ?? was!.starts!, long = p.minutes ?? minutesOf(was), fri = midnight(Date.now()); while (fri.getDay() !== 5) fri.setDate(fri.getDate() + 1); if (all.includes(5) && rests(+at(fri, from), +at(fri, from) + long * 60_000)) { if (all.length === 1) throw new Problem('On Friday it has to be over by one. An earlier hour, or another day?'); p.days = all.filter((d) => d !== 5); }
  }
  return p;
}
/** "$50", "25%", "half", "the full price", "nothing" */
function payment(a: Args, was: Calendar | undefined, kind: CalendarKind): CalendarPay | undefined {
  const w = str(a.deposit).toLowerCase(), price = num(a.price) ?? was?.pay?.price ?? 0; if (/^(no|none|nothing|free|off|0)\b/.test(w)) return undefined;
  if (/full|whole|everything|all of it|the price/.test(w)) { if (!price && kind !== 'service') throw new Problem('What does it cost?'); return { part: 'full', price, deposit: 0, of: '$' }; }
  const percent = /half/.test(w) ? 50 : /third/.test(w) ? 33 : /quarter/.test(w) ? 25 : /%|percent/.test(w) ? num(w.replace(/%|percent/g, ' ')) : undefined; if (percent !== undefined) { if (!price && kind !== 'service') throw new Problem(`${percent}% of how much? What does it cost?`); return { part: 'deposit', price, deposit: Math.min(100, percent), of: '%' }; }
  const sum = num(w); if (!sum) throw new Problem('How much is the deposit?'); if (price && sum > price) throw new Problem(`The deposit is more than the price, ${usd(price)}. How much should it be?`); return { part: 'deposit', price, deposit: sum, of: '$' };
}
/** How it stands now, read out of the store. */
function tells(c: Ctx, id: ID): string {
  const s = c.store(), x = s.calendars.find((y) => y.id === id)!, k = kindOf(x), team = teamOf(s, x).map((u) => u.name.split(' ')[0]), pay = payWords(x.pay);
  const how = k === 'class' ? `a class with ${seatsOf(x)} places, ${and(classDays(x).map((d) => DAY[d]))} at ${clockWords(at(new Date(), classStart(x)))}, held by ${team[0]}` : k === 'turn' ? `${kindName(x)}, ${and(team)} in turn` : k === 'together' ? `${and(team)} together, only when all are free` : k === 'service' ? `the customer picks a service and one of ${and(team)}` : `always with ${team[0]}`;
  return `"${x.name}": ${how}${pay ? `. ${pay}${cardsOn(s.account) ? '' : ', but no card payments are connected yet'}` : ''}`;
}

/** Free in a longer stretch ("in March", "next week"), for one of his people, or in the evening: counted day by day, never guessed. */
function freeIn(c: Ctx, w: string, far: { from: number; to: number } | undefined, man: User | undefined, which_: string, minutes?: number): Done {
  const s = c.store(), today = midnight(+new Date()), from = Math.max(+today, far?.from ?? 0), to = Math.min(far?.to ?? +today + 14 * 864e5, from + 93 * 864e5), eve = /\b(?:nights?|evenings?|tonight)\b/.test(w), name = (d: number) => spoken(+at(new Date(d), 720)).replace(/ at .*/, ''), label = `${man ? `${man.name.replace(/^Dr\.? /, 'Dr. ').split(' ').slice(0, /^Dr/.test(man.name) ? 2 : 1).join(' ')} ` : ''}`;
  const all: number[] = []; for (let d = new Date(from); +d < to; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1)) if (d.getDay() !== 6 && !(eve && d.getDay() === 5)) all.push(+d); if (!all.length) throw new Problem('Those days are closed or over. Which other ones?');
  if (eve) { // the evenings nothing stands on: the calendar, the trips, and a list of his own where every line has its day and hour (a hall's evenings)
    const taken = new Set<string>(), put = (t: number) => { if (new Date(t).getHours() >= 17) taken.add(new Date(t).toDateString()); }; s.appointments.forEach((v) => { if (v.status !== 'cancelled' && (!man || v.userId === man.id)) put(+new Date(v.startTime)); }); s.visits.forEach((v) => { if (v.status !== 'cancelled' && (!man || v.userIds.includes(man.id))) put(+new Date(v.start)); });
    if (!man) for (const l of s.lists) { const day_ = l.fields.find((f) => f.type === 'date' && /^(?:day|date|evening)$/i.test(f.name)), hour = l.fields.find((f) => /^(?:hour|time|from)$/i.test(f.name)); if (day_ && hour) for (const r of l.rows) { const t = readTime(`at ${String(r.values[hour.id] ?? '')}`); if (r.values[day_.id] && (t ?? 0) >= 16 * 60) taken.add(new Date(String(r.values[day_.id])).toDateString()); } }
    const l = all.filter((d) => !taken.has(new Date(d).toDateString())); if (!l.length) throw new Problem(all.length > 1 ? 'Every evening has something on it then.' : `Something stands there ${name(all[0])} in the evening.`); if (all.length === 1) return { did: `${name(all[0])} in the evening is free` }; return { did: `${l.length} of ${all.length} evenings are free: ${and(l.slice(0, 4).map(name))}${l.length > 4 ? ` and ${l.length - 4} more` : ''}` };
  }
  const x = forCustomers(s, which_), l: number[] = []; for (const d of all) { if (l.length > 2) break; const o = man ? openings(s, { ...x, userIds: [man.id], kind: undefined }, { from: d, days: 0, lead: 45, step: 30, minutes }) : threeFree(s, x, d, minutes), o_ = o[0]; if (o_) l.push(o_.start); }
  if (!l.length) throw new Problem(`${man ? `${label}isn't free then` : 'Nothing is free then'}. Which other days?`); return { did: `${label ? `${label}is ` : ''}free: ${and(l.map((t) => spoken(t)))}. One press books it` };
}
export const commands: Command[] = [
  { name: 'calendar.add', does: 'makes a new calendar that customers can book by themselves: first meeting, a class with 12 places, a consultation with everybody', needs: { name: 'what it is called', ...needs('kind', 'who', 'places', 'days', 'hour', 'minutes', 'price', 'deposit') }, screen: '/calendars?tab=settings',
    run(a, c) { const name = str(a.name); if (!name) throw new Problem('What should it be called?'); const p = shape(c, a), kind = p.kind ?? 'turn', pay = a.deposit ? payment(a, undefined, kind) : a.price && num(a.price) ? payment({ ...a, deposit: 'full' }, undefined, kind) : undefined, x = c.store().addCalendar({ ...p, name: name[0].toUpperCase() + name.slice(1), kind, online: true, pay }); return { did: `${tells(c, x.id)}. It stands on the booking page`, point: { id: x.id, text: x.name } }; } },
  { name: 'calendar.kind', does: 'changes how a calendar is booked: with one person, the team in turn (whoever has the fewest gets the next one), everybody together, a class with places, or services with several workers', needs: { 'which?': 'the calendar', ...needs('kind', 'who', 'places', 'days', 'hour', 'minutes') }, screen: '/calendars?tab=settings',
    run(a, c) { const x = which(c, a.which); c.store().updateCalendar(x.id, shape(c, a, x)); return { did: tells(c, x.id), point: { id: x.id, text: x.name } }; } },
  { name: 'calendar.deposit', does: 'asks for a deposit or the full price when somebody books on a calendar, so that people come: paid by card on the booking page. Or stops asking', needs: { 'which?': 'the calendar', deposit: SAYS.deposit, 'price?': SAYS.price }, screen: '/calendars?tab=settings',
    run(a, c) { const x = which(c, a.which), pay = payment(a, x, kindOf(x)); c.store().updateCalendar(x.id, { pay }); return { did: pay ? tells(c, x.id) : `"${x.name}" is booked without paying now`, point: { id: x.id, text: x.name } }; } },
  { name: 'calendar.join', does: 'puts a customer into a class, the next one that has a place, or the one on that day', needs: { who: 'name', 'which?': 'the class', 'when?': 'which day' }, screen: '/calendars',
    async run(a, c) {
      const x = which(c, a.which, 'class'), all = openings(c.store(), x, { days: 60, full: true }), day = a.when ? readDay(str(a.when)) : undefined, next = all.find((o) => o.left), one = day ? all.find((o) => sameDay(o.start, day)) : next, on = and(classDays(x).map((d) => DAY[d]));
      if (!one) throw new Problem(day ? `There's no "${x.name}" that day. It's on ${on}.${next ? ` The next one with a place is ${spoken(next.start)}. Should I take that?` : ''}` : `Every "${x.name}" is full for the next weeks.`, next ? { name: 'calendar.join', args: { who: a.who, which: x.name } } : undefined);
      if (!one.left) throw new Problem(`${spoken(one.start)} is full, all ${one.of} places are taken.${next ? ` ${openWords(next)}. That one?` : ''}`.replace(/^./, (w) => w.toUpperCase()), next ? { name: 'calendar.join', args: { who: a.who, which: x.name } } : undefined);
      const p = c.make(str(a.who)), there = inClass(c.store(), x, one.start).find((v) => v.contactId === p.id), v = there ?? c.store().bookOn({ calendarId: x.id, contactId: p.id, start: one.start, location: `${c.store().account.street}, ${c.store().account.town}` }); if (!v) throw new Problem('That place is gone. Another day?');
      await focus(c, 'appointment', v.id, { text: x.name }); const n = inClass(c.store(), x, one.start); return { did: `${fullName(p)} is in "${x.name}"${there ? ' already' : ''}, ${spoken(v.startTime)}. ${n.length} of ${seatsOf(x)} places are taken`, point: { id: n[0].id, text: x.name } };
    } },
  { name: 'calendar.places', does: 'says who is in a class and how many places are left', needs: { 'which?': 'the class' }, screen: '/calendars', looks: true,
    run(a, c) { const x = which(c, a.which, 'class'), s = c.store(), l = openings(s, x, { days: 28, full: true }).slice(0, 4); return { did: `"${x.name}": ${l.map((o) => { const who = inClass(s, x, o.start).map((v) => s.contacts.find((p) => p.id === v.contactId)).filter((p) => !!p).map((p) => fullName(p!).trim()); return `${openWords(o)}${who.length ? ` (${who.slice(0, 6).join(', ')}${who.length > 6 ? ' and more' : ''})` : ''}`; }).join('; ') || 'nothing in the next weeks'}` }; } },
  { name: 'calendar.free', does: 'when is there time: three hours that are really free, this week, on the day or in the month he says, for one of his people too; "nights in March" says which are empty', needs: { 'when?': 'a day, "next week", "March", "nights in March"', 'who?': 'one of his people', 'minutes?': 'how long', 'which?': 'the calendar' }, screen: '/calendars', looks: true,
    run(a, c) { const w = str(a.when).toLowerCase(), one = w ? days(w) ?? days(`in ${w}`) : undefined, far = one && (ahead(one, w) ?? one), man = str(a.who) ? worker(c, str(a.who), true) : c.store().users.find((u) => new RegExp(`(?<!\\p{L})${u.name.replace(/^Dr\.? /, '').split(' ')[0].toLowerCase()}(?!\\p{L})`, 'u').test(`${w} ${str(a.which).toLowerCase()}`)); if (man || (far && far.to - far.from > 1.2 * 864e5) || /\b(?:nights?|evenings?|tonight)\b/.test(w)) return freeIn(c, w, far, man, man ? '' : str(a.which), a.minutes ? num(a.minutes) : undefined);
      const s = c.store(), x = forCustomers(s, a.which), d = str(a.when) ? readDay(str(a.when)) : undefined, long = a.minutes ? num(a.minutes) : undefined, l = threeFree(s, x, d && +d, long); if (d && d.getDay() === 6) throw new Problem('Saturday is closed. Another day?'); if (!l.length) { const other = threeFree(s, x, undefined, long); throw new Problem(d ? `Nothing is free ${spoken(+at(d, 720)).replace(/ at .*/, '')}.${other[0] ? ` The next one is ${spoken(other[0].start)}.` : ''}` : 'Nothing is free this week.'); } return { did: `free: ${and(l.map((o) => spoken(o.start)))}. One press books it` }; } },
  { name: 'calendar.move-day', does: 'moves everybody from one day to another, each customer gets a text, or cancels a whole day. First without sure', needs: { from: 'the day', 'to?': 'the other day, none means cancel', 'sure?': 'yes, only after he heard the number and said yes' }, screen: '/calendars',
    run(a, c) {
      const s = c.store(), from = day(c, str(a.from)), to = str(a.to) ? readDay(str(a.to)) : undefined, l = str(a.to) ? onDay(s, +from) : onIt(c, from).filter((v) => +new Date(v.endTime) > Date.now()), who = (id: ID) => { const p = s.contacts.find((x) => x.id === id); return p ? p.lastName || p.firstName : ''; }, dayOf = (d: Date) => spoken(+at(d, 720)).replace(/ at .*/, ''), all = and(l.slice(0, 6).map((v) => who(v.contactId)).concat(l.length > 6 ? [`${l.length - 6} more`] : []));
      if (!l.length) { const next = Array.from({ length: 8 }, (_, i) => new Date(at(new Date(+new Date() + (i + 1) * 864e5), 720))).find((d) => onDay(s, +d).length); throw new Problem(`Nothing that can be moved stands on ${dayOf(from)}.${next ? ` ${/^tomorrow/.test(dayOf(next)) ? 'Tomorrow' : `On ${dayOf(next)}`} there ${onDay(s, +next).length === 1 ? 'is one' : `are ${onDay(s, +next).length}`}. ${to ? `Move ${onDay(s, +next).length === 1 ? 'that one' : 'those'}?` : 'That day?'}` : ''}`, next && !(to && sameDay(to, next)) ? { name: 'calendar.move-day', args: { ...a, from: next.toLocaleDateString('en-US', { weekday: 'long' }) } } : undefined); } if (str(a.to) && !to) throw new Problem('To which day?'); if (to?.getDay() === 6) throw new Problem('Saturday is closed. Which other day?'); if (to && sameDay(to, from)) throw new Problem('That\'s the same day. To which one?');
      if (l.length > 1 && !/^(yes|true|1|sure)/i.test(str(a.sure))) throw new Problem(`That's ${l.length} people: ${all}. ${to ? `Move them all to ${dayOf(to)}?` : 'Cancel them all?'}`, { name: 'calendar.move-day', args: { ...a, sure: 'yes' } });
      if (!to) { l.forEach((v) => c.store().updateAppointment(v.id, { status: 'cancelled' })); return { did: `${dayOf(from)} is empty, ${l.length} cancelled: ${all}` }; }
      const r = c.store().moveDay(l.map((v) => v.id), +to), now = c.store().appointments; if (!r.moved.length) throw new Problem(`There's no room on ${dayOf(to)}. Another day?`);
      return { did: `${r.moved.length} moved from ${dayOf(from)} to ${dayOf(to)}: ${r.moved.map((m) => `${who(now.find((v) => v.id === m.id)!.contactId)} ${clockWords(m.to)}`).join(', ')}. ${r.texts === 1 ? 'One text' : `${r.texts} texts`} went out${r.stay.length ? `. No room for ${and(r.stay.map((id) => who(now.find((v) => v.id === id)!.contactId)))}, still on ${dayOf(from)}` : ''}`, point: { id: r.moved[0].id } };
    } },
  { name: 'calendar.page', does: 'opens the booking page of one calendar, so that the visitor books it himself, a class or a time with a deposit', needs: { 'which?': 'the calendar' }, looks: true,
    async run(a, c) { const x = which(c, a.which); if (x.off) throw new Problem(`"${x.name}" is switched off, nobody can book it.`); await c.go(pageOf(x)); return { did: `the booking page of "${x.name}" is open: pick a time, type a first name${x.pay ? ', and pay with the card that stands there' : ''}`, point: 'book.page' }; } },
  ...rows<Calendar>({ area: 'calendar', alone: true, kind: (s) => plainKind<Calendar>('calendar', 'calendars', s.calendars, (x) => x.name, { came: (x) => (x.updatedAt ? +new Date(x.updatedAt) : 0), rule: (w) => ruled<Calendar>(s.calendars, w, [[/\b(switched off|off|closed)\b/, () => (x) => !!x.off], [/\bclass(es)?\b/, () => (x) => kindOf(x) === 'class'], ...byUser<Calendar>(s.users, (x) => (x.userIds?.length === 1 ? x.userIds[0] : undefined))], (x) => x.name) }), screen: '/calendars?tab=settings', like: '"the classes", "the ones that are off"', gone: 'with the appointments on it', line: (x, s) => `"${x.name}", ${minutesOf(x)} minutes${x.off ? ', switched off' : ''}, ${s.appointments.filter((v) => v.calendarId === x.id && +new Date(v.startTime) > Date.now() && v.status === 'confirmed').length} coming`, put: (c, id, p) => c.store().updateCalendar(id, p), drop: (c, id) => c.store().removeCalendar(id),
    set: { name: ['', (v) => ({ name: Big(v) })], minutes: ['how long one takes', (v) => { const n = num(v); if (!n) throw new Problem('How many minutes?'); return { minutes: Math.min(480, Math.max(5, /hour/i.test(v) ? n * 60 : n)) }; }], on: ['yes = people can book it, no = switched off', (v) => ({ off: !yes(v) })], color: ['', (v) => ({ color: colorOf(v) ?? '#155eef' })], about: ['what stands under its name on the booking page', (v) => ({ about: v })], online: ['yes = it stands on the booking page', (v) => ({ online: yes(v) })] },
    copy: (c, x, name) => { const { id: _, ...y } = x; void _; return c.store().addCalendar({ ...y, name: name || `${x.name} (copy)` }); } }),
  ...booking,
  ...asked,
];
