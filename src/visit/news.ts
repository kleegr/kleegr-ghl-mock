/**
 * News about somebody is an order: "Klein paid", "Klein said yes", "Weiss isn't coming", "Stern wants a price". And so is what should happen with "him", the one it was about last: "tell him yes", "call her back",
 * "move him to Sunday" (demo-system/HIS-ASKS.md, G2 and H1: "what could be the outcome from the outcome"). It's the kind of news that's read here, not the sentence. What follows from it happens too: done, and
 * the bill goes out; cancelled, and the hour is free. Can't it be done with this one, then his page opens and says why, never "done". Several things in one breath are for the thinking part.
 * `node scripts/check-news.mjs`.
 */
import { one } from '@/one';
import { clock, dayName } from '@/assistant/time';
import { readDeed } from '@/modules/ai/deeds';
import { dueOf } from '@/store/money';
import { useStore } from '@/store/useStore';
import type { Contact } from '@/types';
import type { Claim } from './gate';
import { customer, standsWith, type Asks } from './where';

export type Order = [name: string, args: Record<string, string>];
export interface News { who: Contact; /** What kind it is, for the log. */ kind: string; path: string; runs: Order[]; /** One true sentence, when all of it happened. */ says: () => string; /** The first of them happened, and what follows from it can't be: "There's no price on that job yet". */ half?: () => string; /** It can't be done with this one: his page, and what stands there. */ asks: Asks; claim?: Claim }
const S = useStore.getState, full = (c: Contact) => `${c.firstName} ${c.lastName}`.trim();
const PRON = /\b(?:him|her|them|this one|that one|this guy|that guy|this customer|that customer|this lady|that lady)\b/i, SUBJ = /^(?:he|she|they|this one|that one|this guy|that guy|this customer|that customer)\b/i;
const LEAD = /^(?:(?:ok(?:ay)?|so|and|now|hey|please|well|listen|nu|oh|good news|by the way|guess what|also|then|just|can you|could you|you can|go ahead and|baruch hashem|b'?h)[,.!]? +)+/i;
/** What's told, by its kind. The rest of the sentence stands in the last group. */
const KINDS: [string, RegExp][] = [
  ['owes', /^(?:still |just )?(?:didn'?t|did not|hasn'?t|never|doesn'?t|won'?t|isn'?t|refuses to|forgot to) (?:even )?(?:pay|paid|paying)\b/i],
  ['quiet', /^(?:still )?(?:doesn'?t|didn'?t|isn'?t|never|is not|does not|did not|hasn'?t|stopped) (?:even )?(?:answer|answering|answers|pick(?:ing|s)? up|call(?:ing|ed|s)? (?:me )?back|respond\w*|get(?:ting|s)? back|got back|gotten back|repl\w+|say anything|write back|writing back)\b|^(?:just )?(?:disappeared|went quiet|vanished|is ignoring me|ghosted me)\b/i],
  ['no', /^(?:just |already |finally )?(?:said no|says no|doesn'?t want(?: (?:it|to|this|that))?|didn'?t want|isn'?t interested|is not interested|not interested|went (?:to|with) (?:somebody|someone) else|took (?:somebody|someone) else|found (?:somebody|someone) else|backed out|changed (?:his|her|their) mind|decided not to|is out)\b/i],
  ['off', /^(?:just |already )?(?:cancel(?:s|led|ed)?|has to cancel|had to cancel|wants to cancel|isn'?t coming|is not coming|not coming|aren'?t coming|can'?t (?:come|make it)|cannot (?:come|make it)|won'?t (?:come|make it|be there)|couldn'?t (?:come|make it)|didn'?t (?:come|show up|show))\b/i],
  ['paid', /^(?:just |already |finally )?(?:paid|pays now|sent (?:me |us )?(?:the |a |his |her )?(?:check|money|payment|zelle)|zelled|gave (?:me|us) (?:the |a |his |her )?(?:check|cash|money)|dropped off (?:the |a )?check)\b/i],
  ['yes', /^(?:just |already |finally )?(?:said yes|says yes|said okay|said ok|says okay|agreed|agrees|wants it|wants to go ahead|wants to do it|took it|takes it|approved|accepted|is in|gave (?:me|us) the (?:okay|ok|go ahead|job)|signed|went for it|closed|is closing)\b/i],
  ['done', /^(?:is |are |'s )?(?:all |already |finally |now )?(?:done|finished|all set|complete(?:d)?|through)\b/i],
  ['price', /^(?:just )?(?:needs|wants|asked for|is asking for|asks for|is waiting for) (?:an? |the |his |her |my )?(?:price|quote|estimate|proposal|number)\b/i],
  ['angry', /^(?:is|sounds|was) (?:very |so |really |a bit |a little )?(?:angry|upset|mad|furious|not happy|unhappy|complaining|screaming|annoyed)\b|^(?:complained|is complaining|isn'?t happy|screamed at me)\b/i],
  ['when', /^(?:just )?(?:wants|needs|asked|would like|prefers|can only|can|is asking) (?:to )?(?:come|do it|meet|have it|be|move(?: it)?|book|make it|an appointment|an hour|a time|for)?\b(?=.*\b(?:sunday|monday|tuesday|wednesday|thursday|tomorrow|next week|today|at \d|in the (?:morning|afternoon)|earlier|later)\b)/i],
  ['call', /^(?:just |already )?(?:called|calls|left (?:me )?a (?:message|voicemail)|is calling|tried to reach me|wants me to call|wants a call|needs a call|asked for a call|is waiting for my call)\b(?!.*\b(?:me (?:a|an|crazy)|every|all day|always)\b)/i],
];
/** The next hour somebody is expected, and the visit that isn't done yet. */
const next = (c: Contact) => S().appointments.filter((a) => a.contactId === c.id && a.status !== 'cancelled' && !a.blocked && +new Date(a.startTime) > Date.now()).sort((a, b) => +new Date(a.startTime) - +new Date(b.startTime))[0];
const visit = (c: Contact) => { const s = S(); return s.visits.filter((v) => (v.status === 'pending' || v.status === 'checkedin') && s.jobs.find((j) => j.id === v.jobId)?.contactId === c.id).sort((a, b) => +new Date(a.start) - +new Date(b.start))[0]; };
const deal = (c: Contact) => S().opportunities.find((o) => o.contactId === c.id && o.status === 'open'), owes = (c: Contact) => S().invoices.filter((i) => i.contactId === c.id && i.status !== 'draft' && !i.voidAt && i.status !== 'paid' && dueOf(i) > 0);
const when = (t: string) => `${dayName(new Date(t))} at ${clock(new Date(t))}`;

/** "Klein paid me $500", and he owes 245, or nothing: that isn't all of his bills. A part of a bill is for the thinking part. */
function fitsSum(c: Contact, rest: string): boolean { const m = rest.match(/\$ ?([\d,]+(?:\.\d\d)?)|\b([\d,]+(?:\.\d\d)?|(?:a |one |two |three |four |five |six |seven |eight |nine |ten |twelve |fifteen |twenty |thirty |fifty )?(?:hundred|thousand|grand))\b/i); if (!m) return true; const n = Number((m[1] ?? m[2]).replace(/,/g, '')), due = owes(c).reduce((t, v) => t + dueOf(v), 0); return due > 0 && Math.abs(due - n) < 1; }
function made(kind: string, c: Contact, rest: string, n: string): News {
  const who = full(c), f = c.firstName || n, v = visit(c), a = next(c), d = deal(c), due = owes(c), base = { who: c, kind, path: '/contacts', runs: [] as Order[], says: () => standsWith(c, 'where', n), asks: 'where' as Asks };
  switch (kind) {
    case 'paid': { const how = rest.match(/\b(check|cash|card|zelle|bank)\b/i)?.[1]?.toLowerCase(); return due.length ? { ...base, path: '/payments?tab=invoices', runs: due.map((v) => ['invoice.paid', { who: due.length > 1 ? v.number : who, ...(how ? { how: how === 'zelle' ? 'bank' : how } : {}) }] as Order), says: () => standsWith(c, 'money', n), asks: 'money' } : { ...base, says: () => standsWith(c, 'money', n), asks: 'money' }; }
    case 'owes': return due.length ? { ...base, path: '/payments?tab=invoices', runs: [['invoice.remind', { who, sure: 'yes' }]], says: () => `${n} just got a reminder, with a button to pay.`, asks: 'money' } : { ...base, says: () => standsWith(c, 'money', n), asks: 'money' };
    case 'yes': { const p = /\bsigned\b/i.test(rest) && S().papers.find((x) => x.contactId === c.id && x.status === 'waiting'); if (p) return { ...base, path: '/documents', runs: [['paper.done', { who }]], says: () => `${n} signed, and the paper is in.` }; return d ? { ...base, path: '/opportunities', runs: [['deal.won', { which: who }]], says: () => `${n} said yes, and it's won on your board.` } : base; }
    case 'no': return d ? { ...base, path: '/opportunities', runs: [['deal.lost', { which: who, why: /else/i.test(rest) ? 'somebody was faster' : 'said no' }]], says: () => `${n} said no, so it's off your board.` } : base;
    case 'off': return v ? { ...base, path: '/field-services/schedule', runs: [['job.status', { who, is: 'cancelled' }]], says: () => `${n} is off the schedule, and that hour is free.`, asks: 'when' } : a ? { ...base, path: '/calendars', runs: [['calendar.cancel', { who }]], says: () => `${n} is off your calendar, and that hour is free.`, asks: 'when' } : { ...base, says: () => standsWith(c, 'when', n), asks: 'when' };
    case 'done': return v ? { ...base, path: '/field-services/schedule', runs: [['job.done', { who }], ['job.invoice', { who, send: 'yes' }]], says: () => `The job for ${n} is done, and the bill went out.`, half: () => `The job for ${n} is done, and it needs a price.`, asks: 'done' } : d ? { ...base, path: '/opportunities', runs: [['deal.won', { which: who }]], says: () => `${n} is done, and it's won on your board.`, asks: 'done' } : { ...base, says: () => standsWith(c, 'done', n), asks: 'done' };
    case 'price': { const e = S().estimates.find((x) => x.contactId === c.id && (x.status === 'draft' || x.status === 'sent')); return e ? { ...base, path: '/payments?tab=estimates', runs: [['estimate.send', { who }]], says: () => `${n} has your price now, with a yes button.` } : d && d.monetaryValue > 0 && d.monetaryValue < 60_000 ? { ...base, path: '/payments?tab=estimates', runs: [['estimate.make', { who, what: d.name.replace(new RegExp(`^${c.lastName},? ?|,? ?${c.lastName}$`, 'i'), '').trim() || d.name, amount: String(d.monetaryValue) }], ['estimate.send', { who }]], says: () => `${n} has your price now, with a yes button.` } : { ...base, path: '/productivity?tab=tasks', runs: [['task.add', { what: `Send ${who} a price`, who: 'me', about: who, when: 'today' }]], says: () => `It's on your list for today: a price for ${n}.` }; }
    case 'quiet': return { ...base, path: '/conversations', runs: [['message.send', { who, words: `Hi ${f}, I just wanted to check in. Did you have a chance to look at it?` }]], says: () => `Kleegr just wrote ${n} a short, friendly word.` };
    case 'angry': return { ...base, path: '/productivity?tab=tasks', runs: [['task.add', { what: `Call ${who} back`, who: 'me', about: who, when: 'today', priority: 'urgent' }]], says: () => `Calling ${n} is on top of your list for today.` };
    case 'call': return { ...base, path: '/productivity?tab=tasks', runs: [['task.add', { what: `Call ${who} back`, who: 'me', about: who, when: 'today' }]], says: () => `It's on your list for today: call ${n} back.` };
    default: return base;
  }
}
/** "Sunday at three" for somebody: moved when there's an hour already, else put in. */
function puts(c: Contact, rest: string, n: string): News | undefined {
  const t = rest.match(/\b(?:on |for )?((?:next )?(?:sunday|monday|tuesday|wednesday|thursday)|tomorrow|today|next week)\b(.*)$/i); if (!t) return undefined; const day = `${t[1]}${/\bat\b|\d|morning|afternoon|noon/i.test(t[2]) ? t[2] : ''}`.trim(), h = readDeed(`${next(c) ? 'Move' : 'Book'} ${full(c)} ${next(c) ? 'to' : 'for'} ${day}`, S()), x = h?.deed ?? (h?.picks?.[0] ? readDeed(h.picks[0], S())?.deed : undefined);
  return x?.at ? hour(c, n, x.kind, x.at, day === t[1] ? t[1] : undefined) : undefined;
}
/** `day`: he named no hour, so a visit keeps its own, or gets the first one that man has. */
function hour(c: Contact, n: string, kind: string, t: string, day?: string): News { const who = full(c), v = !next(c) && visit(c), line = () => standsWith(c, 'when', n); return { who: c, kind: 'when', path: v ? '/field-services/schedule' : '/calendars', runs: [v ? ['job.move', { who, when: day ?? when(t) }] : [kind === 'move' ? 'calendar.move' : 'calendar.book', { who, when: when(t) }]], says: line, asks: 'when' }; }

/** What it's for stands on his card. Nothing stands there: his page, and that he didn't get one yet. */
function bill(c: Contact, n: string): News { const d = deal(c), who = full(c), b = made('paid', c, '', n); return d && d.monetaryValue > 0 && d.monetaryValue < 60_000 ? { ...b, kind: 'done', path: '/payments?tab=invoices', runs: [['invoice.make', { who, what: d.name, amount: String(d.monetaryValue), send: 'yes' }]], says: () => `${n} has your bill now, with a button to pay.` } : b; }

/** Nothing: that's no news about anybody in here. `last`: the one it was about just now. */
export function newsOf(words: string, last?: string): News | undefined {
  by = undefined; const x = read_(words, last); return x && { ...x, claim: { knows: [LEAD, by, DO], also: ALONG, who: [full(x.who)], him: true, says: x.runs.map(([, a]) => Object.values(a).join(' ')).join(' '), when: x.kind === 'when' ? 'day' : undefined } };
}
let by: RegExp | undefined;
/** What should happen with him: the thing in it was read, or it isn't here. */ const DO = /\b(?:tell|text|write|let|ask|call|move|book|put|schedule|remind|message|whatsapp|send|make|give)\b|\b(?:the|a|an|his|her|my) (?:bill|invoice|price|quote|estimate|reminder|text|message|word)\b|\bcall back\b|\bknow\b/i, ALONG = /^(?:me|us|already|finally|just|today|now|customer|client|mr|mrs|miss|ms|dr|reb|everything|all|job|loan|order|file|case|car|deal|project|kitchen|repair|family|back|please|that|o'clock|am|pm)$/;
function read_(words: string, last?: string): News | undefined {
  const w = words.replace(/[’`]/g, '\'').replace(/["“”.!;]+/g, ' ').replace(/\s+/g, ' ').trim().replace(LEAD, ''); if (!w || /\?/.test(w) || w.split(' ').length > 16 || /^(?:where|when|what|who|how|why|is|are|did|does|do|has|have|was|if)\b/i.test(w)) return undefined;
  const him = last ? S().contacts.find((c) => c.id === last) : undefined, of = (t: string): Contact | undefined => { const x = t.trim().replace(/^(?:my (?:customer|client)|customer|client|mr|mrs|miss|ms|dr|reb|the)\.? /i, '').replace(/(?:'s)?(?: (?:job|loan|order|file|case|car|deal|project|kitchen|repair|family))*$/i, '').replace(/'s$/i, ''); return /^\p{Lu}/u.test(x) && x.split(' ').length < 4 ? customer(x) : undefined; };
  // somebody, and what's with him
  const s = SUBJ.test(w) && him ? { c: him, rest: w.replace(SUBJ, '').trim(), n: him.lastName || him.firstName } : (() => { const l = w.split(' '); for (let k = Math.min(4, l.length - 1); k > 0; k--) { const c = of(l.slice(0, k).join(' ')); if (c) return { c, rest: l.slice(k).join(' '), n: c.lastName || c.firstName }; } return undefined; })();
  if (s) { const rest = s.rest.replace(/^(?:'s|has|have) (?=(?:paid|signed|cancel|agreed|approved|already|just|finally|not))/i, ''); const f = KINDS.find(([, r]) => r.test(rest)), k = f?.[0]; by = f?.[1]; if (k === 'when') return puts(s.c, rest, s.n); if (k === 'paid' && !fitsSum(s.c, rest)) return undefined; return k ? made(k, s.c, rest, s.n) : undefined; }
  // what should happen with him
  const says_ = w.match(/^\w+(?: (?:to|an?|the|money))? ((?:\p{Lu}[\p{L}'-]+ ?){1,3})/u), one = says_ ? of(says_[1]) : undefined; /* "tell Klein we sent him the papers": him is Klein, and it's written to him */
  const m = !one && PRON.test(w) && him ? w.replace(PRON, full(him)) : w, c = one ?? (PRON.test(w) && him ? him : undefined) ?? (() => { const y = m.match(/^\w+(?: (?:to|an?|the|money))? ((?:\p{Lu}[\p{L}'-]+ ?){1,3})/u); return y ? of(y[1]) : undefined; })(); if (!c || /\b(?:and|then) (?:send|text|call|tell|move|make|book|put|write|give|add)\b/i.test(m)) return undefined; const n = c.lastName || c.firstName, who = full(c);
  if (/^(?:send|write|make|give) .*\b(?:bill|invoice)\b/i.test(m)) return visit(c) ? made('done', c, '', n) : owes(c).length ? made('owes', c, '', n) : bill(c, n); if (/^(?:send|write|make|give) .*\b(?:price|quote|estimate)\b/i.test(m) && !/\d/.test(m)) return made('price', c, '', n);
  if (/^(?:move|book|put|schedule)\b/i.test(m) && !next(c)) { const y = puts(c, m, n); if (y) return y; }
  if (!/^(?:tell|text|write|let|ask|call|move|book|put|schedule|remind|message|whatsapp)\b/i.test(m)) return undefined; const d = readDeed(m.replace(/^(?:write|message|whatsapp)\b/i, 'Text'), S())?.deed; if (!d || d.to.length !== 1 || d.to[0] !== c.id) return undefined;
  if (d.kind === 'message' && d.words) return { who: c, kind: 'message', path: '/conversations', runs: [['message.send', { who, words: d.words, ...(/^whats ?app\b/i.test(m) ? { channel: 'whatsapp' } : {}) }]], says: () => `${n} got it: "${d.words}"`, asks: 'said' }; if (d.kind === 'task' && d.words) return /^call\b/i.test(m) && !(one ? /\b(?:later|today|tomorrow|tonight|\w+day|morning|afternoon|evening|week|\d)\b/i : /\b(?:back|later|today|tomorrow|tonight|\w+day|morning|afternoon|evening|week|\d)\b/i).test(m) ? undefined /* "call Klein": then it calls him, now */ : made('call', c, '', n); if ((d.kind === 'move' || d.kind === 'book') && d.at) return hour(c, n, d.kind, d.at); if (d.kind === 'remind') return made('owes', c, '', n); return undefined;
}
