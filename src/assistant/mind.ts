import { dayName, clock } from './time';
import { one } from '@/one';
import { knows, lists } from './knows';
import { names } from '@/shows/names';
import { fullName } from './people';
import type { Command, Store } from './types';
import { writtenOut } from '@/modules/automations/writeOut';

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
  const on = [...s.workflows].filter((x) => x.steps?.length && +new Date(x.lastUpdatedAt ?? 0) > now - 18e5).sort((a, b) => +new Date(b.lastUpdatedAt!) - +new Date(a.lastUpdatedAt!))[0]; if (on) out.push(`The rule he's talking about (what he says next may change it: automation.step with his words for one small thing, or automation.make again with this name and the whole line with the difference in it): "${on.name}", ${writtenOut(on)}`);
  const t = s.tasks.filter((x) => x.status === 'open').slice(0, 6); if (t.length) out.push('To do: ' + t.map((x) => x.title).join('; '));
  out.push('Customers: ' + s.contacts.slice(0, 40).map(fullName).join(', ')); out.push('Team: ' + s.users.map((u) => u.name).join(', '));
  return out.join('\n');
}
/** The little of it that the voice has to know. The rest stands with the brain: every line more makes the voice slower. */
export function brief(s: Store): string {
  const who = (id?: string) => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c) : ''; }, soon = s.appointments.filter((a) => +new Date(a.startTime) > Date.now() && a.status !== 'cancelled').slice(0, 3), wait = s.conversations.filter((c) => c.unread).slice(0, 3);
  return [`On the screen: ${s.account.name}, made up.`, `His people: ${s.users.slice(0, 5).map((u) => u.name).join(', ')}.`, soon.length ? `Next: ${soon.map((a) => `${who(a.contactId)}, ${a.title}, ${day(a.startTime)}`).join('; ')}.` : '', wait.length ? `Waiting for an answer: ${wait.map((c) => who(c.contactId)).join(', ')}.` : ''].filter(Boolean).join(' ').slice(0, 700);
}
/** list, delete and copy are the same deed for fifty kinds of things: one line says it for all of them. */
function sameDeeds(c: Command[]): string {
  const by = new Map<string, { what: string; verbs: string[] }>(); for (const x of c) if (x.same) { const [a, v] = x.name.split('.'), y = by.get(a) ?? { what: x.same, verbs: [] }; y.verbs.push(v); by.set(a, y); } if (!by.size) return '';
  const l = [...by], say = (y: [string, { what: string }][]) => y.map(([a, x]) => (x.what === `${a}s` ? a : `${a} (${x.what})`)).join(', '), three = l.filter(([, x]) => x.verbs.includes('copy')), two = l.filter(([, x]) => !x.verbs.includes('copy'));
  return `For each of these, X.list reads them out (may have which), X.delete takes them away (needs which: one, some or all in his words), X.copy makes the same once more (needs which, may have name, times). X = ${say(three)}.${two.length ? ` Only X.list and X.delete: ${say(two)}.` : ''}`;
}
/** What an owner seldom asks for stands at the end: should the list ever be cut, it's these. */
const SELDOM = new Set('written room knowledge brand answers tie template skill remind publicpaper portal offer mailkind talkback folder faces customfield column chatbox certificate billfield area zone worked word why voice trigger transfer tint timer stars snippet setting redirect qr pickup mailabout mail link flow domain clip clips clicks checkout calgroup boundary author action account view survey shipping closed base books aitext'.split(' '));
/** Every command with what it needs. The same words behind many of them stand once, on top: it reads faster, and costs less. The server takes 120,000 letters and not one more (scripts/check-commands.mjs counts them). */
export function listing(all: Command[]): string {
  const c = all.filter((x) => !x.same && !x.alter), alter = all.filter((x) => x.alter), one = sameDeeds(all);
  const n = new Map<string, number>(); for (const x of all.filter((y) => !y.same)) for (const v of Object.values(x.needs || {})) if (v.length > 24) n.set(v, (n.get(v) ?? 0) + 1); const as = new Map([...n].filter(([v, k]) => k > 2 && v.length * (k - 1) > 40).map(([v], i) => [v, `=${i + 1}`]));
  const args = (x: Command, only?: boolean) => Object.entries(x.needs || {}).filter(([k]) => !only || k.endsWith('?')).map(([k, v]) => `${k.replace('?', '')}${only || k.endsWith('?') ? '' : '*'}${v ? ` (${as.get(v) ?? v})` : ''}`).join(', ');
  const line = (x: Command) => `${x.name}: ${x.does}.${Object.keys(x.needs || {}).length ? ` [${args(x)}]` : ''}${x.off ? ` NOT OPEN YET, say: "${x.off}"` : ''}`, late = (x: Command) => SELDOM.has(x.name.split('.')[0]);
  return ['Each line: name: what it does [what it takes; a * has to be there, the rest only when he said it].', ...[...as].map(([v, k]) => `${k} means: ${v}`), ...(one ? [one] : []),
    ...c.filter((x) => !late(x)).map(line),
    ...(alter.length ? ['These change what is there. Each needs which (one, some or all, in his words; behind the ; stand more ways to say it) and at least one of the words after the colon:', ...alter.map((x) => `${x.name} (${x.alter}): ${args(x, true)}`)] : []),
    ...(c.some(late) ? ['More, asked for less often:', ...c.filter(late).map(line)] : [])].join('\n');
}

export interface Now { memory: Memory; store: Store; path: string; screen: string; trade?: string; /** the ready trade that's open: offers, orders, what sticks out */ ready?: string; more?: boolean; under: string[]; why?: string; /** what counts in a visit: he steers */ steer?: string; /** only what he said since his last answer */ last?: string; /** what kind of sentence it is, and what was built last (kind.ts) */ kind?: string; /** what Kleegr really can about this (src/know) */ cards?: string; /** who "him" and "it" are, by id */ means?: (string | undefined)[] }
/** All that stands about whoever and whatever his last words name: the answer is there, and nobody has to look first. */
const named = (last: string, o: Now) => { const k = knows(last, o.store, o.means); return k ? `WHAT HIS WORDS NAME, all that stands about it:\n${k}\n` : ''; };
/** He asks how, or wants something set up: the buttons of the pages it's about, so the steps of show.steps and screen.do can be written at once (shows/names.ts). */
const HOWS = /\b(?:how|where|show|teach|demonstrate|explain|set ?up|settings?|configure|turn (?:on|off)|switch|connect|build|create|make|add|import|export|change|customi[sz]e|can (?:it|i|you|we|kleegr))\b/i;
const buttons = (last: string) => { const t = HOWS.test(last) ? names(last) : ''; return t ? `WHAT ONE CAN PRESS THERE (exactly these names, for show.steps and screen.do):\n${t}\n` : ''; };
export function now(o: Now): string {
  const m = o.memory, last = o.last || [...m.turns].reverse().find((t) => t.who === 'he')?.text || '', talk = m.turns.slice(-30).map((t) => (t.who === 'he' ? 'He: ' : t.who === 'you' ? 'The voice: ' : '[screen] ') + t.text).join('\n');
  return `THIS MOMENT
It's ${new Date().toLocaleString('en-US', { weekday: 'long', month: 'long', day: 'numeric', hour: 'numeric', minute: '2-digit' })}.
His business: ${m.biz || 'he hasn\'t said its name'}. What it does: ${m.does || 'not known yet, the system isn\'t his yet'}.${m.notes.length ? '\nKnown about him: ' + m.notes.join('; ') : ''}${o.trade ? '\nHow people in a trade near his talk (only a help): ' + o.trade : ''}${o.ready ? '\n' + o.ready : ''}
IN THE SYSTEM NOW
${tell(o.store)}${o.steer && o.store.lists.length ? `\nHis own lists (the columns in brackets): ${lists(o.store)}` : ''}
ON THE SCREEN NOW (${o.path})
${o.screen}
UNDER WAY: ${o.under.join(' | ') || 'nothing'}
THE TALK
${talk || '(nothing yet)'}

${o.cards ? `WHAT IS TRUE ABOUT KLEEGR, the parts nearest to his words:\n${o.cards}\n\n` : ''}${o.steer ? o.steer + '\n' + named(last, o) + buttons(last) + '\n' : buttons(last)}${o.why ? o.why + '\n' : ''}${o.kind ? o.kind + '\n' : ''}${o.more ? 'You asked to look first. It stands above now. Go on with' : 'What has to happen now? His last words'}: """${last}"""`;
}

type Word = 'ASK' | 'TELL' | 'KNOW' | 'LOOK' | 'STOP' | 'NOTHING' | 'PICK' | /** what he may want next: the small prompts */ 'NEXT';
export type Line = { [K in Word]: { kind: K; text: string } }[Word] | { kind: 'DO'; name: string; args: Record<string, unknown>; text: string } | { /** "Want me to text her?", what the button says, and what happens after his yes */ kind: 'OFFER'; text: string; yes: string; name: string; args: Record<string, unknown>; /** one that stands ready (data/sell.ts) */ key?: string };
const LINE = /^[\s*#>-]*(DO|ASK|TELL|KNOW|LOOK|STOP|NOTHING|PICK|NEXT|OFFER)\**\s*:?\**\s*(.*)$/i;
/** Reads the lines that are finished. `done` = the answer is complete, so the last one counts too. */
export function read(text: string, from: number, done: boolean): { lines: Line[]; next: number } {
  const all = text.split('\n'), end = done ? all.length : all.length - 1, out: Line[] = [];
  for (let i = from; i < end; i++) {
    const l = all[i].trim(); if (!l || /^```/.test(l)) continue; const m = l.match(LINE);
    if (!m) continue;
    const kind = m[1].toUpperCase() as Line['kind'], rest = m[2].trim();
    if (kind === 'DO') { const d = rest.match(/^([a-z]+(?:[.-][a-z]+)+)\s*:?\s*(\{.*)?$/i); if (d) out.push({ kind: 'DO', name: d[1].toLowerCase(), args: json(d[2]), text: rest }); else if (/^[\s*#>-]*DO\**\s*:/.test(l) && !/^(nothing|none|no)\b/i.test(rest)) { const n = rest.split('{')[0].trim().toLowerCase().replace(/[^a-z]+/g, '.').replace(/^\.|\.$/g, '').slice(0, 60); if (n) out.push({ kind: 'DO', name: n, args: json(rest.slice(rest.indexOf('{') < 0 ? rest.length : rest.indexOf('{'))), text: rest }); } }      // "DO: undo {}" is an order too, only not one that exists: it has to come back as not done, never get lost while the words before it go out
    else if (kind === 'OFFER' && /^[a-z][\w-]*$/i.test(rest)) out.push({ kind: 'OFFER', text: '', yes: '', name: '', args: {}, key: rest.toLowerCase() });
    else if (kind === 'OFFER') { const [q, y, c] = rest.split(/\s*\|\s*(?![^{]*\})/), d = (c ?? y ?? '').match(/^(?:DO:\s*)?([a-z]+(?:[.-][a-z]+)+)\s*:?\s*(\{.*)?$/i); if (d && q) out.push({ kind: 'OFFER', text: clean(q), yes: c ? clean(y, 26) : 'Yes, show me', name: d[1].toLowerCase(), args: json(d[2]) }); }
    else out.push({ kind: kind as 'ASK', text: kind === 'NEXT' ? rest.split('|').map((x) => clean(x, 40)).join(' | ') : clean(rest) });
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
/** The amounts and shares of our own offer (know/cards.json: kleegr.offer, kleegr.setup-price). "You get a credit of up to $250" had been thrown away as made up, and he stood in front of an empty line (Dec 27, 4:18 PM). */
const OFFER = '$250 50%';
/** Amounts and promises it may say: the real prices, and what stands in the system or came from him. */
export function honest(s: string, known_: string): boolean {
  const known = `${known_} ${one ? OFFER : ''}`, k = known.replace(/,/g, '');
  for (const m of s.matchAll(/\$\s?([\d,.]*\d)/g)) { const n = m[1].replace(/,/g, '').replace(/\.00$/, ''); if (!['97', '197', '497', '29'].includes(n) && !new RegExp(`(^|\\D)${n.replace('.', '\\.')}(\\D|$)`).test(k)) return false; }
  for (const m of s.matchAll(/(\d+)\s?(%|percent)/g)) if (m[1] !== '25' && !new RegExp(`(^|\\D)${m[1]}\\s?%`).test(known)) return false;
  return !/guarantee|unlimited|never miss|for free|completely free|hundred percent/i.test(one ? s.replace(/\b(?:no|not|never|nobody|nothing|can(?:'|\u2019)?t|don(?:'|\u2019)?t|isn(?:'|\u2019)?t|won(?:'|\u2019)?t|without)\b[^.!?]{0,40}\b(?:guarantees?d?|unlimited|for free|completely free|hundred percent)\b/gi, '') : s);
}
/** Only the sentences of it that hold: one wrong amount doesn't take the whole answer with it. */
export const honestly = (s: string, known: string): string => (honest(s, known) ? s : s.split(/(?<=[.!?]["\u201d]?)\s+/).filter((x) => honest(x, known)).join(' '));

/**
 * The second question to the AI, beside the talk: a business nobody prepared, in the same short lines as the ones on the shelf (data/industries/made). It goes in two
 * halves at the same time, so that his story is there after a few seconds: `story` is what he sees first, `world` everybody and everything around it.
 */
const FIRST = ['Star', 'Main Street', 'Hudson', 'Royal', 'Prime', 'Golden', 'Valley', 'City', 'Express', 'Ridge', 'First Class', 'Diamond', 'Riverside', 'Bright', 'Heritage'];
const three = () => { const i = Math.floor(Math.random() * FIRST.length); return [0, 4, 9].map((x) => FIRST[(i + x) % FIRST.length]).join(', '); };
interface Half { biz: string; does: string; notes: string[]; again?: boolean }
const about = (f: Half) => `Make up the office of a real small business for a demonstration, so true that its owner says "that's my day".
The business: ${f.biz || 'no name yet'}. What it does, in the owner's own words: "${f.does}".${f.notes.length ? ' He also said: ' + f.notes.join('; ') + '. What he said counts more than anything you know.' : ''}
Test every line: could it stand in another trade too? Then it's too thin. Take what really happens in this one: the thing people always forget, the part that's never there, the question that comes twenty times a day. Plain words, the way customers and workers say it. Prices as they really are around New York.
Never: a person's name (not even "Mrs. Klein"), a phone number, a street, a link, a real company or brand, a percent sign, a long dash, a weekday or date that has to fit, anything on Friday afternoon or Saturday, anything sad, about illness or bodies, nothing not fit for a child, no question of what religion allows. About half of the customers are Orthodox Jewish families and shops, so a simcha or a yeshiva may come up once or twice where it's natural.
{first} is the customer's first name, in texts to a customer only.
Answer only with lines like these, in this order, no other words, parts with | between. In brackets stands how many of each: write every one of them, each different.${f.again ? ' The last time some of them were missing.' : ''}`;
export const story = (f: Half) => `${about(f)}
KIND [1]: how he works, one word: out (he drives to the customer), in (they come at a set hour), shop (sells goods over a counter), online (sends parcels), order (they bring it or order it, it's made, they pick it up), cases (papers and files), rent (goes out and comes back), class (lessons, groups), events (parties, one big day), broker (brings two sides together), shifts (sends people to work), rides (drives people or goods)
TRADE [1]: two to four words for a button | what he does, one sentence without "we"
${f.biz ? '' : `NAME [1]: a name such a business around here could have, two or three words, nobody's name. Start it with the one that fits best: ${three()}\n`}WORK [1]: one piece of his work, one word | many of them
STEP [1]: seven steps it goes through, ; between, one to three words each. First the new ones, the sixth is finished and paid, the seventh we didn't get, in his words
WAITS [1]: the step where they have the price and don't answer | the step it goes to with a yes, both word for word out of STEP
PRICE [4]: what he sells or does | dollars, only the number | minutes it takes
QUIET [1]: somebody got a price and then nothing: what it was, small letters, two to five words | dollars | days ago, 9 to 35 | our text, one short question, may begin with "Hi {first}," | the answer: they wanted it all along, one small funny thing was in the way, it ends in a yes, at most 14 words | what it really was, begins with "They", 5 to 9 words
OWES [1]: what was done, small letters | dollars | days late, 9 to 40 | what the customer writes when he pays, begins with "Just paid it", and why it took so long
CLAIM [1]: somebody says he never agreed: what it's about, small letters | dollars | his angry words, at most 13 | the one line on the paper he signed that answers it, at most 13 words | what he writes when he sees it, at most 11
CALL [1]: how somebody begins on the phone, one or two sentences | what it's about, one to four words
LIST [1]: the list this owner looks at first in the morning, one to three words, plural | one of them, one word
COLUMN [3]: the first is the day that counts: what's written over the days | date. Then one with a word that matters here | text. Then what it costs | money. Never the customer, never where it stands
STANDS [1]: where one of them can stand, four or five, / between, the last means done
ROW [8]: one of that list, two to five words, no person | days from today, only the number, like 0, 2, 5 or -2 | the word | dollars | where it stands. The first one is for today and not done, one is late
MESS [1]: the message that comes at the worst moment, twenty times a week, about the first ROW, at most 13 words | 1 | what the owner has to do then, said to him, 5 to 10 words
ACT [3]: where such a line stands, the first one where the first ROW stands | the words on a button, one to four | where it goes then | the text the customer gets, a true answer to MESS in the first one, at most 17 words, {what} is the name of the line in it | what the customer answers, at most 8 words
PAPER [1]: what he lets them sign, one to four words | its text, two short sentences, with a price or a number of days in it
HELLO [1]: the question somebody hears first on the phone, ends with ?
ASKS [1]: what somebody new writes first, at most 13 words
This is how it sounds, out of sewing machine repair:
QUIET: a serger with a broken timing | 240 | 19 | Hi {first}, your serger is still here. Should I order the part? | Oh! I thought you were waiting for the part. Yes, do it. | They thought you were waiting for a part.
CLAIM: storage after ninety days | 45 | Forty-five dollars for storage? Nobody told me that. | After 90 days a machine that isn't picked up costs $15 a month. | Ok, I signed that. I'm coming to get it.
ROW: Black one in the wood table | 0 | Belt is torn | 95 | On the table
MESS: Is my machine ready? I have a dress to finish tonight | 1 | You put down the screwdriver and look on three shelves.
ACT: On the table | It's ready | Ready | Hi {first}, {what} is ready. It runs like new. We're open until 6. | Wonderful, I'm coming at 5!`;
/** `known`: the first lines of the story, so that both halves are the same business. */
export const world = (f: Half, known: string) => `${about(f)}
These lines stand already, it's the same business. Don't write them again:
${known}
JOB [10]: what a customer wants, small letters, two to five words | dollars | the number of the step it's at, 1 to 7: three at 1, two at 2, two at 3, one at 4, 6 and 7
VISIT [6]: what stands on his calendar for somebody, two to five words
CALENDAR [3]: a kind of appointment he has, one to three words
CHAT [6]: sms, whatsapp, email, webchat, facebook or instagram | the customer writes | we answer | the customer writes back. At most 15 words each. The last two have only the customer's part: they still wait
TICKET [3]: a complaint in two to five words | the customer's own words, one or two sentences
TASK [6]: something for him or his people to do, at most 7 words
PROJECT [2]: something bigger next to the daily work, two to four words | one sentence
REVIEW [4]: 5, 5, 4 or 2 | what the customer wrote, at most 16 words
KNOW [5]: what people ask here all day | the answer, at most 17 words, with a price or a number of days in it, never his hours
RULE [2]: a name | moves to and one of the steps, word for word | the text to the customer, begins with Hi {first}
TEAM [3]: who works there, one to three words, the first is the office or the counter | out if he drives to customers, else in
STATUS [2]: what he puts on his WhatsApp Status, at most 16 words
FORM [1]: the question on his website form | four or five answers, ; between
FIRM [2]: a kind of company that buys from him | what for, two to six words
NEWS [2]: a name for a text to all customers | the text, begins with Hi {first}, at most 25 words
CAREFUL [1]: what a system for customers, messages and bills can't do in this trade, one sentence`;
