/** What the AI can do in the deeper parts of field services: how the schedule is looked at, colors, how many visits somebody gets and where he goes, service areas, requests with their pictures, and everything that stands on a service. One, some or all. */
import { focus } from '@/assistant/hands/screen';
import { num } from '@/assistant/num';
import { Big, cut, plainKind, rows, str } from '@/assistant/rows';
import { dayName, readDay } from '@/assistant/time';
import { Problem, type Command, type Ctx } from '@/assistant/types';
import { amountTo, counted, each, names, ruled, which, type Kind } from '@/assistant/which';
import { addDays, dayKey, startOfDay, workday } from '@/data/hours';
import { MOST_PHOTOS } from '@/data/more/field';
import { TOWNS } from '@/data/people';
import { taxNow } from '@/store/commerce';
import { breakdown, inArea, isCrew, isJob, load, money, townsOf, visitsOn, zipAreaOf } from '@/store/fieldMath';
import { newId } from '@/store/base';
import { rulesOf } from '@/store/fieldRules';
import type { StoreState } from '@/store/useStore';
import type { FieldRequest, ID, Product, ServiceArea, User } from '@/types';
import { fullName } from '@/utils';
import { colorOf } from '../sites/builder';
import { linkFor } from './ServiceForm';
import { covers } from './Areas';
import { isView, PREF, ROWS, VIEWS, ZONES, type View } from './schedule/look';
import { SWATCHES, TIPS } from './schedule/Menu';
import { allOn, monthDays } from './schedule/MonthBoard';
import { NO_FILTER, saveSchedule } from './schedule/save';
import { minutesSaid } from './settings/say';
import { fieldOf } from './useField';
import { cash, first, list, many, REQUEST, shortDay, span } from './words';

type S = StoreState;
const SCHEDULE = '/field-services/schedule', STAFF = '/field-services/services?tab=staff', AREAS = '/field-services/services?tab=areas', SERVICES = '/field-services/services?tab=services', REQUESTS = '/field-services/requests';
const no = (v: unknown) => /^(n|false|off|don'?t|without|none|hide|take)/i.test(str(v)), said = (v: unknown) => !!str(v), short = (n: number) => cash(n).replace(/\.00$/, '');
const pref = (s: S, id: string, usual: string) => String(s.prefs.find((p) => p.id === id)?.value ?? usual);
const day = (c: Ctx, words: unknown) => { const d = said(words) ? readDay(str(words)) : undefined; if (said(words) && !d && !/week|month|today|now/i.test(str(words))) throw new Problem(`Which day is "${str(words)}"?`); return d ? startOfDay(+d) : workday(0, Date.now(), c.store().account.hours); };
/** "January", "next month": its first day. */
const monthOf = (w: string) => { const l = w.toLowerCase(), now = new Date(), i = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'].findIndex((m) => new RegExp(`\\b${m}`).test(l)); return i >= 0 ? +new Date(now.getFullYear() + (i < now.getMonth() - 2 ? 1 : 0), i, 1) : /next/.test(l) ? +new Date(now.getFullYear(), now.getMonth() + 1, 1) : /last/.test(l) ? +new Date(now.getFullYear(), now.getMonth() - 1, 1) : undefined; };

/* ── the people ── */
export const crewKind = (s: S): Kind<User> => ({ ...plainKind('worker', 'workers', s.users.filter(isCrew), (u) => u.name), also: (u) => u.title ?? '', nouns: 'staff|people|crew|team|guys|technicians?|drivers?', hint: `There's ${list(s.users.filter(isCrew).map(first))}.` });
const picks = (c: Ctx, w: unknown) => { const k = crewKind(c.store()); if (!k.pool.length) throw new Problem('Nobody stands on the field schedule yet. Who goes out to the customers?'); return which(k, said(w) ? w : 'all'); };
/** "10952 and Suffern" */
export const zipsFrom = (w: string) => [...new Set([...(w.match(/\b\d{5}\b/g) ?? []), ...TOWNS.filter((t) => w.toLowerCase().includes(t[0].toLowerCase())).map((t) => t[1])])];
const limitLine = (s: S, u: User) => { const l = u.limit, z = zipAreaOf(s, u.id), t = load(s, u, Date.now()); return `${first(u)}: ${l ? `at most ${many(l.n, 'visit')} a ${l.per}${t ? `, ${t.has} ${l.per === 'day' ? 'today' : `this ${l.per}`}` : ''}` : 'no limit'}${z ? `, only ${list(z.zips!)}` : ''}`; };
/** The next days on which somebody has all he gets. */
export const fullDays = (s: S, u: User) => (u.limit?.per === 'day' ? Array.from({ length: 10 }, (_, i) => addDays(startOfDay(Date.now()), i)).filter((t) => s.account.hours[new Date(t).getDay()] && load(s, u, t)?.full) : []);
/** A color out of his words: one of those on the board when there's one with that name. */
const dye = (v: string) => { const w = v.toLowerCase(), hit = [...SWATCHES].sort((a, b) => b[1].length - a[1].length).find(([c, n]) => w === c || new RegExp(`\\b${n}\\b`).test(w))?.[0] ?? colorOf(v); if (!hit) throw new Problem(`Which color? There's ${SWATCHES.map((x) => x[1]).join(', ')}.`); return hit; };
const dyeName = (c?: string) => SWATCHES.find((x) => x[0] === c)?.[1] ?? 'that color';

/* ── requests ── */
const who = (s: S, r: FieldRequest) => { const p = s.contacts.find((x) => x.id === r.contactId); return p ? fullName(p) : 'somebody'; }, isOpen = (r: FieldRequest) => r.status !== 'converted' && r.status !== 'archived';
export const requestKind = (s: S): Kind<FieldRequest> => ({
  ...plainKind<FieldRequest>('request', 'requests', s.requests, (r) => r.title), shown: s.requests.filter(isOpen), also: (r) => `${who(s, r)} ${r.number}`, whose: (r) => r.contactId, came: (r) => +new Date(r.createdAt), first: (a, b) => Number(isOpen(b)) - Number(isOpen(a)) || +new Date(b.createdAt) - +new Date(a.createdAt),
  rule: (w) => ruled<FieldRequest>(s.requests, w, [[/\bnew\b/, () => (r) => r.status === 'new'], [/\bscheduled\b/, () => (r) => r.status === 'scheduled'], [/\b(action|waiting|need[s]?( us| me| somebody)?)\b/, () => (r) => r.status === 'action'], [/\b(converted|turned into)\b/, () => (r) => r.status === 'converted'], [/\barchived?\b/, () => (r) => r.status === 'archived'], [/\bopen\b/, () => isOpen], [/\bwithout (a |any )?(photos?|pictures?)\b/, () => (r) => !r.photos?.length], [/\bwith (a |some )?(photos?|pictures?)\b/, () => (r) => !!r.photos?.length], [/\bfrom (google|the website|website|the phone|phone|facebook|the booking page|booking page|a referral|referrals?)\b/, (m) => (r) => (r.from ?? '').toLowerCase().includes(m[1].replace(/^(the|a) |s$/g, ''))]], (r) => `${r.title} ${who(s, r)}`, { fits: isOpen, not: /converted|archived|turned|all/ }),
});
const requestLine = (r: FieldRequest, s: S) => { const v = s.visits.find((x) => x.id === r.siteVisitId); return `${who(s, r)}, ${r.title}, ${REQUEST[r.status].label.toLowerCase()}${r.photos?.length ? `, ${many(r.photos.length, 'photo')}` : ''}${v ? `, site visit ${shortDay(v.start)}` : ''}`; };

/* ── areas ── */
const areaKind = (s: S): Kind<ServiceArea> => plainKind('service area', 'service areas', s.areas, (a) => a.name, { size: (a) => a.radius, nouns: 'areas?|zones?' });
const areaLine = (a: ServiceArea, s: S) => { const l = s.contacts.filter((c) => c.spot && inArea(a, c)).length; return `"${a.name}", ${covers(a)[0]}${a.zips?.length ? ` (${a.zips.join(', ')})` : ''}, ${many(l, 'customer')} in it${a.fee ? `, travel fee ${short(a.fee)}` : ''}${a.before ? `, ${span(a.before)} extra before a visit` : ''}`; };
const spotAt = (w: string) => { const t = TOWNS.find((x) => w.toLowerCase().includes(x[0].toLowerCase())); if (!t) throw new Problem(`${w} isn't one of the towns on the map: ${TOWNS.map((x) => x[0]).join(', ')}.`); return t; };
const whole = (a: Omit<ServiceArea, 'towns'>): Pick<ServiceArea, 'towns'> => ({ towns: townsOf({ ...a, towns: [] }) });
const crewFor = (c: Ctx, w: string): ID[] => which(crewKind(c.store()), w).map((u) => u.id);
const mileage = (v: string) => { const n = num(v); if (n === undefined || n < 1 || n > 25) throw new Problem('Between 1 and 25 miles.'); return Math.round(n); };

/* ── services ── */
const services = (s: S) => s.products.filter((p) => p.kind === 'service');
export const serviceKind = (s: S): Kind<Product> => plainKind<Product>('service', 'services', services(s), (p) => p.name, { size: (p) => p.price, also: (p) => p.category ?? '', rule: (w) => ruled(services(s), w, [[/\bwithout (a )?(picture|photo)\b/, () => (p) => !p.photo], [/\b(free|no charge)\b/, () => (p) => !p.price], [/\b(?:over|above|more than) \$?([\d,.]+)/, (m) => (p) => p.price > Number(m[1].replace(/,/g, ''))], [/\b(?:under|below|less than) \$?([\d,.]+)/, (m) => (p) => p.price < Number(m[1].replace(/,/g, ''))]], (p) => `${p.name} ${p.category ?? ''}`, undefined, /^services?$/) });
const serviceLine = (p: Product, s: S) => `${p.name}, ${p.sizes?.length ? p.sizes.map((z) => `${z.name.toLowerCase()} ${short(z.price)}`).join(', ') : p.price ? short(p.price) : 'no charge'}, ${span(p.minutes ?? 60)}, ${p.category ?? 'no category'}${p.noTax ? ', no tax' : ''}${rulesOf(s).page.hide.includes(p.id) ? ', not on the booking page' : ''}`;
/** "small 120; large 200, 2 hours" */
export function sizesFrom(w: string, p?: Pick<Product, 'price' | 'minutes'>): Product['sizes'] {
  if (/^(no|none|off|without|one size)/i.test(w)) return undefined;
  const l = (w.includes(';') ? w.split(';') : w.split(/,(?!\d{3}\b)(?!\s*\d+\s*(?:min|hour|h\b))|\band\b/i)).map((x) => x.trim()).filter(Boolean).map((x) => { const t = x.match(/(\d+(?:\.\d+)?|an?|two|three|four) ?(hours?|h|minutes?|min|m)\b/i), rest = t ? x.replace(t[0], ' ') : x, price = num(rest.replace(/^[^\d$]*/, '')), name = rest.replace(/\$?[\d,.]+/g, ' ').replace(/\b(is|for|costs?|at|takes|size|dollars?|the|a)\b/gi, ' ').replace(/[^\p{L}\s-]/gu, ' ').replace(/\s+/g, ' ').trim(); return { id: newId('sz'), name: Big(name || 'Usual'), price: price ?? p?.price ?? 0, ...(t ? { minutes: minutesSaid(t[0]) } : p?.minutes ? { minutes: p.minutes } : {}) }; });
  if (!l.length || l.every((x) => !x.price && p?.price)) throw new Problem('Which sizes, and what does each one cost?'); return l;
}
const picture = (s: S, w: string): ID | undefined => { if (no(w)) return undefined; const l = s.files.filter((f) => f.kind === 'picture' && !/^logo/i.test(f.name)), q = w.toLowerCase(), hit = l.find((f) => f.name.toLowerCase().includes(q)) ?? l.find((f) => f.name.toLowerCase().split(/[^a-z]+/).some((x) => x.length > 3 && q.includes(x))) ?? l[0]; if (!hit) throw new Problem('There is no picture in Media Storage yet.'); return hit.id; };

export const deeper: Command[] = [
  // ── how the schedule is looked at ──
  { name: 'schedule.view', does: 'shows the field schedule another way: the day with the staff down the side and the hours across, the day standing up, the week; finer rows, gray or not outside the working hours, drive times, the map, another time zone', needs: { 'as?': 'timeline (hours across), standard (hours down) or week. The month is schedule.month', 'when?': 'which day', 'minutes?': 'minutes in a row: 15, 30 or 60', 'gray?': 'yes or no', 'drives?': 'drive times, yes or no', 'map?': 'yes or no', 'zone?': 'whose clock: the office, Chicago, Denver, Los Angeles, London, Antwerp, Jerusalem' }, screen: SCHEDULE,
    async run(a, c) {
      const s = c.store(), w = str(a.as).toLowerCase(), as: View | undefined = !w ? undefined : /week/.test(w) ? 'week' : /month/.test(w) ? 'month' : /time ?line|lying|across|sideways|horizontal|flat/.test(w) ? 'timeline' : /stand|column|vertical|normal|upright|from top/.test(w) ? 'standard' : /\bdays?\b/.test(w) ? (pref(s, PREF.view, '') === 'standard' ? 'standard' : 'timeline') : undefined, set: string[] = []; if (w && !as) throw new Problem(`I can show ${list(VIEWS.map((v) => v.label.replace('Day: ', 'the day, ').toLowerCase()))}.`);
      if (said(a.minutes)) { const n = num(a.minutes) ?? 30, m = [...ROWS].sort((x, y) => Math.abs(x - n) - Math.abs(y - n))[0]; s.setPref(PREF.rows, m); set.push(`a row for every ${m} minutes`); }
      if (said(a.gray)) { s.setPref(PREF.gray, !no(a.gray)); set.push(no(a.gray) ? 'nothing gray any more' : 'gray outside the working hours'); } if (said(a.drives)) { s.setPref(PREF.drives, !no(a.drives)); set.push(no(a.drives) ? 'without drive times' : 'with the drive times'); } if (said(a.map)) { s.setPref(PREF.map, !no(a.map)); set.push(no(a.map) ? 'without the map' : 'with the map'); }
      if (said(a.zone)) { const z = ZONES.filter((x) => x.id).find((x) => x.says.test(str(a.zone).toLowerCase())) ?? ZONES.find((x) => x.says.test(str(a.zone).toLowerCase())); if (!z) throw new Problem(`Which one? ${list(ZONES.map((x) => x.name))}.`); s.setPref(PREF.zone, z.id); set.push(z.id ? `on the clock of ${z.name.replace(/ \(.*/, '')}` : "on the office's clock"); }
      const now = pref(s, PREF.view, 'timeline'), view: View = as ?? (isView(now) ? now : 'timeline'); if (as) s.setPref(PREF.view, as); const t = day(c, a.when); await focus(c, 'day', `${view}|${dayKey(t)}`, { text: '' }); const n = view === 'week' ? Array.from({ length: 7 }, (_, i) => visitsOn(s, addDays(t, i - new Date(t).getDay())).length).reduce((x, y) => x + y, 0) : view === 'month' ? 0 : visitsOn(s, t).length;
      return { did: `${view === 'timeline' ? `${dayName(new Date(t))}, the staff down the side and the hours across` : view === 'standard' ? `${dayName(new Date(t))}, the hours from top to bottom` : view === 'week' ? 'the week, every day with every worker' : 'the month'}${view === 'month' ? '' : `, ${many(n, 'visit')}`}${set.length ? `, ${list(set)}` : ''}`, point: `field.${view === 'timeline' ? 'day' : view === 'month' ? 'month' : 'week'}Board` };
    } },
  { name: 'schedule.month', does: 'shows the whole month of the field schedule, every day with its visits in the colors of the workers', needs: { 'when?': 'this month, next month, January' }, screen: SCHEDULE, looks: true,
    async run(a, c) {
      const s = c.store(), t = monthOf(str(a.when)) ?? day(c, a.when), d = fieldOf(s), days = monthDays(t).filter((x) => new Date(x).getMonth() === new Date(t).getMonth()), n = days.map((x) => ({ x, n: allOn(d, x, d.crew, NO_FILTER).length })), top = [...n].sort((x, y) => y.n - x.n)[0]; s.setPref(PREF.view, 'month'); await focus(c, 'day', `month|${dayKey(t)}`, { text: '' });
      const all = n.reduce((k, x) => k + x.n, 0); return { did: `${new Date(t).toLocaleDateString('en-US', { month: 'long' })}: ${many(all, 'visit')}${all ? `. The fullest day is ${dayName(new Date(top.x))} with ${top.n}` : ''}`, point: 'field.monthBoard' };
    } },
  { name: 'schedule.save', does: 'saves the field schedule as a file: a PDF to print, or a table (CSV) for Excel', needs: { 'as?': 'PDF or CSV', 'when?': 'a day, this week, next week or this month', 'who?': 'only these workers' }, screen: SCHEDULE,
    async run(a, c) {
      const w = str(a.when).toLowerCase(), t = monthOf(w) ?? day(c, /week/.test(w) ? '' : a.when), sunday = addDays(startOfDay(Date.now()), -new Date().getDay() + (/next/.test(w) ? 7 : 0)), days = /month/.test(w) || monthOf(w) ? monthDays(t).filter((x) => new Date(x).getMonth() === new Date(t).getMonth()) : /week/.test(w) ? Array.from({ length: 7 }, (_, i) => addDays(sunday, i)) : [t], d = fieldOf(c.store()), crew = said(a.who) ? picks(c, a.who) : d.crew;
      if (days.length === 1) await focus(c, 'day', dayKey(days[0]), { text: '' }); const f = saveSchedule(d, /csv|table|excel|sheet/i.test(str(a.as)) ? 'csv' : 'pdf', days, crew, NO_FILTER); if (!f.count) throw new Problem('Nothing stands there on those days. Another day?'); return { did: `saved as ${f.name}, ${many(f.count, 'visit')} on it` };
    } },
  { name: 'schedule.tips', does: 'reads the tips for planning the field schedule', screen: SCHEDULE, looks: true, run: () => ({ did: TIPS.map(([, h, l]) => `${h}: ${l}`).join(' ') }) },

  // ── the people ──
  { name: 'crew.color', does: 'gives workers another color, on the schedule and on the map', needs: { who: 'one, some or all', color: '' }, screen: SCHEDULE,
    async run(a, c) { const l = picks(c, a.who), to = dye(str(a.color)); await focus(c, 'day', dayKey(day(c, '')), { text: '' }); await each(l, (u) => c.store().updateStaff(u.id, { avatarColor: to })); return { did: `${list(l.map(first))} ${l.length > 1 ? 'are' : 'is'} ${dyeName(to)} now, on the schedule and on the map`, point: { id: l[0].id } }; } },
  { name: 'crew.limit', does: 'how much a worker gets and where he goes: the most visits in a day, week or month, only certain ZIP codes, where his day starts or ends', needs: { who: 'one, some or all', 'visits?': 'the most, "4 a day", "none" takes it off', 'per?': 'day, week or month', 'zips?': 'ZIP codes or towns, "everywhere" takes it off', 'starts?': 'the town his day starts in', 'ends?': 'the town it ends in' }, screen: STAFF,
    async run(a, c) {
      const l = picks(c, a.who), w = `${str(a.visits)} ${str(a.per)}`.toLowerCase(), per = /month/.test(w) ? 'month' as const : /week/.test(w) ? 'week' as const : 'day' as const, off = said(a.visits) && /^(no|none|off|0|as many|unlimited|without)/i.test(str(a.visits)), n = said(a.visits) && !off ? num(str(a.visits)) : undefined; if (said(a.visits) && !off && !n) throw new Problem('How many visits at most?');
      const all = /every ?where|anywhere|all|off|none/i.test(str(a.zips)), zips = said(a.zips) && !all ? zipsFrom(str(a.zips)) : []; if (said(a.zips) && !all && !zips.length) throw new Problem(`Which ZIP codes? Around here there's ${[...new Set(TOWNS.map((t) => t[1]))].join(', ')}.`); if (!said(a.visits) && !said(a.zips) && !said(a.starts) && !said(a.ends)) throw new Problem('What should change: how many visits, or where they go?');
      const from = said(a.starts) ? spotAt(str(a.starts)) : undefined, to = said(a.ends) && !/same|home|where it starts/i.test(str(a.ends)) ? spotAt(str(a.ends)) : undefined;
      await each(l, (u) => { c.store().updateStaff(u.id, { ...(off ? { limit: undefined } : n ? { limit: { n: Math.min(99, Math.round(n)), per } } : {}), ...(from ? { home: { x: from[2], y: from[3] } } : {}), ...(said(a.ends) ? { ends: to ? { x: to[2], y: to[3] } : undefined } : {}) }); if (said(a.zips)) c.store().onlyZips(u.id, zips); });
      const s = c.store(), now = l.map((u) => s.users.find((x) => x.id === u.id)!), full = now.length === 1 ? fullDays(s, now[0]) : []; if (l.length === 1) await focus(c, 'staff', l[0].id, { id: l[0].id, text: l[0].name });
      return { did: `${now.slice(0, 4).map((u) => limitLine(s, u)).join('; ')}${full.length ? `. ${list(full.slice(0, 3).map((t) => dayName(new Date(t))))} ${full.length > 1 ? 'are' : 'is'} full, nobody is offered a time there any more` : ''}${from || to ? `. The day ${from ? `starts in ${from[0]}` : ''}${from && to ? ' and ' : ''}${to ? `ends in ${to[0]}` : ''}` : ''}`, point: { id: l[0].id, text: l[0].name } };
    } },
  { name: 'crew.change', does: 'what stands on somebody who goes out: email, phone, what they do, which services they do, a photo', needs: { who: 'one, some or all', 'email?': '', 'phone?': '', 'title?': 'what they do', 'services?': 'which ones, ; between, or all', 'photo?': 'what is on it, or no' }, screen: STAFF,
    async run(a, c) {
      const l = picks(c, a.who), s = c.store(), one = l.length === 1, ids = said(a.services) ? (/^(all|every)/i.test(str(a.services)) ? [] : which(serviceKind(s), a.services).map((p) => p.id)) : undefined, p: Partial<User> = { ...(said(a.email) && one ? { email: str(a.email).toLowerCase() } : {}), ...(said(a.phone) && one ? { phone: str(a.phone) } : {}), ...(said(a.title) ? { title: Big(str(a.title)) } : {}), ...(ids ? { serviceIds: ids } : {}), ...(said(a.photo) ? { photo: picture(s, str(a.photo)) } : {}) };
      if (!Object.keys(p).length) throw new Problem(one ? 'What should change on it?' : 'Whose is it? An email or a phone belongs to one person.'); await each(l, (u) => c.store().updateStaff(u.id, p)); if (one) await focus(c, 'staff', l[0].id, { id: l[0].id, text: l[0].name }); const u = c.store().users.find((x) => x.id === l[0].id)!;
      return { did: one ? `${u.name}, ${[u.title, u.phone, u.email, u.serviceIds?.length ? `does ${list(u.serviceIds.map((x) => c.store().products.find((q) => q.id === x)?.name ?? ''))}` : 'does every service', ...(said(a.photo) ? [u.photo ? 'with a photo' : 'no photo'] : [])].filter(Boolean).join(', ')}` : `${list(l.map(first))} changed`, point: { id: u.id, text: u.name } };
    } },

  // ── where they go ──
  { name: 'area.make', does: 'makes one more service area: a circle around a town, or a list of ZIP codes', needs: { 'name?': '', 'around?': 'the town in the middle', 'miles?': '', 'zips?': 'ZIP codes or towns instead of a circle', 'who?': 'who goes there', 'fee?': 'travel fee', 'before?': 'extra minutes before a visit' }, screen: AREAS,
    async run(a, c) {
      const zips = zipsFrom(str(a.zips)), t = said(a.around) ? spotAt(str(a.around)) : undefined, s = c.store(); if (!zips.length && !t && !said(a.miles)) throw new Problem('Around which town, or which ZIP codes?'); const base: Omit<ServiceArea, 'towns' | 'id'> = { name: Big(str(a.name)) || (t ? t[0] : zips.length ? `ZIP ${zips.slice(0, 2).join(', ')}` : s.account.town), radius: said(a.miles) ? mileage(str(a.miles)) : 5, spot: t ? { x: t[2], y: t[3] } : { x: 50, y: 50 }, userIds: said(a.who) ? crewFor(c, str(a.who)) : s.users.filter(isCrew).map((u) => u.id), fee: num(a.fee) || undefined, before: said(a.before) ? minutesSaid(str(a.before)) || undefined : undefined, ...(zips.length ? { zips } : {}) };
      const x = s.addArea({ ...base, ...whole({ ...base, id: '' }) }); return { did: areaLine(x, c.store()), point: { id: x.id, text: x.name } };
    } },
  ...rows<ServiceArea>({ area: 'area', kind: areaKind, screen: AREAS, like: 'by its name', alone: true, line: areaLine, put: (c, id, p) => { const s = c.store(), x = s.areas.find((y) => y.id === id)!; s.updateArea(id, { ...p, ...(p.radius || p.spot || 'zips' in p ? whole({ ...x, ...p }) : {}) }); }, drop: (c, id) => c.store().removeArea(id), gone: 'the customers there stay',
    set: { name: ['', (v) => ({ name: Big(v) })], miles: ['how far around', (v) => ({ radius: mileage(v), zips: undefined })], around: ['the town in the middle', (v) => { const t = spotAt(v); return { spot: { x: t[2], y: t[3] }, zips: undefined }; }], zips: ['ZIP codes or towns instead of the circle; "also 10901" puts one on top', (v, x) => { const l = zipsFrom(v); if (!l.length && !no(v)) throw new Problem('Which ZIP codes?'); return { zips: no(v) ? undefined : /\b(also|add|too|plus)\b/i.test(v) ? [...new Set([...(x.zips ?? []), ...l])] : l }; }], who: ['who goes there', (v, _x, c) => ({ userIds: crewFor(c, v) })], fee: ['travel fee, 0 takes it off', (v) => ({ fee: num(v) || undefined })], before: ['extra minutes before a visit there', (v) => ({ before: no(v) ? undefined : minutesSaid(v) || undefined })] } }),
  { name: 'area.outside', does: 'what happens when somebody outside of the service areas books online: the office looks first, or he can\'t book', needs: { to: 'review or block' }, screen: AREAS, run(a, c) { const block = /block|refuse|stop|turn|can'?t|not|no\b|nobody/i.test(str(a.to)) && !/review|look|let/i.test(str(a.to)); c.store().setFieldRules({ outside: block ? 'block' : 'review' }); return { did: block ? "nobody outside your service areas can book online now, the page tells them to call" : 'a booking from outside your service areas comes in as a request now, and you decide', point: 'field.outside' }; } },

  // ── what they ask for ──
  { name: 'request.photo', does: 'puts pictures on a request, up to ten, or takes them off', needs: { which: 'whose request, or what it is for', 'times?': 'how many, one when he said none', 'off?': 'yes, takes them away' }, screen: REQUESTS,
    async run(a, c) {
      const l = which(requestKind(c.store()), said(a.which) ? a.which : a.who), off = /^(y|true|all|off)/i.test(str(a.off)), n = Math.max(1, Math.min(MOST_PHOTOS, Number(str(a.times).match(/\d+/)?.[0] ?? num(a.times) ?? 1))); if (l.length === 1) await focus(c, 'request', l[0].id, { text: l[0].number }); let put = 0;
      await each(l, (r) => { if (off) { if (r.photos?.length) { put++; c.store().updateRequest(r.id, { photos: [] }); } return; } for (let i = 0; i < n; i++) if (c.store().addPhoto(r.id)) put++; }); if (!put) throw new Problem(off ? 'There are no pictures on it.' : `${MOST_PHOTOS} pictures stand on it already, that's the most.`); const s = c.store(), r = s.requests.find((x) => x.id === l[0].id)!;
      return { did: off ? `the pictures are gone from ${l.length > 1 ? counted(l.length, requestKind(s)) : who(s, r)}` : `${who(s, r)}, ${r.title}: ${many(r.photos?.length ?? 0, 'picture')} now${l.length > 1 ? `, and ${l.length - 1} more got one` : ''}`, point: 'field.request.photos' };
    } },
  ...rows<FieldRequest>({ area: 'request', kind: requestKind, screen: REQUESTS, like: '"the new ones", "the ones without pictures", "from Google"', alone: true, open: 'request', line: requestLine, put: (c, id, p) => c.store().updateRequest(id, p), drop: (c, id) => c.store().removeRequest(id), copy: (c, x, name) => { const n = c.store().copyRequest(x.id)!; if (name) c.store().updateRequest(n.id, { title: name }); return n; },
    set: { title: ['', (v) => ({ title: Big(v) })], about: ['in the words of the customer', (v) => ({ about: Big(v) })], status: ['new, scheduled, action required, archived', (v) => { const w = v.toLowerCase(), to = /arch|gone|away|lost/.test(w) ? 'archived' as const : /sched/.test(w) ? 'scheduled' as const : /action|wait|need/.test(w) ? 'action' as const : /new|open|back/.test(w) ? 'new' as const : undefined; if (!to) throw new Problem('New, scheduled, action required or archived?'); return { status: to, ...(to === 'archived' ? {} : { reason: undefined }) }; }], why: ['why it was archived', (v) => ({ status: 'archived', reason: Big(v) })], services: ['which ones, ; between', (v, _x, c) => ({ serviceIds: cut(v.replace(/ and /g, ';')).flatMap((w) => which(serviceKind(c.store()), w)).map((p) => p.id) })], note: ['for the team', (v, x) => ({ notes: [{ id: newId('note'), body: Big(v), at: new Date().toISOString(), by: 'u_me' }, ...(x.notes ?? [])] })] } }),

  // ── what they do ──
  { name: 'service.make', does: 'puts in a new service: its price, how long it takes, color, category, sizes', needs: { name: '', 'price?': '', 'long?': 'how long it takes', 'category?': '', 'color?': '', 'sizes?': '"small 90; large 140, 2 hours"', 'about?': '' }, screen: SERVICES,
    async run(a, c) { const s = c.store(), name = Big(str(a.name)); if (!name) throw new Problem('What is it called?'); const was = services(s).find((p) => p.name.toLowerCase() === name.toLowerCase()); if (was) throw new Problem(`${was.name} is there already, ${short(was.price)}. Should I change it?`); const sizes = said(a.sizes) ? sizesFrom(str(a.sizes), { price: num(a.price) ?? 0 }) : undefined, price = num(a.price) ?? sizes?.[0]?.price; if (price === undefined) throw new Problem(`What does ${name} cost?`);
      const p = s.addProduct({ name, price, kind: 'service', minutes: said(a.long) ? minutesSaid(str(a.long)) ?? 60 : 60, category: said(a.category) ? Big(str(a.category)) : services(s)[0]?.category, ...(said(a.color) ? { color: dye(str(a.color)) } : {}), ...(sizes ? { sizes } : {}), about: str(a.about) || undefined }); await c.hand.ring({ id: p.id, text: p.name }); return { did: serviceLine(p, c.store()), point: { id: p.id, text: p.name } }; } },
  ...rows<Product>({ area: 'service', kind: serviceKind, screen: SERVICES, like: '"over 500", "the ones without a picture"', alone: true, line: serviceLine, put: (c, id, p) => c.store().updateProduct(id, { ...p, updatedAt: c.store().products.find((x) => x.id === id)?.updatedAt }), drop: (c, id) => c.store().removeProduct(id), gone: 'jobs and invoices that have it keep it', copy: (c, x, name) => c.store().addProduct({ ...x, name: name || `${x.name} (copy)`, sizes: x.sizes?.map((z) => ({ ...z, id: newId('sz') })) }),
    set: { name: ['', (v) => ({ name: Big(v) })], price: ['the new one, or "10% more"', (v, x) => { const n = amountTo(x.price, v); if (n === undefined) throw new Problem('To what price?'); return { price: n, ...(x.sizes ? { sizes: x.sizes.map((z) => ({ ...z, price: /%|percent|more|less|up|down/i.test(v) ? amountTo(z.price, v) ?? z.price : z.price })) } : {}) }; }], long: ['how long it takes', (v) => { const m = minutesSaid(v); if (!m) throw new Problem('How long does it take?'); return { minutes: m }; }], color: ['', (v) => ({ color: dye(v) })], category: ['', (v) => ({ category: Big(v) })], about: ['the description', (v) => ({ about: Big(v) })], picture: ['what is on it, or no', (v, _x, c) => ({ photo: picture(c.store(), v) })], sizes: ['"small 90; medium 120; large 180, 2 hours", or none', (v, x) => ({ sizes: sizesFrom(v, x) })], tax: ['yes or no', (v) => ({ noTax: no(v) || undefined })] } }),
  { name: 'service.link', does: 'the booking link of a service: the page opens with it picked already. Also puts it on the booking page or takes it off', needs: { which: 'one, some or all', 'on?': 'no, takes it off the booking page' }, screen: SERVICES,
    run(a, c) { const s = c.store(), l = which(serviceKind(s), a.which), r = rulesOf(s), off = said(a.on) && no(a.on), ids = l.map((p) => p.id), hide = off ? [...new Set([...r.page.hide, ...ids])] : r.page.hide.filter((x) => !ids.includes(x)); if (hide.length !== r.page.hide.length) s.setFieldRules({ page: { ...r.page, hide } }); const what = names(l.map((p) => p.name)); return { did: off ? `${what} can't be booked online any more` : `${what} can be booked online${l.length === 1 ? `, the link is ${linkFor(s.account.website, l[0])}` : ', each with a link of its own'}`, point: { id: l[0].id, text: l[0].name } }; } },

  // ── the money of one job ──
  { name: 'job.total', does: "what a job's total is made of: every service and product, travel fee, the tax that comes on it, what is billed and paid", needs: { who: 'customer, or the number of the job' }, screen: '/field-services/jobs', looks: true,
    async run(a, c) {
      const s = c.store(), n = str(a.who).match(/\d{2,6}/)?.[0], p = n ? undefined : c.find(str(a.who)), j = s.jobs.filter((x) => isJob(x) && (n ? Number(x.number.replace(/\D/g, '')) === Number(n) : x.contactId === p!.id && !x.cancelled)).sort((x, y) => +new Date(y.createdAt) - +new Date(x.createdAt))[0]; if (!j) throw new Problem(`${p ? fullName(p) : 'That number'} has no job yet.`); await focus(c, 'job', j.id, { text: j.number });
      const t = taxNow(s.commerce), b = breakdown(s, j, t?.rate), m = money(s, j); return { did: `${j.number}: ${j.lines.map((l) => `${l.name}${l.qty > 1 ? ` times ${l.qty}` : ''} ${short(l.qty * l.rate)}`).join(', ') || 'nothing on it yet'}. Together ${short(b.total)}${b.tax ? `, with ${t!.name.toLowerCase()} ${cash(b.all)}` : ''}. ${m.invoiced ? `Billed ${short(m.invoiced)}, ${m.out ? `${short(m.out)} still open` : 'all paid'}` : 'Not billed yet'}`, point: 'field.job.billing' };
    } },
];
