/**
 * How people really say it, right after something else happened (TALK's list, Dec 27): "Send it to him", "Give it to Luis", "Remind them", "Tell Mrs. Stern her boiler is ready",
 * "Schreiber wants a price for a panel upgrade, 3200", "The bus on route 3 is late, tell the parents", "Move the tasting to Wednesday at 5", "Hide the prices from the drivers". Whole
 * sentences only, and every name, day and thing in them has to be his. So what comes back here is `exact`: the gate (visit/orders.ts) doesn't take it apart once more. `node scripts/check-talkway.mjs`.
 */
import { fullName, look } from '@/assistant/people';
import { num } from '@/assistant/num';
import { readDay } from '@/assistant/time';
import type { Args, Ctx } from '@/assistant/types';
import { PEOPLE } from '@/modules/ai/askAny';
import { them } from '@/parts/these';
import { money, onlyOne, saidOrder } from './said';
import { usualOrder } from './usual';

type Order = { name: string; args: Args };
/** The bill, the price or the task that was made last: "send it to him" and "give it to Luis" mean that one, for ten minutes (work.ts tells it). */
let made = { name: '', who: '', at: -1e12 }; export const justMade = (name: string, args: Args): void => { if (/^(?:invoice|estimate)\.make$|^task\.add$/.test(name)) made = { name, who: String(args.who ?? ''), at: Date.now() }; else if (/^(?:invoice|estimate)\.send$|^(?:business|data)\./.test(name)) made = { name: '', who: '', at: -1e12 }; };
const recent = (r: RegExp) => r.test(made.name) && Date.now() - made.at < 6e5;
/** Understood word for word. */
export const exact = new WeakSet<object>();
const up = (t: string) => t.trim().replace(/^./, (x) => x.toUpperCase()), end = (t: string) => (/[.!?]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`), day = '(?:(?:this |next )?(?:sun|mon|tues|wednes|thurs|fri|satur)day|today|tomorrow)', fresh = (t?: string) => !!t && Math.abs(Date.now() - +new Date(t)) < 6e5;
const TIME = '(?:at |around )?(?:\\d{1,2}(?::\\d\\d)?(?: ?[ap]\\.?m\\.?)?|noon|half past \\w+|\\w+ o\'clock|(?:one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)(?: thirty)?)(?: in the (?:morning|afternoon|evening))?', SUM = '\\$?\\s?(\\d[\\d,]*(?:\\.\\d\\d?)?\\s?k?)(?:\\s?(?:dollars?|bucks))?';
const HOW: Record<string, string> = { whatsapp: 'whatsapp', text: 'text', sms: 'text', email: 'email', 'e-mail': 'email', mail: 'email' }, KIND = '(whatsapp(?: message)?|text(?: message)?|sms|e-?mail|message|note)', by = (t = ''): Args => { const h = HOW[t.toLowerCase().replace(/ message$/, '')]; return h ? { channel: h } : {}; };

export function looseOrder(said: string, c: Ctx, path: string): Order[] | undefined {
  const w = said.replace(/[’`]/g, '\'').replace(/^(?:(?:ok(?:ay)?|so|and|now|please|can you|could you|oh|then)[, ]+)+/i, '').replace(/[.! ]+$/, '').trim(), l = loose(w, c, path) ?? two(w, c, path); if (l) exact.add(l); return l;
}
/** "Tell Klein his boiler is ready and send him the bill": both halves have to be understood, and "him" is the one from the first. */
function two(w: string, c: Ctx, path: string): Order[] | undefined {
  const at = [...w.matchAll(/,? and (?:then )?(?=(?:tell|send|text|write|call|book|make|move|remind|give|put|add|show|open)\b)/gi)]; if (at.length !== 1) return undefined; const a = w.slice(0, at[0].index), b = w.slice(at[0].index! + at[0][0].length), x = loose(a, c, path) ?? saidOrder(a, c), who = x && String(x[x.length - 1].args.who ?? ''); if (!x || !who || who === 'everybody') return undefined;
  const y0 = b.replace(/\b(?:him|her|them)\b/i, who), y = loose(y0, c, path) ?? saidOrder(y0, c) ?? (/^(?:send|text|give) .+ (?:the|his|her|a) (?:bill|invoice)$/i.test(y0) ? usualOrder(y0, c) : undefined); return y && [...x, ...y];
}

function loose(w: string, c: Ctx, path: string): Order[] | undefined {
  const s = c.store(), re = (t: string) => w.match(new RegExp(`^${t}$`, 'iu')), his = (n?: string) => { const p = onlyOne(s, n); return p && fullName(p); }, hello = (who: string, t: string) => { const p = s.contacts.find((x) => fullName(x) === who)!; const b = t.trim(); return `Hi ${p.firstName || p.lastName}, ${/^I\b|^[A-Z]{2}/.test(b) ? b : `${b[0].toLowerCase()}${b.slice(1)}`}`.replace(/([^.!?])$/, '$1.'); };
  const mate = (n: string) => { const l = s.users.filter((u) => new RegExp(`^${n.trim().replace(/[^\p{L} '-]/gu, '')}\\b`, 'iu').test(u.name)); return l.length === 1 ? l[0] : undefined; }, wrote = () => { const x = [...s.messages].filter((y) => y.direction === 'inbound' && !y.event).sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).map((y) => s.contacts.find((p) => p.id === s.conversations.find((z) => z.id === y.conversationId)?.contactId)).find(Boolean); return x && fullName(x); };
  let m: RegExpMatchArray | null, who: string | undefined; const LAST = 'the last (?:customer|person|one|client|guy|patient|tenant|parent)(?:,? (?:who|that))?(?: has| just)? (?:wrote|written|texted|messaged|emailed)(?: (?:to )?(?:me|us|in))?';

  // the last one who wrote, and what he gets to read
  if (((m = re(`(?:send|write|shoot) (?:an? )?${KIND} to ${LAST}(?:,|:| -| that| and say| saying)* (.{2,})`)) && (who = wrote())) || ((m = re(`(text|whatsapp|e-?mail|message|write|write back|tell|answer|reply)(?: to)? ${LAST}(?:,|:| -| that| and say| saying)* (.{2,})`)) && (who = wrote()))) return [{ name: 'message.send', args: { who, words: hello(who, m[2]), ...by(m[1]) } }];
  // "Schreiber wants a price for a panel upgrade, 3200"
  if ((m = re(`(.+?) (?:wants|needs|would like|asked for|is asking for|asks for|wants to have) (?:an?|the|his|her) (?:new )?(price|estimate|quote|proposal|bill|invoice) (?:for|on|of) (?:the |an? |his |her |a new )?(?!\\$?\\d)(.{3,60}?)(?:,| for| at| of|:| -)* ${SUM}`)) && ((who = his(m[1])) || (/^\p{Lu}[\p{L}'-]+(?: \p{Lu}[\p{L}'-]+)?$/u.test(m[1]) && !look(m[1], s.contacts)?.hit && !s.users.some((u) => u.name.toLowerCase().startsWith(m![1].toLowerCase())) && (who = m[1])))) { const n = num(m[4].replace(/[\s,]/g, '').replace(/k$/i, '000')); if (n) return [...(his(m[1]) ? [] : [{ name: 'contact.add', args: { name: who } }]), ...money(m[2], who, String(n), m[3], false)]; }
  // "Send it to him": the bill or the price that was made a moment ago
  if ((m = re('send (?:it|that|this|the (?:bill|invoice|price|estimate|quote))(?: (?:over|out|off))?(?: to (?:him|her|them|the customer|(.{2,40}?)))?(?: (?:by|on|with|over|in) (?:an? )?(text|e-?mail|whatsapp))?(?: (?:now|please|right away))?')) && recent(/^(?:invoice|estimate)/) && (who = his(made.who)) && (!m[1] || his(m[1]) === who)) {
    const mine = (id: string) => s.contacts.some((x) => x.id === id && fullName(x) === who), e = [...s.estimates].reverse().find((x) => x.status === 'draft' && fresh(x.issuedAt) && mine(x.contactId)), v = [...s.invoices].reverse().find((x) => x.status === 'draft' && fresh(x.issuedAt) && mine(x.contactId)), x = e && v ? (+new Date(e.issuedAt) >= +new Date(v.issuedAt) ? e : v) : e ?? v, p = x && s.contacts.find((y) => y.id === x.contactId);
    if (p) return [{ name: x === e ? 'estimate.send' : 'invoice.send', args: { who: fullName(p), ...(m[2] ? { how: /mail/i.test(m[2]) ? 'email' : m[2].toLowerCase() } : {}) } }];
  }
  // "Give it to Luis": the task that was made a moment ago
  if ((m = re('(?:give|assign|hand|pass) (?:it|that|this|that one|the task)(?: over)? to (\\p{L}+(?: \\p{L}+)?)|(?:let )?(\\p{L}+) (?:should|can|will) do (?:it|that)')) && recent(/^task/)) { const u = mate(m[1] ?? m[2]), t = [...s.tasks].filter((x) => x.status === 'open' && fresh(x.createdAt)).sort((a, b) => +new Date(b.createdAt!) - +new Date(a.createdAt!))[0]; if (u && t) return [{ name: 'task.give', args: { which: t.title, to: u.name } }]; }
  // "Remind them", right after who owes him, with the bills in front of him
  if ((them().length || /^\/(?:payments|field-services\/invoices)/.test(path)) && re('(?:remind|nudge|chase) (?:them|all of them|them all|these|those|everybody|everyone|all)(?: all)?(?: (?:to pay|please|now|about it|nicely))*|send (?:them|all of them|them all|these|everybody|everyone|all)(?: all)? (?:a|the|another) (?:nice |friendly |little |short |quick )*reminder(?:,? (?:but )?(?:nice|nicely|friendly|a nice one|not too hard))?')) return them().length ? [{ name: 'message.these', args: {} }] : [{ name: 'invoice.remind', args: { sure: 'yes' } }];
  // "Tell Mrs. Stern her boiler is ready"
  if ((m = re('(?:tell|let|text|write|message|whatsapp|e-?mail)(?: to)? ((?:(?:mr|mrs|ms|miss|dr)\\.? )?\\p{L}[\\p{L}\'-]+(?: \\p{L}[\\p{L}\'-]+)?)(?: know)?(?: that|,|:)* ((?:his|her|their|the|we|we\'re|we\'ll|our|i|i\'m|i\'ll|it\'s|it|they|there\'s|everything|today|tomorrow|nobody|somebody)\\b.{4,})')) && (who = his(m[1])) && !/^(?:how|what|why|when|where)\b/i.test(m[2]) && !/\b(?:and|then) (?:also )?(?:send|book|make|move|call|bill|put|add|remind)\b/i.test(m[2])) return [{ name: 'message.send', args: { who, words: hello(who, m[2]) } }];
  // a word to all of them, in either order
  { const own = [...(PEOPLE[s.plan.kit ?? ''] ?? []), ...(s.plan.kit === 'school' ? ['parent', 'parents'] : [])].filter((x) => /s$|people|families/.test(x)), ALL = `(?:everybody|everyone|(?:all )?(?:of )?(?:the |my |our )?(?:customers|clients${own.length ? `|${own.join('|')}` : ''}))`, words = (t: string) => end(up(t.replace(/^(?:that|and say)\s+/i, '')));
    if ((m = re(`(?:tell|text|write|message|send|let|whatsapp)(?: to)? ${ALL}(?: know)?(?: that|,|:)* ((?!(?:an?|the) (?:bill|invoice|reminder|text|message|e-?mail|link|review|price|estimate|coupon|form)\\b|to\\b|about\\b|who\\b|whose\\b|with\\b|from\\b|in\\b|tomorrow'?s?\\b(?! (?:we|there|i|the)\\b)|what\\b|how\\b).{8,})`)) && /\b(?:is|are|isn't|aren't|there's|we're|we|i'm|will|won't|it's|has|have|had|can|closed|open|no|starts?|begins?|moved|cancelled|off)\b/i.test(m[1])) return [{ name: 'message.send', args: { who: 'everybody', words: words(m[1]) } }];
    if ((m = re(`(.{10,}?)(?:[,.;]| so| and)+ (?:tell|text|let|write|message) ${ALL}(?: know)?(?: that| about it| it)?`)) && /\b(?:is|are|isn't|aren't|there's|we're|will|won't|it's|has|have)\b/i.test(m[1])) return [{ name: 'message.send', args: { who: 'everybody', words: words(m[1]) } }]; }
  // the calendar: "the first one on Thursday to 5", "the tasting to Wednesday at 5"
  if ((m = re(`(?:move|push|put|shift|change|reschedule) (?:the |my )(first|last|next) (?:appointment|one|meeting|visit|customer)(?: (?:on|of|for|from))? ?(${day})?(?:'s)? (?:to|for|at) (${TIME}|${day}.*)`))) {
    const d = m[2] ? readDay(m[2]) : undefined, l = s.appointments.filter((x) => x.status !== 'cancelled' && !x.blocked && +new Date(x.startTime) > Date.now() && (d === undefined || new Date(x.startTime).toDateString() === new Date(d).toDateString()) && s.contacts.some((p) => p.id === x.contactId)).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), x = /last/i.test(m[1]) ? l[l.length - 1] : l[0], p = x && s.contacts.find((y) => y.id === x.contactId);
    if (p && s.appointments.filter((y) => y.contactId === p.id && y.status !== 'cancelled' && +new Date(y.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0] === x) return [{ name: 'calendar.move', args: { who: fullName(p), when: new RegExp(`^${day}`, 'i').test(m[3]) ? m[3] : `${new Date(x.startTime).toLocaleDateString('en-US', { month: 'long', day: 'numeric' })} at ${m[3].replace(/^at /i, '')}` } }];
  }
  if ((m = re(`(?:move|push|put|shift|change|reschedule) the (.{3,30}?) (?:to|for) (${day}(?: (?:morning|afternoon|evening))?(?:,? ${TIME})?)`)) && !/\b(?:appointment|meeting|card|cards|job|jobs|deal|deals|task|tasks|one|ones|first|last|bill|post)\b/i.test(m[1])) {
    const k = m[1].toLowerCase().split(' ').filter((x) => x.length > 2), l = s.appointments.filter((x) => x.status !== 'cancelled' && !x.blocked && +new Date(x.startTime) > Date.now() && k.every((y) => x.title.toLowerCase().includes(y)) && s.contacts.some((p) => p.id === x.contactId)).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime)), p = l.length === 1 ? s.contacts.find((y) => y.id === l[0].contactId) : undefined; if (p) return [{ name: 'calendar.move', args: { who: fullName(p), when: m[2] } }];
  }
  // "Write down no nuts at Klein's event", "New client, Rivka Adler, closing on a house in Monsey"
  if ((m = re('(?:write down|note(?: down)?|remember|put down)(?: that| this)?[:,]? (.{3,60}?) (?:at|for|in|on|with) (.{2,40}?)\'s? (house|home|place|event|party|office|store|building|apartment|kitchen|wedding|job|yard|shop|order|file|account)')) && (who = his(m[2]))) return [{ name: 'contact.note', args: { who, words: up(`${m[1]} at the ${m[3].toLowerCase()}`) } }];
  if ((m = w.match(/^(?:(?:[Aa]dd|[Pp]ut in|[Tt]ake in) (?:an? )?)?[Nn]ew (?:customer|client|lead|patient|tenant|borrower|parent|family|member)[,:]? (\p{Lu}[\p{L}'-]+(?: \p{Lu}[\p{L}'-]+){1,2})[,:] (\p{Ll}.{5,90})$/u)) && !his(m[1]) && !/\d{3}[ .-]?\d{4}|\S+@\S+|^(?:from|in|lives) /i.test(m[2])) return [{ name: 'contact.add', args: { name: m[1], note: up(m[2]) } }];
  // "Raise the price of the thermostat to 389"
  if ((m = re(`(?:raise|lower|change|set|put|bring|drop|make|take) (?:up |down )?the price (?:of|for|on) (?:the |an? )?(.{2,50}?) (?:up |down )?to ${SUM}`))) { const k = m[1].toLowerCase().replace(/s$/, ''), l = s.products.filter((x) => x.name.toLowerCase().includes(k)), x = l.find((y) => y.name.toLowerCase().replace(/s$/, '') === k) ?? (l.length === 1 ? l[0] : undefined), n = num(m[2].replace(/[\s,]/g, '').replace(/k$/i, '000')); if (x && n) return [{ name: 'price.change', args: { what: x.name, price: String(n) } }]; }
  // "Hide the prices from the drivers"
  if ((m = re('(?:hide|keep|take away)(?: the| my| our)? (.{3,40}?) (?:away )?from (?:the |my |our )?(.{3,30})'))) { const k = m[2].toLowerCase().replace(/s$/, '').replace(/^men$/, 'man'), one = mate(m[2]), by_ = s.users.filter((u) => !u.isCurrentUser && (u.title ?? '').toLowerCase().includes(k)), l = one ? [one] : by_.length ? by_ : /^(?:driver|crew|worker|guy|technician|man|field people|installer|team)$/.test(k) ? s.users.filter((u) => u.field && !u.isCurrentUser) : []; if (l.length) return [{ name: 'staff.may', args: { who: l.map((u) => u.name).join('; '), hide: m[1] } }]; }
  return undefined;
}
