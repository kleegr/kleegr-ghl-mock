/**
 * What each command works on (lane 9): the thing, which need says which one, and what's true afterwards. That's all it takes: from here on "all", "these two",
 * "the late ones", "everybody from Monsey" and "all but Weiss" work with it (many.ts). A command can say it itself too: `of`, `by`, `now` (assistant/types.ts).
 */
import type { Args, Command, Ctx } from '@/assistant/types';
import type { Row } from './types';

type Now = string | ((a: Args, c: Ctx, rows: Row[]) => string);
const step = (c: Ctx, id: string) => c.store().pipelines.flatMap((p) => p.stages).find((x) => x.id === id)?.name ?? '';
const one = (l: string[]) => (new Set(l).size === 1 ? l[0] : ''), str = (v: unknown) => String(v ?? '').trim(), no = (v: unknown) => /^(no|off|false|0|stop)/i.test(str(v));
const where: Now = (_, c, rows) => { const s = c.store(), l = rows.map((r) => step(c, s.opportunities.find((o) => o.id === r.id)?.stageId ?? '')), x = one(l); return x ? `${rows.length === 1 ? 'stands' : 'stand'} in "${x}" now` : `moved: ${[...new Set(l)].map((n) => `${l.filter((y) => y === n).length} to "${n}"`).join(', ')}`; };
const to = (word: string): Now => (a) => `${word}${str(a.to) ? ` ${str(a.to)}` : ''}`;
type Of = [thing: string | ((a: Args) => string | undefined), by: string, now: Now];

/** In record.delete and its like he says what it is. */
export const KINDS: [RegExp, string][] = [[/gift/, 'gift'], [/ready answer|snippet/, 'answer'], [/own list|^lists?$/, 'list'], [/line|row|entr/, 'line'], [/custom|contact|client|person|people|patient|tenant|guest|student|member|everybody|everyone/, 'person'], [/pipeline|board/, 'board'], [/step|stage|column/, 'step'], [/deal|card|opportunit|order|lead/, 'card'], [/estimate|quote|offer|proposal|bid/, 'estimate'], [/invoice|bill/, 'bill'], [/paper|contract|agreement|document/, 'paper'], [/appoint|meeting|booking/, 'meeting'], [/calendars?$/, 'calendar'], [/visit|stop/, 'visit'], [/ticket|complaint/, 'ticket'], [/task|to.?do/, 'task'], [/project/, 'project'], [/rule|autom|workflow/, 'rule'], [/tag|label/, 'tag'], [/price|service|product|item/, 'price'], [/coupon|code|discount/, 'coupon'], [/conversation|chat|message|text|whatsapp/, 'talk'], [/form|survey/, 'form'], [/page|site|funnel/, 'page'], [/campaign|newsletter|blast/, 'campaign'], [/\bads?\b/, 'ad'], [/post/, 'post'], [/review/, 'review'], [/compan|business/, 'company'], [/agent|bot|assistant/, 'agent'], [/staff|worker|employee|user|team/, 'staff'], [/file|picture|photo/, 'file'], [/course/, 'course'], [/event/, 'event'], [/report/, 'report'], [/link/, 'link'], [/knowledge|fact/, 'fact'], [/\bdocs?\b|how.?to|procedure|sop/, 'doc'], [/job/, 'job'], [/calendar/, 'meeting']];
export const kindOf = (w: unknown) => KINDS.find(([r]) => r.test(str(w).toLowerCase()))?.[1];

export const OF: Record<string, Of> = {
  'deal.move': ['card', 'who', where], 'deal.won': ['card', 'who', 'won'], 'deal.lost': ['card', 'who', (a) => `lost${str(a.why) ? `, because: ${str(a.why)}` : ''}`], 'deal.urgent': ['card', 'who', (a) => (a.off && !no(a.off) ? 'not urgent any more' : 'marked urgent, in red')],
  'deal.change': ['card', 'who', (a, c, rows) => { const s = c.store(), o = rows.map((r) => s.opportunities.find((x) => x.id === r.id)!).filter(Boolean); return a.with ? `with ${s.users.find((u) => u.id === o[0]?.ownerId)?.name ?? str(a.with)} now` : a.amount ? `at ${one(o.map((x) => `$${x.monetaryValue.toLocaleString('en-US')}`)) || 'their new amounts'} now` : 'changed'; }],
  'contact.change': ['person', 'who', 'changed'], 'contact.note': ['person', 'who', 'with that note on them now'], 'contact.tag': ['person', 'who', (a) => `with the tag "${str(a.tag)}" now`], 'message.send': ['person', 'who', 'got it'], 'message.give': ['person', 'who', to('given to')], 'review.ask': ['person', 'who', 'asked for a review'],
  'portal.invite': ['person', 'who', 'got their way in'], 'course.let_in': ['person', 'who', 'let into the course'], 'event.sign_up': ['person', 'who', 'on the list'], 'invoice.make': ['person', 'who', 'got a new invoice'], 'estimate.make': ['person', 'who', 'have a new estimate'], 'paper.make': ['person', 'who', 'have a paper to sign'], 'giftcard.sell': ['person', 'who', 'got a gift card'],
  'whatsapp.write': ['person', 'who', 'got it on WhatsApp'], 'whatsapp.tag': ['person', 'who', 'tagged'], 'deal.add': ['person', 'who', 'on the board now'], 'request.make': ['person', 'who', 'have a request'], 'request.job': ['person', 'who', 'have a job now'], 'calendar.book': ['person', 'who', 'on the calendar'], 'job.make': ['person', 'who', 'have a new job'],
  'calendar.move': ['meeting', 'who', (a) => (a.when ? 'at their new time now' : `with ${str(a.with)} now`)], 'calendar.cancel': ['meeting', 'who', 'cancelled'],
  'invoice.change': ['bill', 'who', 'changed'], 'invoice.send': ['bill', 'who', 'sent'], 'invoice.paid': ['bill', 'who', 'paid'], 'invoice.extras': ['bill', 'who', 'changed'], 'invoice.remind': ['bill', 'who', 'reminded'],
  'estimate.send': ['estimate', 'who', 'sent'], 'estimate.change': ['estimate', 'who', 'changed'], 'estimate.yes': ['estimate', 'who', (a) => (no(a.answer) ? 'turned down' : 'accepted')], 'estimate.invoice': ['estimate', 'who', 'turned into invoices'], 'paper.sign': ['paper', 'who', (a) => (a.signed && !no(a.signed) ? 'signed' : 'sent to be signed')],
  'job.plan': ['job', 'who', 'on the schedule now'], 'job.move': ['visit', 'who', (a) => (a.when ? 'at their new time now' : `with ${str(a.with)} now`)], 'job.status': ['visit', 'who', (a) => str(a.is)], 'job.done': ['job', 'who', 'done, ready to bill'], 'job.invoice': ['job', 'who', 'billed'], 'job.add': ['job', 'who', (a) => `with ${str(a.what)} on them now`], 'job.note': ['job', 'who', 'with that note now'], 'job.cancel': ['job', 'who', 'cancelled'],
  'task.done': ['task', 'what', 'done'], 'task.move': ['task', 'what', (a) => `in "${str(a.to)}" now`], 'task.say': ['task', 'what', 'with that note now'], 'task.repeat': ['task', 'what', (a) => (/stop|never|no/i.test(str(a.often)) ? 'not coming back any more' : `coming back ${str(a.often)}`)],
  'task.change': ['task', 'what', (a, c, rows) => { const s = c.store(), t = rows.map((r) => s.tasks.find((x) => x.id === r.id)!).filter(Boolean); return a.who ? `with ${s.users.find((u) => u.id === t[0]?.assigneeId)?.name ?? str(a.who)} now` : a.when ? `on ${one(t.map((x) => new Date(x.dueDate).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' }))) || 'their new days'} now` : 'changed'; }],
  'ticket.move': ['ticket', 'which', (a) => `in "${str(a.to)}" now`], 'ticket.give': ['ticket', 'which', to('given to')], 'ticket.answer': ['ticket', 'which', 'answered'],
  'automation.switch': ['rule', 'name', (a) => (no(a.on) ? 'off' : 'on')], 'office.switch': ['office', 'which', (a) => (no(a.on) ? 'off' : 'on')], 'coupon.switch': ['coupon', 'which', (a) => (no(a.on) ? 'off' : 'on')], 'calendar.deposit': ['calendar', 'which', 'changed'], 'calendar.kind': ['calendar', 'which', 'changed'],
  'price.change': ['price', 'what', 'changed'], 'review.answer': ['review', 'who', 'answered'], 'list.put': ['line', 'which', 'changed'], 'list.take': ['line', 'which', 'gone'],
};
/** What a command works on: out of the command itself, else out of the list above. */
export function ofWhat(c: Command, a: Args): { thing: string; by: string; now: Now } | undefined {
  const x = OF[c.name], t = c.of ?? x?.[0], thing = typeof t === 'function' ? t(a) : t, by = c.by ?? x?.[1] ?? Object.keys(c.needs ?? {}).map((k) => k.replace('?', '')).find((k) => k === 'who' || k === 'what' || k === 'which'); if (!thing || !by) return undefined;
  return { thing, by, now: (c.now as Now | undefined) ?? x?.[2] ?? 'changed' };
}
