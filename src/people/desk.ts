/**
 * The head of the phone AI for a call in writing, and the paper it writes on. It picks up in his name,
 * asks one thing at a time, and everything it hears lands in the system while they still talk: the name,
 * the street, a card on the board, the hour in the calendar, the text. With a real voice the same things
 * land, out of what's said (`learn`, `agreed`).
 */
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { spoken } from '@/store/base';
import { declines } from '@/data/answers';
import { either, timesIn } from './times';
import { low } from './who';
import { HAS, aboutHis, dayName, gistOf, inWords, num, rowsOfHis, saidDay, type Ask } from './mine';

type Slot = 'street' | 'name' | 'door' | 'when' | 'what' | 'wear' | 'rooms' | 'who' | 'by' | 'ok' | 'in' | 'did' | 'warm' | 'switch' | 'place' | 'yes';
type Got = Partial<Record<Slot, string>> & { need?: string };
export interface Topic {
  re: RegExp; /** What stands on top of the call, and on the card. */ title: string | ((w: string) => string);
  /** Before the first question. */ say?: string | ((w: string) => string); asks?: [Slot, string][];
  /** time: two free hours. office: they hear today. now: somebody calls in a few minutes. */ then: 'time' | 'office' | 'now'; /** Only today's hours. */ today?: boolean;
  /** Instead of "you hear from us today". */ end?: string | ((g: Got) => string); /** Which calendar, 0 = the first. */ cal?: number;
  /** A line in one of his lists, by the names of the fields. */ write?: (g: Got, id: ID) => { in: RegExp; row: Record<string, string | number | boolean> } | undefined; /** Not a card on the board. */ card?: false;
}
/** How a trade picks up the phone. A trade can bring its own: `phone` in its file. */
export interface Desk { /** Twelve words at most, after his name. */ hello: string; topics: Topic[]; /** What it never says, and what it says instead. */ never?: [RegExp, string][]; /** No price on the phone, he says that himself. */ noPrice?: boolean; /** Somebody comes to him, so we need the street. */ goes?: boolean }

const S = () => useStore.getState(), cap = (s: string) => (s ? s[0].toUpperCase() + s.slice(1) : s), boss = () => S().account.owner.split(' ')[0];
const HOME: [Slot, string][] = [['street', 'What street is it?'], ['name', 'And your name?']], NAME: [Slot, string][] = [['name', 'What\'s your name?']];
const clean = (w: string) => gistOf(w);
const GAS: Topic = { re: /smell(s|ing)? (of )?gas|gas (leak|smell)|\bsmoke\b|\bfire\b|burning smell|smells? (like )?burn|spark(s|ing)/i, title: 'Danger', then: 'now', card: false, end: 'Go outside now and call 911. Nothing else first. I\'m telling everybody here.' };
const JOBS = /warehouse|forklift|packing|packers?|loading|loaders?|kitchen|serving|front desk|morning helper|clean-?up/i, jobIn = (w: string) => { const l = S().lists.find((x) => x.one === 'Order')?.fields.find((f) => f.name === 'Job') as { options?: string[] } | undefined, m = w.match(JOBS)?.[0].toLowerCase().slice(0, 4); return l?.options?.find((o) => m && o.toLowerCase().includes(m)) ?? l?.options?.[0] ?? ''; };
const clockIn = (w: string) => { const m = w.match(/(\d{1,2})(?::(\d\d))?\s*(am|pm)?\s*(?:to|till|until|-)\s*(\d{1,2})(?::(\d\d))?\s*(am|pm)?/i); if (!m) return ['7:00 AM', '3:30 PM']; const f = (h: string, mm: string | undefined, x: string | undefined, late: boolean) => `${h}:${mm ?? '00'} ${(x ?? (late ? 'PM' : Number(h) < 5 ? 'PM' : 'AM')).toUpperCase()}`; return [f(m[1], m[2], m[3], false), f(m[4], m[5], m[6], Number(m[4]) < 12)]; };
const dayIso = (n: number) => { const d = new Date(new Date().setHours(0, 0, 0, 0) + n * 864e5); return d.toISOString(); };

const FIX = /\b(faucet|toilet|sink|drain|door|closet|shelf|shelves|hole|wall|tile|cabinet|lock|hinge|leak|drip)/i;
const DESKS: Record<string, Desk> = {
  construction: { hello: 'I\'m the office\'s AI. What are we building?', goes: true, noPrice: true, topics: [GAS,
    { re: /falling|fell down|water (is )?(coming|running|pouring)|flood/i, title: 'Water, right now', then: 'now', say: 'I\'m passing that on this second.', asks: [['street', 'What house is it?']] },
    { re: /\b(mess|dirty|scratch|damage|broke|nobody (came|showed)|left (a|the|everything))/i, title: 'Not happy with the job', then: 'office', say: 'I\'m sorry. Send a picture to this number, and Mendy sees it in a minute.', asks: [['street', 'Which house is it?']], card: false, end: 'It\'s on top of the list. You hear from Mendy today.' },
    { re: /kitchen|bathroom|basement|extension|add(ing|ition)|deck|porch|renovat|build|store|office|floor|room/i, title: (w) => cap(w.match(/kitchen|bathroom|basement|extension|deck|porch|store|office/i)?.[0] ?? 'New job'), then: 'time', say: (w) => `${cap(w.match(/kitchen|bathroom|basement|extension|deck|porch/i)?.[0] ?? 'Good')}, nice.`, asks: HOME }] },
  'home-services': { hello: 'I\'m the office\'s AI. Do you have heat?', goes: true, topics: [GAS,
    { re: /(no|without|don'?t have|not (getting )?(any )?) ?(heat|hot water)|heat(ing)? (is|isn'?t|went|stopped|doesn'?t|not)|freezing|cold (in|house)|^no\b/i, title: (w) => (/hot water/i.test(w) ? 'No hot water' : 'No heat'), then: 'time', today: true, say: 'You\'re first in line.', asks: [['switch', 'Is the red switch at the top of the stairs on?'], ['street', 'What street is it?'], ['name', 'And your name?']] },
    { re: /leak|water (is )?(coming|running|pouring|on)|flood|burst|drip/i, title: 'Water', then: 'time', today: true, say: 'Close the main valve, if you can reach it.', asks: HOME },
    { re: /boiler|furnace|radiator|noise|bang/i, title: 'The boiler', then: 'time', asks: HOME },
    { re: /drain|clog|toilet|sink/i, title: 'Clogged drain', then: 'time', asks: HOME },
    { re: /air condition|\ba\/?c\b|cooling/i, title: 'Air conditioner', then: 'time', asks: HOME }, { re: /service|tune|yearly|check/i, title: 'Yearly service', then: 'time', asks: HOME }, { re: /water heater/i, title: 'Water heater', then: 'time', asks: HOME }] },
  electricians: { hello: 'I\'m the office\'s AI. Do you have power?', goes: true, topics: [GAS,
    { re: /(no|without|lost) (power|electric)|power (is|went)|dark|half the house|breaker|tripp|^no\b/i, title: (w) => (/half/i.test(w) ? 'Half the house is dark' : 'No power'), then: 'time', today: true, asks: [['warm', 'Is something warm, or does it smell?'], ['street', 'What street is it?'], ['name', 'And your name?']] },
    { re: /panel|charger|generator|outlet|switch|lights?|fan|wire|machine|line for/i, title: (w) => cap(w.match(/panel|car charger|charger|generator|outlet|switch|lights?|fan/i)?.[0] ?? 'Electric work'), then: 'time', asks: HOME }] },
  'solo-contractor': { hello: 'He\'s on a job. I\'m his AI. What broke?', goes: true, noPrice: true, topics: [GAS,
    { re: /water (is )?(coming|running|pouring|all)|flood|burst|through the ceiling/i, title: 'Water, right now', then: 'now', say: 'Close the big valve where the pipe comes in.', asks: [['street', 'What street is it?']], end: 'Motty knows it this second. He calls you off the ladder.' },
    { re: /panel|breaker|electric|gas line/i, title: 'Not his work', then: 'office', card: false, end: 'He doesn\'t touch that, and he says so. I\'m texting you the one he sends everybody to.' },
    { re: FIX, title: (w) => cap(w.match(FIX)?.[0] ?? 'Small job'), then: 'time', asks: HOME }] },
  staffing: { hello: 'I\'m the office\'s AI. People, or work?', topics: [
    { re: /(didn'?t|did not|never) (show|come)|no.?show|(one|two|somebody) (is|are) missing|short (one|two|a)/i, title: 'Somebody didn\'t come', then: 'now', card: false, say: 'That\'s not good, I\'m sorry.', asks: [['place', 'Which place is that?']], end: 'I\'m looking who\'s free right now. Somebody calls you in ten minutes.' },
    { re: /can'?t (come|make|work)|\bsick\b|my back|not coming|won'?t be able/i, title: 'Can\'t come', then: 'office', card: false, asks: [['place', 'Which place is that?']], end: 'Feel better! The office knows it now, and somebody else gets asked.' },
    { re: /looking for (a )?(work|job)|need (a )?(work|job)|hiring|want to work|^(a )?(work|job)\b|any work/i, title: 'Looks for work', then: 'time', cal: 0, asks: [['did', 'What did you do until now?'], ['name', 'And your name?']] },
    { re: /\b(need|want|send|get|looking for|people|workers?|guys|men|packers|drivers?)\b/i, title: (w) => `${cap(inWords(num(w.match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|\d{1,2})\b/i)?.[0]) ?? 2))} people, ${low(jobIn(w))}`, then: 'office', asks: [['when', 'Which day, and from when to when?'], ['wear', 'What should they bring or wear?']], end: 'It\'s written down, and we\'re asking who can. You hear today who\'s coming.',
      write: (g, id) => { const w = `${g.need} ${g.when ?? ''}`, l = S().lists.find((x) => x.one === 'Order'), c = S().contacts.find((x) => x.id === id), last = Math.max(1000, ...(l?.rows ?? []).map((r) => Number(r.values[l!.fields[0].id]) || 0)), [from, to] = clockIn(g.when ?? ''); return { in: /^order$/i, row: { Order: String(last + 1), Client: S().companies.find((x) => x.id === c?.companyId)?.name || rowsOfHis(id).find((r) => r.get('Client'))?.get('Client') || `${c?.firstName ?? 'New'} ${c?.lastName ?? 'client'}`.trim(), 'Who asked': id, Job: jobIn(w), Day: dayIso(saidDay(w) ?? 3), From: from, To: to, 'Asks for': num(String(g.need).match(/\b(one|two|three|four|five|six|seven|eight|nine|ten|twelve|\d{1,2})\b/i)?.[0]) ?? 2, Has: 0, 'Everybody needs': /forklift/i.test(w) ? 'Forklift card' : 'Nothing', 'Good to know': cap(g.wear ?? '') } }; } }],
    never: [[/(what|how much) do (you|they|the \w+) (pay|make|get|earn)|what (are|is) (he|she|they) paid/i, 'That one is for the office, I\'m not the one to say it.']] },
  'property-management': { hello: 'I\'m the office\'s AI. Are you a tenant?', topics: [GAS,
    { re: /ceiling|leak|water|flood|no heat|heat (is|isn'?t|doesn'?t)|locked out|doesn'?t lock|no hot water/i, title: (w) => (/heat/i.test(w) ? 'No heat' : /lock/i.test(w) ? 'The door doesn\'t lock' : 'Water'), then: 'now', card: false, asks: [['door', 'Which building, and which door?'], ['in', 'May we go in when you\'re not home?']], end: 'The super knows it this minute. You get a text who comes.', write: (g, id) => ({ in: /^repair$/i, row: { Apartment: g.door ?? rowsOfHis(id).map((r) => `${r.get('Building')} ${r.get('Door')}`.trim()).find(Boolean) ?? '', Tenant: id, What: clean(g.need ?? ''), 'Came in': 'today', 'May go in': !/^no\b/i.test(g.in ?? 'yes'), 'Stands at': 'New' } }) },
    { re: /looking for|apartment|bedrooms?|to rent|available|empty/i, title: 'Looks for an apartment', then: 'time', cal: 0, asks: [['rooms', 'How many bedrooms?'], ['name', 'And your name?']] },
    { re: /broke|stove|oven|sink|toilet|drip|window|door|light|buzzer|elevator|laundry|mice|bugs?|paint|fix/i, title: (w) => clean(w), then: 'office', card: false, asks: [['door', 'Which building, and which door?'], ['in', 'May we go in when you\'re not home?']], end: 'It\'s on the list. The office sets the day, and you get a text.', write: (g, id) => ({ in: /^repair$/i, row: { Apartment: g.door ?? rowsOfHis(id).map((r) => `${r.get('Building')} ${r.get('Door')}`.trim()).find(Boolean) ?? '', Tenant: id, What: clean(g.need ?? ''), 'Came in': 'today', 'May go in': !/^no\b/i.test(g.in ?? 'yes'), 'Stands at': 'New' } }) },
    { re: /manage|my building|own a building|i'?m an? (owner|landlord)/i, title: 'Has a building', then: 'time', cal: 3, asks: [['street', 'Where is it, and how many doors?'], ['name', 'And your name?']] }],
    never: [[/(does|did|is|has|what does|how much does|who) .{0,20}(neighbor|upstairs|downstairs|next door|\d\w|lives?)\b.*(pay|owe|rent|late|live|lives)?/i, 'That one I can\'t tell you. Nobody hears yours from me either.']] },
  insurance: { hello: 'I\'m the office\'s AI. Is everybody okay?', topics: [GAS,
    { re: /accident|crash|hit (me|my|a)|burst|flood|water|leak|stolen|broke in|tree|fell|damage|claim|happened/i, title: (w) => clean(w), then: 'now', card: false, asks: [['ok', 'Is anybody hurt?']], end: 'Close the main valve if it\'s water, take pictures, and throw nothing away. Shaindy calls you in a few minutes.', write: (g, id) => ({ in: /^claim$/i, row: { Policy: rowsOfHis(id).find((r) => r.list.one === 'Policy')?.get('Policy') ?? '', Client: id, What: clean(g.need ?? ''), Day: 'today', 'Stands at': 'New', 'Paid out': 0 } }) },
    { re: /certificate|proof of insurance|landlord wants|paper/i, title: 'A certificate', then: 'office', card: false, asks: [['who', 'Who should it be made out to?'], ['by', 'By when do they need it?']], end: 'It\'s on Shaindy\'s desk. You get it in your email today.', write: (g, id) => ({ in: /^certificate$/i, row: { Client: id, Policy: rowsOfHis(id).find((r) => /business/i.test(r.get('Line')))?.get('Policy') ?? rowsOfHis(id).find((r) => r.list.one === 'Policy')?.get('Policy') ?? '', 'Made out to': cap(g.who ?? ''), 'They ask for': 0, 'Needed by': dayIso(saidDay(g.by ?? '') ?? 3), Asked: 'today', 'Stands at': 'New' } }) },
    { re: /new (car|driver|house)|bought a|quote|price|cheap|insure|insurance for|cheaper/i, title: (w) => (/driver/i.test(w) ? 'A new driver' : /car|auto/i.test(w) ? 'A car' : /house|home/i.test(w) ? 'A house' : 'Wants a price'), then: 'office', asks: [['what', 'What should it cover: a car, a house, a business?'], ['when', 'When does it have to start?'], ['name', 'And your name?']], end: 'We\'re asking the carriers. You hear from Shaindy today.' }],
    never: [[/\bcovered\b|does (it|my policy|the policy|insurance) (cover|pay)|will (they|you|it) pay/i, 'The carrier decides that, and we help you with it. I\'m writing it down for Shaindy.']] },
};
const TAKES = /\b(come|visit|book|appointment|see (me|us|him|her|somebody)|meet|consult|stop by|time|slot|opening|need|want|looking for|would like|interested|help|fix|repair|replace|broke|hurts?|pain|sell|buy|lease|taxes?|return|filed?|divorce|will|closing|mortgage|loan|cut|wash|styl|wig|sheitel|table|reservation)\b/i;
const ANY: Desk = { hello: 'I\'m the office\'s AI. What can I do for you?', topics: [{ re: TAKES, title: (w) => clean(w), then: 'time', asks: NAME }] };
export const deskNow = (): Desk => { const k = S().plan.kit ?? '', own = (S().plan as { phone?: Desk }).phone; return own ?? DESKS[k] ?? ANY; };
/** "Blue Valve, good day. I'm the office's AI. Do you have heat?" Short, so he gets to talk. */
export const helloNow = () => { const n = S().account.name.replace(/\s+(LLC|Inc\.?|Corp\.?|Company|Co\.?|Services?|Heating and Plumbing|Construction|Management|Insurance|Staffing|Electric)$/i, ''); return `${n}, good day. ${deskNow().hello}`; };

/** What one call knows by now. */
export interface Notes { topic?: number; title: string; got: Got; want?: Slot; offers: number[]; move?: ID; gap: number; price: number; turns: number; card?: ID; written?: boolean; ask?: Ask; answered?: boolean; sorry?: boolean; back?: string; said911?: boolean }
export const fresh = (): Notes => ({ title: '', got: {}, offers: [], gap: 0, price: 0, turns: 0 });
export interface Turn { line: string; bye?: boolean; /** He took this hour. */ at?: number; did?: string[] }

const ROBOT = /\b(are|r) (you|u|we|this) .{0,26}\b(robot|bot|machine|computer|recording|real|human|person|ai|a\.i|alive)\b|\b(is|am) (this|that|it|i) .{0,30}\b(robot|bot|machine|computer|recording|ai|a\.i|human|real|person)\b|\b(you'?re|you are|sounds? like|this is|it'?s) (just )?(a|an|another|some|one of those)?\s*(stupid |dumb |damn |freaking )?(robot|bot|machine|computer|recording|ai)\b|\b(robot|chatbot|bot)\b/i;
const BOSS = /\b(speak|talk|get|give|want|put|connect|transfer|pass)\b.{0,24}\b(boss|owner|manager|human|real person|person|somebody real|someone|somebody|representative|operator|OWNER)\b/i;
const word = (w: string, re: RegExp) => re.test(w);
const free = (cal: number, today = false): number[] => { const s = S(), k = (cal ? s.calendars[cal] : s.calendars.find((x) => x.id === s.voiceAgents[0]?.calendarId)) ?? s.calendars[0], l = s.freeTimes(k?.id, 40, 45, 8), one = l[0]; if (!one) return []; if (today) return l.slice(0, 2); const next = l.find((t) => new Date(t).getDate() !== new Date(one).getDate() ? new Date(t).getHours() >= 9 : t - one >= 2 * 36e5) ?? l[1]; return next ? [one, next] : [one]; };
const offer = (l: number[]) => (l.length > 1 ? either(l.map(spoken)) : l[0] ? spoken(l[0]) : '');
const nameIn = (w: string) => { const m = w.trim().replace(/[.!]+$/, '').match(/^(?:it'?s |my name is |i'?m |this is |name'?s |the name is )?((?:mrs?|ms|dr)\.? [a-z][a-z'-]+|[a-z][a-z'-]+(?: [a-z][a-z'-]+){0,2})$/i)?.[1] ?? w.match(/\b(?:my name is|this is|i'?m|name'?s) ([A-Z][a-z'-]+(?: [A-Z][a-z'-]+)?)/)?.[1]; return m && !/^(yes|no|ok|sure|why|what|the|here|not|just|calling|looking)\b/i.test(m) ? m.split(' ').map(cap).join(' ') : undefined; };
const streetIn = (w: string) => w.trim().replace(/^(it'?s |we'?re (at|on) |i'?m (at|on) |at |on |the address is )+/i, '').replace(/[.!]+$/, '');

/** Everything he says goes where it belongs, the moment he says it. */
export function learn(id: ID, n: Notes, words: string): string[] {
  const s = S(), c = s.contacts.find((x) => x.id === id), did: string[] = [], w = words.trim(); if (!c) return did;
  if (n.want) { const k = n.want; if (k === 'name') { const who = nameIn(w); if (who) { const [a, ...b] = who.split(' '); s.updateContact(id, { firstName: a, ...(b.length ? { lastName: b.join(' ') } : {}) }); n.got.name = who; did.push(`Name: ${who}`); } } else if (k === 'street') { const x = streetIn(w); n.got.street = x; if (/\d/.test(x)) { const [st, ...town] = x.split(/,\s*/); s.updateContact(id, { street: st, ...(town.length ? { town: town.join(', ') } : {}) }); } did.push(`Address: ${x}`); } else { n.got[k] = w.replace(/[.!]+$/, ''); } }
  if (n.card) { const who = S().contacts.find((x) => x.id === id)!, name = `${`${who.firstName} ${who.lastName}`.trim()}, ${low(n.title)}`; if (S().opportunities.find((o) => o.id === n.card)?.name !== name) S().updateOpportunity(n.card, { name }); }
  return did;
}
/** The card on his board, and the line in his list. */
function open(id: ID, n: Notes, t: Topic): string[] {
  const s = S(), did: string[] = []; if (t.card !== false && !n.card && s.pipelines[0]) { const c = s.contacts.find((x) => x.id === id)!, p = s.pipelines.find((x) => t.title === 'Looks for work' && /worker/i.test(x.name)) ?? s.pipelines[0], price = s.products.find((x) => x.price && n.title.toLowerCase().split(' ').some((y) => y.length > 4 && x.name.toLowerCase().includes(y)))?.price; const o = s.addOpportunity({ name: `${`${c.firstName} ${c.lastName}`.trim()}, ${low(n.title)}`, contactId: id, pipelineId: p.id, stageId: p.stages[0].id, source: 'Phone', monetaryValue: price ?? 0 }); n.card = o.id; did.push('A card on the board'); }
  return did;
}
const DATE = /^(day|came in|asked)$/i;
function write(id: ID, n: Notes, t: Topic): string[] {
  if (n.written || !t.write) return []; const x = t.write(n.got, id), l = x && S().lists.find((y) => x.in.test(y.one)); if (!x || !l) return []; n.written = true;
  S().addRow(l.id, Object.fromEntries(l.fields.map((f) => { const v = x.row[f.name]; return [f.id, v === 'today' && DATE.test(f.name) ? new Date().toISOString() : v ?? (f.type === 'number' || f.type === 'money' ? 0 : '')]; }))); return [`Written down: ${low(l.one)}`];
}
/** The card goes on when the hour is set. */
export function moveCard(n: Notes): void { const s = S(), o = s.opportunities.find((x) => x.id === n.card), p = s.pipelines.find((x) => x.id === o?.pipelineId), to = p?.stages.find((x) => /day is set|interview is set|on the calendar|comes to look|come and look|booked|appointment|visit|scheduled/i.test(x.name)) ?? p?.stages[1]; if (o && to && to.id !== o.stageId) s.moveOpportunity(o.id, to.id); }

/** What's still missing: the next question, then the hour, or the end. */
function go(id: ID, n: Notes): { line: string; did: string[] } {
  const topic = n.topic === undefined ? undefined : deskNow().topics[n.topic], c = S().contacts.find((x) => x.id === id)!, his = rowsOfHis(id), need = n.got.need ?? ''; if (!topic) return { line: n.answered ? 'Anything else?' : 'What\'s going on?', did: [] };
  const knows = (k: Slot) => n.got[k] !== undefined || (k === 'name' && !!c.lastName) || (k === 'street' && !!c.street) || (k === 'door' && his.some((r) => r.get('Door'))) || (k === 'what' && /car|house|driver/i.test(n.title)) || (k === 'place' && his.length > 0) || (k === 'when' && saidDay(need) !== undefined && /\d.*(to|till|until|-)\s*\d/.test(need));
  const q = (topic.asks ?? []).find(([k]) => !knows(k)); n.want = q?.[0]; if (q) return { line: q[1], did: [] };
  if (topic.then === 'time' && !n.answered) { n.offers = free(topic.cal ?? 0, topic.today); return { line: n.offers.length ? `${cap(offer(n.offers))}?` : 'The office finds an hour and texts you today. Anything else?', did: [] }; }
  const did = write(id, n, topic); n.answered = true; const e = typeof topic.end === 'function' ? topic.end(n.got) : topic.end ?? (topic.then === 'now' ? `${boss()} knows it this minute, and calls you.` : 'It\'s written down. You hear from us today.'); return { line: `${e}${topic.then === 'now' ? '' : ' Anything else?'}`, did };
}
/** One turn: what he said, what she says. Two short sentences at most, one question at a time. */
export function turn(id: ID, n: Notes, words: string, before: string[]): Turn {
  const s = S(), d = deskNow(), w = words.trim(), t = w.toLowerCase(), c = s.contacts.find((x) => x.id === id)!, did: string[] = [], topic = n.topic === undefined ? undefined : d.topics[n.topic], out = (line: string, more: Partial<Turn> = {}): Turn => ({ line, did, ...more }); n.turns++;
  // somebody new says his name along the way
  if (!c.lastName && /^(new|you|new caller|caller)?$/i.test(c.firstName)) { const who = w.match(/\b(?:[Mm]y name is|[Tt]his is|[Ii]t'?s|[Ii]'?m) ((?!A\b|The\b|Not\b)[A-Z][a-z'-]+(?: [A-Z][a-z'-]+)?)/)?.[1]; if (who) { const k = n.want; n.want = 'name'; did.push(...learn(id, n, who)); n.want = k; } }
  const next = (): string => { const g = go(id, n); did.push(...g.did); return g.line; };
  // danger first, always
  if (GAS.re.test(t) && /gas|smoke|fire|burn|spark/.test(t) && !n.said911) { n.said911 = n.answered = true; n.title = 'Danger'; did.push('Everybody in the office knows'); s.addTask({ title: `Now: ${c.firstName || 'a caller'} smells gas or smoke`, contactId: id, dueDate: new Date().toISOString() } as Parameters<typeof s.addTask>[0]); return out(GAS.end as string); }
  // the truth about herself, at once and friendly, and on with it
  if (ROBOT.test(t) && !/robot vac/.test(t)) { const rude = /stupid|dumb|damn|hate|useless|garbage|annoying/.test(t), want = n.want ? (topic?.asks ?? []).find(([k]) => k === n.want)?.[1] : undefined, on = n.offers.length && !n.answered ? `${cap(offer(n.offers))}?` : want ?? (n.answered ? 'Anything else?' : topic ? next() : n.turns > 1 ? 'What can I do for you?' : 'What\'s going on?'); return out(`${rude ? 'Fair enough. Yes, I\'m the office\'s AI, and I\'m quick.' : before.some((x) => /yes, i'?m the office'?s ai/i.test(x)) ? 'Still the office\'s AI.' : 'Yes, I\'m the office\'s AI.'} ${on}`); }
  if (/^(hello|hi|hey)[?!., ]*((hello|hi|hey)[?!., ]*)*$/.test(t)) return out(`I'm here. ${n.want ? (topic?.asks ?? []).find(([k]) => k === n.want)?.[1] ?? '' : n.offers.length && !n.answered ? `${cap(offer(n.offers))}?` : 'What\'s going on?'}`);
  // he said yes to a call back
  if (n.back && /^(yes|ok|sure|please|good|two|that)/.test(t)) { const at = n.back; n.back = undefined; s.addTask({ title: `Call ${`${c.firstName} ${c.lastName}`.trim() || 'the caller'} back at ${at}`, contactId: id, dueDate: new Date(new Date().setHours(14, 0, 0, 0)).toISOString() } as Parameters<typeof s.addTask>[0]); did.push(`On ${boss()}'s list: call back at ${at}`); n.title ||= `Wants to talk to ${boss()}`; n.answered = true; return out(`It's on ${boss()}'s list, for ${at}. Anything else?`); }
  if (new RegExp(BOSS.source.replace('OWNER', s.account.owner.split(' ').join('|')), 'i').test(t) || /^(the )?(boss|owner|manager)( please)?[.!?]*$/.test(t)) { const h = new Date().getHours(), at = h < 13 ? '2' : h < 16 ? '5' : 'nine tomorrow'; n.back = at; n.title ||= `Wants to talk to ${boss()}`; return out(`${boss()} is on a job. Should I have ${boss()} call you at ${at}, or can I help?`); }
  if (/never called (me )?back|nobody (called|calls|answers|picks)|(third|second|fourth|tenth) time|called .{0,12}(times|yesterday|last week)|still waiting|terrible|lawyer|angry|ridiculous|unbelievable/.test(t) && !n.sorry) { n.sorry = true; n.title ||= 'Nobody called back'; s.addTask({ title: `On top: ${`${c.firstName} ${c.lastName}`.trim() || 'a caller'} waits for a call`, contactId: id, dueDate: new Date().toISOString() } as Parameters<typeof s.addTask>[0]); did.push(`On top of ${boss()}'s list`); return out(`That's not good, and I'm sorry. It goes to ${boss()} now, on top. What was it about?`); }
  for (const [re, say] of d.never ?? []) if (re.test(t)) { if (/writing it down/.test(say)) { n.title ||= clean(w); did.push('Written down for the office'); } return out(`${say} ${topic && !n.answered ? next() : 'Anything else?'}`); }
  if (n.answered && /^(ok(ay)?|alright|all right|good|great|perfect|fine|got it|i will|i'?m (out|outside|going)|yes|we are)[.!, ]*(thank(s| you))?[.! ]*$/.test(t)) return n.said911 ? out('Good. Somebody from here calls you in a minute.', { bye: true }) : topic?.then === 'now' ? out('Somebody calls you in a few minutes.', { bye: true }) : out('Anything else?');
  if (n.offers.length && !n.answered && /\b(bye|goodbye)\b|that'?s (it|all)|never ?mind|i'?ll call (back|you)/.test(t)) return out('No problem. You get a text, and you can answer there. Have a good day!', { bye: true });
  // the end
  if (/\b(bye|goodbye)\b|^(no|nope|nothing)\b.{0,24}$|that'?s (it|all|everything)|^(ok(ay)?,? )?thank(s| you)\b.{0,16}$/.test(t) && !n.want && (n.answered || n.title || n.turns > 1) && !(n.offers.length && !n.answered)) return out(n.offers.length && n.answered && n.got.need ? 'See you then. Have a good day!' : 'You hear from us today. Have a good day!', { bye: true });
  // one of the two hours
  if (n.offers.length && !n.answered) {
    if (/(saturday|shabbos|friday (night|afternoon|evening))/.test(t)) { const l = s.freeTimes(s.calendars[0]?.id, 40, 45, 3).filter((x) => new Date(x).getDay() === 0); if (l.length) n.offers = l.slice(0, 2); return out(`We're closed Friday afternoon and Saturday. ${cap(offer(n.offers))}?`); }
    const first = /\b(first|earlier|sooner|soonest|asap|now|right away|as soon as|either|any|whatever|doesn'?t matter)\b|^(yes|ok|okay|sure|good|great|perfect|fine|that works|sounds good|the one)\b/.test(t), last = /\b(second|last|other|later) (one|hour|time)\b|^(the )?(second|last|later|other)\b(?! (in|this|on))/.test(t), oclock = w.match(/\b(\d{1,2}|one|two|three|four|five|nine|ten|eleven|twelve) ?o'?clock/i)?.[1] ?? w.match(/^(?:at |maybe |ok,? )?(\d{1,2})(?:[.!?]|$| (?:is|works|sounds))/i)?.[1], times = [...timesIn(w).map((x) => x.toLowerCase()), ...(oclock ? [`at ${num(oclock) ?? oclock}`] : [])], hit = n.offers.findIndex((x) => { const y = spoken(x).toLowerCase(), hour = y.match(/at (\d+)/)?.[1]; return times.some((z) => y.includes(z.replace(/^at /, '')) || (z.match(/\d+/)?.[0] ?? '-') === hour) || (!times.length && new RegExp(`\\b${hour}\\b`).test(t)) || new RegExp(`\\b(?:at |for )${inWords(Number(hour))}\\b|^${inWords(Number(hour))}\\b`).test(t); }), day = saidDay(w), byDay = day === undefined ? -1 : n.offers.findIndex((x) => Math.round((new Date(x).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5) === day);
    let at = declines(w) || /later (in|this|on)|next week/.test(t) ? undefined : last ? n.offers[1] ?? n.offers[0] : /\bfirst one\b|^(the )?first\b/.test(t) ? n.offers[0] : hit >= 0 ? n.offers[hit] : byDay >= 0 && n.offers.filter((x) => new Date(x).getDate() === new Date(n.offers[byDay]).getDate()).length === 1 ? n.offers[byDay] : first && !times.length ? n.offers[0] : undefined;
    const all = s.freeTimes(s.calendars[topic?.cal ?? 0]?.id, 60, 45, 8);
    if (!at && times.length && !declines(w)) { const h = Number(times[0].match(/\d+/)?.[0]), pm = /pm/.test(times[0]) || h < 8; at = all.find((x) => new Date(x).getHours() === (pm && h < 12 ? h + 12 : h) && (day === undefined || Math.round((new Date(x).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5) === day)); }
    if (at) { n.answered = true; return out(`You're in for ${spoken(at)}. You'll get a text. Anything else?`, { at }); }
    if (declines(w) || times.length || day !== undefined || /\b(no|not|later|earlier|morning|afternoon|next week|busy)\b/.test(t)) { const was = new Set(n.offers), want = all.filter((x) => !was.has(x) && (day === undefined || Math.round((new Date(x).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5) === day) && (!/morning/.test(t) || new Date(x).getHours() < 12) && (!/afternoon/.test(t) || new Date(x).getHours() >= 12)), l = want.length ? want : all.filter((x) => !was.has(x)), other = l.find((x) => new Date(x).getDate() !== new Date(l[0]).getDate()) ?? l[1]; n.offers = [l[0], other].filter(Boolean) as number[]; return out(`No problem. ${cap(offer(n.offers))}?`); }
  }
  // an answer to what we asked
  const price = /how much|what (does|do|would|will|is) .{0,20}(cost|price)|\bprice\b|\bcost\b|expensive|just about|ballpark|roughly|under (ten|five|\$|\d)/.test(t);
  if (n.want && !price && !/\?$/.test(w)) {
    if (n.want === 'switch') { const off = /^(no|off|it was off|oh)\b|\boff\b/.test(t); n.got.switch = w; if (off) { n.want = undefined; n.answered = true; return out('Turn it on and wait five minutes. If it stays cold, call me back, you\'re first. Anything else?'); } return out(next()); }
    if (n.want === 'warm') { n.got.warm = w; if (/^(yes|yeah|it (does|is)|a little|i think)|smells|warm/.test(t) && !/^no/.test(t)) { n.want = undefined; n.said911 = n.answered = true; return out('Then go outside and call 911, now. I\'m telling everybody here.'); } return out(next()); }
    if (n.want === 'ok' && /^(yes|yeah)\b(?!.*(fine|ok|good|safe))|hospital|bleeding|ambulance/.test(t)) { n.got.ok = w; n.want = undefined; n.said911 = n.answered = true; return out('Then 911 first. Everything else waits. I\'m telling Shaindy right now.'); }
    did.push(...learn(id, n, w)); if (n.want === 'name' && !n.got.name) n.got.name = w; const nice = n.want === 'name' && n.got.name ? `Thank you, ${/^(mrs?|ms|dr)\b/i.test(n.got.name) ? n.got.name : n.got.name.split(' ')[0]}. ` : ''; n.want = undefined; return out(nice + next());
  }
  // what he already has with us: written on it, and the yes is for the office
  const fits = d.topics.findIndex((x) => x.re.test(w));
  if (!price && (n.answered || n.topic === undefined) && (HAS.test(t) || fits < 0)) {
    const x = aboutHis(id, w);
    if (x?.move !== undefined) { n.move = x.move || undefined; n.title = x.title; n.topic = undefined; n.answered = false; n.offers = free(0); n.got.need = x.title; return out(x.move ? `Sure. ${cap(offer(n.offers))}?` : `I don't see an hour for you yet. ${cap(offer(n.offers))}?`); } if (x) { n.title = x.title; n.ask = x.ask; n.answered = true; if (x.did) did.push(x.did); return out(x.line); } }
  if (/(come|open|work|be here).{0,20}(saturday|shabbos|friday (night|afternoon|evening))|(saturday|shabbos).{0,20}\?/.test(t)) { const l = s.freeTimes(s.calendars[0]?.id, 40, 45, 3).filter((x) => new Date(x).getDay() === 0).slice(0, 2); if (topic) n.offers = l; return out(`We're closed Friday afternoon and Saturday. ${topic && l.length ? `${cap(offer(l))}?` : 'Sunday at nine we\'re back. What is it about?'}`); }
  if (/cheaper|other (guy|company|one) (is|takes|wants)|too (much|expensive)|discount|better price/.test(t)) return out(`Could be. ${topic?.then === 'time' || !topic ? 'Should somebody come and look, so you have a price in writing?' : 'You get ours in writing today.'}`);
  if (price) {
    n.price++; const l = d.noPrice ? [] : s.products.filter((p) => p.price && p.name.toLowerCase().split(/[^a-z]+/).some((x) => x.length > 3 && t.includes(x.replace(/s$/, '')))), come = !d.noPrice && d.goes && s.products.find((p) => /comes and looks|come and look/i.test(p.name)), more = topic && !n.answered && n.want === undefined ? ` ${next()}` : n.want ? ` ${(topic?.asks ?? []).find(([k]) => k === n.want)?.[1] ?? ''}` : ''; n.title ||= 'Wants to know the price';
    if (n.price > 1 && !l.length) return out(`Nice try.${more || ` ${boss()} says that, and you hear it today. Anything else?`}`);
    if (come && /\b(come|coming|visit|look|out)\b/.test(t)) return out(`$${come.price}, and it comes off when we fix it.${more || ' What is it about?'}`);
    if (l.length) return out(`${l[0].name} is $${l[0].price.toLocaleString('en-US')}.${more || (d.goes ? ' Should somebody come?' : ' What else can I do for you?')}`);
    if (d.noPrice || !s.products.some((p) => p.price)) return out(`${boss()} says that after a look at it.${more || ' What is it about?'}`);
  }
  if (/\b(pizza|sushi|burger|joke|sing|dance|marry|ice cream|candy|lottery|president)\b/.test(t)) return out(`Not today. ${n.want ? (topic?.asks ?? []).find(([k]) => k === n.want)?.[1] : n.answered ? 'Anything else?' : topic ? next() : 'Anything I can really help with?'}`);
  if (/\b(yiddish|spanish|hebrew|español|habla|redt|ivrit)\b/.test(t)) { n.back = '2'; return out('English is easier for me. Should somebody call you back at 2?'); }
  // something new
  const i = fits; if ((n.topic === undefined || n.answered) && i >= 0 && i !== n.topic && !(/^(yes|no)[.!, ]*$/.test(t) && !/^\^?\(?no/.test(d.topics[i].re.source) && !d.topics[i].re.test(t))) { const x = d.topics[i]; n.topic = i; n.answered = false; n.written = false; n.offers = []; n.got = { need: w, ...(n.got.name ? { name: n.got.name } : {}), ...(n.got.street ? { street: n.got.street } : {}) };
    // the street or the door stood in his sentence already
    const where = w.match(/\b\d+ [A-Z][a-z]+ (?:Street|Road|Avenue|Ave|Lane|Drive|Court|Place|Way|Boulevard|Blvd|Circle)\b(?:, [A-Z][a-z]+)?/)?.[0]; if (where) { n.want = 'street'; did.push(...learn(id, n, where)); n.want = undefined; }
    const flat = s.lists.find((y) => y.one === 'Apartment'), row = flat?.rows.find((r) => { const [b, k] = flat.fields.slice(0, 2).map((f) => String(r.values[f.id]).toLowerCase()); return t.includes(b) && t.split(/[^a-z0-9]+/).includes(k); }); if (flat && row) n.got.door = flat.fields.slice(0, 2).map((f) => String(row.values[f.id])).join(' ');
    n.title = typeof x.title === 'function' ? x.title(w) : x.title; did.push(...open(id, n, x)); const say = typeof x.say === 'function' ? x.say(w) : x.say; return out(`${say ? `${say} ` : ''}${next()}`); }
  if (/^(yes|yeah|yep|no|nope)[.!, ]*$/.test(t)) return out(n.turns < 3 ? 'Good. What\'s going on?' : n.answered ? 'Anything else?' : 'Tell me a little more.');
  // what stands in his questions and answers
  const r = s.tryAgent(s.voiceAgents.find((a) => a.published)?.id ?? s.voiceAgents[0]?.id ?? '', w, before, id); if (/^have a good day/i.test(r.text)) return out('You hear from us today. Have a good day!', { bye: true }); if (!r.gap && !r.hand && !r.offers && r.takes === undefined && r.text) { n.title ||= clean(w); return out(`${r.text.split(/(?<=[.!?]) /).slice(0, 2).join(' ')}${/\?$/.test(r.text) ? '' : ' Anything else?'}`); }
  n.gap++; n.title ||= clean(w); if (n.gap === 1) { s.addGap(w, 'Phone', s.voiceAgents[0]?.id); did.push(`Asked ${boss()}: ${clean(w)}`); return out(`That one I don't know. I'm writing it down for ${boss()}, and you hear it today. Anything else?`); }
  return out(n.gap === 2 ? 'That goes on the same note. Should somebody call you back at 2?' : 'It\'s all written down, and you hear from us today. Have a good day!', n.gap === 2 ? (n.back = '2', {}) : { bye: true });
}
export { dayName };
