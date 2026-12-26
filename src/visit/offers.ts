/**
 * The salesman's head (lane 4, SELL.md): one question about him, what his answer means, and then ONE thing to offer. No voice and no screen in it, so it's tried in
 * writing: `node scripts/check-sell.mjs`. Who calls it: leads.ts for the one who talks, touch.ts for the one who only presses.
 * The rule for all of it: she can always say "because you said ...". What he said no to doesn't come back, and nothing like it either.
 */
import type { Args } from '@/canvas/types';
import { canvas } from '@/canvas/state';
import { SELL, type Kind, type Offer, type Sell, type What } from '@/data/sell';
import { casesOf } from '@/data/industries/cases/story';
import { door } from '@/data/industries/made/link';
import { madeOf } from '@/data/industries/made/now';
import { troublesOf, type Move, type Want } from '@/data/industries/troubles';
import { useStore } from '@/store/useStore';
import { useVisit, visit } from './index';

/** `offer`: she says it and waits. `yes`: on the button, beside "Not now". `word`: the short word before it comes. */
export interface Next { key: string; offer: string; yes: string; word: string; kind: Kind; does: What }
export interface Question { key: string; says: string; picks: string[] }
/** What's known about this visitor. Keys of questions and of offers, whoever calls keeps them. */
export interface Known { asked?: string[]; seen?: string[]; no?: string[] }
export const NOT_NOW = 'Not now', WRONG = 'Then I had it wrong. What would you want to see?';

/** A business nobody prepared brings its own (data/industries/made). */
const KINDS: Record<Want, Kind> = { more: 'text', paid: 'bill', less: 'team' }, kept = new Map<string, Sell>();
/** His real cases first, then the single things. */
const withCases = (trade: string, x: Sell): Sell => { const was = kept.get(trade); if (was) return was; const l = casesOf(trade); if (!l.length) return x; const y: Sell = { asks: x.asks, offers: [...l.map((c): Offer => ({ key: c.key, hears: c.hears, says: c.offer, yes: c.yes, word: 'Watch.', what: { story: c.key, n: 0 }, kind: KINDS[c.want] })), ...x.offers] }; kept.set(trade, y); return y; };
const sell = (trade: string): Sell => (SELL[trade] ? withCases(trade, SELL[trade]) : madeOf(trade)?.sell() ?? SELL.any), S = useStore.getState;
const next_ = (o: Offer): Next => ({ key: o.key, offer: o.says, yes: o.yes, word: o.word, kind: o.kind, does: o.what });
const question = (trade: string, key: string): Question | undefined => { const a = sell(trade).asks[key]; return a && { key, says: a.says, picks: Object.keys(a.picks) }; };
const by = (trade: string, key: string) => sell(trade).offers.find((o) => o.key === key);
/** A no counts for the thing and for everything of its kind. Two of one kind he didn't refuse are fine. */
const open = (trade: string, k: Known) => { const kinds = new Set((k.no ?? []).map((x) => by(trade, x)?.kind)); return sell(trade).offers.filter((o) => !k.no?.includes(o.key) && !k.seen?.includes(o.key) && !kinds.has(o.kind)); };
const WANTED: Record<Want, Kind[]> = { more: ['text', 'phone', 'reviews', 'site', 'calendar'], paid: ['bill', 'paper'], less: ['team', 'rule', 'phone', 'list', 'calendar', 'board'] };
const fits = (o: Offer, words: string) => new RegExp(`\\b(?:${o.hears})`, 'i').test(words);
/** What he said without the small words, to find it in a pick. */
const bag = (t: string) => t.toLowerCase().replace(/[^a-z0-9$ ]/g, ' ').split(/\s+/).filter((w) => w.length > 2 && !/^(the|and|you|they|for|are|that|with|when|what)$/.test(w));

/** What she asks somebody who only said what he does: three things that go wrong in just that business, in its owner's own words, big on the screen. "That's me" is the first wow, and nothing of ours was pushed. */
const MINE = 'mine', mine = (trade: string): Question | undefined => { const l = troublesOf(trade)?.three; return l && { key: MINE, says: 'Which one sounds like you?', picks: l.map((x) => x.pick) }; };
/** The offer that answers one of the three. */
const ofMine = (trade: string, words: string, k: Known): Next | undefined => { const w = words.trim().toLowerCase(), said = bag(words), l = (troublesOf(trade)?.three ?? []).map((x) => ({ x, n: x.pick.toLowerCase() === w ? 99 : bag(x.pick).filter((y) => said.includes(y)).length })).sort((a, b) => b.n - a.n), t = l[0]?.n && l[0].n > (l[1]?.n ?? 0) ? l[0].x : undefined; if (!t) return undefined; const o = open(trade, k).filter((y) => 'story' in y.what && y.what.story === t.key)[0]; return o ? next_(o) : next(trade, k.seen, k.no, t.want); };
/** The one question that matters now: about him, first `open`, and after the first thing he saw `more`. Nothing = offer something. */
export function ask(trade: string, k: Known = {}): Question | undefined { return !k.asked?.includes('open') ? question(trade, 'open') : k.seen?.length && !k.asked.includes('more') ? question(trade, 'more') : undefined; }
/** What his answer to her question means: the next question, or the thing to offer. `more` = there's more to ask. */
export function answer(trade: string, key: string, words: string, k: Known = {}): Next | Question | undefined {
  const a = sell(trade).asks[key], said = means(trade, words, k); if (key === MINE) return ofMine(trade, words, k) ?? said; if (!a) return said; const w = words.trim().toLowerCase(), mine = bag(w);
  const to = Object.entries(a.picks).map(([say, x]) => ({ x, n: say.toLowerCase() === w ? 99 : bag(say).filter((y) => mine.includes(y)).length })).sort((p, q) => q.n - p.n)[0];
  if (!to?.n) return said; if (to.x[0] === '?') return said && to.n < 99 ? said : question(trade, to.x.slice(1)); const o = open(trade, k).find((y) => y.key === to.x); return o ? next_(o) : said;
}
/** Whatever he says at any time: is it one of his troubles? Then that's the thing to offer. The most words of it win. */
export function means(trade: string, words: string, k: Known = {}): Next | undefined {
  const l = open(trade, k).filter((o) => fits(o, words)), hit = (l.length ? l : open(trade, { seen: k.seen }).filter((o) => !k.no?.includes(o.key) && fits(o, words))) /* a no to one thing isn't a no to what he now asks for himself (CHECK 362) */.map((o) => ({ o, n: (words.match(new RegExp(`\\b(?:${o.hears})`, 'gi')) ?? []).join('').length })).sort((a, b) => b.n - a.n)[0]; return hit && next_(hit.o);
}
/** One thing, the best that's left. `want`: what he picked on the empty screen. Nothing = everything was offered: his turn. */
export function next(trade: string, seen: string[] = [], no: string[] = [], want?: Want): Next | undefined {
  const l = open(trade, { seen, no }), o = (want && l.find((x) => WANTED[want].includes(x.kind))) || l[0]; return o && next_(o);
}

/** "Show me the best thing", or he has one minute: what makes the owner of just this business say wow. Somebody answers, a place gets filled, a thing he hates does itself. Never the phone: for that he has to play along. */
const WOW: Record<string, string[]> = { construction: ['quiet', 'extras', 'subs'], 'home-services': ['cold', 'onway', 'bill'], 'solo-contractor': ['missed', 'pay', 'bill'], electricians: ['passed', 'half', 'found'], 'property-management': ['water', 'rent', 'empty'], insurance: ['looking-around', 'certificate', 'cert'], accounting: ['irs-letter', 'letter', 'papers'], 'medical-dental': ['fill', 'plan-waits', 'it-hurts'], 'real-estate': ['nobody-told-them', 'sign-at-night', 'sign'], mortgage: ['offer-tonight', 'papers', 'letter'], 'law-firm': ['who-answers-first', 'whats-with-my-case', 'reach'], staffing: ['shift', 'no-show', 'hours'], 'auto-repair': ['found', 'lift-waits', 'ready'], retail: ['new', 'came-in-not-told', 'wait'], 'e-commerce': ['left-in-the-cart', 'where-is-it', 'cart'], restaurant: ['cater', 'asks-for-a-room', 'new-number'], 'salon-spa': ['tried-one-on', 'ready-not-told', 'remind'], school: ['bus-late', 'tuition-late', 'all'], 'event-venue': ['two-mothers', 'held-date', 'other-half'], 'marketing-agency': ['what-did-i-pay-for', 'one-small-change', 'round'], nonprofit: ['hands', 'no-driver', 'thanks'], gym: ['full-class', 'every-day', 'gone'], 'travel-agency': ['the-airline-moved-it', 'change', 'quiet'], coaching: ['forty-minutes', 'offer-out', 'slip'] };
/** The strongest one he hasn't seen, and never what he turned down. `want`: what he said he wants goes before our own list. */
export function wow(trade: string, want?: Want): Next | undefined { const k = mind.known(), l = open(trade, k).filter((o) => o.kind !== 'phone'), o = (want && !k.seen?.length ? l.find((x) => WANTED[want].includes(x.kind)) : undefined) ?? (WOW[trade] ?? []).map((key) => l.find((x) => x.key === key)).find(Boolean) ?? l[0]; return o && next_(o); }

// ── he asked for it already ("show me more"): then the same thing said as what comes, and not as a question once more ──
const ING: Record<string, string> = { ask: 'asking', open: 'opening', write: 'writing', text: 'texting', answer: 'answering', tell: 'telling', send: 'sending', remind: 'reminding' }, cap = (x: string) => x[0].toUpperCase() + x.slice(1);
const SEVERAL = /\b(people|customers|clients|parents|buyers|patients|workers|families|members|tenants|reminders)$/i, does = (v: string) => (v === 'have' ? 'has' : /(?:s|sh|ch|x|z|o)$/.test(v) ? `${v}es` : `${v}s`);
/** "Should I ask a customer who never answered your price?" is "I'm asking a customer who never answered your price. Watch." */
export function shows(question: string): string {
  const l = question.replace(/ while you watch\b/, '').split(/(?<=[.:?!]) (?=[A-Z])/), q = l.pop()!, lead = l.join(' '); let m: RegExpMatchArray | null;
  if (lead) return (m = q.match(/^Should I ask (.*)\?$/)) ? `${lead} I'm asking ${m[1]}.` : `${lead} Watch.`;
  if ((m = q.match(/^(?:Should I|Want to) (ask|open|write|text|answer|tell|send|remind) (.*)\?$/))) return `I'm ${ING[m[1]]} ${m[2].replace(/, nicely$/, '')}. Watch.`;
  if ((m = q.match(/^Want to see ((?:a|an|one|the)\b.*?) (get|ask|calm|come)\b(.*)\?$/))) return `${cap(m[1])} ${does(m[2])}${m[3]}. Watch.`;
  if ((m = q.match(/^Want to see ((?:who|whose|what|where|which|when|how|every|everybody|all|the|two|one|everything|your)\b.*)\?$/))) return `Here${/^(two|the places|your (?!one))/.test(m[1]) ? ' are' : '\'s'} ${m[1]}.`;
  if ((m = q.match(/^Want to know (.*)\?$/))) return `You know ${m[1]}. Look.`; if ((m = q.match(/^Want to pick (.*)\?$/))) return `You pick ${m[1]}. Look.`; if ((m = q.match(/^Want to (?:see|read|sell|hear) (.*)\?$/))) return `${cap(m[1])}. Watch.`;
  if ((m = q.match(/^Want it (\w+ed)\b(.*)\?$/))) return `It's ${m[1]}${m[2]}. Watch.`;
  if ((m = q.match(/^Want ((?:the|a|an|your|it|every|that|new)?(?: ?[\w']+){0,2}?) to (?!one\b|a\b|the\b|you\b)(\w+)\b(.*)\?$/) ?? q.match(/^Should ((?:the|a|an|your|it|every)?(?: ?[\w']+)??) (get|hear|ask|go|have)\b(.*)\?$/))) return `${cap(m[1].trim())} ${SEVERAL.test(m[1]) ? m[2] : does(m[2])}${m[3].replace(/, and everybody to know$/, ', and everybody knows')}. Watch.`;
  return (m = q.match(/^Want (.*)\?$/)) ? `${cap(m[1])}. Watch.` : 'Watch.';
}

/** All that's left to offer him, for the thinking part. */
export const left = (trade: string): Next[] => open(trade, mind.known()).map(next_);

/** He asks for it himself: then it's allowed again, whatever he said no to before (CHECK 362). */
export const asked = (trade: string, key: string): Next | undefined => { const o = by(trade, key); return o && !mind.known().seen!.includes(key) ? next_(o) : undefined; };

/** Which offer a ready story is, so that a no in there counts here too. */
export const keyOf = (trade: string, story: string, n?: number) => { const l = sell(trade).offers.filter((o) => 'story' in o.what && o.what.story === story); return (l.find((o) => 'story' in o.what && o.what.n === n) ?? l[0])?.key; };

/** What she keeps in her head about the one who stands there now. The next visitor starts from nothing. */
const head = { asked: new Set<string>(), seen: new Set<string>(), no: new Set<string>(), row: 0 };
export const mind = {
  /** Somebody else stands there. Another business isn't somebody else. */ clear() { door.clear(); head.asked.clear(); head.seen.clear(); head.no.clear(); head.row = 0; },
  asked(key: string) { head.asked.add(key); }, saw(key: string) { head.seen.add(key); head.row = 0; }, /** He said something himself, whatever it was: two noes before that don't count any more. */ hears() { head.row = 0; },
  /** He said no to it. Without a key: to what was offered in the visit (visit.pick gave `no`). */
  no(trade: string, key?: string) { const x = visit.noes().at(-1), k = key ?? (x && (keyOf(trade, x.story, x.n) ?? x.story)); if (k) head.no.add(k); head.row++; },
  known: (): Known => ({ asked: [...head.asked], seen: [...head.seen], no: [...head.no] }),
  /**
   * Nothing stands open: what does she say now? A question about him, or one thing to offer. After a no she asks before she offers again, and only a question whose every answer leads to something he hasn't seen (CHECK 345); "Show me more" shows more. Nothing = two noes in a row, or he saw it
   * all: then it's his turn (`WRONG`), and she offers no more until he says something.
   */
  now(trade: string, want?: Want, /** she talks with him: after a no she asks, or it's his turn, and never the next offer right behind it (CHECK 360) */ talks = false): Question | Next | undefined { const k = mind.known(); if (head.row > 1) return undefined; if (!want && !k.asked!.length && !k.seen!.length && !k.no!.length) { const q = mine(trade); if (q) { head.asked.add(MINE); return q; } } const q = ask(trade, k), n = next(trade, k.seen, k.no, want), free = new Set(open(trade, k).map((o) => o.key)), leads = (key: string, deep = 0): boolean => { const l = Object.values(sell(trade).asks[key]?.picks ?? {}); return deep < 4 && l.length > 0 && l.every((x) => (x[0] === '?' ? leads(x.slice(1), deep + 1) : !k.seen!.includes(x))) && l.filter((x) => x[0] === '?' || free.has(x)).length > 1; }; /* half of a question is a no already: then the one behind its other half */ const best = (key: string, deep = 0): string | undefined => (leads(key) ? key : deep > 3 ? undefined : Object.values(sell(trade).asks[key]?.picks ?? {}).filter((x) => x[0] === '?').map((x) => best(x.slice(1), deep + 1)).find(Boolean)); const b = q && n && head.row ? best(q.key) : undefined; if (q && b) { head.asked.add(q.key); return question(trade, b); } return talks && head.row ? undefined : n; }, /** How many noes in a row. */ get noes() { return head.row; }, /** His three troubles, as a question. */ mine,
};
/** A story that came is a thing he saw. */
useVisit.subscribe((v, was) => { if (v.on && !v.alone && v.place === 'story' && (was.place !== 'story' || was.key !== v.key)) { const k = keyOf(v.trade, v.key, v.n); if (k) mind.saw(k); } });

/** He said yes: it comes, and it really happens. */
export async function comes(trade: string, n: Next): Promise<void> {
  const d = n.does; if ('story' in d && visit.has(trade)) { await visit.one(d.story, trade, d.n); return; }
  mind.saw(n.key); if (useVisit.getState().on) visit.end(); /* it leads no more, this one does */ if ('story' in d) { await canvas.show('talk', {}); return; }
  if (d.before) await visit.moves(d.before);
  // nobody wrote down who: somebody who owes, or somebody who never answered. She really asks, and an answer comes
  const l: Move[] = [...(d.does ?? [])], args = { ...d.args }; if (d.piece === 'talk' && !d.does && !args.who) {
    const s = S(), owes = [...s.invoices].filter((v) => v.status === 'overdue').sort((a, b) => +new Date(a.dueAt ?? a.issuedAt) - +new Date(b.dueAt ?? b.issuedAt))[0], price = s.estimates.find((e) => e.status === 'sent');
    const id = n.kind === 'bill' ? owes?.contactId : price?.contactId ?? s.opportunities.find((o) => o.status === 'open')?.contactId, c = s.contacts.find((x) => x.id === id);
    if (c) { const who = args.who = `${c.firstName} ${c.lastName}`.trim(); l.push(n.kind === 'bill' ? { do: 'invoice.remind', with: { who, how: 'text' } } : { do: 'message.send', with: { who, words: `Hi ${c.firstName}, any questions on the ${(price?.name ?? 'price').toLowerCase()}?` } }); }
  }
  // "Yes, ask": the last one who paid really gets asked, and the stars come back (CHECK 341)
  if (d.piece === 'review.ask' && !d.does && !args.who) { const s = S(), was = new Set(s.reviewRequests.map((r) => r.contactId)), paid = [...s.invoices].filter((v) => v.status === 'paid' && !was.has(v.contactId) && !s.contacts.find((x) => x.id === v.contactId)?.dnd).sort((a, b) => +new Date(b.issuedAt) - +new Date(a.issuedAt))[0], c = s.contacts.find((x) => x.id === paid?.contactId); if (c) { args.who = `${c.firstName} ${c.lastName}`.trim(); l.push({ rest: 0.8 }, { do: 'review.ask', with: { who: args.who } }); } }
  await canvas.show(d.piece, args); if (l.length) await visit.moves(l);
}

// ── the short word before what he ordered himself (HIS-LIST 21): so that he knows what comes ──
const NAMES: Record<string, [string, string]> = { contact: ['customer', 'customers'], company: ['company', 'companies'], message: ['text', 'texts'], text: ['text', 'texts'], email: ['email', 'emails'], calendar: ['calendar', 'calendars'], deal: ['card', 'cards'], board: ['board', 'boards'], invoice: ['bill', 'bills'], estimate: ['price', 'prices'], price: ['price', 'prices'], paper: ['paper', 'papers'], task: ['to do', 'to dos'], project: ['project', 'projects'], ticket: ['ticket', 'tickets'], job: ['job', 'jobs'], house: ['job', 'jobs'], request: ['request', 'requests'], field: ['day', 'days'], crew: ['worker', 'workers'], route: ['route', 'routes'], shift: ['shift', 'shifts'], review: ['review', 'reviews'], reviews: ['review', 'reviews'], automation: ['rule', 'rules'], agent: ['AI', 'AI'], knowledge: ['AI', 'AI'], office: ['AI', 'AI'], phone: ['phone', 'calls'], call: ['call', 'calls'], page: ['page', 'pages'], form: ['form', 'forms'], booking: ['booking page', 'booking pages'], post: ['post', 'posts'], status: ['Status', 'Statuses'], ad: ['ad', 'ads'], coupon: ['coupon', 'coupons'], giftcard: ['gift card', 'gift cards'], link: ['link', 'links'], order: ['order', 'orders'], checkout: ['cart', 'carts'], list: ['list', 'lists'], report: ['number', 'numbers'], numbers: ['number', 'numbers'], staff: ['worker', 'people'], part: ['part', 'parts'], menu: ['menu', 'menus'], view: ['screen', 'screens'], course: ['course', 'courses'], group: ['group', 'groups'], event: ['event', 'events'], portal: ['customer page', 'customer pages'], whatsapp: ['WhatsApp', 'WhatsApps'], mail: ['email', 'emails'], books: ['bills', 'bills'], snippet: ['ready text', 'ready texts'], special: ['page', 'page'], business: ['business', 'business'], record: ['', ''], crowd: ['text', 'texts'] };
const OWN: Record<string, string | ((a: Args) => string)> = {
  'take.back': 'Back it goes.', 'start.again': 'From the beginning.', 'business.fit': 'Now it\'s your business.', 'business.look': (a) => (a.name ? 'Your name on it.' : 'Your color.'), 'invoice.remind': (a) => (all(a) || !a.who ? 'I\'m asking them all.' : `I'm asking ${first(a.who)}.`), 'invoice.owing': 'Who still owes you.', 'message.these': 'Each one gets his own text.', 'message.waiting': 'Who\'s waiting for you.', 'message.read': (a) => `What ${first(a.who) || 'they'} wrote.`, 'message.many': 'One text to all.', 'text.many': 'One text to all.', 'email.many': 'One email to all.', 'message.comes-in': 'A text comes in.', 'call.comes-in': 'Your phone rings.', 'phone.call': (a) => `Calling ${first(a.who) || 'now'}.`, 'phone.calls': 'Your calls.', 'phone.hang-up': 'Hanging up.', 'phone.pick-up': 'Picking up.',
  'deal.won': 'That one\'s yours.', 'deal.lost': 'That one\'s gone.', 'deal.urgent': 'That one first.', 'ask.numbers': 'Let me look.', 'numbers.count': 'I\'m counting.', 'contact.bring': 'Your old list comes in.', 'contact.merge': 'Two become one.', 'calendar.free': 'Your free hours.', 'calendar.move-day': 'The whole day moves.', 'crowd.ask': 'I\'m asking them all.', 'shift.ask': 'I\'m asking them all.', 'crowd.pick': (a) => `${first(a.who) || 'That one'} gets it.`, 'paper.sign': 'Here\'s where one signs.', 'estimate.yes': 'One button: yes.', 'invoice.paid': 'Paid.', 'invoice.parts': 'In parts.', 'review.ask': 'I\'m asking for a review.', 'reviews.answer_all': 'All of them get answers.', 'automation.week': 'A week goes by.', 'automation.try': 'Let\'s try it.', 'automation.pause': 'Everything rests.', 'agent.try': 'Let\'s try it.', 'job.crew': 'Who goes where.', 'field.day': 'Your day out there.', 'field.area': 'How far you go.', 'route.best': 'The shortest way.', 'crew.sick': 'Somebody\'s sick. Watch.', 'crew.phone': 'A worker\'s phone.', 'job.done': 'That one\'s done.', 'house.passed': 'It passed.', 'house.tell': 'They all get a text.', 'task.done': (a) => (all(a) ? 'All done.' : 'Done.'), 'mail.connect': 'Your email comes in.', 'mail.who': 'Who may see it.', 'staff.may': 'Who may see what.', 'staff.see': 'What that one sees.', 'staff.leaves': 'Somebody leaves.', 'books.on': 'Over to your accountant.', 'app.ask': 'From your AI app.', 'status.best-time': 'The best hour for it.', 'status.seen': 'Who looked.', 'list.remind': 'Before the date.', 'view.only': 'Only what you use.', 'part.list': 'What there is.', 'screen.size': 'Bigger.', 'customer.phone': 'What the customer sees.', 'customer.be': 'You\'re the customer now.', 'customer.me': 'It comes to you.', 'customer.says': 'The customer writes.', 'watch.open': 'Everything at once. Watch.', 'record.delete': (a) => (all(a) ? 'All of them, out.' : 'Taking it out.'),
};
const all = (a: Args) => /^(all|every(body|one|thing)|them all|the whole)\b/i.test(String(a.which ?? a.who ?? a.what ?? '')), first = (x: unknown) => { const w = String(x ?? '').trim(); return !w || /^(all|every|him|her|them|the|my|that|this|\d)/i.test(w) || w.split(/\s+/).length > 3 ? '' : w.split(/\s+/)[0]; };
const nice = (x: unknown) => { const w = String(x ?? '').trim(); return w && w.split(/\s+/).length <= 2 ? ` ${w[0].toUpperCase()}${w.slice(1)}.` : ''; };
/** An idea leads, and he sees what happens. Only what can't be anything else is said before it, with the name he said; "I'm changing that worker", "It's on." and "Here it is." are a machine's words, and a lie when nothing comes of it (CHECK MIND). */
export function coming(tool: string, a: Args = {}): string {
  const w = String(a.who ?? '').trim().split(/\s+/)[0], who = /^\p{Lu}\p{L}+$/u.test(w) && !/^(?:All|Every\w*|The|My|Him|Her|Them|That|This|Both)$/.test(w) ? w : ''; if (!who) return '';
  return { 'message.send': `Texting ${who}.`, 'email.send': `Writing to ${who}.`, 'phone.call': `Calling ${who}.`, 'invoice.make': `A bill for ${who}.`, 'estimate.make': `A price for ${who}.`, 'invoice.remind': `Asking ${who} for it.`, 'staff.tell': `Telling ${who}.` }[tool] ?? '';
}
/** Never more than five words, and never "one second": it says what comes. The tool's name and what it gets, nothing else. */
export function before(tool: string, a: Args = {}): string {
  const own = OWN[tool]; if (own) return typeof own === 'function' ? own(a) : own;
  const [area, verb = ''] = tool.split('.'), [one, many] = NAMES[area] ?? ['', ''], m = all(a), who = first(a.who), it = m ? 'all of them' : one ? `${/^(AI|phone|menu|calendar|WhatsApp)$/.test(one) ? 'the' : 'that'} ${one}` : 'it';
  if (/^(show|open|list|look|see|page|places|waiting|time|how_far|gaps|look)$/.test(verb)) return who && !m && one ? `${who}'s ${one}.` : area === 'calendar' ? `Your calendar.${nice(a.when)}` : one ? `Your ${m || /^(list|waiting)$/.test(verb) ? many : one}.` : 'Here it is.';
  if (/^(add|make|new|write|put|sell|bring|book|plan|say|kind)$/.test(verb)) return verb === 'book' ? `Into the calendar.${nice(a.when)}` : one ? `${/^[aeiou]/i.test(one) ? 'An' : 'A'} new ${one}.`.replace(/^An new/, 'A new') : 'It comes in.';
  if (/^(move|move-day|step|repeat)$/.test(verb)) return m ? 'All of them move.' : 'It moves.'; if (/^(delete|remove|cancel|take|take-down|off|out|close)$/.test(verb)) return m ? 'All of them, out.' : 'Taking it out.';
  if (/^(send|send-waiting|remind|ask|answer|invite|pass-on|send)$/.test(verb)) return who ? `To ${who}. Watch.` : m ? 'To all of them.' : 'It goes out.'; if (/^(switch|on|by_itself)$/.test(verb)) return /^(no|off|false)/i.test(String(a.on ?? '')) ? 'Off it goes.' : 'It\'s on.';
  if (verb === 'sort') return 'Sorting them.'; if (verb === 'give') return a.to && first(a.to) ? `${first(a.to)} gets it.` : 'Somebody else gets it.'; if (/^(note|words|tag|label)$/.test(verb)) return 'I\'m writing it on.';
  return m ? 'I\'m changing all of them.' : `I'm changing ${it}.`;
}
