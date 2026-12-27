/**
 * What an owner writes into the line in the first minute, and nobody thinks along (no voice, no internet at the booth): "make an appointment with Stern on Friday at 2", "send Klein a
 * bill for the boiler, 6200", "create a page for boiler repair", "remind everybody who owes me", "change his address". It comes before the looser readers, because they took "make an
 * appointment for Klein tomorrow at 10" for a new price. Only whole sentences, only names that are his; anything else goes on. `node scripts/check-written.mjs`.
 */
import { bare, fullName, look } from '@/assistant/people';
import { num } from '@/assistant/num';
import { readDay } from '@/assistant/time';
import type { Args, Ctx } from '@/assistant/types';

type Order = { name: string; args: Args };
const up = (t: string) => t.trim().replace(/^./, (x) => x.toUpperCase()), SUM = '\\$?\\s?(\\d[\\d,]*(?:\\.\\d\\d?)?\\s?k?)(?:\\s?(?:dollars?|bucks|usd))?', WEEK = '(?:sun|mon|tues|wednes|thurs|fri|satur)day';
const WHEN = `((?:on |for )?(?:(?:this |next |the coming )?${WEEK}|today|tomorrow|tonight|next week|(?:january|february|march|april|may|june|july|august|september|october|november|december) \\d{1,2}|the \\d{1,2}(?:st|nd|rd|th))\\b.*|at \\d.*|in (?:an?|\\w+) (?:hours?|days?|weeks?)\\b.*)`;
const OWES = '(?:who|that) (?:still )?(?:owes?|has(?:n\'t| not) paid|have(?:n\'t| not) paid|did(?:n\'t| not) pay)(?: (?:me|us))?(?: money)?(?: yet)?', ALL = '(?:everybody|everyone|all(?: of)?(?: the| my| our)?(?: customers| clients| people| ones)?|the (?:customers|clients|people|ones)|customers|people)';

/** Really one of his customers, and only one of that name. */
export const onlyOne = (s: ReturnType<Ctx['store']>, n = '') => { const x = n.trim().replace(/^(?:the )?(?:customer|client) /i, '').replace(/^(?:mr|mrs|ms|miss|dr)\.? /i, '').replace(/'s$/, ''); if (!x || x.split(' ').length > 3) return undefined; const p = look(bare(x), s.contacts); return p?.hit && !p.more.length && bare(x).split(' ').every((y) => new RegExp(`\\b${y.replace(/[^\p{L}'-]/gu, '.')}\\b`, 'iu').test(fullName(p.hit!))) ? p.hit : undefined; };

export function saidOrder(w: string, c: Ctx): Order[] | undefined {
  const s = c.store(), re = (t: string) => w.match(new RegExp(`^${t}$`, 'iu')); let m: RegExpMatchArray | null;
  const his = (n = '') => { const p = onlyOne(s, n); return p && fullName(p); };
  const sum = (t: string) => { const n = num(t.replace(/[\s,]/g, '').replace(/k$/i, '000')); return n && n > 0 ? String(n) : undefined; }; let who: string | undefined;

  // the calendar
  if ((m = re(`(?:make|set up|schedule|book|create|add|put in|put|arrange|i need|i want|give me|we need)(?: me| us)? (?:an?|the|another) (?:new |quick |short )?(?:appointment|meeting|visit) (?:with|for) (.+?),? ${WHEN}`)) && (who = his(m[1]))) {
    const t = m[2].replace(/^(?:on|for) /i, ''), x = t.match(/^(.+?),? (?:about|for|to (?:look at|see|talk about)) (?!\w+ (?:hours?|minutes?)$)(?:the |a |an |his |her )?(.{3,})$/i), when = x ? x[1] : t; if (readDay(when) || /^(?:at|in) /i.test(when)) return [{ name: 'calendar.book', args: { who, when, ...(x ? { what: up(x[2]) } : {}) } }];
  }
  // a bill or a price, what for and how much, in any order
  if ((m = re(`(send|write|make|give|create|email|text) (.+?) (?:an?|the|another) (?:new )?(bill|invoice|estimate|price|quote|proposal) (?:for|of) (?:the |a |an |his |her |a new )?(?!\\$?\\d)(.{3,60}?)(?:,| for| at| of|:)? ${SUM}`)) && (who = his(m[2]))) { const amount = sum(m[5]); if (amount) return money(m[3], who, amount, m[4], /^(?:send|email|text|give)/i.test(m[1])); }
  if ((m = re(`(send|write|make|create|do) (?:an?|another) (?:new )?(bill|invoice|estimate|quote|proposal) (?:for|of|over) ${SUM} (?:for|to) (.+?)(?: for (?:the |a |an )?(.{3,60}))?`)) && (who = his(m[4]))) { const amount = sum(m[3]); if (amount) return money(m[2], who, amount, m[5], /^send/i.test(m[1])); }
  // who owes him gets a word
  if (re(`(?:remind|nudge|chase|warn) ${ALL} ${OWES}(?: (?:to pay|about it|again))?`) || re(`(?:send|give|text|write|email) ${ALL} ${OWES} (?:an?|the) (?:friendly |nice |quick |short |payment )*(?:reminder|text|message|note|e-?mail)(?: to pay)?`) || re(`(?:send|text) (?:an?|the) (?:friendly |payment )*reminder to ${ALL} ${OWES}`) || re('(?:remind|text|write|message|nudge|chase) (?:all )?(?:(?:of )?the late (?:ones|payers|people|customers|bills)|everybody who(?:\'s| is) late)(?: (?:to pay|that they owe(?: me| us)?(?: money)?|about (?:it|the money|their bills?)))?') && /\b(?:pay|payers|bills?|owe|money)\b/i.test(w) /* late for what? */) return [{ name: 'invoice.remind', args: { sure: 'yes' } }];
  // a customer, and what stands about him
  if ((m = w.match(/^(?:[Aa]dd|[Pp]ut|[Ss]ave|[Ee]nter|[Ww]rite down) ((?:\p{Lu}[\p{L}'’-]+)(?: \p{Lu}[\p{L}'’-]+){0,2}) (?:to|in|into|as) (?:my |the |our |a |new )*(?:contacts?|customers?|clients?|customer list|list|system)(?:[,:]? (.+))?$/u)) && !his(m[1])) { const phone = m[2]?.match(/\(?\d{3}\)?[ .-]?\d{3}[ .-]?\d{4}/)?.[0], mail = m[2]?.match(/\S+@\S+\.\w+/)?.[0]; if (!m[2] || phone || mail) return [{ name: 'contact.add', args: { name: m[1], ...(phone ? { phone } : {}), ...(mail ? { email: mail } : {}) } }]; }
  if ((m = re("(?:change|set|update|correct|put) (.+?)(?:'s|s')? (?:home |new )?address (?:to|is|:) (?:now )?(\\d{1,5} [\\p{L}\\d .'-]{3,40}?)(?:(?:, ?| in )(\\p{L}[\\p{L} ]{2,24}))?")) && (who = his(m[1]))) return [{ name: 'record.change', args: { what: 'customer', who, field: 'street', to: m[2].replace(/(^|\s)\p{Ll}/gu, (x) => x.toUpperCase()) } }, ...(m[3] ? [{ name: 'contact.change', args: { who, city: up(m[3]) } }] : [])];
  // the last one who wrote
  if (re('(?:call|ring|phone)(?: back)? the last (?:customer|person|one|client|guy)(?: who| that)? (?:wrote|texted|messaged|called|emailed)(?: me| us)?')) { const x = [...s.messages].filter((y) => y.direction === 'inbound').sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt))[0], p = x && s.contacts.find((y) => y.id === s.conversations.find((z) => z.id === x.conversationId)?.contactId); return p && [{ name: 'phone.call', args: { who: fullName(p) } }]; }
  // one day, one bill, in front of him
  if ((m = re(`(?:show(?: me)?|open|let me see|go to|bring up|pull up) (?:my |the )?(today|tomorrow|(?:this |next )?${WEEK}|(?:this|next) week|day tomorrow)(?:'s)?(?: (?:calendar|schedule|appointments|day))?`))) return [{ name: 'calendar.show', args: { when: m[1].replace(/^day /i, '') } }];
  if (((m = re('(?:print|open|show(?: me)?|bring up|pull up)(?: out)? (?:the |my )?(?:last |open )?(?:bill|invoice) (?:for|of|from|to) (.+)')) || (m = re("(?:print|open|show(?: me)?|bring up|pull up)(?: out)? (.+?)'?s? (?:last |open )?(?:bill|invoice)"))) && (who = his(m[1])) && s.invoices.some((v) => fullName(s.contacts.find((x) => x.id === v.contactId) ?? s.contacts[0]) === who)) return [{ name: 'invoice.open', args: { who } }];
  // "move Friday to 2 PM": the one appointment of that day
  if ((m = re(`(?:move|push|put|shift|change|reschedule) (?:the )?(?:one (?:on |for )?)?((?:this |next )?${WEEK}|today|tomorrow)(?:'s)?(?: (?:one|appointment|meeting))? (?:to|for|at) (?:at )?(\\d{1,2}(?::\\d\\d)? ?(?:[ap]\\.?m\\.?)?|noon|${WEEK}.*|tomorrow.*)`))) { const d = readDay(m[1]), l = d === undefined ? [] : s.appointments.filter((x) => new Date(x.startTime).toDateString() === new Date(d).toDateString() && x.status !== 'cancelled' && +new Date(x.startTime) > Date.now()), p = l.length === 1 ? s.contacts.find((x) => x.id === l[0].contactId) : undefined; if (p) return [{ name: 'calendar.move', args: { who: fullName(p), when: /day|tomorrow/i.test(m[2]) ? m[2] : `${m[1]} at ${m[2]}` } }]; }
  // a page, a funnel
  if ((m = re('(?:make|create|build|design|put up|set up|i need|i want|give me|do)(?: me| us)? (?:an?|the|another|my|our) (?:new |nice |simple |little |small |good )*((?:web ?site|web|landing|sales|website landing)? ?page|web ?site|(?:sales |lead )?funnel)(?: (?:about|for|on|with|that|to|where|selling|of) .{3,})?')) && !/\b(?:payment|facebook|instagram|booking|settings) page\b/i.test(w)) return [{ name: 'page.make', args: { words: w.replace(/^(?:i need|i want|give me|(?:make|create|build|design|put up|set up|do)(?: me| us)?) /i, '') } }];
  // a word to everybody who follows him
  if ((m = re('(?:post|share|announce|put out)(?: (?:online|on social(?: media)?|everywhere))? (?:that|:) ?(.{6,})'))) return [{ name: 'post.write', args: { about: m[1].replace(/^(?:we're|we are|we) /i, ''), words: `${up(m[1])}.`, when: 'now' } }];
  return undefined;
}
export const money = (kind: string, who: string, amount: string, what: string | undefined, send: boolean): Order[] => { const args = { who, amount, ...(what ? { what: up(what.trim()) } : {}) }; return /bill|invoice/i.test(kind) ? [{ name: 'invoice.make', args: { ...args, ...(send ? { send: 'yes' } : {}) } }] : [{ name: 'estimate.make', args }, ...(send ? [{ name: 'estimate.send', args: { who } }] : [])]; };
