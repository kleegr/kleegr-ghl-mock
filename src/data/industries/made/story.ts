/**
 * Lane 12. The visit of a business nobody prepared: the same three things that hurt everybody, with his own people, his own thing and his own prices
 * (troubles.ts, pack.ts). More customers: a price that went out and was never answered. Get paid: a bill, and somebody who says he never agreed.
 * Less headache: the message at a bad moment, one press on his own page, and the one who hears that it's late before he calls.
 */
import type { Move, Piece, Trouble, Troubles, Want } from '../troubles';
import { BY_ITSELF, DEMO, ELSE, hears, LATE, PHONE } from '../visits/words';
import { lastName, money } from '../kit';
import { castOf, full, low, sayWhat } from './build';
import type { Pack } from './pack';

const HE = new Set(['Duvid', 'Frank', 'Shmuel', 'Kevin', 'Robert', 'Tom', 'Hershy', 'Usher']), SMALL = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen'], TENS = ['', '', 'twenty', 'thirty', 'forty', 'fifty', 'sixty'];
const said = (n: number) => (n < 20 ? SMALL[n] : `${TENS[Math.floor(n / 10)]}${n % 10 ? `-${SMALL[n % 10]}` : ''}`), Said = (n: number) => { const t = said(n); return t[0].toUpperCase() + t.slice(1); };
/** Nobody listens to more than twelve words: what's longer goes without its middle. */
const count = (t: string) => t.trim().split(/\s+/).length, short = (t: string, n: number, or: string) => (t && count(t) <= n ? t : or), dot = (t: string) => (/[.!?]$/.test(t.trim()) ? t.trim() : `${t.trim()}.`), up = (t: string) => (t ? t[0].toUpperCase() + t.slice(1) : t);

export function storyOf(p: Pack, late: { title: string; who: string } | undefined, row: { title: string }): Troubles {
  const c = castOf(p), he = (f: string) => (HE.has(f) ? 'he' : 'she'), He = (f: string) => up(he(f)), him = (f: string) => (HE.has(f) ? 'him' : 'her'), q = p.quiet, o = p.owes, k = p.claim, thing = sayWhat(q.what), card = `${lastName(c.quiet)}, ${thing}`, Q = full(c.quiet), O = full(c.owes), C = full(c.claim), M = full(c.mess), L = full(c.call);
  const says = (who: string, words: string): Move => ({ says: who, words }), hi = (f: string, words: string) => (/\{first\}/.test(words) ? words.replace(/\{first\}/g, f) : `Hi ${f}, ${low(words)}`);
  // a small thing isn't signed for: it's paid
  const signs = q.price >= 400 && !/^(shop|online|in)$/.test(p.kind);
  const close: Piece = signs
    ? { sight: { price: Q }, touch: 'sign', as: Q, offer: 'Want it signed right here?', yes: 'Yes, sign it', first: 'Now the yes. In writing.', turn: `Now you're ${c.quiet}. Sign.`, then: `Thank you, ${c.quiet}. Back to you.`, picks: [PHONE, BY_ITSELF, DEMO], or: ['That was dead this morning.'], moves: [{ rest: 1.6 }, { do: 'paper.make', with: { who: Q, kind: 'agreement', what: up(thing), words: `${up(thing)}. ${money(q.price)}.`, amount: q.price } }, { do: 'paper.sign', with: { who: Q } }, { show: { paper: Q, title: 'agreement' } }, { until: 'Signed' }] }
    : { sight: { bill: Q }, offer: 'Should the bill go out too?', yes: 'Yes, send it', first: `And the money. Watch the bill.`, then: `Paid. And you didn't pick up the phone.`, picks: [PHONE, BY_ITSELF, DEMO], or: ['That was dead this morning.'], ready: [{ do: 'invoice.make', with: { who: Q, what: /^\d/.test(thing) ? `${up(p.one)}: ${thing}` : up(thing), amount: q.price } }], moves: [{ rest: 1.2 }, says(Q, 'Just paid it. Thank you!'), { do: 'invoice.send', with: { who: Q } }, { until: `Paid ${money(q.price)}`, most: 18 }] };
  const more: Trouble = {
    key: 'made-quiet', want: 'more', pick: 'They don\'t answer me', itself: 'Price sent, no answer', his: { price: q.price }, hears: hears('more'),
    pieces: [
      { sight: { card }, touch: 'open', offer: 'A customer of yours went quiet. Want to see?', yes: 'Show me', first: short(`Say this is ${Q}. ${up(thing)}.`, 14, `Say this is ${Q}.`), then: `${Said(q.days)} days ago you sent a price. And then? Nothing.`, asks: 'You have some like that?', picks: [{ say: 'I have ten like that' }, { say: 'One or two' }], also: [{ say: `Text ${him(c.quiet)}` }], or: [`${Said(q.days)} days. Did anybody call ${him(c.quiet)}? No.`] },
      { sight: { talk: Q }, touch: 'send', offer: `Should I text ${c.quiet} for you?`, yes: `Yes, text ${c.quiet}`, first: `Watch, I'm texting ${him(c.quiet)}.`, then: dot(short(up(q.why).replace(/^They (were|are)\b/, `${He(c.quiet)} was`).replace(/^They\b/, He(c.quiet)).replace(/^Their\b/, HE.has(c.quiet) ? 'His' : 'Her'), 11, `${He(c.quiet)} was waiting for you to ask.`)), asks: `Should ${c.quiet} ${signs ? 'sign it now' : 'pay it now'}?`, picks: [{ say: signs ? 'Let me see that' : 'Yes, right now' }, { say: 'If it\'s that easy' }], or: [`One text. ${Said(q.days)} days.`], moves: [says(Q, q.back), { do: 'message.send', with: { who: Q, channel: 'sms', words: hi(c.quiet, q.text) } }, { until: q.back }] },
      close,
    ],
    end: { sight: { board: p.many, card, to: p.yes }, touch: 'drag', offer: 'Want to see all of it together?', yes: 'Put it together', first: 'Now I put it together. Watch the card.', then: `${Said(q.days)} days quiet. Now it's a yes.`, picks: [DEMO, ELSE], or: ['You see who\'s quiet, before the other guy calls.'], moves: [{ rest: 1 }, { do: 'deal.move', with: { who: card, step: p.yes } }] },
  };
  const paidWords = /\bpaid\b/i.test(o.back) ? o.back : `Just paid it. ${up(o.back)}`, owed = sayWhat(o.what), line = k.line.replace(/[.\s]+$/, '');
  const paid: Trouble = {
    key: 'made-owes', want: 'paid', pick: 'They don\'t pay me', itself: 'The bill is still open', hears: hears('paid'),
    pieces: [
      { sight: { bill: O }, touch: 'open', offer: 'A customer still owes you. Want to see?', yes: 'Show me', first: short(`Say this is ${O}. ${up(owed)}.`, 14, `Say this is ${O}.`), then: `It's done. The bill is ${said(o.days)} days late.`, asks: 'Do you like calling people for money?', picks: [{ say: 'I hate it' }, { say: 'My wife does it' }], also: [{ say: `Text ${him(c.owes)}` }], or: [`${Said(o.days)} days late. And you have work to do.`] },
      { sight: { talk: O }, touch: 'send', offer: `Should I ask ${c.owes} for you, nicely?`, yes: `Yes, ask ${c.owes}`, first: `Then I ask ${him(c.owes)}. Nicely.`, then: `${He(c.owes)} didn't get a call. ${He(c.owes)} got a text.`, asks: 'You know the customer who never agreed?', picks: [{ say: 'I know him well' }, { say: 'Every week' }], also: [{ say: 'Show me that one' }, { say: 'Who else owes me?', goes: 'end' }], or: ['You didn\'t ask. I did.'], moves: [says(O, paidWords), { do: 'invoice.remind', with: { who: O, how: 'text', words: `Hi ${c.owes}, the bill for ${owed} is still open:` } }, { until: `Paid ${money(o.price)}` }, { rest: 1.6 }, { show: { bill: O } }] },
      { sight: { talk: C }, offer: 'Want to see how that ends?', yes: 'Show me that one', first: `This one has something to say.`, then: `${He(c.claim)} read it. And ${he(c.claim)} signed it.`, asks: 'Do all of yours sign that?', picks: [{ say: 'I wish' }, { say: 'They all do' }], also: [PHONE, DEMO], or: [`${He(c.claim)} forgot. The paper didn't.`], moves: [{ do: 'message.comes-in', with: { who: C, words: k.words, channel: 'text' } }, { rest: 2.4 }, { show: { paper: C, title: p.paper.title.toLowerCase(), line: line.slice(0, 28) } }, { rest: 3.4 }, { show: { talk: C } }, says(C, k.back), { do: 'message.send', with: { who: C, channel: 'sms', words: `Hi ${c.claim}, here's the paper you signed. It says: ${low(line)}.` } }, { until: k.back }] },
    ],
    end: LATE,
  };
  // one press on his own page: whose it is, where it stands, and the customer knows
  const line_ = p.rows[p.mess.row - 1], act = p.acts.find((a) => a.from === line_.stands) ?? p.acts[0], back = act.back || 'Great, thank you!', one = low(p.list.one), LATER = 'Ok, thanks for telling me before I called.';
  const tell: Piece = late
    ? { sight: { thing: `${late.title} ${late.who}`, press: ['later'] }, press: 'Say it\'s later', offer: `Should ${late.who.split(' ')[0]} hear that it's late?`, yes: `Yes, tell ${late.who.split(' ')[0]}`, first: 'And this one is late. Nobody said a word.', turn: 'Go ahead, press it.', then: 'Better from you than from the clock.', asks: 'And when they call?', picks: [PHONE, { say: 'I pick up', goes: 'phone' }], also: [DEMO], or: ['Bad news, told first, is no bad news.'], moves: [{ press: 'Say it\'s later', on: `${late.title} ${late.who}` }, { rest: 1.2 }, { show: { talk: late.who } }, { until: LATER }] }
    : { sight: { rule: 'The day before' }, touch: 'switch', offer: 'Want a text to go out the day before?', yes: 'Yes, show me', first: 'And the day before, by itself.', then: 'They come, and you didn\'t call anybody.', asks: 'And when they call?', picks: [PHONE, { say: 'I pick up', goes: 'phone' }], also: [DEMO] };
  const less: Trouble = {
    key: 'made-where', want: 'less', pick: 'Everybody calls me', hears: hears('less', 'calls? me|phone (never|doesn\'?t) stop|is it ready|where (is|are) (he|they|my|it)|every five minutes|ask(s|ing)? me'),
    itself: { sight: { rule: 'Somebody new writes' }, touch: 'switch', first: 'Then let\'s make it happen by itself.', then: 'You switch it on once. It answers at night too.', picks: [PHONE, DEMO], ready: [{ do: 'automation.switch', with: { name: 'Somebody new writes', on: 'yes' } }] },
    pieces: [
      { sight: { talk: M }, offer: 'I can show you the text you get all day. Want to see?', yes: 'Show me', first: 'You\'re in the middle of work. This comes in.', then: dot(short(up(p.mess.then), 12, 'And you stop, and go look.')), asks: 'How often do you get that one?', picks: [{ say: 'Five times a day' }, { say: 'Don\'t ask' }], also: [{ say: 'Answer it' }], ready: [{ do: 'automation.switch', with: { name: 'all', on: 'no' } }], moves: [{ do: 'message.comes-in', with: { who: M, words: p.mess.words, channel: 'whatsapp' } }] },
      { sight: { thing: `${row.title} ${M}`, press: [act.label] }, touch: 'done', press: act.label, offer: 'Want to answer that with one press?', yes: 'Yes, one press', first: `Here's the ${one}. One press.`, turn: 'Go ahead, press it.', then: `${He(c.mess)} knows. You didn't type a word.`, asks: 'And the one that\'s late?', picks: [{ say: 'Don\'t remind me' }, { say: 'Show me' }], or: ['You didn\'t stop what you were doing.'], moves: [{ press: act.label, on: `${row.title} ${M}` }, { rest: 1.2 }, { show: { talk: M } }, { until: back }] },
      tell,
    ],
    end: { sight: { lines: [] }, touch: 'open', offer: 'Want to see all of them on one page?', yes: 'Show me all', first: 'Now all of them, on one page.', then: 'Whose it is, where it stands, what\'s late.', picks: [DEMO, ELSE], or: ['It isn\'t in your head any more.'], moves: [{ rest: 1 }] },
  };
  return {
    three: [more, paid, less] as Troubles['three'],
    phone: { sight: { call: L }, touch: 'speak', as: L, first: 'Your hands are full, and the phone rings.', then: 'Answered. And nobody got up.', asks: 'How many called you since you walked in here?', picks: [{ say: 'Two or three', goes: 'end' }, { say: 'Too many', goes: 'end' }], also: [{ say: 'Put it together', goes: 'end' }, DEMO], moves: [{ do: 'call.comes-in', with: { who: L, why: /^(hi|hello|hey)\b/i.test(p.call.words) ? p.call.words.replace(/^(hi|hello|hey)[,!. ]*/i, `Hi, it's ${c.call}. `).replace(/(\. )([a-z])/, (_, a: string, b: string) => a + b.toUpperCase()) : `Hi, it's ${c.call}. ${p.call.words}`, answered: 'ai' } }] },
  };
}
export const WANT: Record<Want, string> = { more: 'made-quiet', paid: 'made-owes', less: 'made-where' };
