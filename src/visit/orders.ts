/**
 * AN ORDER BEFORE THE GATE (gate.ts). What an order wants to do stands in its parts: who, which step, when, what. A part that only repeats his words understood nothing:
 * "Five tenants moved out" had {who: "Five tenants moved"} and took two customers away. So every part has to be something here: a person who's in his Kleegr, a step that's on the
 * board, a day, or words he plainly dictates. Whatever isn't comes back, and then the thinking part has the sentence. `node scripts/check-gate.mjs`.
 */
import { useStore } from '@/store/useStore';
import { things } from '@/tools/things';
import { num } from '@/assistant/num';
import { stepMeant } from '@/tools/step';
import { exact } from '@/tools/loose';
import { ofChannels } from '@/channels/order';
import { left, names, names_, type Claim } from './gate';

type Order = { name: string; args: Record<string, unknown> };
/** Who "it" and "them" can be at this moment. */
export interface Known { it?: boolean; them?: boolean }

const S = () => useStore.getState();
/** What orders are made of (tools/order.ts), and his words for the things in there. */
const VERBS = 'move|put|make|change|turn|switch|delete|remove|give|send|open|take|mark|tag|label|add|create|write|text|tell|call|e-?mail|message|whatsapp|book|cancel|copy|rename|close|sort|sign|charge|bill|invoice|remind|ask|bring|push|let|show|clear|hire|swap|find|answer|thank|schedule|drop|set|undo|assign|confirm|archive|invite|start|stop|print|clean|get|reply';
const DOES = new RegExp(`\\b(?:${VERBS}|pay|paid|won|lost|done|finish(?:ed)?|as|owes?|unread)\\b`, 'i'), SHOWS = /\b(?:show(?:s|ing)?(?: me| us)?|see|open(?: up)?|go(?: over)? to|bring(?: me| up)?|give me|let me|let's|want|need|would like|like|can (?:i|you|we)|could (?:i|you|we))\b/i;
export const AROUND = /^(?:page|screen|part|side|section|tab|thing|things|stuff|all|everything|also|too|first|next|then|now|again|back|only|it|that|this|them|one|ones|whole|full|list|more|some|any|or|other|new|kleegr|system|software|work|works|manage|managing|handle|handling|run|running|organize|about|better|good|quick|little|here|which|what|where|how|when|who|they|he|she|you|your)$/;
/** Why he wants it, said in one breath with it. And how a message is put: "tell him THAT I'm late". */
const WHY = /\b(?:because )?i(?:'m| am) (?:sick|not feeling (?:good|well)|not coming in|stuck)\b|\b(?:at once|gonna|dollars|bucks|percent|nice|right away|quickly|[ap] m|i(?:'m| am) off)\b|\b(?:put|write|take|jot|note)\b(?: \w+)? (?:down|out)\b/i, SAID = /\bsaid (?:yes|ok|okay|no)\b/i, LATE = /\b(?:late|later|behind|running|gonna be|stuck|earlier|back)\b/i, SAYS = /\b(?:that|to say|saying|it's|know)\b/i, SMALL = /^(?:the|a|an|my|our|your|of|for|from|to|and|with|by|at|in|on|is|are|'s|please|also|too|already|again|now|up|down|off|out)$/;
/** He tells it to do something, and doesn't want to see a page: "tell the teacher", "order more", "book it". */
const NOSEE = VERBS.split('|').filter((x) => !/^(?:show|open|give|bring|let|take)$/.test(x)).join('|');
export const asVerb = (w: string) => new RegExp(`^\\W*(?:(?:ok(?:ay)?|so|and|now|please|just|can you|could you)[, ]+)*(?:${NOSEE}|order|price|review|report|estimate|list|train|file) (?!me\\b)\\w+`, 'i').test(w) && !/^\W*\w+ (?:page|list|board|center)\b/i.test(w);
const plain = (t: string) => t.toLowerCase().replace(/[’`]/g, '\'').replace(/[^\p{L}\p{N}'$%.: -]+/gu, ' ').replace(/[.:](?!\d)/g, ' ').replace(/\s+/g, ' ').trim(), words_ = (t: string) => plain(t).split(' ').filter(Boolean);

/** All of them, or a kind of them. */
const HEAD = /^(?:everybody|everyone|everything|all|both|people|customers|clients|tenants|patients|parents|students|borrowers|donors|members|guests|workers|men|guys|team|drivers|teachers|staff|crew)$/, WHICH = /^(?:first|second|third|fourth|fifth|sixth|last|next|other|late|open|unpaid|overdue|lost|won|old|oldest|newest|new|unread|sleeping|closed|done|free|today|tomorrow|yesterday|today's|tomorrow's|(?:sun|mon|tues|wednes|thurs|fri|satur)day)$/;
/** The last two, the first card: which ones, on the page in front of him. */
const FIRSTS = /^(?:the )?(?:first|last|top|next)(?: (?:one|two|three|four|five|six|seven|eight|nine|ten|\d{1,2}))?(?: ones?)?$/;
const TIME = /^(?:(?:sun|mon|tues|wednes|thurs|fri|satur)days?|january|february|march|april|may|june|july|august|september|october|november|december|today|tomorrow|tonight|yesterday|at|on|in|for|the|this|next|last|of|an?|and|half|quarter|past|till|until|from|to|by|after|before|week|weeks|month|months|day|days|hour|hours|minutes?|later|earlier|back|morning|evening|afternoon|noon|night|am|pm|a\.m|p\.m|o'clock|first thing|same|time|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|\d+(?::\d+)?(?:st|nd|rd|th|am|pm)?)$/;
const DAY = /\b(?:(?:sun|mon|tues|wednes|thurs|fri|satur)day|today|tomorrow|tonight|yesterday|next (?:week|month))\b/i, STEP = /^(?:one|two|three|four|five|six|seven|eight|\d|first|second|third|last|next|end|start|beginning|step|stage|column|further|forward|ahead|back|before|won|yes|sold|signed|done|paid|finished|lost|no|new|open)$/;

/** What stands in his Kleegr by name: his people, his customers, and what his cards, tasks and things are called. */
const titles = () => { const s = S() as unknown as Record<string, unknown>, n: Set<string>[] = [], add = (t: unknown) => { if (typeof t === 'string' && t) n.push(new Set(words_(t))); }; for (const k of ['opportunities', 'tasks', 'products', 'appointments', 'jobs', 'estimates', 'tags', 'workflows', 'special', 'tickets', 'papers', 'calendars']) if (Array.isArray(s[k])) for (const r of s[k] as Record<string, unknown>[]) { add(r.name); add(r.title); } for (const c of S().contacts) add((c as unknown as { company?: string }).company ?? (c as unknown as { businessName?: string }).businessName); return n; };

function whom(order: Order, key: string, v: string, words: string, k: Known): string[] {
  if (v === 'everybody' && order.name === 'message.send' && /\b(?:customers|clients|parents|tenants|patients|families|members|residents|borrowers|guests|everybody|everyone|people)\b/i.test(words)) return [];
  /* "everything in New call": the step itself is a name, whatever words it's made of */ if (/^(?:deal|record)\./.test(order.name)) { const st = S().pipelines.flatMap((p) => p.stages).map((x) => x.name).sort((a, b) => b.length - a.length).find((n) => new RegExp(`\\b(?:in|at|on|under|from) ${n.replace(/[^\p{L}\p{N} ]/gu, '.')}\\b`, 'iu').test(v)); if (st) v = v.replace(new RegExp(`\\s*\\b(?:in|at|on|under|from) ${st.replace(/[^\p{L}\p{N} ]/gu, '.')}`, 'iu'), ''); }
  const t = plain(v), l = words_(v); if (!l.length) return ['whom']; if (/^(?:me|myself)$/.test(t)) return /^(?:task|staff|deal\.change)/.test(order.name) || key === 'with' ? [] : ['me'];
  if (/^(?:it|that|this|that one|this one|him|her)$/.test(t)) return k.it ? [] : [t]; if (/^(?:them|those|these|both|them all|all of them|the two)$/.test(t)) return k.them ? [] : [t];
  if (FIRSTS.test(t) && new RegExp(`\\b(?:${VERBS})\\b`, 'i').test(words)) return [];
  const towns = new Set(S().contacts.flatMap((x) => words_(x.town ?? ''))), town = (x: string) => towns.has(x) && /\b(?:from|in|of)\b/i.test(words);
  const has = new Set([...names()].map((x) => x.toLowerCase())), all = titles(), called = (y: string[]) => y.length > 0 && all.some((t) => y.every((x) => t.has(x))) /* all of them in one title */, is = (x: string) => { const y = x.replace(/'s?$/, ''); return has.has(y) || has.has(x); }, thing = (x: string) => things.some((y) => { const m = x.match(new RegExp(`^(?:${y.says.source})$`, 'i')); return !!m; });
  const head = l.some((x) => HEAD.test(x) || (thing(x) && /s$/.test(x))), one = l.some(is), nth = l.some((x) => WHICH.test(x)) && l.some(thing), open = l.filter((x) => !is(x) && !town(x) && !(nth && num(x) !== undefined) && !HEAD.test(x) && !WHICH.test(x) && !SMALL.test(x) && !thing(x) && !(/^calendar\./.test(order.name) && TIME.test(x)));
  if (l.length > 1 && l.some((x) => /^(?:that|who|which|if|because|say|says|said|tell|text|write|call|send|when)$/.test(x))) return [t]; /* a whole sentence in it: "text Weiss that the bank" */
  if (!one && !head && !nth) { const real = l.filter((x) => !SMALL.test(x) && !thing(x)); return called(real) ? [] : [t]; } if (one && open.length && called(l.filter((x) => !SMALL.test(x) && !thing(x)))) return [];
  // "Everybody paid", "all to me", "everything back": all of them only when he plainly tells it to do so
  if (!one && !new RegExp(`\\b(?:${VERBS})\\b[^,.]*\\b(?:${l.filter((x) => HEAD.test(x) || WHICH.test(x) || thing(x)).map((x) => x.replace(/[^a-z']/g, '')).join('|') || 'x'})\\b`, 'i').test(words)) return [t]; return open;
}
/** Words he dictates: they're his own, as they are. But "WHO is late", "IN the Elm Street building" and "and make the other one urgent" are no part of it. */
function text(order: Order, v: string): string[] {
  const t = v.replace(/^Hi(?: \p{Lu}[\p{L}'-]*)?, /u, '').trim(), a = t.match(/^(?:who|which|whose|but|except|and|or|nor|nicely|in the|at the|from the|with the|of the|instead|not|what|whatever|how|if|because)\b/i); if (a) return [a[0].toLowerCase()];
  if (/, no,? /i.test(t) && !(order.name === 'contact.note' && !/, no, /i.test(t))) return ['no']; /* "second floor, no elevator" is a note, "at two, no, three" isn't */
  const b = t.match(/(?:, ?(?:and |then )?|\band (?:then )?)(?:make|move|delete|remove|cancel|mark|bill|invoice|book|open|show|put)\b/i); if (b) return [b[0].toLowerCase().trim()]; return /^(?:price|record|estimate|invoice)\./.test(order.name) && DAY.test(t) ? [t.match(DAY)![0].toLowerCase()] : /^price\./.test(order.name) && words_(t).some((x) => [...names()].some((y) => y.toLowerCase() === x)) ? ['somebody in a price'] : order.name === 'task.add' && /\b(?:him|her|them|it)\b/i.test(t) && !/\p{Lu}[\p{L}'-]{2,}/u.test(t.slice(1)) ? ['whom'] : [];
}
/** A name is written big: "my business is slow in the winter" has none. */
const name = (v: string, words: string): string[] => (/[,;]|\bI'?m\b/.test(v) ? [v.toLowerCase()] : v.split(/\s+/).filter((x) => !/^(?:and|of|the|de|&|for|by|\d+)$/i.test(x) && !new RegExp(`(?<![\\p{L}])${x.replace(/[^\p{L}\p{N}]/gu, '.')}`, 'u').test(words)).map((x) => x.toLowerCase()));

/** What of an order's own parts is nothing in his Kleegr. */
export function parts(words: string, order: Order, k: Known): string[] {
  const out: string[] = [], all = names(); for (const [key, x] of Object.entries(order.args)) {
    if (typeof x !== 'string' || !x.trim() || key === 'sure' || key === 'tell' || key === 'send' || key === 'new') continue;
    if (key === 'who' && order.name === 'message.send' && /^everybody(?: today| tomorrow)?$/.test(x) && /\b(?:everybody|everyone|all|customers|clients|them)\b/i.test(words)) { if (!new RegExp(`\\b(?:${VERBS})\\b`, 'i').test(words)) out.push(x); continue; }
    if (key === 'who' || key === 'for' || key === 'with' || (key === 'which' && /^(?:deal|invoice|estimate|record|contact)\./.test(order.name))) out.push(...whom(order, key, x, words, k));
    else if (key === 'step') { const l = S().pipelines?.flatMap((p) => p.stages) ?? []; if (!stepMeant(l, x, l[1]?.id)) out.push(x); else { const n = new Set(l.flatMap((s) => words_(s.name))); out.push(...words_(x).filter((y) => !n.has(y) && !STEP.test(y) && !SMALL.test(y))); } }
    else if (key === 'to' && S().users.some((u) => u.name === x)) continue; /* given to one of his people */ else if (['when', 'day', 'from', 'to', 'by', 'until'].includes(key) && !(key === 'to' && order.args.field) && /^(?:calendar|task|deal|record)\./.test(order.name)) out.push(...words_(x).filter((y) => !TIME.test(y) && !(key === 'to' && /^(?:yes|no)$/.test(y))));
    else if (key === 'amount' || key === 'price') { if (!/\d/.test(x) && num(x.trim()) === undefined && !/percent|double|more|less|off|up|down/i.test(x)) out.push(x); } else if (key === 'name') out.push(...name(x, words)); else if (key === 'off') { if (!/\d/.test(x) && num(x.trim()) === undefined) out.push(x); } else if (['words', 'what', 'title', 'why', 'note', 'line'].includes(key)) out.push(...text(order, x));
  }
  // "a price for a hundred and fifty PEOPLE": that's how many, and no money
  if (/^(?:price|invoice|estimate|deal)\./.test(order.name) && (order.args.price || order.args.amount) && /\bfor (?:an? )?(?:\d+|(?:hundred|thousand|\w+ty|one|two|three|four|five|six|seven|eight|nine|ten|and| )+) (?:people|men|guests|boys|girls|kids|children|students|ladies|families|hours|days|pieces|boxes|doors|units|rooms|seats)\b/i.test(words)) out.push('how many');
  if (order.name === 'message.send' && !/\b(?:text|tell|write|message|whatsapp|e-?mail|send (?!me\b)|ask|remind|say|answer|reply|thank|invite|let [\w' ]{2,30} know)\b/i.test(words)) out.push('send');
  // "everybody at Valley Packing to bring the card": two big words beside each other are one name, and half of it isn't enough
  const args = Object.values(order.args).filter((x): x is string => typeof x === 'string').map((x) => new Set(words_(x))); for (const m of words.matchAll(/(?<=[\p{L}\p{N}] )(\p{Lu}[\p{L}'-]+) (\p{Lu}[\p{L}'-]+)/gu)) { const [a, b] = [m[1], m[2]]; if (TIME.test(a.toLowerCase()) || TIME.test(b.toLowerCase()) || all.has(b.replace(/'s$/, '')) || /^(?:I|I'm|WhatsApp|Google)$/.test(b)) continue; const p = a.toLowerCase(), q = b.toLowerCase(); if (args.some((x) => x.has(p)) && !args.some((x) => x.has(p) && x.has(q))) out.push(q); }
  return out;
}

const ABOUT = /\b(?:named|called|name|phone|cell|number|address|street|e-?mail|town|city|contacts?|list|system)\b/i, ON = /\b(?:(?:one|a) (?:step|stage) (?:further|forward|ahead|on|back)|further|forward|ahead|back|next)\b/i, OWING = /\b(?:who|that|still|owes?|money|late|ones|payers|pay|reminder|friendly|yet|paid|hasn't|didn't|haven't)\b/i, PAGED = /\b(?:build|design|simple|nice|page|site|website|landing|funnel|web|about|for|on|with|that|to)\b/i, MISTER = /\b(?:mr|mrs|ms|miss|dr|rabbi)\b/i;
/** Somebody he named himself stands in it: then "her bill" is hers. */
const named = (says: string, words: string) => S().contacts.some((c) => [c.lastName, c.firstName].some((n) => n && n.length > 2 && says.includes(n) && words.includes(n))) || S().users.some((u) => says.includes(u.name.split(' ')[0]) && words.includes(u.name.split(' ')[0]));
export const orderClaim = (words: string, l: Order[]): Claim => { const says = l.map((o) => Object.values(o.args).join(' ')).join(' '), n = l[0]?.name ?? ''; return { knows: [DOES, SHOWS, WHY, ...things.map((x) => x.says), ...l.map((o) => ofChannels(o.name)), ...(/^message\./.test(n) ? [SAYS] : []), ...(n === 'calendar.shift' ? [LATE] : []), ...(/^contact\./.test(n) || (n === 'record.change' && l[0].args.what === 'customer') ? [ABOUT] : []), ...(n === 'deal.move' ? [ON] : []), ...(n === 'calendar.book' ? [/\bset up\b/i] : []), ...(n === 'phone.call' ? [/\blast (?:customer|person|one|client|guy)\b|\b(?:wrote|texted|messaged|called|emailed)\b/i] : []), ...(n === 'invoice.remind' ? [OWING] : []), /* said loosely (tools/usual.ts, loosely) */ ...(/^(?:estimate|invoice)\.make$/.test(n) ? [/\b(?:wants?|needs?|asked|asking|waiting)\b/i] : []), ...(n === 'ticket.add' ? [/\b(?:send|get|call) (?:somebody|someone|a \w+|the \w+)\b/i] : []), ...(n === 'task.add' ? [/\b(?:don'?t|do not) let me forget\b|\bi can'?t forget\b|\bremember (?:it|that)\b|\bremind me\b/i] : []), ...(n === 'message.send' && l[0].args.who === 'everybody' ? [/\b(?:tell|text|let|notify|send|inform|message)? ?(?:all (?:of )?|every )?(?:the |my |our )?(?:customers|clients|parents|tenants|patients|families|members|residents|borrowers|guests|everybody|everyone|people)\b/i] : []), ...(n === 'invoice.change' && l[0].args.off ? [/\b(?:off|percent|discount|less|cheaper)\b/i] : []), ...(n === 'deal.show' ? [/\b(?:only|just) (?:the )?\w+ ones\b|\bthe board\b/i] : []), ...(/^page\./.test(n) ? [PAGED] : []), MISTER, ...(/^(?:deal|estimate)\./.test(n) ? [SAID] : [])], also: AROUND, says: `${says} ${l.map((o) => o.name.replace(/[.-]/g, ' ')).join(' ')}`, who: [says], when: names_(words, says), him: /^(?:take\.back|business\.look)$/.test(n) || named(says, words) || /\b(?:he|she|his|her|him)\b/i.test(l.map((o) => `${typeof o.args.words === 'string' ? o.args.words : ''} ${typeof o.args.what === 'string' ? o.args.what : ''}`).join(' ')) }; };
/** What of his sentence and of what it would do nobody understood. Nothing: it may happen now. */
export const orderLeft = (words: string, l: Order[], k: Known = {}): string[] => exact.has(l) ? [] : [...left(words, orderClaim(words, l)), ...l.flatMap((o) => parts(words, o, k))];
