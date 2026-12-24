import { dayName, clock } from './time';
import { fullName } from './people';
import { PEOPLE } from '@/data/people';
import type { Command, Store } from './types';

/* What the working brain gets to see, and how its answer is read. It answers in lines, so the hand starts on the first one while the rest is still coming. What it and the voice are told lies on the server, not in here. */
export interface Turn { who: 'he' | 'you' | 'screen'; text: string }
export interface Memory { biz: string; does: string; notes: string[]; turns: Turn[] }
export const blank = (): Memory => ({ biz: '', does: '', notes: [], turns: [] });

const day = (iso: string) => { const d = new Date(iso); return `${dayName(d)} ${clock(d)}`; };
/** The office in few words: only what somebody would ask about. */
export function tell(s: Store): string {
  const who = (id?: string) => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c) : '?'; }, now = Date.now(), out: string[] = [];
  const soon = s.appointments.filter((a) => +new Date(a.endTime) > now && a.status !== 'cancelled').slice(0, 12); out.push('Calendar: ' + (soon.map((a) => `${who(a.contactId)}, ${a.title}, ${day(a.startTime)}`).join('; ') || 'empty'));
  const p = s.pipelines[0]; if (p) { const st = Object.fromEntries(p.stages.map((x) => [x.id, x.name])); out.push(`Board "${p.name}", steps: ${p.stages.map((x) => x.name).join(', ')}`); out.push('Deals: ' + s.opportunities.filter((o) => o.pipelineId === p.id && o.status === 'open').slice(0, 14).map((o) => `${o.name} (${who(o.contactId)}), $${o.monetaryValue}, ${st[o.stageId] || ''}`).join('; ')); }
  const wait = s.conversations.filter((c) => c.unread).slice(0, 6); out.push('Waiting for an answer: ' + (wait.map((c) => { const m = s.messages.filter((x) => x.conversationId === c.id).pop(); return `${who(c.contactId)} on ${c.channel}: "${(m?.body || '').slice(0, 80)}"`; }).join('; ') || 'nobody'));
  const inv = s.invoices.slice(0, 10); if (inv.length) out.push('Invoices: ' + inv.map((i) => `${i.number} ${who(i.contactId)} $${i.total} ${i.status}`).join('; '));
  const r = s.workflows.slice(0, 8); if (r.length) out.push('Rules that run by themselves: ' + r.map((x) => `${x.name} (${x.status === 'published' ? 'on' : 'off'})`).join(', '));
  const t = s.tasks.filter((x) => x.status === 'open').slice(0, 6); if (t.length) out.push('To do: ' + t.map((x) => x.title).join('; '));
  out.push('Customers: ' + s.contacts.slice(0, 40).map(fullName).join(', ')); out.push('Team: ' + s.users.map((u) => u.name).join(', '));
  return out.join('\n');
}
/** The little of it that the voice has to know. The rest stands with the brain: every line more makes the voice slower. */
export function brief(s: Store): string {
  const who = (id?: string) => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c) : ''; }, soon = s.appointments.filter((a) => +new Date(a.startTime) > Date.now() && a.status !== 'cancelled').slice(0, 3), wait = s.conversations.filter((c) => c.unread).slice(0, 3);
  return [`On the screen: ${s.account.name}, made up.`, `His people: ${s.users.slice(0, 5).map((u) => u.name).join(', ')}.`, soon.length ? `Next: ${soon.map((a) => `${who(a.contactId)}, ${a.title}, ${day(a.startTime)}`).join('; ')}.` : '', wait.length ? `Waiting for an answer: ${wait.map((c) => who(c.contactId)).join(', ')}.` : ''].filter(Boolean).join(' ').slice(0, 700);
}
const has = (n: Record<string, string>, may: boolean) => Object.entries(n).filter(([k]) => k.endsWith('?') === may).map(([k, v]) => k.replace('?', '') + (v ? ` (${v})` : '')).join(', ');
export const listing = (c: Command[]) => c.map((x) => `${x.name}: ${x.does}.${has(x.needs || {}, false) ? ' Needs ' + has(x.needs || {}, false) + '.' : ''}${has(x.needs || {}, true) ? ' May have ' + has(x.needs || {}, true) + '.' : ''}${x.off ? ` NOT OPEN YET, say: "${x.off}"` : ''}`).join('\n');

export interface Now { memory: Memory; store: Store; path: string; screen: string; trade?: string; /** the ready trade that's open: offers, orders, what sticks out */ ready?: string; more?: boolean; under: string[]; why?: string }
export function now(o: Now): string {
  const m = o.memory, last = [...m.turns].reverse().find((t) => t.who === 'he')?.text || '', talk = m.turns.slice(-30).map((t) => (t.who === 'he' ? 'He: ' : t.who === 'you' ? 'The voice: ' : '[screen] ') + t.text).join('\n');
  return `THIS MOMENT
It's ${new Date().toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}.
His business: ${m.biz || 'he hasn\'t said its name'}. What it does: ${m.does || 'not known yet, the system isn\'t his yet'}.${m.notes.length ? '\nKnown about him: ' + m.notes.join('; ') : ''}${o.trade ? '\nHow people in a trade near his talk (only a help): ' + o.trade : ''}${o.ready ? '\n' + o.ready : ''}
IN THE SYSTEM NOW
${tell(o.store)}
ON THE SCREEN NOW (${o.path})
${o.screen}
UNDER WAY: ${o.under.join(' | ') || 'nothing'}
THE TALK
${talk || '(nothing yet)'}

${o.why ? o.why + '\n' : ''}${o.more ? 'You asked to look first. It stands above now. Go on with' : 'What has to happen now? His last words'}: """${last}"""`;
}

type Word = 'ASK' | 'TELL' | 'KNOW' | 'LOOK' | 'STOP' | 'NOTHING';
export type Line = { [K in Word]: { kind: K; text: string } }[Word] | { kind: 'DO'; name: string; args: Record<string, unknown>; text: string };
const LINE = /^[\s*#>-]*(DO|ASK|TELL|KNOW|LOOK|STOP|NOTHING)\**\s*:?\**\s*(.*)$/i;
/** Reads the lines that are finished. `done` = the answer is complete, so the last one counts too. */
export function read(text: string, from: number, done: boolean): { lines: Line[]; next: number } {
  const all = text.split('\n'), end = done ? all.length : all.length - 1, out: Line[] = [];
  for (let i = from; i < end; i++) {
    const l = all[i].trim(); if (!l || /^```/.test(l)) continue; const m = l.match(LINE);
    if (!m) continue;
    const kind = m[1].toUpperCase() as Line['kind'], rest = m[2].trim();
    if (kind === 'DO') { const d = rest.match(/^([a-z]+(?:[.-][a-z]+)+)\s*:?\s*(\{.*)?$/i); if (d) out.push({ kind: 'DO', name: d[1].toLowerCase(), args: json(d[2]), text: rest }); }
    else out.push({ kind: kind as 'ASK', text: clean(rest) });
  }
  return { lines: out, next: Math.max(from, end) };
}
function json(s?: string): Record<string, unknown> {
  if (!s) return {}; const t = s.slice(0, s.lastIndexOf('}') + 1) || s + '}';
  const keys = (v: Record<string, unknown>) => Object.fromEntries(Object.entries(v).map(([k, x]) => [k.replace(/\W+$/, ''), x]));
  for (const x of [t, t.replace(/[“”]/g, '"'), t.replace(/,\s*}/g, '}'), t.replace(/([{,]\s*)(\w+)\s*:/g, '$1"$2":').replace(/'/g, '"')]) try { const v = JSON.parse(x); if (v && typeof v === 'object' && !Array.isArray(v)) return keys(v as Record<string, unknown>); } catch { /* the next way */ }
  return {};
}
/** Only short, clean words are ever shown or spoken. The names that never stand on this screen come scrambled. */
const NEVER = new RegExp(atob('aGlnaC4/bGV2ZWx8XGJnaGxcYnxsZWFkLj9jb25uZWN0b3J8bXNnc25kcg=='), 'i');
export const never = (s: string) => NEVER.test(s);
export function clean(s: string, max = 260): string {
  const t = String(s ?? '').replace(/\s*[\u2013\u2014]\s*/g, ', ').replace(/https?:\/\/\S+/g, '').replace(/\[(chuckles?|laughs?|laughter|sighs?|pause|breath|smiles?)\]/gi, '').replace(/[*_`#<>{}|]/g, '').replace(/\s+/g, ' ').replace(/\s+([.,!?;:])(?=\s|$|\w)/g, '$1').replace(/,(\s*,)+/g, ',').trim().replace(/^"(.*)"$/, '$1');
  if (NEVER.test(t)) return ''; return t.length > max ? t.slice(0, max).replace(/\s\S*$/, '') : t;
}
/** Do these two say the same, but for the little words? */
const small = /^(her|his|their|your|our|the|an?|for|at|is|will|be|by|we|you|to|and|i|m|s|it|in|on|of|me)$/, words = (s: string) => new Set(s.toLowerCase().split(/[^a-z0-9]+/).filter((w) => w && !small.test(w)));
export const same = (a: string, b: string) => { const A = words(a), B = words(b); return A.size > 0 && A.size === B.size && [...A].every((w) => B.has(w)); };
export const alike = (a: string, b: string) => { const A = words(a), B = words(b), n = Math.min(A.size, B.size); return n > 0 && [...A].filter((w) => B.has(w)).length / n >= 0.5; };
/** Amounts and promises it may say: the real prices, and what stands in the system or came from him. */
export function honest(s: string, known: string): boolean {
  const k = known.replace(/,/g, '');
  for (const m of s.matchAll(/\$\s?([\d,.]*\d)/g)) { const n = m[1].replace(/,/g, '').replace(/\.00$/, ''); if (!['97', '197', '497', '29'].includes(n) && !new RegExp(`(^|\\D)${n.replace('.', '\\.')}(\\D|$)`).test(k)) return false; }
  for (const m of s.matchAll(/(\d+)\s?(%|percent)/g)) if (m[1] !== '25' && !new RegExp(`(^|\\D)${m[1]}\\s?%`).test(known)) return false;
  return !/guarantee|unlimited|never miss|for free|completely free|hundred percent/i.test(s);
}

/** The second question to the AI, beside the talk: his whole office, made up out of what he said. */
const FIRST = ['Star', 'Main Street', 'Hudson', 'Royal', 'Prime', 'Golden', 'Valley', 'City', 'Express', 'Ridge', 'First Class', 'Diamond', 'Riverside', 'Bright', 'Heritage'];
const three = () => { const i = Math.floor(Math.random() * FIRST.length); return [0, 4, 9].map((x) => FIRST[(i + x) % FIRST.length]).join(', '); };
export const make = (biz: string, does: string, notes: string[], steps: number, again = false) => `Make up the office of a real small business for a demonstration, so true that its owner says "that's my day".
The business: ${biz || 'no name yet'}. What it does, in the owner's own words: "${does}".${notes.length ? ' He also said: ' + notes.join('; ') + '.' : ''}
Every line below belongs to this trade and to no other one: what's sold, what's asked, the steps, the list, the questions. A car service drives people, it doesn't repair anything. A school has classes, grades, tuition and parents, it isn't tutoring. A store has orders and shelves.
Around New York, about half of the customers are Orthodox Jewish families and businesses. Plain words, the way customers and workers say it, never the way software says it. Prices as they really are in this trade, for one usual sale, never 0. No percent, no real companies, no phone numbers, nothing on Friday afternoon or Saturday, nothing sad like a funeral or an illness, nothing not fit for a child.
Answer only with lines like these, in this order, no other words. In brackets stands how many of each: write every single one of them, each different. That's about 75 lines.${again ? ' The last time most of them were missing.' : ''}
TRADE [1]: who comes to this business, what they pay for, and what he has to keep track of every day, at most 30 words
${biz ? '' : `NAME [1]: a name such a business around here could have, two or three words. Start it with the one that fits best: ${three()}\n`}SERVICE [6]: what he sells or does | price in dollars, only the number
BOARD [1]: one word for what goes over his board: Orders, Rides, Students, Rentals, Cases, whatever fits
CALENDAR [3]: a kind of appointment he has, two or three words
STEP [${steps}]: a step it goes through here, in his words, one to three words, no comma. First the new ones, the second last is where it's won and finished, the last where it's lost, in his words
JOB [10]: what a customer wants, in the customer's words, two to six words | price, only the number | number of the step it's at. The customers are, line by line: ${[...Array(10).keys()].map((i) => PEOPLE[i * 2 + 1].join(' ')).join(', ')}
OWN [1]: the one list only this trade keeps, what its owner looks at first in the morning. Four parts with | between: many | one | what the first column is called | the other columns, each as name = kind, with ; between. The other columns are 4 or 5: first "Customer = customer", last where it stands, with the choices and / between them. No second column with a person. Kinds: customer, date, money, number, text, or choices. Not the same word as the board
ROW [9]: one line of that list: first which one it is, in words, then the values of the other columns in their order, with | between. Customer: the number of one of them: ${PEOPLE.slice(1, 21).map((x, i) => `${i + 1} ${x.join(' ')}`).join(', ')}. What stands there fits the name: Angela, Tom, Carlos, Linda, Kevin, Maria and James have nothing Jewish. Date: how many days from today, only the number, like 0, 3, 12 or -2
VISIT [8]: what for, two to five words
CHAT [5]: sms, whatsapp, email, webchat, facebook or instagram | the customer writes | the answer | the customer writes back. Each part at most 18 words. The last ones still wait for an answer: leave out the parts after the first
TASK [5]: something for him or his people to do today, at most 7 words
REVIEW [3]: 5, 4 or 2 | what the customer wrote, at most 16 words
ASK [1]: what somebody new writes to this business first, in his own words, at most 14 words
KNOW [5]: what people ask on the phone here | the answer, at most 18 words, with the hour or the price in it
RULE [3]: a name | when it starts, in plain words | step; step; step. What he'd want to happen by itself, like text the customer; wait 1 day; call him
This is how it looks, out of a boat rental:
SERVICE: Pontoon, half a day | 280
SERVICE: Kayak, one hour | 25
OWN: Boats out | Boat | Boat | Customer = customer; Back on = date; People = number; Deposit = money; Stands at = Booked/On the water/Back/Late
ROW: Blue pontoon, 10 seats | 4 | 2 | 8 | 200 | Booked
ROW: Two kayaks | 11 | 0 | 2 | 50 | On the water`;
