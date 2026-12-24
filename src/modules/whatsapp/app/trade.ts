/**
 * Orders about the one thing only his trade has: "Move the tiles at Weiss to Monday and tell the tile man", "The cabinets
 * at Weiss are in", "Lipa can't come Sunday", "Ask who can for Ridgeline". It's carried out by the same hands that work on
 * that page (modules/special), so what comes after moves along and the right people hear of it. Nothing found = undefined.
 */
import type { Contact, ID, WaNote } from '@/types';
import type { useStore } from '@/store/useStore';
import { useStore as store } from '@/store/useStore';
import { spoken } from '@/store/base';
import { nowIndustry, whoFits } from '@/store/industry';
import { readDay } from '@/assistant/time';
import { findPerson as find } from '@/assistant/people';
import { Problem, type Ctx } from '@/assistant/types';
import { commands } from '@/modules/special/commands';
import { askWhoCan, dayWord, follow, moveStep, order, putOn, read, rows, seatsOf, stepDone, stepsOf, visitsWith, whoHasToKnow, wouldMove } from '@/modules/special/acts';
import { fullName } from '@/utils';
import { byDays, later } from './plain';

type S = ReturnType<typeof useStore.getState>;
type Reply = Omit<WaNote, 'id' | 'at' | 'me'>;
type Row = ReturnType<typeof rows>[number];
const low = (x: unknown) => String(x ?? '').toLowerCase(), day0 = (d: Date | string) => { const x = new Date(d); return new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime(); };
const names = (l: string[]) => (l.length < 2 ? l.join('') : `${l.slice(0, -1).join(', ')} and ${l[l.length - 1]}`), lower = (w: string) => w[0].toLowerCase() + w.slice(1);
/** "Tiles" is the tile, "cabinets" the cabinet. */
const stem = (w: string) => w.replace(/(ing|ers?|es|s)$/, ''), words = (t: string) => low(t).split(/[^a-z0-9]+/).filter((x) => x.length > 2 && !/^(the|and|old|out|for|with|new|has|him|her|look|last|take|behind|after|at|night)$/.test(x)).map(stem);
/** What people call the one who does it, and the work. */
const ALSO: [RegExp, RegExp][] = [[/\bplumb/, /plumb/], [/\belectric/, /electric/], [/\btil(e|er|es|ing)\b/, /til/], [/\bpaint/, /paint/], [/\bfloor/, /floor/], [/\b(glass|window)/, /glass/], [/\b(concrete|digg?|foundation)/, /concrete|dig/]];

// ── a builder: houses and their steps ─────────────────────────────────────
export const houseIn = (t: string) => rows('sites').find((x) => { const c = store.getState().contacts.find((y) => y.id === x.Customer), l = [String(x.Job).split(',')[0], c?.lastName ?? ''].flatMap((w) => [low(w), ...low(w).split(' ').filter((y) => y.length > 5)]).filter((w) => w.length > 2); return l.some((w) => new RegExp(`\\b${w}('?s)?\\b`).test(t)); });
/** The step he means: by its own words, or by the one who stands on it. */
function stepIn(t: string, s: S, house?: Row, /** The done ones too, for a question. */ all = false): Row | undefined {
  const said = words(t), l = (house ? [house] : rows('sites')).flatMap((x) => stepsOf(String(x.Job))).filter((x) => all || x['Stands at'] !== 'Done');
  const score = (x: Row) => { const p = s.contacts.find((c) => c.id === x.Who), his = `${low(p?.customFields['What he does'])} ${p?.tags.join(' ') ?? ''}`, own = words(String(x.Step)).filter((w) => said.includes(w)).length * 3, by = ALSO.some(([a, b]) => a.test(t) && (b.test(his) || b.test(low(x.Step)))) ? 2 : 0, name = p && !p.tags.includes('customer') && new RegExp(`\\b(${low(p.firstName)}|${low(p.lastName)})\\b`).test(t) ? 2 : 0; return own + by + name; };
  const best = l.map((x) => [x, score(x)] as const).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1] || Number(a[0]['Stands at'] === 'Done') - Number(b[0]['Stands at'] === 'Done')); return best[0]?.[0];
}
const row = (id: ID) => ({ path: '/special', focus: ['row', id] as ['row', string] });
/** So many working days, until the step stands on that day. */
function until(x: Row, to: Date): number { const from = day0(String(x.From)), goal = day0(to), dir = goal > from ? 1 : -1; for (let n = 1; n < 60; n++) { const at = day0(wouldMove(String(x.Job), String(x.Step), n * dir)[0]?.from ?? 0); if (dir > 0 ? at >= goal : at <= goal) return n * dir; } return 0; }
const NUM: Record<string, number> = { a: 1, an: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, 'a couple of': 2, 'a few': 3 };

/** "By two days", "a week later", "to Monday": so many working days. */
function far(said: string, t: string, x: Row) {
  const m = t.match(/\b(a couple of|a few|an?|one|two|three|four|five|six|\d+)( more| extra)? (working |business )?(day|week)s?\b/), sooner = /\b(sooner|earlier|forward)\b/.test(t), to = m ? undefined : readDay(said.replace(/\b(and|,) (tell|let|write|text)\b.*$/i, ''));
  return { m, to, n: m ? (NUM[m[1]] ?? Number(m[1])) * (m[4] === 'week' ? 5 : 1) * (sooner ? -1 : 1) : to ? until(x, to) : 0 };
}
/** "Push everything at Green by two days": the house with all that's still open, and everybody on it hears his new day. */
function allOf(said: string, t: string, s: S, house?: Row): Reply[] {
  const tail = said.match(/\b(by|to|back|for|until|till)\b.*$/i)?.[0].replace(/[.!]+$/, '') ?? 'by two days';
  if (!house) return [{ body: 'Which house is that? I don\'t see it on the list, so I didn\'t move anything.', picks: rows('sites').slice(0, 3).map((h) => `Push everything at ${String(h.Job).split(',')[0]} ${tail}`) }];
  const job = String(house.Job), at = job.split(',')[0], open = stepsOf(job).filter((y) => y['Stands at'] !== 'Done'), busy = open.filter((y) => /working/i.test(String(y['Stands at'])) && day0(String(y.From)) <= day0(new Date())), x = open.find((y) => !busy.includes(y));
  if (!x) return [{ body: busy.length ? `Only *${busy[0].Step}* is left at *${at}*, and they're at it right now.` : `Everything at *${at}* is done already.`, go: row(house.id), shows: { kind: 'list', ids: [house.id] } }];
  const f = far(said, t, x), { m, to } = f, n = to && day0(to) === day0(String(x.From)) ? 0 : f.n; if (!n) return [{ body: to ? `*${at}* goes on *${dayWord(x.From)}* already. Another day?` : `How far should *${at}* move?`, picks: ['one day', 'two days', 'a week'].map((d) => `Push everything at ${at} by ${d}`) }];
  const l = wouldMove(job, String(x.Step), n), know = whoHasToKnow(l), long = m ? `${m[1].replace(/^an?$/, 'one')} ${m[4]}${/^(an?|one|1)$/.test(m[1]) ? '' : 's'} ${n < 0 ? 'sooner' : 'later'}` : ''; if (!l.length) return [{ body: `Nothing is open at *${at}*.` }];
  const seen = visitsWith(l)[0]; moveStep(job, String(x.Step), n, false); know.forEach((w) => s.write(w.id, w.words, { channel: 'whatsapp', auto: 'The day moved' }));
  const who = know.map((w) => s.contacts.find((c) => c.id === w.id)).filter((c): c is Contact => !!c).map(fullName);
  return [{ body: `Moved. All that's open at *${at}* is ${long || (n < 0 ? 'earlier' : 'later')} now:${l.slice(0, 6).map((y) => `\n• ${y.step.Step}: *${dayWord(y.from)}*`).join('')}${busy.length ? `\n\n*${busy[0].Step}* stays, they're at it right now.` : ''}${seen ? `\n\nThe calendar too: *${seen.title}*, ${spoken(seen.start)}.` : ''}`, go: row(x.id), state: 'done', shows: { kind: 'list', ids: l.map((y) => y.step.id) } },
    ...(know[0] ? [{ body: `I told *${names(who)}*:\n\n_${know[0].words}_`, go: { path: '/whatsapp', focus: ['contact', know[0].id] as ['contact', string] }, state: 'done' as const, shows: { kind: 'message' as const, ids: [know[0].id] } }] : [])];
}

function builder(said: string, s: S): Reply[] | undefined {
  const t = low(said).replace(/[.!]+$/, ''), house = houseIn(t), moves = /\b(move|push|put off|bring|shift|delay|postpone|switch|change|bring forward)\b.*\b(to|by|till|until|for|back|a (day|week)|days?|weeks?)\b|\b(needs?|takes?|comes?|can(not|'?t)? come)\b.*\b(more|later|longer|until|till|only|on|earlier|sooner)\b/.test(t) && !/\b(appointment|meeting|visit)\b/.test(t), ready = /\b(is|are|got|all)\b.{0,12}\b(done|finished|in|ready|up|complete)\b|\bfinished\b/.test(t) && !/\?$|^(is|are|when|what|who|did|does)\b/.test(t), asks = !!house && /\?$|^(is|are|when|who|did)\b/.test(t);
  // "everything at Green", "the Green job": the house, not the man, so what's still open moves as a whole
  const noun = house ? low(String(house.Job).split(', ')[1]).split(' ').pop()! : '', whole = /\b(everything|every step|all (of it|the (steps|work|days))|the (whole|entire)|job|steps|the rest)\b/.test(t) || (!!noun && new RegExp(`\\b${noun}\\b`).test(t) && !stepIn(t, s, house));
  if (moves && whole && !stepIn(t.replace(/\b(steps?|job)\b/g, ''), s, house)) return allOf(said, t, s, house);
  if (!moves && !ready && !asks) return undefined; const x = stepIn(t, s, house, !moves);
  // "Move Green by two days": the job at Green, or the visit with Mr. Green? He says which
  if (!x && moves && house && new RegExp(`^\\w+( off| back)? (the )?${low(String(house.Job).split(',')[0])}\\b`).test(t)) { const his = s.appointments.filter((a) => a.contactId === house.Customer && a.status !== 'cancelled' && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0], by = byDays(t), at = String(house.Job).split(',')[0]; if (by) { if (!his) return allOf(said, t, s, house); const c = s.contacts.find((y) => y.id === house.Customer); return [{ body: `The whole job at *${at}*, or only the visit with ${c ? fullName(c) : at}, *${spoken(his.startTime)}*?`, picks: [`Push everything at ${at} ${by.words}`, `Move ${c ? fullName(c) : at} to ${later(his.startTime, by.n)}`] }]; } }
  if (!x) return undefined; const job = String(x.Job), at = job.split(',')[0], name = String(x.Step), be = /s$/.test(name) && !/^(close|take|dig|hang|put)\b/i.test(name) ? 'are' : 'is';
  if (!moves && (asks || x['Stands at'] === 'Done')) { const p = s.contacts.find((c) => c.id === x.Who && !c.tags.includes('customer')), done = x['Stands at'] === 'Done'; return [{ body: `*${name}* at *${at}* ${be} ${done ? 'done already' : `${/working/i.test(String(x['Stands at'])) ? 'being done, since' : 'on'} *${dayWord(x.From)}*`}.${p ? `\n• ${done ? 'Who did it' : 'Who comes'}: ${fullName(p)}` : ''}${!done && x['Waits for'] ? `\n• Waits for ${lower(String(x['Waits for']))}` : ''}`, go: row(x.id), shows: { kind: 'list', ids: [x.id] } }]; }
  if (ready && !moves) {
    if (!house) return undefined; const r = stepDone(job, name); return [{ body: `*${name}* at *${at}* ${be} done.${r.bill || r.next ? '\n' : ''}${r.bill ? `\n• Bill ${r.bill} went out` : ''}${r.next ? `\n• ${r.next} knows it's time to come` : ''}`, go: row(x.id), state: 'done', shows: { kind: 'list', ids: [x.id] } }];
  }
  const { m, to, n } = far(said, t, x);
  const picks = () => [1, 2, 3, 4].filter((d) => new Date(wouldMove(job, name, d)[0].from).getDay() < 5).slice(0, 2).map(other), other = (d: number) => { const y = wouldMove(job, name, d)[0]; return `Move ${lower(name)} at ${at} to ${dayWord(y.from)}`; };
  if (!m && !to) return [{ body: `*${name}* at *${at}* ${be} ${dayWord(x.From)}. Which day should it be?`, picks: picks() }];
  if (to && day0(to) === day0(String(x.From))) return [{ body: `*${name}* at *${at}* ${be} *${dayWord(x.From)}* already. Another day?`, picks: picks(), go: row(x.id), shows: { kind: 'list', ids: [x.id] } }]; if (!n) return undefined;
  const l = wouldMove(job, name, n), know = whoHasToKnow(l); if (!l.length) return undefined; moveStep(job, name, n, false); know.forEach((w) => s.write(w.id, w.words, { channel: 'whatsapp', auto: 'The day moved' }));
  // what has to be ready first isn't yet, on that day
  const first = stepsOf(job).filter((y) => y['Stands at'] !== 'Done' && !l.some((z) => z.step.id === y.id)).pop(), early = first && day0(String(first.To)) >= day0(l[0].from) ? `\n\nCareful: *${first.Step}* ${/s$/.test(String(first.Step)) ? 'come' : 'comes'} first, and ${/s$/.test(String(first.Step)) ? 'they\'re' : 'it\'s'} ${dayWord(first.From)}.` : '';
  const him = know[0], who = know.map((w) => s.contacts.find((c) => c.id === w.id)).filter((c): c is Contact => !!c).map(fullName);
  return [{ body: `Moved. *${name}* at *${at}* ${be} *${dayWord(l[0].from)}* now.${early}${l.length > 1 ? `\n\nWhat comes after moved along:\n${l.slice(1, 5).map((y) => `• ${y.step.Step}: ${dayWord(y.from)}`).join('\n')}` : ''}`, go: row(x.id), state: 'done', shows: { kind: 'list', ids: l.map((y) => y.step.id) } },
    ...(him ? [{ body: `I told *${names(who)}*:\n\n_${him.words}_`, go: { path: '/whatsapp', focus: ['contact', him.id] as ['contact', string] }, state: 'done' as const, shows: { kind: 'message' as const, ids: [him.id] } }] : [])];
}

// ── an agency that sends out people: orders and who's on them ─────────────
const ahead = () => { const d = read(); return rows('orders').filter((o) => d.day(o.Day) >= 0).sort((a, b) => d.day(a.Day) - d.day(b.Day)); };
/** "Ridgeline", "the forklift on Monday": the order he means. */
function orderIn(t: string, /** Is one like it still open, that one. */ open = false): Row | undefined {
  const l = ahead(), n = (o: Row) => low(o.Client).split(' ').filter((w) => w.length > 3 && t.includes(w)).length * 3 + words(String(o.Job)).filter((w) => words(t).includes(w)).length * 2 + (t.includes(low(dayWord(o.Day)).split(',')[0]) ? 1 : 0);
  const free = (o: Row) => (open && Number(o.Has) < Number(o['Asks for']) ? 0.5 : 0), best = [...l].sort((a, b) => n(b) + free(b) - n(a) - free(a))[0]; return best && n(best) > 0 ? best : undefined;
}
const worker = (t: string, s: S) => { const on = new Set(rows('seats').map((x) => String(x.Worker))), l = s.contacts.filter((c) => (on.has(c.id) || c.tags.some((x) => /worker/i.test(x)) || /worker/i.test(String(c.customFields.type ?? ''))) && !c.dnd); return l.find((c) => c.lastName && new RegExp(`\\b${low(c.firstName)} ${low(c.lastName)}\\b`).test(t)) ?? l.find((c) => { const m = c.lastName && t.match(new RegExp(`(?:\\b(\\w+) )?\\b${low(c.lastName)}\\b`)); return !!m && !(m[1] && s.contacts.some((x) => low(x.firstName) === m[1])); }) ?? [...l].sort((a, b) => Number(on.has(b.id)) - Number(on.has(a.id))).find((c) => new RegExp(`\\b${low(c.firstName)}\\b`).test(t)); };

async function agency(said: string, s: S): Promise<Reply[] | undefined> {
  const t = low(said).replace(/[.!]+$/, ''), off = /\b(can'?t|cannot|won'?t|isn'?t|not) (come|coming|make it|work)\b|\b(is|got|called in) sick\b|\bcancell?ed\b|\bis out\b/.test(t) && !/\?$/.test(t);
  // a first name of one and a last name of another: nobody is taken off before it's clear who
  const pair = off ? s.contacts.flatMap((a) => (a.lastName && new RegExp(`\\b${low(a.firstName)}\\b`).test(t) ? s.contacts.filter((b) => b.lastName && new RegExp(`\\b${low(a.firstName)} ${low(b.lastName)}\\b`).test(t)).map((b) => [a, b] as const) : [])) : [], right = pair.find(([a, b]) => a.id === b.id);
  if (pair.length && !right) { const l = [...new Set(pair[0])]; return [{ body: `I don't see *${pair[0][0].firstName} ${pair[0][1].lastName}*. Who is it?`, picks: l.map((c) => said.replace(new RegExp(`${pair[0][0].firstName} ${pair[0][1].lastName}`, 'i'), fullName(c))) }]; }
  const p = right?.[0] ?? worker(t, s);
  if (p && off) {
    const on = rows('seats').filter((x) => x.Worker === p.id && x.Said === 'Yes').map((x) => order(String(x.Order))).filter((o): o is Row => !!o && read().day(o.Day) >= 0).sort((a, b) => read().day(a.Day) - read().day(b.Day)), day = readDay(said), hit = day ? on.find((o) => day0(String(o.Day)) === day0(day)) : on[0];
    if (!hit) return [{ body: `*${fullName(p)}* isn't on a shift${day ? ` ${dayWord(day.toISOString())}` : ' right now'}.${on[0] ? ` The next one is ${dayWord(on[0].Day)} at *${on[0].Client}*.` : ''}`, picks: on[0] ? [`${fullName(p)} can't come ${dayWord(on[0].Day)}`] : undefined }];
    const ctx = { store: store.getState, find: (n: string) => find(n, s.contacts) } as unknown as Ctx, r = await Promise.resolve(commands.find((c) => c.name === 'shift.off')!.run({ who: fullName(p), words: /sick/.test(t) ? 'sick' : '', order: String(hit.Order) }, ctx)).catch((e: unknown) => (e instanceof Problem ? e.say : undefined));
    if (typeof r === 'string') return [{ body: r }]; if (!r) return undefined; const id = typeof r.point === 'object' && 'id' in r.point ? String(r.point.id) : '', o = rows('orders').find((x) => x.id === id), asked = store.getState().crowds[0]?.asked.length;
    return [{ body: `*${fullName(p)}* is off${o ? ` ${dayWord(o.Day)} at *${o.Client}*, now ${o.Has} of ${o['Asks for']}` : ''}.${asked ? `\n\n• I asked ${asked} who fit and are free, all at once\n• The text to the client is written and waits for your yes` : ''}`, go: row(id), state: 'done', shows: { kind: 'list', ids: [id] }, picks: !asked && o ? [`Ask who can for ${o.Client} on ${dayWord(o.Day).split(',')[0]}`] : undefined }];
  }
  if (p && /^(put|add|take|send|book|schedule)\b/.test(t) && !/\bat \d|\d ?(am|pm)\b/.test(t)) { const o = orderIn(t, true); if (o) { putOn(String(o.Order), p.id); const now = order(String(o.Order))!; return [{ body: `*${fullName(p)}* is on: *${o.Client}*, ${dayWord(o.Day)}, ${o.From} to ${o.To}. That makes ${now.Has} of ${now['Asks for']}.`, go: row(o.id), state: 'done', shows: { kind: 'list', ids: [o.id] } }, { body: `*${p.firstName}* knows where and when.`, go: { path: '/whatsapp', focus: ['contact', p.id] }, state: 'done', shows: { kind: 'message', ids: [p.id] } }]; } }
  if (/\b(ask|text|write|find)\b.*\b(who can|who could|everybody|everyone|somebody|someone|people|workers)\b/.test(t)) {
    const o = orderIn(t, true); if (!o || Number(o.Has) >= Number(o['Asks for'])) return o ? [{ body: `*${o.Client}*, ${dayWord(o.Day)}, is full already: ${o.Has} of ${o['Asks for']}.`, go: row(o.id), shows: { kind: 'list', ids: [o.id] } }] : undefined;
    const fit = whoFits(String(o.Order)).filter((x) => !seatsOf(String(o.Order)).some((y) => y.Worker === x.contactId)), n = askWhoCan(String(o.Order)); if (!n) return [{ body: `Nobody else has what *${o.Client}* needs and is free that day.` }];
    return [{ body: `I asked *${n} ${n === 1 ? 'person' : 'people'}*${n === 1 ? '' : ' at once'} for *${o.Client}*, ${dayWord(o.Day)}, ${o.From} to ${o.To}:\n\n${fit.slice(0, 4).map((x) => `• ${x.name}`).join('\n')}${n > 4 ? `\n• and ${n - 4} more` : ''}\n\nWho can comes in now, one after the other.`, go: row(o.id), state: 'done', shows: { kind: 'list', ids: [o.id] } }];
  }
  return undefined;
}

/** An order about his own trade's work. It comes before everything else, or "the tiles at Weiss" would become an appointment with Mr. Weiss. */
export async function fromTrade(said: string, s: S): Promise<Reply[] | undefined> {
  const view = nowIndustry()?.special.view; if (view !== 'phases' && view !== 'shifts') return undefined; follow(); return view === 'phases' ? builder(said, s) : agency(said, s);
}

/** One order for the ready voice notes, that only his trade gives. It's one that works right now. */
export function tradeOrder(s: S): string | undefined {
  const view = nowIndustry()?.special.view; if (view === 'phases') {
    for (const h of rows('sites')) { const l = stepsOf(String(h.Job)).filter((x) => x['Stands at'] !== 'Done'); for (const x of l.slice(1)) { const p = s.contacts.find((c) => c.id === x.Who && c.tags.includes('sub')), does = low(p?.customFields['What he does']); if (!p || !does || read().day(x.From) < 1) continue;
      const n = [1, 2, 3, 4].find((d) => new Date(wouldMove(String(x.Job), String(x.Step), d)[0].from).getDay() < 5); if (!n) continue; return `Move the ${low(x.Step).split(' and ')[0]} at ${String(h.Job).split(',')[0]} to ${dayWord(wouldMove(String(x.Job), String(x.Step), n)[0].from)}, and tell the ${/(er|ian)$/.test(does) ? does : `${does.replace(/s$/, '')} man`}`; } }
  }
  // a building with its doors: one word, and all of them know
  const doors = s.lists.find((y) => y.fields.some((f) => f.name === 'Building') && y.fields.some((f) => f.type === 'customer' && /tenant/i.test(f.name)));
  if (doors) { const b = doors.fields.find((f) => f.name === 'Building')!.id, n = new Map<string, number>(); doors.rows.forEach((r) => n.set(String(r.values[b]), (n.get(String(r.values[b])) ?? 0) + 1)); const most = [...n].sort((x, y) => y[1] - x[1]).find(([, k]) => k > 2 && k < 9); if (most) return `Tell everybody in ${most[0]} that the water is off Sunday from 9 to 11`; }
  if (view === 'shifts') { const o = ahead().find((x) => read().day(x.Day) > 0 && Number(x.Has) < Number(x['Asks for']) && whoFits(String(x.Order)).length > 2); if (o) return `Ask who can for ${String(o.Client)} on ${dayWord(o.Day).split(',')[0]}`; }
  return undefined;
}
