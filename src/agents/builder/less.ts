/**
 * THE BIG KLEEGR GETS SMALL ("The system needs to showcase a minimalistic system. By default it shouldn't show more things than it needs."). What stands in his menu at the beginning: who his customers are and everything they write.
 * The rest leaves, with one sentence that names what he plainly doesn't need, and waits under "More". Every piece that's built brings its own line back.
 */
import type { Part } from '@/assistant/plan';
import { nowIndustry } from '@/store/industry';
import type { Notes } from '../index';
import { kindOf } from '../profile/kinds';
import { turn, up } from './words';

/** Always there: the first page, and who his customers are. */
export const BASE = ['/', '/contacts'];
/** Where a piece stands in the menu. Who sees what stands in Settings and the page for the boss on the dashboard: no line of their own. */
export function menuOf(p: { kind: Part['kind'] | 'inbox'; page: string; from?: string }): string[] {
  switch (p.kind) { case 'inbox': return ['/conversations']; case 'pipeline': return ['/opportunities']; case 'automation': return ['/automations?tab=workflows']; case 'calendar': return ['/calendars']; case 'bill': return ['/payments?tab=invoices']; case 'form': return ['/sites?tab=forms']; case 'agent': return ['/ai/voice']; case 'object': return p.from ? [`/lists/${p.from}`] : []; case 'report': return p.page === '/' ? [] : ['/reporting?tab=custom']; default: return []; }
}
/** What most don't need, the most surprising first. All of it stands in the big menu, so he really sees it leave. `not`: whoever says something like this, or has such a trade, does need it. */
const AWAY: { id: string; name: string; not: RegExp; trades?: RegExp }[] = [
  { id: 'courses', name: 'courses', not: /\bcourse|\bteach|\blesson|\bcoach|\btrain(?:er|ing)|\bmembers?\b|\bstudents?\b|\bclass(?:es)?\b/i, trades: /coach|school|gym|day care|camp|tutor|music/i }, { id: 'webinars', name: 'webinars', not: /\bwebinar|\bspeak/i },
  { id: 'coupons', name: 'coupons', not: /\bcoupon|\bdiscount|\bstores?\b|\bshops?\b/i, trades: /store|shop|retail|e-?commerce|restaurant|salon/i }, { id: 'partners', name: 'an affiliate program', not: /\baffiliate|\breferr/i }, { id: 'quizzes', name: 'quizzes', not: /\bquiz/i }, { id: 'timers', name: 'countdown clocks', not: /\bcountdown|\bon sale\b|\bsales? (?:day|week)/i },
  { id: 'field', name: 'routes for technicians', not: /\btechnicians?\b|\bservice calls?\b|\broutes?\b|\bvans?\b|\bdispatch|\binstall|\brepair|\bdriv|\bdeliver/i, trades: /home|electric|contract|construct|plumb|hvac|clean|repair|alarm|elevator|pest|lawn|mov(?:er|ing)|truck|deliver/i },
  { id: 'ads', name: 'ads', not: /\bads?\b|\badvertis|\bmarketing|\bfacebook|\binstagram|\bgoogle\b|\bsocial/i, trades: /marketing|e-?commerce|agency/i }, { id: 'store', name: 'an online store', not: /\bonline|\bweb ?(?:site|shop|store)|\bshopify|\bamazon|\be-?commerce|\bstores?\b|\bshops?\b|\bsell\b/i, trades: /store|shop|retail|e-?commerce|wholesale|bakery|goods|distribut/i },
];
/** Why he plainly doesn't need it, true for just his kind of business, with a light smile and never about him or his people. Another one for the next visitor: people stand around and hear it twice. */
const LEARN = ['courses', 'webinars'];
const WHY: Record<string, [string[], string][]> = {
  builds: [[['coupons'], 'Nobody picks a builder with a coupon, so coupons are out.'], [LEARN, 'Your people build, they don\'t sit in a webinar, so webinars and courses are out.'], [['timers'], 'Nobody orders @ because a clock runs down, so countdown clocks are out.']],
  visits: [[LEARN, 'Your people go to customers, not to webinars, so webinars and courses are out.'], [['quizzes'], 'Whoever calls you doesn\'t want a quiz first, so quizzes are out.'], [['timers'], 'Nobody calls you because a clock runs down, so countdown clocks are out.']],
  fixes: [[LEARN, 'He wants it back working, not a webinar, so webinars and courses are out.'], [['quizzes'], 'He wants to hear that it\'s ready, not a quiz, so quizzes are out.'], [['coupons'], 'It broke, and no coupon fixes it, so coupons are out.']],
  stores: [[LEARN, 'You sell in a store, not in a webinar, so webinars and courses are out.'], [['quizzes'], 'Nobody needs a quiz to walk into a store, so quizzes are out.'], [['field'], 'They come to you, so routes for technicians are out.']],
  wholesale: [[['coupons'], 'They order by the case, not with a coupon, so coupons are out.'], [LEARN, 'Nobody orders by the case in a webinar, so webinars and courses are out.'], [['quizzes'], 'They want the same as last time, not a quiz, so quizzes are out.']],
  factory: [[LEARN, 'You make things, not lessons, so webinars and courses are out.'], [['coupons'], 'Nobody orders from a factory with a coupon, so coupons are out.'], [['timers'], 'Your orders have a day, not a countdown clock, so those are out.']],
  online: [[LEARN, 'They want the box, not a webinar, so webinars and courses are out.'], [['field'], 'The box goes to them, not a man in a van, so routes for technicians are out.']],
  food: [[LEARN, 'Nobody ever got full from a webinar, so webinars and courses are out.'], [['quizzes'], 'Hungry people don\'t want a quiz, so quizzes are out.'], [['partners'], 'Good food talks for itself, so an affiliate program is out.']],
  buildings: [[['coupons'], 'Nobody rents an apartment with a coupon, so coupons are out.'], [LEARN, 'A tenant wants heat, not a webinar, so webinars and courses are out.'], [['quizzes'], 'When it leaks, nobody wants a quiz, so quizzes are out.']],
  hours: [[['field'], 'They come to you, so routes for technicians are out.'], [['quizzes'], 'They want a time with you, not a quiz, so quizzes are out.'], [['timers'], 'Nobody comes to you because a clock runs down, so countdown clocks are out.']],
  files: [[['coupons'], 'Nobody brings you a file with a coupon, so coupons are out.'], [['field'], 'A file doesn\'t need a van, so routes for technicians are out.'], [['quizzes'], 'You ask for enough papers already, so quizzes are out.']],
  sends: [[['coupons'], 'You send people, not coupons, so coupons are out.'], [['quizzes'], 'Whoever needs somebody tomorrow doesn\'t want a quiz first, so quizzes are out.'], [['timers'], 'A shift has its own clock, so countdown clocks are out.']],
  school: [[['coupons'], 'Parents don\'t come with a coupon, so coupons are out.'], [['timers'], 'You have a bell already, so countdown clocks are out.'], [['partners'], 'Parents tell each other, so an affiliate program is out.']],
  giving: [[['coupons'], 'People give from the heart, not with a coupon, so coupons are out.'], [['quizzes'], 'Whoever wants to give doesn\'t need a quiz, so quizzes are out.'], [['field'], 'Giving needs no van, so routes for technicians are out.']],
  events: [[['coupons'], 'Nobody plans the big day with a coupon, so coupons are out.'], [LEARN, 'You make evenings, not webinars, so webinars and courses are out.'], [['quizzes'], 'Nobody needs a quiz to pick a date, so quizzes are out.']],
  rides: [[LEARN, 'A driver needs the next stop, not a webinar, so webinars and courses are out.'], [['quizzes'], 'Whoever waits for a driver doesn\'t want a quiz, so quizzes are out.'], [['coupons'], 'It has to be there on time, and no coupon helps with that, so coupons are out.']],
  rents: [[LEARN, 'You rent things out, not lessons, so webinars and courses are out.'], [['quizzes'], 'He needs it for Sunday, not a quiz, so quizzes are out.'], [['partners'], 'What you rent out comes back by itself or it doesn\'t, and an affiliate program won\'t help, so that\'s out.']],
  deals: [[['coupons'], 'Nobody signs a deal with a coupon, so coupons are out.'], [['field'], 'You meet people, you don\'t fix their pipes, so routes for technicians are out.'], [['quizzes'], 'You ask the right questions yourself, so quizzes are out.']],
  care: [[['coupons'], 'Nobody picks a home with a coupon, so coupons are out.'], [['quizzes'], 'A family wants an answer, not a quiz, so quizzes are out.'], [['timers'], 'Your house runs day and night, so countdown clocks are out.']],
  /* everybody nobody knows a kind for stands here too: only what's true for all */ office: [[['coupons'], 'Nobody picks you for a coupon, so coupons are out.'], [LEARN, 'Your people have work to do, so webinars and courses are out.'], [['timers'], 'Your days run fast enough, so countdown clocks are out.']],
};
const THING: [RegExp, string][] = [[/kitchen/i, 'a kitchen'], [/bath/i, 'a bathroom'], [/roof/i, 'a roof'], [/window|glass/i, 'a window that has to fit'], [/pool/i, 'a pool'], [/deck|porch/i, 'a deck'], [/basement/i, 'a basement'], [/house|home|villa/i, 'a house'], [/remodel|renovat|repair|paint/i, 'a renovation']];
/** The next visitor hears another one, and not about the same thing: coupons were out for fourteen of twenty. */ let last: string[] = [], now: string[] = []; export const another = (): void => { turn.n++; last = now; };
export function lessOf(n: Notes): { out: string[]; names: string[]; say: string } {
  const x = nowIndustry(), all = [n.does, ...n.hurts, ...n.today, ...n.said.filter((y) => y.who === 'he').map((y) => y.text)].join('. '), key = `${x?.key ?? ''} ${x?.label ?? ''}`, l = AWAY.filter((a) => !a.not.test(all) && !a.trades?.test(key)), fits = (WHY[kindOf(n)] ?? []).filter(([ids]) => ids.every((id) => l.some((a) => a.id === id))), other = fits.filter(([ids]) => !ids.some((id) => last.includes(id))), may = other.length ? other : fits, it = may[turn.n % Math.max(1, may.length)], why = it?.[1], from = turn.n % Math.max(1, l.length), rest = [...l.slice(from), ...l.slice(0, from)].map((a) => a.name).slice(0, 2); now = it?.[0] ?? [];
  return { out: l.map((a) => a.id), names: l.map((a) => a.name), say: why ? why.replace('@', THING.find(([r]) => r.test(n.does))?.[1] ?? 'a building') : rest.length ? `${up(rest.join(' and '))}: you don\u2019t need that, so it\u2019s out.` : '' };
}
