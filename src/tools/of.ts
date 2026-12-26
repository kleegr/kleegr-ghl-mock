/**
 * What each command works on (lane 9): the thing, which need says which one, and what's true afterwards. That's all it takes: from here on "all", "these two",
 * "the late ones", "everybody from Monsey" and "all but Weiss" work with it (many.ts). A command can say it itself too: `of`, `by`, `now` (assistant/types.ts).
 */
import type { Args, Command, Ctx } from '@/assistant/types';
import type { Row } from './types';
import { days } from './which';

type Now = string | ((a: Args, c: Ctx, rows: Row[]) => string);
const one = (l: string[]) => (new Set(l).size === 1 ? l[0] : ''), str = (v: unknown) => String(v ?? '').trim(), no = (v: unknown) => /^(no|off|false|0|stop)/i.test(str(v));
const to = (word: string): Now => (a) => `${word}${str(a.to) ? ` ${str(a.to)}` : ''}`;
type Of = [thing: string | ((a: Args) => string | undefined), by: string, now: Now];
/** A command that's only for some of them: a paid bill can't be paid. When he says many, the others aren't meant. */
const owed = (r: Row) => r.status !== 'paid', waits = (r: Row) => r.status === 'draft' || r.status === 'sent';
export const FOR: Record<string, (r: Row, a: Args) => boolean> = { 'contact.tag': (r, a) => !a.off || no(a.off) || (r.tags as string[]).some((t) => t.toLowerCase() === str(a.tag).toLowerCase()), 'invoice.paid': owed, 'invoice.remind': (r) => r.status === 'sent' || r.status === 'overdue', 'invoice.change': owed, 'invoice.extras': owed, 'invoice.send': (r) => r.status === 'draft', 'estimate.send': (r) => r.status === 'draft' || r.status === 'sent', 'estimate.yes': waits, 'paper.sign': (r) => r.status !== 'completed' };

/** "The jobs on Thursday" are the visits of that day: a job of three days keeps the other two. */
const dated = (a: Args) => (days(str(a.who).toLowerCase()) ? 'visit' : 'job');
/** In record.delete and its like he says what it is. */
/* at the beginning of a word: "crowns" has a row in it and "deadlines" a line, and neither is one */
export const KINDS: [RegExp, string][] = ([[/gift/, 'gift'], [/ready answer|snippet/, 'answer'], [/own list|^lists?$/, 'list'], [/line|row|entr/, 'line'], [/custom|contact|client|person|people|patient|tenant|guest|student|member|everybody|everyone/, 'person'], [/pipeline|board/, 'board'], [/step|stage|column/, 'step'], [/deal|card|opportunit|order|lead/, 'card'], [/estimate|quote|offer|proposal|bid/, 'estimate'], [/invoice|bill/, 'bill'], [/paper|contract|agreement|document/, 'paper'], [/appoint|meeting|booking/, 'meeting'], [/calendars?$/, 'calendar'], [/visit|stop/, 'visit'], [/ticket|complaint/, 'ticket'], [/task|to.?do/, 'task'], [/project/, 'project'], [/rule|autom|workflow/, 'rule'], [/tag|label/, 'tag'], [/price|service|product|item/, 'price'], [/coupon|code|discount/, 'coupon'], [/conversation|chat|message|text|whatsapp|talk/, 'talk'], [/form|survey/, 'form'], [/page|site|funnel/, 'page'], [/campaign|newsletter|blast/, 'campaign'], [/\bads?\b/, 'ad'], [/post/, 'post'], [/review/, 'review'], [/compan|business/, 'company'], [/agent|bot|assistant/, 'agent'], [/staff|worker|employee|user|team/, 'staff'], [/file|picture|photo/, 'file'], [/course/, 'course'], [/event/, 'event'], [/report/, 'report'], [/link/, 'link'], [/knowledge|fact/, 'fact'], [/\bdocs?\b|how.?to|procedure|sop/, 'doc'], [/job/, 'job'], [/calendar/, 'meeting']] as [RegExp, string][]).map(([r, k]) => [new RegExp(`\\b(?:sub|work)?(?:${r.source})`), k]);
export const kindOf = (w: unknown) => KINDS.find(([r]) => r.test(str(w).toLowerCase()))?.[1];

export const OF: Record<string, Of> = {
  'contact.open': ['person', 'who', 'open'], 'invoice.open': ['bill', 'who', 'open'], 'ticket.open': ['ticket', 'which', 'open'], 'whatsapp.open': ['person', 'who', 'open'], 'job.open': ['job', 'who', 'open'],
  'deal.urgent': ['card', 'who', (a) => (a.off && !no(a.off) ? 'not urgent any more' : 'marked urgent, in red')],
  'contact.change': ['person', 'who', 'changed'], 'contact.note': ['person', 'who', 'with that note on them now'], 'contact.tag': ['person', 'who', (a) => (a.off && !no(a.off) ? `without the tag "${str(a.tag)}" now` : `with the tag "${str(a.tag)}" now`)], 'message.send': ['person', 'who', 'got it'], 'message.give': ['talk', 'who', to('given to')],
  'portal.invite': ['person', 'who', 'got their way in'], 'course.let_in': ['person', 'who', 'let into the course'], 'event.sign_up': ['person', 'who', 'on the list'], 'invoice.make': ['person', 'who', 'got a new invoice'], 'estimate.make': ['person', 'who', 'have a new estimate'], 'paper.make': ['person', 'who', 'have a paper to sign'], 'giftcard.sell': ['person', 'who', 'got a gift card'],
  'whatsapp.write': ['person', 'who', 'got it on WhatsApp'], 'whatsapp.tag': ['person', 'who', 'tagged'], 'deal.add': ['person', 'who', 'on the board now'], 'request.make': ['person', 'who', 'have a request'], 'request.job': ['person', 'who', 'have a job now'], 'calendar.book': ['person', 'who', 'on the calendar'], 'job.make': ['person', 'who', 'have a new job'],
  'calendar.move': ['meeting', 'who', (a) => (a.when ? 'at their new time now' : `with ${str(a.with)} now`)], 'calendar.cancel': ['meeting', 'who', 'cancelled'],
  'invoice.change': ['bill', 'who', 'changed'], 'invoice.send': ['bill', 'who', 'sent'], 'invoice.paid': ['bill', 'who', 'paid'], 'invoice.extras': ['bill', 'who', 'changed'], 'invoice.remind': ['bill', 'who', 'reminded'],
  'estimate.send': ['estimate', 'who', 'sent'], 'estimate.change': ['estimate', 'who', 'changed'], 'estimate.yes': ['estimate', 'who', (a) => (no(a.answer) ? 'turned down' : 'accepted')], 'estimate.invoice': ['estimate', 'who', 'turned into invoices'], 'paper.sign': ['paper', 'who', (a) => (a.signed && !no(a.signed) ? 'signed' : 'sent to be signed')],
  'job.plan': ['job', 'who', 'on the schedule now'], 'job.move': ['visit', 'who', (a, c, rows) => { if (a.when) return 'at their new time now'; const at = c.store().visits.filter((v) => rows.some((r) => r.id === v.id)), twice = at.filter((v) => at.some((x) => x.id !== v.id && x.start < v.end && v.start < x.end)).length; return `with ${str(a.with)} now${twice ? `, ${twice} of them at the same time as another one` : ''}`; }], 'job.status': ['visit', 'who', (a) => str(a.is)], 'job.done': [dated, 'who', 'done, ready to bill'], 'job.invoice': ['job', 'who', 'billed'], 'job.add': ['job', 'who', (a) => `with ${str(a.what)} on them now`], 'job.note': ['job', 'who', 'with that note now'], 'job.cancel': [dated, 'who', 'cancelled'],
  // to dos, projects, tickets, reviews, posts, pages and the like take one, some or all by themselves (lane 11: assistant/which.ts, rows.ts)
  'office.switch': ['office', 'which', (a) => (no(a.on) ? 'off' : 'on')], 'coupon.switch': ['coupon', 'which', (a) => (no(a.on) ? 'off' : 'on')], 'calendar.deposit': ['calendar', 'which', 'changed'], 'calendar.kind': ['calendar', 'which', 'changed'],
  'price.change': ['price', 'what', (a) => (a.price ? (/%|percent|more|less|off|double|half|up|down/i.test(str(a.price)) ? `${str(a.price)} now` : `$${str(a.price).replace(/^\$/, '')} now`) : 'changed')], 'list.put': ['line', 'which', 'changed'], 'list.take': ['line', 'which', 'gone'],
};
/** The board does one, some and all by itself (modules/opportunities/more.commands.ts): it only hears which ones. */
const BOARD = new Set(['deal.move', 'deal.change', 'deal.won', 'deal.lost', 'deal.again', 'deal.give', 'deal.copy', 'deal.delete']), CARD: Of = ['card', 'which', 'changed'];
export const doesAll = (c: Command) => c.all || BOARD.has(c.name);
/** What a command works on: out of the command itself, else out of the list above. */
export function ofWhat(c: Command, a: Args): { thing: string; by: string; now: Now } | undefined {
  const x = OF[c.name] ?? (BOARD.has(c.name) ? CARD : undefined), t = c.of ?? x?.[0], thing = typeof t === 'function' ? t(a) : t, by = c.by ?? x?.[1] ?? Object.keys(c.needs ?? {}).map((k) => k.replace('?', '')).find((k) => k === 'who' || k === 'what' || k === 'which'); if (!thing || !by) return undefined;
  return { thing, by, now: (c.now as Now | undefined) ?? x?.[2] ?? 'changed' };
}
