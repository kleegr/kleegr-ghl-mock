/**
 * An order the way an owner says it, sloppy and half ("ok move me all the cards to one", "the late ones, close them"), becomes the command that does it, right here and at
 * once, without the brain: which thing, which ones, what with them, where to. Only when all of it is understood; anything else goes to the brain, as always. What it needs
 * to know stands in things/ (his words for each thing), which.ts (which ones) and step.ts (which step).
 */
import { toThem } from '@/parts/these';
import { dayOrder } from './day';
import { exact, looseOrder } from './loose';
import { saidOrder } from './said';
import { usualOrder } from './usual';
import { bare, fullName, look } from '@/assistant/people';
import { readDay } from '@/assistant/time';
import { num } from '@/assistant/num';
import type { Args, Ctx } from '@/assistant/types';
import { stepsNow } from './things/board';
import { listMeant } from './things/made';
import { thing, things } from './things';
import type { Thing } from './types';
import { question } from '@/assistant/mean';
import { bald, choose, days, last, None, several } from './which';
import { stepMeant } from './step';
import { early, more } from './plain';
import { vague } from './ideas';
import { rowOrder } from './rows.press';
import { throughSaid } from './through';
import { callsHimself } from '@/people/himself';
import { asksLoss, loses } from '@/modules/ai/loses';
import { stayed } from '@/modules/opportunities/more.commands';

export interface Order { name: string; args: Args }
/** Where he stands: the page (or the piece) in front of him says what "all of them" means. */
export interface Here { path: string }

const HEAD = /^(?:(?:ok(?:ay)?|so|and|now|then|also|please|pls|hey|listen|look|well|yes|yeah|no+|nah|alright|all right|um+|uh+|hm+|like|just|actually|kindly|quickly|quick|maybe|sorry|wait|nu|great|good|nice|perfect|kleegr|claude|first|next|after that|go ahead(?: and)?|(?:can|could|would|will) (?:you|we|u)(?: please| just| also)?|(?:i|we)(?:'d| would)? (?:want|need|like|would like)(?: you)? to|i want|you (?:should|can|could|need to|have to|got to|gotta)|let'?s|lets|let me|try to|make sure (?:to|you)|for me)[\s,.!]+)+/i;
const TAIL = /[\s,.!?]+(?:please|pls|now|right now|right away|for me|for us|ok(?:ay)?|thanks|thank you|already|if you can|if possible|will you|would you|can you|could you|quick(?:ly)?|fast|at once|all at once|in one shot|in one go|immediately|again|will ya|yeah|alright|on the screen|for a second|real quick)$/i;
const plain = (s: string) => { let w = s.replace(/[\u2018\u2019`]/g, "'").replace(/[\u201c\u201d"]/g, '').replace(/\s+/g, ' ').trim().replace(/[.!?,\s]+$/, ''); for (let i = 0; i < 4; i++) { const x = w.replace(HEAD, '').replace(TAIL, '').replace(/[.!?,\s]+$/, ''); if (x === w) break; w = x; } return w; };
const DAYISH = /\b(today|tonight|tomorrow|sunday|monday|tuesday|wednesday|thursday|friday|next week|this week|next month|(?:january|february|march|april|may|june|july|august|september|october|november|december)\b|the \d{1,2}(?:st|nd|rd|th)|\d{1,2}\/\d{1,2}|in (?:a|\w+) (?:days?|weeks?))\b/i, HOURISH = /\b(\d{1,2}(?::\d\d)? ?(?:am|pm|o'?clock)|\d{1,2}:\d\d|noon|(?:at|to) (?:\d{1,2}|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve)|morning|afternoon|evening)\b/i;

/** Which things his noun can be, the one in front of him first. */
const PAGE: [RegExp, string][] = [[/^\/opportunities\?tab=pipelines/, 'board'], [/^\/opportunities/, 'card'], [/^\/calendars/, 'meeting'], [/^\/contacts\?tab=companies/, 'company'], [/^\/contacts/, 'person'], [/^\/payments\?tab=estimates/, 'estimate'], [/^\/payments\?tab=(products|prices)/, 'price'], [/^\/payments\?tab=coupons/, 'coupon'], [/^\/payments\?tab=documents/, 'paper'], [/^\/payments/, 'bill'], [/^\/(productivity|tasks)/, 'task'], [/^\/tickets/, 'ticket'], [/^\/automations/, 'rule'], [/^\/field\?tab=schedule/, 'visit'], [/^\/field/, 'job'], [/^\/(conversations|whatsapp)/, 'talk'], [/^\/reputation/, 'review'], [/^\/lists\//, 'line'], [/^\/sites\?tab=forms/, 'form'], [/^\/sites/, 'page'], [/^\/marketing/, 'campaign'], [/^\/ai/, 'agent'], [/^\/media/, 'file'], [/^\/settings\/staff/, 'staff']];
export const onPage = (path: string): Thing | undefined => { const k = PAGE.find(([r]) => r.test(path))?.[1]; return k ? thing(k) : undefined; };
const RANK = ['gift', 'answer', 'estimate', 'paper', 'bill', 'ticket', 'task', 'card', 'meeting', 'person', 'price', 'rule', 'coupon', 'review', 'tag', 'talk', 'calendar', 'project', 'visit', 'job', 'campaign', 'form', 'page', 'ad', 'post', 'company', 'staff', 'agent', 'office', 'step', 'board', 'file', 'doc', 'course', 'event', 'report', 'link', 'fact', 'list', 'line'];
/** The thing in his words, or the one he has in front of him, or the one that was meant last. */
export function noun(words: string, c: Ctx, here: Here, ok: (t: Thing) => boolean = () => true): { t: Thing; said: boolean } | undefined {
  // "all the jobs tomorrow": what stands on a day that comes is a visit, not a card on the board
  const o = named(words, c, here, ok), d = o?.said && o.t.key === 'card' ? days(words.toLowerCase()) : undefined; if (d && d.to > Date.now()) { const s = c.store(), v = [thing('visit')!, thing('meeting')!].find((t) => ok(t) && (t.key === 'visit' ? s.visits : s.appointments).some((x) => +new Date(t.when!(x, c)!) >= d.from && +new Date(t.when!(x, c)!) < d.to)); if (v) return { t: v, said: true }; }
  return o;
}
function named(words: string, c: Ctx, here: Here, ok: (t: Thing) => boolean): { t: Thing; said: boolean } | undefined {
  const front = onPage(here.path), card = thing('card')!; let w = words.toLowerCase();
  // "everything in New call": that's a step of the board, and "call" in it isn't a call
  const st = stepsNow(c).find((x) => x.name.length > 3 && w.includes(x.name.toLowerCase())); if (st) { if (ok(card)) return { t: card, said: true }; w = w.replace(st.name.toLowerCase(), ' '); }
  // "everybody on Monday" in the calendar are the visits, not the customers
  if (front?.who && front.key !== 'person' && ok(front)) w = w.replace(/\b(every(body|one)|people|names?)\b/g, ' ');
  const hit = things.filter((t) => ok(t) && t.says.test(w)), his = (c.store().parts ? [thing('card')!, thing('person')!].filter((t) => ok(t) && typeof t.many === 'function' && new RegExp(`\\b${t.many(c).replace(/s$/, '')}s?\\b`).test(w)) : []);
  // "jobs from Monsey": the noun is the first one he says, not the word that tells which
  const at = (t: Thing) => w.search(t.says), all = [...new Set([...his, ...hit])]; if (all.length) { if (front && all.includes(front)) return { t: front, said: true }; if (his.length) return { t: his[0], said: true }; const first = Math.min(...all.map(at)); return { t: all.filter((t) => at(t) === first).sort((a, b) => RANK.indexOf(a.key) - RANK.indexOf(b.key))[0], said: true }; }
  if (/^(them|those|these|it|that|this|that one|this one|both|all of (them|those|these)|them all|him|her|the same( ones?)?)$/.test(w.trim()) && last.key && thing(last.key) && ok(thing(last.key)!) && !(front && front.key !== last.key && ok(front) && thing(last.key)!.page.split('?')[0] !== here.path.split('?')[0])) return { t: thing(last.key)!, said: false };      // he went to another page since: then the ones in front of him
  return front && ok(front) ? { t: front, said: false } : undefined;
}
let stands = '';
/** Are there such ones? Then it's understood. */
export function fits(t: Thing, sel: string, c: Ctx): boolean {
  if (!sel.trim()) return false; if (/^(it|that|this|that one|this one|him|her)$/i.test(sel.trim())) return last.key === t.key && last.ids[t.key]?.length === 1; try { if (several(t, sel, c)) return choose(t, sel, c).rows.length > 0; } catch (e) { return e instanceof None && (t.says.test(sel) || onPage(stands)?.key === t.key); }      // understood, only that there's none: then that's said
  const w = sel.replace(/^(the|my|our|that|this)\s+/i, '').replace(new RegExp(`\\b(?:${t.says.source})\\b`, 'gi'), ' ').replace(/'s\b/g, '').replace(/\b(for|of|from|with|by|the|one|about)\b/gi, ' ').replace(/\s+/g, ' ').trim(); if (!w) return last.ids[t.key]?.length === 1; const s = c.store();
  if (t.rows(c).some((r) => t.title(r, c).toLowerCase().includes(w.toLowerCase()) || bald(t.title(r, c)).includes(bald(w)))) return true; const p = look(bare(w), s.contacts); return !!p.hit && (t.key === 'person' ? p.sure : t.rows(c).some((r) => t.who?.(r, c) === p.hit!.id));
}
/** The words that say which, the way the command wants them: "them" and "all" stay, a name loses the noun beside it. */
export const who = (t: Thing, sel: string, c: Ctx) => { const w = sel.trim(); if (/^(it|him|her|that|this|that one|this one|them|those|these|both)$/i.test(w)) return w; if (several(t, w, c)) return w; const p = w.replace(/^(the|my|our)\s+/i, '').replace(new RegExp(`\\b(?:${t.says.source})\\b`, 'gi'), ' ').replace(/'s\b/g, '').replace(/\b(for|of|from|with|by|about|called|named)\b/gi, ' ').replace(/\s+/g, ' ').trim().replace(/^to /i, ''); return p || w; };
export const person = (w: string, c: Ctx) => { const n = bare(w.replace(/^(?:over )?to /i, '')).toLowerCase(), u = c.store().users.find((x) => x.name.toLowerCase() === n || x.name.toLowerCase().split(' ')[0] === n); return u ?? (/^(me|myself)$/i.test(n) ? c.store().users.find((x) => x.isCurrentUser) : undefined); };

const COLUMN: [RegExp, string][] = [[/\bback ?log|later\b/i, 'Backlog'], [/\bto.?do\b|\bnot started\b/i, 'To Do'], [/\bin progress|started|doing|working\b/i, 'In Progress'], [/\bin review|review|check\b/i, 'In Review'], [/\bdone|finished|complete\b/i, 'Done']];
const PLACE: [RegExp, string][] = [[/\bin progress|working\b/i, 'In Progress'], [/\bhold|waiting\b/i, 'On Hold'], [/\bresolved|solved|done|closed|settled|finished\b/i, 'Resolved'], [/\barchive/i, 'Archived'], [/\bopen\b/i, 'Open']];

/** Somewhere else: another step, day, person, column. */
export function go(sel: string, to: string, c: Ctx, here: Here): Order | undefined {
  const n = noun(sel, c, here), s = c.store(); let w = to.replace(/^(?:the )?(?:step|stage|column|status|list) (?:called |named )?/i, '').trim(), withh = '', about = ''; if (!w) return undefined;
  // "to the next stage", "back a step": one further on the board, or one back
  if (/^(?:the |a |one )?(?:next|following)(?: (?:step|stage|column|one))?$|^(?:one|a) (?:step|stage) (?:further|forward|ahead|on)$/i.test(w)) w = 'next'; else if (/^(?:the )?(?:previous|step before|stage before|one before)(?: (?:step|stage|column|one))?$|^(?:one|a) (?:step|stage) back$/i.test(w)) w = 'back'; if (w === 'next' || w === 'back') { const k = thing('card')!; return fits(k, sel, c) ? { name: 'deal.move', args: { who: who(k, sel, c), step: w } } : undefined; }
  // "Sunday with Pedro", "tomorrow at 2 for the attic": the day, who goes and what for are three things
  if (readDay(w) || HOURISH.test(w)) { const a = w.match(/^(.+?)\s+for\s+(?!\w+ (?:hours?|minutes?|days?|weeks?)\b)(.+)$/i); if (a && (readDay(a[1]) || HOURISH.test(a[1]))) { w = a[1]; about = a[2]; } const b = w.match(/^(.+?)\s+with\s+(\w+)$/i); if (b && person(b[2], c)) { w = b[1]; withh = person(b[2], c)!.name; } }
  const u = person(w, c), day = DAYISH.test(w) || HOURISH.test(w) || readDay(w) !== undefined;
  // the cards on the board, also when he says no noun at all: only a board has steps
  const card = thing('card')!, step = !u && (!/\s(?:to|into)\s/i.test(w) || stepsNow(c).some((x) => x.name.toLowerCase() === w.toLowerCase())) && stepMeant(stepsNow(c), w), stepSure = step && (!day || step.name.toLowerCase() === w.toLowerCase());
  for (const t of [n?.t, n?.said ? undefined : card].filter((x): x is Thing => !!x)) {
    if (!fits(t, sel, c)) continue; const which = who(t, sel, c);
    if (t.key === 'card') { if (u && /\b(leads?|customers?|clients?|people|borrowers?|contacts?)\b/i.test(sel) && c.store().users.some((x) => new RegExp(`\\b${x.name.split(' ')[0]}(?:'s)?\\b`, 'i').test(sel))) return { name: 'contact.owner', args: { who: sel, to: u.name } }; if (u) return { name: 'deal.change', args: { who: which, with: u.name } }; if (stepSure) return { name: 'deal.move', args: { who: which, step: w } }; continue; }
    if (t.key === 'meeting') { if (u) return { name: 'calendar.move', args: { who: which, with: u.name } }; if (day && !about) return { name: 'calendar.move', args: { who: which, when: w, ...(withh ? { with: withh } : {}) } }; continue; }
    if (t.key === 'visit' || t.key === 'job') { if (u) return { name: 'job.move', args: { who: which, with: u.name } }; if (day && !about) return { name: 'job.move', args: { who: which, when: w, ...(withh ? { with: withh } : {}) } }; if (stepSure && !n?.said) return { name: 'deal.move', args: { who: which, step: w } }; continue; }
    if (t.key === 'task') { if (u) return { name: 'task.give', args: { which, to: u.name } }; const k = COLUMN.find(([r]) => r.test(w)); if (day) return { name: 'task.change', args: { which, when: w } }; if (k) return { name: 'task.move', args: { which, to: k[1] } }; continue; }
    if (t.key === 'ticket') { if (u) return { name: 'ticket.give', args: { which, to: u.name } }; const k = PLACE.find(([r]) => r.test(w)); if (k) return { name: 'ticket.move', args: { which, to: k[1] } }; continue; }
    if (t.key === 'talk') { if (u) return { name: 'message.give', args: { who: which, to: u.name } }; continue; }
    if (t.key === 'person') { if (u) return { name: 'contact.owner', args: { who: which, to: u.name } }; if (stepSure && fits(card, sel, c)) return { name: 'deal.move', args: { who: who(card, sel, c), step: w } }; continue; }
    if (t.key === 'bill' && day) return { name: 'invoice.change', args: { who: which, due: w } };
  }
  // "move Klein to Thursday": what he has ahead goes there, a visit or an appointment, whatever comes first
  const p = !n?.said && day && !u && !stepSure && !about ? look(bare(sel), s.contacts) : undefined; if (p?.hit && p.sure) { const id = p.hit.id, ahead = (l: { at: string }[]) => Math.min(...l.map((x) => +new Date(x.at)).filter((x) => x > Date.now())), v = ahead(s.visits.filter((x) => x.status === 'pending' && s.jobs.find((j) => j.id === x.jobId)?.contactId === id).map((x) => ({ at: x.start }))), a = ahead(s.appointments.filter((x) => x.contactId === id && x.status !== 'cancelled').map((x) => ({ at: x.startTime }))); if (v < Infinity || a < Infinity) return { name: v < a ? 'job.move' : 'calendar.move', args: { who: fullName(p.hit), when: w, ...(withh ? { with: withh } : {}) } }; }
  return undefined;
}
/** "Won", "done", "paid", "urgent": what's true about them from now on. */
export function is(sel: string, state: string, c: Ctx, here: Here): Order | undefined {
  const w = state.toLowerCase().trim(), n = noun(sel, c, here), t = n?.t, card = thing('card')!, at = (x: Thing | undefined): x is Thing => !!x && fits(x, sel, c), W = (x: Thing) => who(x, sel, c);
  if (/^(not |no longer )?(urgent|important|a rush)( any ?more)?$/.test(w)) { const off = /^(not|no longer)/.test(w) || /any ?more/.test(w); if (t?.key === 'task' && at(t)) return { name: 'record.change', args: { what: 'task', who: W(t), field: 'priority', to: off ? 'medium' : 'urgent' } }; if (t?.key === 'ticket' && at(t)) return { name: 'record.change', args: { what: 'ticket', who: W(t), field: 'priority', to: off ? 'medium' : 'urgent' } }; return at(card) ? { name: 'deal.urgent', args: { who: W(card), ...(off ? { off: 'yes' } : {}) } } : undefined; }
  if (/^(won|sold|a yes|signed)$/.test(w)) return at(card) ? { name: 'deal.won', args: { who: W(card) } } : undefined;
  const lost = w.match(/^(?:lost|dead|a no|gone)(?:[, ]+(?:because|since|cause)(?: of)?\s+(.+))?$/); if (lost) return at(card) ? { name: 'deal.lost', args: { who: W(card), ...(lost[1] ? { why: lost[1] } : {}) } } : undefined;
  if (/^(paid|payed)( (?:by |in )?(cash|check|card|bank|zelle))?$/.test(w)) { const b = thing('bill')!; return at(b) ? { name: 'invoice.paid', args: { who: W(b), ...(w.match(/cash|check|card|bank|zelle/) ? { how: w.match(/cash|check|card|bank|zelle/)![0] } : {}) } } : undefined; }
  if (/^(done|finished|complete[d]?|closed|solved|resolved|settled|over|off my list)$/.test(w)) {
    if (t?.key === 'ticket' && at(t)) return { name: 'ticket.move', args: { which: W(t), to: 'Resolved' } }; if (t?.key === 'job' && n!.said && at(t)) return { name: 'job.done', args: { who: W(t) } };
    if (t?.key === 'card' && at(t) && /closed/.test(w)) return { name: 'deal.won', args: { who: W(t) } }; const k = thing('task')!; if ((t?.key === 'task' || !n?.said) && at(k)) return { name: 'task.done', args: { which: W(k) } }; return undefined;
  }
  if (/^(on|off|live|published|paused|a draft)$/.test(w)) return flip(sel, /^(on|live|published)$/.test(w), c, here);
  if (/^(read|unread|starred)$/.test(w)) { const k = thing('talk')!; return fits(k, sel, c) || /^(it|them|all|everything|the inbox)$/i.test(sel) ? { name: 'record.change', args: { what: 'conversation', who: /^(it|them|everything|the inbox|all)$/i.test(sel) ? 'all' : W(k), field: w === 'starred' ? 'star' : 'read', to: w === 'unread' ? 'no' : 'yes' } } : undefined; }
  if (/^(high|low|medium)( priority)?$/.test(w) && (t?.key === 'task' || t?.key === 'ticket') && at(t)) return { name: 'record.change', args: { what: t.key, who: W(t), field: 'priority', to: w.split(' ')[0] } };
  return undefined;
}
export function flip(sel: string, on: boolean, c: Ctx, here: Here): Order | undefined {
  const n = noun(sel, c, here, (t) => ['rule', 'office', 'coupon', 'calendar', 'ad', 'page'].includes(t.key)), t = n?.t; if (!t || !fits(t, sel, c)) return undefined; const w = who(t, sel, c), v = on ? 'yes' : 'no';
  if (t.key === 'rule') return { name: 'automation.switch', args: { name: w, on: v } }; if (t.key === 'office') return { name: 'office.switch', args: { which: w, on: v } }; if (t.key === 'coupon') return { name: 'coupon.switch', args: { which: w, on: v } }; return { name: 'record.change', args: { what: t.key, who: w, field: 'on', to: on ? 'on' : 'off' } };
}
/** Gone. A menu entry ("take out the reviews") isn't a thing: that's for the brain and part.remove. */
function away(sel: string, c: Ctx, here: Here): Order | undefined {
  const s = c.store(), st = sel.match(/^(?:the )?(?:step|stage|column) (?:called |named )?(.+)$/i) ?? sel.match(/^(?:the )?(.+?) (?:step|stage|column)$/i); if (st) { const x = stepMeant(stepsNow(c), st[1]); return x ? { name: 'board.step', args: { do: 'remove', step: x.name } } : undefined; }
  if (/^(?:the |my |our |all )*(every(?:body|one)|people|customers?|clients?|contacts?)\b/i.test(sel) && onPage(here.path)?.key === 'card') { const p = thing('person')!; return fits(p, sel, c) ? { name: 'record.delete', args: { what: 'customer', who: who(p, sel, c) } } : undefined; }      // the cards aren't people
  const n = noun(sel, c, here), bare_ = bald(sel.replace(/^(?:the|my|our) /i, '')), there = n && !['line', 'list'].includes(n.t.key) && bare_.includes(' ') && n.t.rows(c).some((r) => bald(n.t.title(r, c)) === bare_), own = there ? undefined : listMeant(sel, s); if (own && !(n?.said && n.t.key !== 'line' && n.t.key !== 'list' && !new RegExp(own.many, 'i').test(sel))) { if (/^(?:the |my )?(?:whole |entire )?list\b|\blist$/i.test(sel)) return { name: 'record.delete', args: { what: 'list', who: own.many } }; const w = sel.replace(new RegExp(`\\b(?:${own.many}|${own.one})\\b`, 'i'), ' ').trim(); return { name: 'list.take', args: { list: own.many, which: /^(the|all|all the|every)?$/i.test(w) ? 'all' : w } }; }
  if (!n) { const p = look(bare(sel), s.contacts); return p.hit && p.sure && s.contacts.some((x) => fullName(x).toLowerCase() === sel.toLowerCase()) ? { name: 'record.delete', args: { what: 'customer', who: sel } } : undefined; }
  if (n.said && /^(?:the |my |our )?[\w ]{3,18}$/i.test(sel) && !several(n.t, sel, c) && !fits(n.t, sel, c)) return undefined; if (n.said && /^(?:the|my|our|those|these)?\s*\w+s$/i.test(sel) && !/\b(all|every)/i.test(sel) && !/^(those|these)/i.test(sel) && n.t.key !== onPage(here.path)?.key) return undefined;
  if (n.t.key === 'line' && (!/^\/lists\//.test(here.path) || several(n.t, sel, c) || /\ball\b/i.test(sel))) return undefined; /* one line of the list he looks at, never one of another list */
  if (!fits(n.t, sel, c)) return undefined; if (n.t.key === 'meeting') return { name: 'calendar.cancel', args: { who: who(n.t, sel, c) } }; return { name: 'record.delete', args: { what: n.t.key === 'person' ? 'customer' : n.t.key, who: who(n.t, sel, c) } };
}
const MONEYED = /^(?:up |down )?(?:(?:by|to|at)\s+)?(\$?\s?[\d,.]+\s?(?:k|thousand|hundred|percent|%|dollars|bucks)?(?:\s+(?:more|less|off|higher|lower|cheaper))?|(?:a |an )?(?:half|double|twice|[a-z]+(?:[ -][a-z]+){0,3} (?:percent|dollars|bucks|thousand|hundred))(?:\s+(?:more|less|off|higher|lower|cheaper))?|double|half|in half|free)$/i;
/** An amount: "to 40 thousand", "10% more". `up`: he said raise or lower. */
export function costs(sel: string, said: string, c: Ctx, here: Here, up?: boolean): Order | undefined {
  const m = said.trim().match(MONEYED); if (!m) return undefined; const rel = /%|percent|more|less|off|higher|lower|cheaper|double|half|twice|free/i.test(m[1]), v = up === undefined || /\b(to|at)\b/i.test(said) ? m[1] : `${m[1]} ${up ? 'more' : 'less'}`; if (!rel && num(m[1]) === undefined) return undefined;
  const n = noun(sel, c, here, (t) => ['card', 'price', 'bill', 'estimate'].includes(t.key)), t = n && fits(n.t, sel, c) ? n.t : [thing('price')!, thing('card')!].find((x) => !n?.said && fits(x, sel, c)); if (!t) return undefined; const w = who(t, sel, c);
  return t.key === 'price' ? { name: 'price.change', args: { what: w, price: v } } : t.key === 'card' ? { name: 'deal.change', args: { who: w, amount: v } } : t.key === 'bill' && !/%|percent/i.test(v) ? { name: 'invoice.change', args: /\b(off|less|lower|cheaper)\b/i.test(v) ? { who: w, off: m[1] } : /\bmore\b/i.test(v) ? { who: w, more: 'yes', what: 'Extra', amount: m[1] } : { who: w, amount: v } } : undefined;
}
/** Every place in the sentence where it could be cut in two: "move everything in New call | to Signed". The last one first. */
export function* cuts(w: string, at: RegExp): Generator<[string, string]> { const all = [...w.matchAll(new RegExp(at.source, 'gi'))].reverse(); for (const m of all) if (m.index! > 0) yield [w.slice(0, m.index).trim(), w.slice(m.index! + m[0].length).trim()]; }

/** One order. What came out has to be whole: a verb left standing in the words that say which ones means half of it wasn't understood. */
function one(said: string, c: Ctx, here: Here): Order | undefined { for (const w of [...new Set([said, straight(said, c)])]) for (const f of [early, base, more]) { const o = f(w, c, here); if (o && whole(o)) return o; } return undefined; }
const DEEDS = 'move|put|make|change|turn|switch|delete|remove|give|send|open|take|mark|tag|label|add|create|write|text|tell|call|e-?mail|book|cancel|copy|rename|close|sort|sign|charge|bill|invoice|remind|ask|bring|push|let|pay';
const HALF = new RegExp(`(?:\\b(?:and|then|but|also)|[,.;])\\s+(?:then |also |please )?(?:${DEEDS})\\b|\\b(?:goes?|gets?|bill all|and|then)$`, 'i'), HEADED = new RegExp(`^(?:${DEEDS})\\s+(?:all|the|every\\w*|my|them|it)\\b`, 'i');
const WHICH = new Set(['who', 'which', 'step', 'to', 'name', 'with', 'when', 'tag', 'list']);
const whole = (o: Order) => !Object.entries(o.args).some(([k, v]) => typeof v === 'string' && WHICH.has(k) && (HALF.test(v) || ((k === 'who' || k === 'which') && (HEADED.test(v) || /\s(?:to|as|is|are)$/i.test(v)))));
/** Written in a hurry: "cancle all tommorow", "send invoce". Only words an order is made of, never one that stands in his Kleegr, and only when the sentence says nothing the way it stands. */
const KNOWN = 'cancel delete remove change tomorrow today yesterday everything everybody everyone customers customer contacts invoice invoices estimate estimates appointment appointments calendar message messages automation automations reviews tickets tasks signed opportunities finished percent thousand hundred dollars sunday monday tuesday wednesday thursday friday saturday please biggest smallest oldest newest urgent label rename archive answer reminder conversation conversations'.split(' '), KNOWN_ = new Set(KNOWN);
const slip = (a: string, b: string) => { if (a[0] !== b[0] || Math.abs(a.length - b.length) > 2) return 9; const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array<number>(b.length).fill(0)]); for (let j = 1; j <= b.length; j++) d[0][j] = j; for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++) { d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1); } return d[a.length][b.length]; };
function straight(w: string, c: Ctx): string {
  return w.replace(/(?<![\p{L}'])[a-z]{5,}(?![\p{L}'])/gu, (x) => { if (KNOWN_.has(x) || KNOWN_.has(`${x}s`) || KNOWN_.has(x.replace(/(?:ed|ing|s|er|d)$/, ''))) return x; const hit = KNOWN.map((k) => ({ k, n: slip(x, k) })).filter((y) => y.n <= (y.k.length > 7 ? 2 : 1)).sort((a, b) => a.n - b.n)[0]; if (!hit) return x; const s = c.store(), his = `${s.contacts.map(fullName).join(' ')} ${s.users.map((u) => u.name).join(' ')} ${s.opportunities.map((o) => o.name).join(' ')} ${s.products.map((p) => p.name).join(' ')} ${s.pipelines.flatMap((p) => p.stages.map((y) => y.name)).join(' ')} ${s.workflows.map((y) => y.name).join(' ')}`.toLowerCase(); return his.includes(x) ? x : hit.k; });
}
function base(w: string, c: Ctx, here: Here): Order | undefined {
  let m: RegExpMatchArray | null;
  // back
  if (/^(?:undo|undo (?:it|that|this|the last (?:one|thing))|(?:take|put|bring|move|get|send|change) (?:it|that|this|them|those|everything|everybody|everyone|all of (?:it|them)|the (?:cards?|last one|customers?|jobs?|people)|it all|them all)(?: all)? back(?: (?:where|the way|how|to (?:where|how)).*)?|never ?mind(?: that)?|(?:that was|that's|this is) (?:wrong|not right|a mistake)|not that,? back|i didn'?t mean that|i want (?:it|them) back)$/i.test(w)) return { name: 'take.back', args: {} };
  if ((m = w.match(/^undo (?:the last )?(\w+)(?: things| steps| times)?$/i)) && num(m[1])) return { name: 'take.back', args: { steps: num(m[1]) } }; if (/^(?:undo|take back|put back) (?:everything|all(?: of (?:it|that))?|it all)$/i.test(w)) return { name: 'take.back', args: { steps: 8 } };
  if (stayed.ids.length && /^(?:yes,? |and )*(?:those|them|these|that one|it|the lost(?: ones?)?|the rest|the others?)(?:,? (?:too|also|as well))$/i.test(w)) return { name: 'deal.move', args: { which: 'those too', step: stayed.step } };
  // everything he has goes with somebody else
  if ((m = w.match(/^(?:put|move|give|book|set)\s+(.+?)\s+(?:in\s+)?with\s+(\w+)$/i)) && person(m[2], c)) { const o = go(m[1], m[2], c, here); if (o) return o; }
  // "Katz back one", "Weiss one further"
  if ((m = w.match(/^(\p{L}[\p{L}' ]+?)\s+(?:(?:one|a) (?:step )?)?(back|further|forward|ahead|on)(?: (?:one|a) ?(?:step)?)?$/iu)) && !/^(?:move|put|bring|take|go|come|call|get|send|turn|give|text|open|write|start|we|i|you|show)\b/i.test(w) && fits(thing('card')!, m[1], c)) return { name: 'deal.move', args: { who: who(thing('card')!, m[1], c), step: /back/i.test(m[2]) ? 'back' : 'next' } };
  // somewhere else
  if ((m = w.match(/^(?:move|put|shift|bring|drag|push|send|take|throw|get|switch|slide|transfer|stick|set|pull|reschedule|change|place|drop|turn)\s+(?:me\s+|us\s+)?(.+)$/i))) {
    const rest = m[1].replace(/\s+(?:over|back|down|up|all|straight|right)\s+(?=(?:to|into|in|under|onto)\b)/i, ' '); { /* a step with an "in" in its own name: "all the cards to Put in and paid" isn't "the cards to Put, in and paid" */ const own = stepsNow(c).map((x) => x.name.toLowerCase()).find((x) => /\s/.test(x) && rest.toLowerCase().endsWith(` ${x}`)), cut = own ? rest.slice(0, -own.length).trim().replace(/\s+the$/i, '') : '', sel = cut.replace(/\s+(?:to|into|in|under|onto|on)$/i, ''); if (own && sel && sel !== cut) { const o = go(sel, rest.slice(-own.length), c, here); if (o) return o; } }
    for (const [sel, to] of cuts(rest, /\s+(?:to|into|in|under|onto|on|for)\s+/)) { const o = !/^(send|get|take|change|set|turn)/i.test(w) || /\s(?:to|into|under|onto|on)\s/i.test(rest) ? go(sel, to, c, here) : undefined; if (o) return o; }
    if ((m = rest.match(/^(.+?)\s+(?:one (?:step|stage) )?(further|forward|ahead|back|next|(?:one|a) (?:step|stage) (?:further|forward|back|ahead|on)|back (?:one|a) (?:step|stage))$/i)) && fits(thing('card')!, m[1], c)) return { name: 'deal.move', args: { who: who(thing('card')!, m[1], c), step: /back/i.test(m[2]) ? 'back' : 'next' } };
  }
  // to somebody
  if ((m = w.match(/^(?:give|assign|hand(?: over)?|pass)\s+(.+)$/i))) { for (const [sel, to] of cuts(m[1], /\s+(?:over )?to\s+/)) if (person(to, c)) { const o = go(sel, to, c, here); if (o) return o; } const x = m[1].match(/^(\w+)\s+(.+)$/); if (x && person(x[1], c)) { const o = go(x[2], x[1], c, here); if (o) return o; } }
  // on and off
  if ((m = w.match(/^(?:turn|switch|shut|put)\s+(on|off)\s+(.+)$/i)) || (m = w.match(/^(?:turn|switch|shut|put)\s+(.+?)\s+(?:back )?(on|off)(?: again)?$/i))) { const on = /^(on|off)$/i.test(m[1]) ? m[1] : m[2], o = flip(on === m[1] ? m[2] : m[1], /on/i.test(on), c, here); if (o) return o; }
  if ((m = w.match(/^(?:pause|stop|disable|deactivate|unpublish)\s+(.+)$/i))) { const o = flip(m[1], false, c, here); if (o) return o; } if ((m = w.match(/^(?:start|enable|activate|publish)\s+(.+)$/i))) { const o = flip(m[1], true, c, here); if (o) return o; }
  // what they are now
  if ((m = w.match(/^(?:mark|flag|set|make|put|count|call)\s+(.+)$/i))) for (const [sel, st] of cuts(m[1], /\s+(?:as|to be|to|down as|to)\s+|\s+(?=(?:urgent|important|won|lost|done|paid|read|unread|finished|complete|high|low|starred|solved|closed)\b)/)) { const o = is(sel, st, c, here); if (o) return o; }
  if ((m = w.match(/^(?:close|finish|complete|solve|check off|tick off|cross off|resolve|settle|wrap up)\s+(?:out\s+)?(.+)$/i))) { const o = is(m[1], 'done', c, here) ?? is(m[1], 'closed', c, here); if (o) return o; }
  if ((m = w.match(/^(.+?)\s+(?:is|are|got|was|were|has been|have been|all)\s+(won|lost|done|paid|finished|sold|signed|urgent|solved)(?: (?:already|now|by|in) ?(cash|check|card|bank|zelle)?)?$/i))) { const o = is(m[1], m[3] ? `${m[2]} ${m[3]}` : m[2], c, here); if (o) return o; }
  if ((m = w.match(/^(.+?)\s+(?:just |already |finally )?(paid|payed|signed)(?: (?:me|us|up|already|today|it|by|in|with))*(?: ?(cash|check|card|bank|zelle))?$/i)) && !/^(who|did|has|have|is|was|nobody|not|never|i|we)\b/i.test(w)) { const o = is(m[1], /paid|payed/i.test(m[2]) ? `paid${m[3] ? ` ${m[3]}` : ''}` : 'signed', c, here); if (o) return o; }
  if ((m = w.match(/^(?:we |i )?(won|lost)\s+(.+?)(?:,? (?:because|since) (?:of )?(.+))?$/i))) { const o = is(m[2], m[3] ? `${m[1].toLowerCase()} because ${m[3]}` : m[1], c, here); if (o) return o; }
  // gone
  if ((m = w.match(/^(?:delete|remove|erase|get rid of|throw (?:out|away)|take (?:out|away|off)|clear(?: out)?|trash|kill|cancel|wipe|scratch|dump|drop)\s+(?:me\s+)?(.+)$/i)) || (m = w.match(/^(?:take|throw|kick)\s+(.+?)\s+(?:out|away|off)$/i))) {
    const sel = m[1].replace(/\s+(?:from|off|out of) (?:the |my )?(?:board|list|calendar|system|screen|pipeline|menu)$/i, (x) => (/menu/i.test(x) ? x : '')); if (/\bmenu\b/i.test(sel)) return undefined;
    if (/^cancel/i.test(w)) { const t = noun(sel, c, here, (x) => ['meeting', 'job', 'visit'].includes(x.key))?.t ?? thing('meeting')!, all = thing('meeting')!; if (t.key !== 'meeting' && fits(t, sel, c)) return { name: 'job.cancel', args: { who: who(t, sel, c) } }; return fits(all, sel, c) || DAYISH.test(sel) ? { name: 'calendar.cancel', args: { who: who(all, sel, c) } } : undefined; }
    const o = away(sel, c, here); if (o) return o;
  }
  // tags
  if ((m = w.match(/^tag\s+(.+?)\s+(?:as|with|for)\s+(.+)$/i)) || (m = w.match(/^(?:put|add|stick)\s+(?:the |a )?(?:tag|label) (?:called )?(.+?)\s+(?:on|to)\s+(.+)$/i)?.reduce<string[]>((a, x, i) => { a[i === 1 ? 2 : i === 2 ? 1 : 0] = x; return a; }, []) as RegExpMatchArray | null ?? null)) { const p = thing('person')!, sel = m[1]; if (fits(p, sel, c)) return { name: 'contact.tag', args: { who: who(p, sel, c), tag: m[2].replace(/^the tag /i, '') } }; }
  if ((m = w.match(/^tag\s+(.+)$/i))) { const p = thing('person')!; for (const [sel, tag] of cuts(m[1], /\s+/)) if (fits(p, sel, c) && tag.split(' ').length < 4 && !/^(ones?|customers?|people)\b/i.test(tag)) return { name: 'contact.tag', args: { who: who(p, sel, c), tag } }; }
  // money
  if ((m = w.match(/^(raise|increase|up|bump(?: up)?|lower|reduce|drop|cut|bring down|take down)\s+(.+?)\s+((?:by |to )?[^ ].*)$/i))) for (const [sel, v] of cuts(`${m[2]} ${m[3]}`, /\s+(?=by\s|to\s|\$?\d)/)) { const o = costs(sel.replace(/^(?:the )?(?:price|amount) of /i, ''), v, c, here, !/^(lower|reduce|drop|cut|bring down|take down)/i.test(m[1])); if (o) return o; }
  if ((m = w.match(/^(?:change|make|set|put)\s+(?:the (?:price|amount) (?:of|for|on) )?(.+)$/i))) for (const [sel, v] of cuts(m[1], /\s+(?:to|at)\s+|\s+(?=(?:\$?\d[\d,.]*|[a-z]+) ?(?:%|percent|k\b|thousand|dollars|bucks)|\$\d|double\b|free\b|half\b)/)) { const o = costs(sel, v, c, here); if (o) return o; }
  // a new name
  if ((m = w.match(/^(?:rename|call)\s+(.+?)\s+(?:to|as|into|=)\s+(.+)$/i))) { const st = stepMeant(stepsNow(c), m[1].replace(/\b(the|step|stage|column|called)\b/gi, ' ')), n = noun(m[1], c, here); if (st && (st.name.toLowerCase() === m[1].toLowerCase().replace(/^the /, '') || ((!n?.said || n.t.key === 'step') && /step|stage|column/i.test(m[1])))) return { name: 'board.step', args: { do: 'rename', step: st.name, to: m[2] } }; if (n && n.said && fits(n.t, m[1], c)) return { name: 'record.change', args: { what: n.t.key, who: who(n.t, m[1], c), field: 'name', to: m[2] } }; }
  // once more
  if ((m = w.match(/^(?:copy|duplicate|clone|repeat)\s+(.+?)(?:\s+for\s+(.+))?$/i))) { const n = noun(m[1], c, here, (t) => !!t.copy); if (n && fits(n.t, m[1], c)) return { name: 'record.copy', args: { what: n.t.key === 'person' ? 'customer' : n.t.key, who: who(n.t, m[1], c), ...(m[2] ? { for: m[2] } : {}) } }; }
  // out to them
  if ((m = w.match(/^(?:remind|nudge|chase)\s+(.+?)(?:\s+(?:about|for|of) (?:the |their |his |her )?(?:money|bills?|invoices?|payments?|balance))?$/i)) && (/\b(owe|late|overdue|bill|invoice|money|paid|pay)\b/i.test(w) || onPage(here.path)?.key === 'bill')) { const b = thing('bill')!, sel = m[1]; if (/^(everybody|everyone|all(?: of them)?|them|the people|customers?)(?: (?:who|that) (?:still )?owes?.*)?$/i.test(sel)) return { name: 'invoice.remind', args: { sure: 'yes' } }; if (fits(b, sel, c)) return { name: 'invoice.remind', args: { who: who(b, sel, c), sure: 'yes' } }; }
  if ((m = w.match(/^send (?:out )?(.+)$/i))) { const him_ = m[1].match(/^(.{2,40}?) (?:the|his|her|their|a|an) (bill|invoice|estimate|price|quote)$/i); const one_ = him_ && look(bare(him_[1]), c.store().contacts); if (one_?.hit && one_.sure) return { name: /^(?:bill|invoice)$/i.test(him_![2]) ? 'invoice.send' : 'estimate.send', args: { who: fullName(one_.hit) } }; const n = noun(m[1], c, here, (t) => ['bill', 'estimate', 'paper'].includes(t.key)); if (n?.said) { const sel = /^(all|every)\b/i.test(m[1]) && !/draft|not sent/i.test(m[1]) ? 'all the drafts' : m[1]; if (fits(n.t, sel, c)) return { name: { bill: 'invoice.send', estimate: 'estimate.send', paper: 'paper.sign' }[n.t.key]!, args: { who: who(n.t, sel, c) } }; } }
  if ((m = w.match(/^ask\s+(.+?)\s+for (?:a |their )?reviews?$/i))) { const p = thing('person')!; if (fits(p, m[1], c)) return { name: 'review.ask', args: { who: who(p, m[1], c) } }; }
  // new ones
  if ((m = w.match(/^(?:add|make|give|create|put in|bring|show|i need|get)\s+(?:me\s+|us\s+)?(?:another\s+)?(\d{1,3}|[a-z]+(?:[ -][a-z]+)?)\s+(?:more\s+|new\s+|other\s+|fake\s+)*(\w+(?: \w+)?)(?:\s+(?:in|to|at|on|into)\s+(.+))?$/i)) && (num(m[1]) ?? 0) > 1 && !/^(show|bring)/i.test(w)) { const n = noun(m[2], c, here, (t) => ['person', 'card', 'task'].includes(t.key)); if (n?.said) return { name: 'record.make', args: { what: n.t.key === 'person' ? 'customers' : `${n.t.key}s`, how_many: num(m[1]), ...(n.t.key === 'card' && m[3] && stepMeant(stepsNow(c), m[3]) ? { step: m[3] } : {}), ...(n.t.key === 'person' && m[3] ? { town: m[3] } : {}) } }; }
  // so many of anything else, with a day when he says one: "add ten appointments next week", "make me five bills", "ten more reviews", and the lines of a list of his own
  if ((m = w.match(/^(?:(?:make up|add|make|give|create|put in|i need|get)\s+(?:me\s+|us\s+)?)?(?:another\s+)?(\d{1,3}|[a-z]+(?:-[a-z]+)?)\s+(?:more\s+|new\s+|other\s+|fake\s+)*(\w+(?: \w+){0,2}?)(?:\s+(?:for |on |in )?((?:next|this) \w+|today|tomorrow|(?:sun|mon|tues|wednes|thurs|fri)day))?$/i)) && (num(m[1]) ?? 0) > 1 && (/^(add|make|give|create|put|i need|get)/i.test(w) || /\bmore\b/i.test(w))) {
    const said = m[2].toLowerCase(), plain = (x: string) => x.toLowerCase().replace(/ies$/, 'y').replace(/s$/, ''), own = c.store().lists.find((l) => plain(l.many) === plain(said) || plain(l.one) === plain(said)), n = ['meeting', 'bill', 'estimate', 'ticket', 'review', 'company'].map((k) => thing(k)!).find((t) => t && new RegExp(`^(?:${t.says.source})$`).test(said));
    if (n && !(n.key === 'meeting' && /call|calendar|day|stop/.test(said))) return { name: 'record.make', args: { what: typeof n.many === 'string' ? n.many : n.key, how_many: num(m[1]), ...(m[3] ? { when: m[3] } : {}) } }; if (own && !n && !m[3]) return { name: 'record.make', args: { what: own.many, how_many: num(m[1]) } };
  }
  // the order they stand in
  const cards = onPage(here.path)?.key === 'card' || /\b(cards?|deals?|jobs?|board)\b/i.test(w); if (cards && ((m = w.match(/^(?:sort|order|arrange|line)\s+(?:them|it|the (?:cards?|board|jobs|deals)|everything|all(?: of them)?|by)?\s*(?:up )?(?:by |after |with )?(.+?)(?: (?:first|on top))?$/i)) || (m = w.match(/^(?:the )?((?:biggest|smallest|newest|oldest|cheapest|urgent|longest|latest|most expensive)\w*(?: \w+)?)\s+(?:first|on top)$/i)) || (m = w.match(/^put (?:the )?(.+?) (?:first|on top)$/i)))) return { name: 'deal.sort', args: { by: m[1] } };
  // a list, only these or in another order: "show me the late bills", "the customers, who owes most on top", "sort them by who owes most"
  const LISTS = (t: Thing) => ['person', 'bill', 'estimate', 'paper', 'price', 'meeting', 'task', 'ticket'].includes(t.key), ORDER = /[\s,]+(?:(?:sorted |ordered )?by (?:who |the )?(.+?)|(?:the )?((?:who |what )?(?:owes?|spent|costs?|biggest|largest|smallest|cheapest|newest|latest|oldest|most|highest|lowest|urgent|most urgent|most expensive)(?: \w+){0,3}?) (?:first|on top)|from (\w+ to \w+)|(alphabetically|by name))$/i;
  if ((m = w.match(/^(?:sort|order|arrange|line up|put)\s+(.+)$/i))) { const o = m[1].match(ORDER), sel = o && m[1].slice(0, o.index).trim(), n = sel ? noun(sel, c, here, LISTS) : undefined; if (o && n && n.t.key !== 'card' && (/^(?:them|it|everything|everybody|all|all of them)$/i.test(sel!) || fits(n.t, sel!, c) || n.t.says.test(sel!))) return { name: 'record.show', args: { what: n.t.key === 'person' ? 'customers' : typeof n.t.many === 'string' ? n.t.many : n.t.key, by: o[1] ?? o[2] ?? o[3] ?? 'name' } }; }
  if ((m = w.match(/^(?:show(?: me)?|let me see|give me(?: a list of)?|bring(?: me)?(?: up)?|pull up|list|i want to see)\s+(.+)$/i))) { const o = m[1].match(ORDER), sel = (o ? m[1].slice(0, o.index) : m[1]).trim(), n = noun(sel, c, here, LISTS), bare_ = n && n.t.says.test(sel) && sel.replace(n.t.says, ' ').replace(/\b(all|every|the|my|our|of|them|a|list)\b/gi, ' ').trim(); if (n?.said && LISTS(n.t) && (o || (bare_ && several(n.t, sel, c) && !/\b(first|next|last|one|call|page|from|new)\b/i.test(bare_))) && (!bare_ || fits(n.t, sel, c))) return { name: 'record.show', args: { what: n.t.key === 'person' ? 'customers' : typeof n.t.many === 'string' ? n.t.many : n.t.key, ...(bare_ ? { which: who(n.t, sel, c) } : {}), ...(o ? { by: o[1] ?? o[2] ?? o[3] ?? 'name' } : {}) } }; }
  return undefined;
}

const ORDERS = /^(?:move|put|make|change|turn|switch|delete|remove|give|send|show|open|take|mark|tag|add|create|write|text|call|email|book|cancel|copy|rename|set|close|sort|build|connect|sign|pay|charge|remind|ask|find|bring|start|stop)\b/i;
const PART = new RegExp(`\\s*(?:,|;|\\.)?\\s+(?:and then|then|and after that|and also|and)\\s+(?!(?:put|move|give|mark|take|close|send|delete)\\s+(?:them|it|those|these)\\b(?!.*\\b(?:and|then)\\b)(?<!\\bto\\b.*))(?=(?:${DEEDS})\\b)|\\s*[;.]\\s+`, 'i'), COMMA = new RegExp(`\\s*,\\s+(?=(?:${DEEDS})\\s)`, 'i'), LEAD = new RegExp(`^(?:${DEEDS})\\b`, 'i');
/** "Move Coleman to Signed and send her a bill": in the second one "her" is Coleman. */
function after(p: string, was: Order, c: Ctx): string {
  const n = String(was.args.who ?? was.args.which ?? was.args.name ?? '').trim(); if (!n) return p; const one_ = look(bare(n), c.store().contacts).hit; if (!one_ || n.split(' ').length > 3) return p; const full = fullName(one_);
  return p.replace(/\b(?:his|hers?)(?=\s+(?:(?!an?\b|the\b)\w+\s+)?(?:tasks?|to.?dos?|bills?|invoices?|jobs?|cards?|deals?|appointments?|visits?|chats?|tickets?|estimates?|papers?)\b)/i, `${full}'s`).replace(/\b(?:him|her|them|it)\b/i, full);
}
/** Every word of it is understood: nobody asks back. */ const sure = (l: Order[]): Order[] => { exact.add(l); return l; };
const HERE_NOW = /^\W*(?:(?:ok(?:ay)?|yes|so|and|no|great|good|please|can you|could you|can i|could i|i want to|i'd like to|let me|let's|just)[, .!]+)*(?:book|schedule|make|set up|pick|choose|get|give)(?: (?:me|us|it|my|a|an|the|free|demo|appointment|meeting|time|slot|one|up|for me|for us)){1,6} (?:right |straight )?(?:here|on (?:this|the) (?:screen|spot|thing)|from here)(?: (?:now|right now|please|and now))?\W*$/i;
/** Everything he ordered in these words, when all of it is understood. What nothing else knows can still be a line on the page in front of him: "open the first one" (rows.press.ts). */
export const orderOf = (said: string, c: Ctx, here: Here): Order[] | undefined => ordered(said, c, here) ?? (() => { const l = rowOrder(said); return l && sure(l); })();
function ordered(said: string, c: Ctx, here: Here): Order[] | undefined {
  { const w = throughSaid(said); if (w !== undefined) return sure([{ name: 'deal.through', args: w ? { who: w } : {} }]); } // "Show me one from the start till he pays" (through.ts)
  if (callsHimself(said, c.store().account.name)) return sure([{ name: 'call.comes-in', args: { answered: 'himself' } }]); // "Let me call my own business": he's the customer, and his phone AI picks up
  if (HERE_NOW.test(said.replace(/[\u2018\u2019]/g, "'"))) return sure([{ name: 'demo.book', args: { way: 'here' } }]); // "Book me right here": his own demo, the free times on this screen, and only because he asks for it
  if (asksLoss(said) && loses(said, c.store(), here.path)) return sure([{ name: 'ask.numbers', args: { question: said } }]); // "Which house is losing me money" is a question, and no press on the word House
  { const k = vague(said); if (k) { const l: Order[] = k === 'report' ? [{ name: 'idea.show', args: {} }] : [{ name: 'idea.make', args: { what: k } }]; exact.add(l); return l; } } // "Build me an automation": which one, that comes out of his trade (ideas.ts)
  const parts_ = said.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean); if (parts_.length && question(parts_[parts_.length - 1])) return undefined; // a question changes nothing, whatever word comes last in it
  { const l = looseOrder(said, c, here.path); if (l) return l; } // the way people say it, right after something else (loose.ts)
  { const t = toThem(said); if (t) { const l = [{ name: 'message.these', args: t.words ? { words: t.words } : {} }]; if (!t.words) exact.add(l); return l; } } // "Text all of them": the ones his last question was about
  { const d = dayOrder(said); if (d) return d; } // "Move everything tomorrow to Monday", "I'm running an hour late": his whole day (day.ts)
  stands = here.path;
  const all = said.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter(Boolean), last_ = all.slice(-2), tries = [said, last_.join(' '), all[all.length - 1] ?? '']; if (/\?\s*$/.test(said) && !/^(?:can|could|would|will) (?:you|we)\b/i.test(plain(said.replace(/\?\s*$/, '')) === said ? '' : said.trim())) return undefined;
  for (const x of [...new Set(tries)]) {
    if (x.split(/(?<=[.!?])\s+/).some(question)) continue;
    const before = said.slice(0, Math.max(0, said.lastIndexOf(x))); if (before.trim() && before.split(/(?<=[.!?])\s+/).some((y) => ORDERS.test(plain(y)))) continue;      // he ordered something before it too: not only half of it
    const w = plain(x); if (!w || w.split(' ').length > 26) continue; const u = saidOrder(w, c) ?? usualOrder(w, c); if (u) return u; // "send Klein a bill for $400" (usual.ts)
    const two = (cut: RegExp): Order[] | undefined | null => { const parts = w.split(cut).map(plain).filter(Boolean); if (parts.length < 2 || parts.length > 4) return undefined; const out: Order[] = []; let done = 0; for (const p of parts) { const q = out.length ? after(p, out[out.length - 1], c) : p, y = saidOrder(q, c) ?? usualOrder(q, c) ?? one(q, c, here); if (!y) break; out.push(...(Array.isArray(y) ? y : [y])); done++; } return done === parts.length ? out : parts.slice(1).every((p) => LEAD.test(p) && !/^\w+ (?:them|it|those|these|him|her)\b/i.test(p)) ? null : undefined; };
    const both = two(PART) ; if (both) return both; if (both === null) continue;      // two orders, and one of them wasn't clear: then not only the other one
    const more_ = two(COMMA); if (more_) return more_;
    const o = one(w, c, here) ?? turned(w, c, here); if (o) return [o];
  }
  return undefined;
}
/** "The late ones, close them", "take the urgent ones and put them in Signed": which ones first, then what with them. */
function turned(w: string, c: Ctx, here: Here): Order | undefined {
  const m = w.match(/^(?:(?:take|get|grab|find|pick|look at|see|you see|you know)\s+)?(.+?)(?:,|\s+and|,\s*and)\s+(.+?)\s+(them(?: all)?|it|those|these|all of them)(\b.*)?$/i); if (!m) return undefined; const sel = /^(all|the|every|my|those|these)\b/i.test(m[1]) ? m[1] : `the ${m[1]}`; return one(plain(`${m[2]} ${sel}${m[4] ?? ''}`), c, here);
}
