/** What people ask to see on a calendar and nothing did yet: some hours hidden, the same hour every week, his own words for how one stands, a customer in another state, the button on Google. */
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { Big, cut, str } from '@/assistant/rows';
import { readTime } from '@/assistant/time';
import { Problem, type Args, type Command, type Ctx } from '@/assistant/types';
import { behind, startOfDay } from '@/data/hours';
import { newId, spoken } from '@/store/base';
import { againWords } from '@/store/calNotes';
import { and, kindOf, minutesOf, openings, pageOf } from '@/store/calendars';
import type { Appointment, Calendar, Contact } from '@/types';
import { fullName } from '@/utils';
import { aboutHim, forCustomers } from './hours';
import { useRules } from './more';
import { clockWords, minuteOf } from './time';

const dayOf = (t: number) => spoken(t).replace(/ at .*/, ''), date = (t: number) => new Date(t).toLocaleDateString('en-US', { month: 'long', day: 'numeric' }), first = (p: Contact) => p.firstName || p.lastName;
/** A name he said, or the first one of his who may be written to. */
const whom = (c: Ctx, w: unknown): Contact => { const s = c.store(), p = str(w) ? c.make(str(w)) : s.contacts.find((x) => !x.dnd && x.phone); if (!p) throw new Problem('Who is it for? Say a name.'); return p; };
/** The hour he said. When somebody stands there already, the nearest one that's free on that day, and it says so. */
function hour(c: Ctx, words: string, x: Calendar): { start: number; end: number; userId?: string; not?: string } {
  const long = minutesOf(x), want = readTime(words);
  try { const w = c.when(words, { minutes: long, cal: x }); return { start: +w.start, end: +w.end }; } catch (e) {
    if (!(e instanceof Problem)) throw e; const day = words.match(/\b(?:sun|mon|tues|wednes|thurs|fri)day\b|\btomorrow\b/i)?.[0], s = c.store(), from = day ? +c.when(day, { minutes: long, anyway: true }).start : Date.now();
    const l = openings(s, x, { from, days: day ? 0 : 7, lead: 45 }).sort((a, b) => Math.abs(minuteOf(a.start) - (want ?? 600)) - Math.abs(minuteOf(b.start) - (want ?? 600)))[0]; if (!l) throw e; return { start: l.start, end: l.end, userId: l.userId, ...(want !== undefined && minuteOf(l.start) !== want ? { not: clockWords(new Date(startOfDay(l.start) + want * 6e4)) } : {}) };
  }
}
/** Cities people have customers in, with a number from there. */
const FAR: [RegExp, string, string, string][] = [[/chicago|illinois/i, 'Chicago', 'IL', '312'], [/los angeles|\bl\.?a\.?\b|california/i, 'Los Angeles', 'CA', '213'], [/denver|colorado/i, 'Denver', 'CO', '303'], [/dallas|houston|texas/i, 'Dallas', 'TX', '214'], [/las vegas|nevada|phoenix/i, 'Las Vegas', 'NV', '702']];

export const asked: Command[] = [
  { name: 'calendar.look-busy', does: 'hides some of the open hours on the booking page, so that a new business doesn\'t look empty. He still sees all of them. Or shows them all again', needs: { 'percent?': 'how many of 100, 40 when he says nothing', 'which?': 'the calendar', 'off?': 'yes = all open hours show again' }, screen: '/calendars?tab=settings',
    async run(a, c) {
      const said = forCustomers(c.store(), a.which), x = kindOf(said) === 'class' ? c.store().calendars.find((y) => kindOf(y) !== 'class' && !y.off) : said; if (!x) throw new Problem('There\'s no calendar with open hours yet. Should I make one?', { name: 'calendar.add', args: { name: 'First talk' } });
      const off = /^(y|true)/i.test(str(a.off)), n = Math.max(10, Math.min(80, Math.round(num(a.percent) ?? 40))), see = () => { const y = c.store().calendars.find((q) => q.id === x.id)!; return openings(c.store(), y, { days: 14, shown: true }).length; };
      if (off && !x.lookBusy) throw new Problem(`Nothing is hidden on "${x.name}".`); c.store().updateCalendar(x.id, { lookBusy: undefined }); const all = see(); if (!off) c.store().updateCalendar(x.id, { lookBusy: n }); const now = see(); await c.go(pageOf(x));
      return { did: off ? `customers see all ${all} open times of "${x.name}" again` : `"${x.name}" has ${all} open times in the next two weeks, and customers see ${now} of them. In your own calendar you see all of them, and the office can use them`, point: 'book.page' };
    } },
  { name: 'calendar.repeat', does: 'puts somebody in again and again at the same hour: "every Tuesday at four for ten weeks", every day, every second week, every month', needs: { 'who?': 'the customer', 'when?': 'the first one, in his words: Tuesday at 4 pm', 'every?': 'day, week, 2 weeks, month', 'times?': 'how many', 'which?': 'the calendar' }, screen: '/calendars',
    async run(a, c) {
      const x = forCustomers(c.store(), a.which), p = whom(c, a.who), every = str(a.every).toLowerCase(), unit = /month/.test(every) ? 'month' as const : /day|daily/.test(every) ? 'day' as const : 'week' as const, step = Math.max(1, Math.min(12, num(every.replace(/second|other/, '2')) ?? 1)), times = Math.max(2, Math.min(52, Math.round(num(a.times) ?? 10)));
      const w = hour(c, str(a.when) || 'Tuesday at 4 pm', x), v = c.store().addAppointment({ calendarId: x.id, contactId: p.id, title: aboutHim(c.store(), x, p.id), startTime: new Date(w.start).toISOString(), endTime: new Date(w.end).toISOString(), ...(w.userId ? { userId: w.userId } : {}) }), n = c.store().repeatOn(v.id, { unit, every: step, times }), one = c.store().appointments.find((y) => y.id === v.id)!, l = c.store().appointments.filter((y) => y.series?.id === one.series?.id).map((y) => +new Date(y.startTime));
      await focus(c, 'appointment', v.id, { text: v.title }); return { did: `${fullName(p)} is in ${n} times, ${againWords({ unit, every: step }).toLowerCase()}${unit === 'week' ? ` on ${new Date(w.start).toLocaleDateString('en-US', { weekday: 'long' })}` : ''} at ${clockWords(new Date(w.start))}, from ${date(l[0])} to ${date(l[l.length - 1])}${w.not ? `. ${w.not} was taken, this one is the nearest that's free` : ''}`, point: { id: v.id, text: v.title } };
    } },
  { name: 'calendar.words', does: 'his own words for how an appointment stands: arrived, in the chair, ready for pickup. Adds them, and gives one to somebody who comes', needs: { 'words?': 'the words, with ; between', 'who?': 'whose appointment gets the first one' }, screen: '/calendars?tab=appointments',
    async run(a, c) {
      const s = c.store(), goods = s.products.filter((p) => p.kind === 'product').length > s.products.filter((p) => p.kind !== 'product').length, l = cut(a.words).map(Big), had = useRules.getState().statuses, want = l.length ? l : ['Arrived', goods ? 'Ready for pickup' : 'Waiting'], of = (w: string): Appointment['status'] => (/done|finish|picked up|left|paid/i.test(w) ? 'showed' : /not sure|maybe|asked/i.test(w) ? 'unconfirmed' : 'confirmed');
      const fresh = want.filter((w) => !had.some((x) => x.name.toLowerCase() === w.toLowerCase())).map((name) => ({ id: newId('st'), name, of: of(name) })); if (fresh.length) useRules.setState({ statuses: [...had, ...fresh] }); const mine = useRules.getState().statuses.find((x) => x.name.toLowerCase() === want[0].toLowerCase())!;
      const p = str(a.who) ? c.find(str(a.who)) : undefined, soon = [...s.appointments].filter((v) => !v.blocked && v.contactId && v.status !== 'cancelled' && +new Date(v.endTime) > Date.now() && (!p || v.contactId === p.id)).sort((x, y) => +new Date(x.startTime) - +new Date(y.startTime))[0], whose = soon && s.contacts.find((x) => x.id === soon.contactId);
      if (soon) c.store().updateAppointment(soon.id, { status: mine.of, label: mine.id }, { quiet: true }); return { did: `"${want.join('", "')}" can be picked on every appointment now${soon && whose ? `. ${fullName(whose)}, ${spoken(soon.startTime)}, stands as "${mine.name}"` : ''}`, ...(soon ? { point: { id: soon.id, text: soon.title } } : {}) };
    } },
  { name: 'calendar.far', does: 'a customer in another state: he\'s put on the calendar by his office\'s clock, and the text he gets says the hour by his own clock', needs: { 'who?': 'the customer', 'city?': 'Chicago, Los Angeles, Denver, Dallas, Las Vegas', 'when?': 'by the office\'s clock' }, screen: '/calendars',
    async run(a, c) {
      const s = c.store(), known = str(a.who) ? s.contacts.find((x) => fullName(x).toLowerCase().includes(str(a.who).toLowerCase()) && behind(x.phone) > 0) : s.contacts.find((x) => behind(x.phone) > 0 && !x.dnd), at = FAR.find(([re]) => re.test(str(a.city))) ?? FAR[0], p = known && !str(a.city) ? known : c.make(str(a.who) || 'Hershel Roth'), x = forCustomers(s);
      if (p !== known) c.store().updateContact(p.id, { town: at[1], state: at[2], ...(behind(p.phone) ? {} : { phone: `(${at[3]}) 555-0142` }) }); const now = c.store().contacts.find((y) => y.id === p.id)!, less = behind(now.phone), w = hour(c, str(a.when) || 'tomorrow at 2 pm', x), his = new Date(w.start - less * 6e4);
      const v = c.store().addAppointment({ calendarId: x.id, contactId: p.id, title: aboutHim(c.store(), x, p.id), startTime: new Date(w.start).toISOString(), endTime: new Date(w.end).toISOString(), ...(w.userId ? { userId: w.userId } : {}) }); c.store().write(p.id, `Hi ${first(now)}, you're in for ${dayOf(w.start)} at ${clockWords(his)}, your time. ${s.account.name}`, { channel: 'sms', auto: 'Booked, by his own clock' });
      await focus(c, 'appointment', v.id, { text: v.title }); return { did: `${fullName(now)} is in ${now.town || at[1]}. In your calendar it stands ${dayOf(w.start)} at ${clockWords(new Date(w.start))}, and the text he got says ${clockWords(his)}, his time`, point: { id: v.id, text: v.title } };
    } },
  { name: 'calendar.google', does: 'the button "Book online" on his listing on Google: on or off, and how the listing looks with it', needs: { 'off?': 'yes = take it off' }, screen: '/calendars?tab=connections',
    async run(a: Args, c) { const on = !/^(y|true)/i.test(str(a.off)); c.store().setFieldRules({ google: on }); await c.hand.click({ text: 'Google organic booking' }); return { did: on ? `this is how ${c.store().account.name} looks on Google with a button "Book online", and it opens your booking page. On your real listing it needs your own Google business account, and Google decides when the button shows` : 'the button is off again', point: on ? 'field.google.book' : 'field.google.on' }; } },
];
