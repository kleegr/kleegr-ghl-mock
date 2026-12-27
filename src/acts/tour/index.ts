/**
 * ACT 2, THE TOUR (Chaim, Dec 27, 12:59 AM: "start with a general overview of the platform before getting into the specific needs of that person"; 1:06 AM: "all-in-one unified inbox, everything in one place").
 * Not one feature after the other: ONE new customer of his own trade goes the whole way, and at every stop something really happens on the real page. It begins and ends at the inbox.
 * The words of each trade: ways.ts. What happens in his Kleegr: her.ts. The way at the bottom, with everything that flies: Way.tsx. scripts/check-tour-act.mjs plays it in all trades.
 *   the long one     all of them, about 90 seconds
 *   the short one    meet, inbox, day, paid, one: about 30. When `knows.hurry` is there, also in the middle of the long one
 */
import type { Act, Ctx, Stop } from '@/director/types';
import { useStore } from '@/store/useStore';
import { allIn, answers, billed, carded, comes, hangsUp, her, knows, lands, letGo, lit, moved, moves, pays, picksUp, reminder, reminds, rings, saysYes, sends, SIGNS, talkOf, thanks, total, types, worth, type Kept } from './her';
import { clears, flies, FLIGHT, useSigns } from './signs';
import { Way } from './Way';

const S = useStore.getState, usd = (n: number) => `$${Math.round(n).toLocaleString('en-US')}`, Up = (w: string) => w[0].toUpperCase() + w.slice(1);
/** She, her, her number. He, him, his number. */
const who = (k: Kept) => (k.way.she ? { she: 'she', her: 'her', hers: 'her' } : { she: 'he', her: 'him', hers: 'his' });
const SHORT = ['meet', 'inbox', 'day', 'paid', 'one'];
export const short = (c: Pick<Ctx, 'knows'>) => !!c.knows.hurry;
const alone = (c: Ctx) => /^(?:just me|1|one|alone|me|nobody)\b/i.test(c.knows.team ?? '');
/** The first sentence at the inbox takes up what he said: how his customers reach him. */
const inbox = (c: Ctx) => (/whats/i.test(c.knows.reach ?? '') ? 'WhatsApp, a call, a text, an email. It all lands in one inbox.' : 'A call, a text, a WhatsApp, an email. It all lands in one inbox.');
const before = (minutes: number) => (minutes >= 2880 ? 'Two days before' : minutes >= 1440 ? 'The day before' : 'A few hours before');
/** Something flies up, and what it brings stands there when it lands. */
async function brings(c: Ctx, what: Parameters<typeof flies>[0], to: Parameters<typeof flies>[1], f: () => void) { flies(what, to); await c.wait(FLIGHT); f(); }
const line = (k: Kept) => { const id = talkOf(k.id); return id ? { id } : 'conversations.list'; };

export const act: Act = {
  id: 'tour', title: 'The way of one customer', Own: Way,
  begins: (c) => { if (typeof location === 'object' && /[?#&]way=short\b/.test(`${location.search}${location.hash}`)) c.knows.hurry ??= 'yes'; useSigns.setState({ name: her(c).way.first, flights: [] }); },
  ends: () => { clears(); letGo(); },
  stops: (): Stop[] => ([
    { id: 'meet', name: 'The customer', view: 'light', light: 'person', say: (c) => { const { first, trouble } = her(c).way; return `Meet ${first}. ${trouble}`; }, least: 2400 },

    { id: 'inbox', name: 'One inbox', page: '/conversations', light: 'message', say: inbox, least: 3000,
      do: async (c) => {
        const k = her(c); if (!k.said.includes('call')) { rings(k); try { await c.wait(short(c) ? 700 : 1000); picksUp(k); await c.wait(short(c) ? 700 : 1300); } finally { hangsUp(); } }
        for (const x of SIGNS) { if (k.said.includes(x)) continue; await brings(c, x, talkOf(k.id) ? { id: talkOf(k.id)! } : 'conversations.list', () => comes(k, x)); if (x === 'call') S().setFocus('conversation', k.id); await c.wait(short(c) ? 260 : 480); }
        S().setFocus('conversation', k.id); await c.point(line(k)); await c.say('Same customer, same line. Nobody asks who wrote where.');
      },
      ask: (c) => (short(c) ? undefined : { key: 'reach', q: 'How do people reach you?', answers: ['They call', 'WhatsApp', 'Everything at once'] }) },

    { id: 'answer', name: 'The answer', page: '/conversations', light: 'message', say: 'And it answers by itself. You were asleep.',
      do: async (c) => {
        const k = her(c); allIn(k); S().setFocus('conversation', k.id); await c.wait(700); answers(k); await c.wait(60); await c.point({ text: S().messages.filter((m) => m.conversationId === talkOf(k.id) && m.auto).pop()?.body.slice(0, 40) ?? k.way.first });
        if (!k.said.includes('yes')) { try { types(k, true); await c.wait(1300); } finally { types(k, false); } } saysYes(k); await c.wait(60); await c.point({ text: k.way.yes }); await c.wait(500);
      } },

    { id: 'person', name: 'Everything about her', page: (c) => { const k = her(c); allIn(k); S().setFocus('contact', k.id); return '/contacts'; }, light: 'person', say: (c) => { const k = her(c), w = who(k); return `${Up(w.hers)} name, ${w.hers} number, ${k.way.thing}. Nobody typed that in.`; },
      do: async (c) => { const k = her(c); S().setFocus('contact', k.id); await c.wait(300); await c.point({ text: `${k.way.first} ${k.way.last}` }); await c.wait(500); knows(k); await c.wait(120); const [name] = Object.keys(k.way.about); await c.point({ text: name }); await c.wait(1000); } },

    { id: 'day', name: 'The calendar', page: (c) => { lit({ hours: [her(c).at] }); return '/calendars'; }, light: 'calendar', say: (c) => `${Up(who(her(c)).she)} picked the hour alone. No phone tennis.`, least: 2600,
      do: async (c) => { const k = her(c); if (!k.visit) { lit({ hours: [k.at] }); await c.wait(300); await brings(c, 'day', 'calendars.offered', () => { const id = lands(k); lit({ visit: id }); }); } else lit({ visit: k.visit }); await c.wait(120); await c.point({ id: k.visit! }); await c.wait(700); } },

    { id: 'board', name: 'The board', page: (c) => { const k = her(c); if (k.card) lit({ card: k.card }); return '/opportunities'; }, light: 'paper', say: (c) => `Every job is a card. ${Up(who(her(c)).hers)} card says ${usd(worth(her(c)))}.`,
      do: async (c) => {
        const k = her(c); if (!k.card) await brings(c, 'card', 'opportunities.stageColumn', () => { lit({ card: carded(k) }); }); else lit({ card: k.card }); await c.wait(160); await c.point({ id: k.card! });
        for (const n of moves(k)) { await c.wait(650); moved(k, n); await c.wait(120); await c.point({ id: k.card! }); } await c.wait(300);
      },
      ask: (c) => (short(c) ? undefined : { key: 'team', q: 'You have a team?', answers: ['Just me', 'A few people', 'More than ten'] }) },

    { id: 'rule', name: 'By itself', skip: (c) => !reminder(her(c)), page: (c) => `/automations/workflow/${reminder(her(c))!.id}`, light: 'gear',
      say: (c) => `${before(reminder(her(c))!.before)}, the reminder goes out by itself. ${alone(c) ? 'And you work alone?' : 'Nobody has to remember.'}`,
      do: async (c) => { const k = her(c), r = reminder(k)!; await c.wait(200); await c.point({ id: r.trigger }); await c.wait(900); await c.point({ id: r.step }); await c.wait(500); if (!k.said.includes('reminder')) { flies('sms', { id: r.step }, true); reminds(k); } await c.wait(900); } },

    { id: 'paid', name: 'Paid', page: (c) => { const k = her(c); allIn(k); S().setFocus('invoice', billed(k)); return '/payments'; }, light: 'coin', say: (c) => { const w = who(her(c)); return `Job done? ${Up(w.she)} pays on ${w.hers} phone. ${usd(total(her(c)))}, it's yours.`; }, least: 2600,
      do: async (c) => { const k = her(c); S().setFocus('invoice', billed(k)); await c.wait(500); if (!k.said.includes('sent')) { flies('sms', 'payments.invoiceDetail', true); sends(k); await c.wait(900); } if (!k.said.includes('paid')) await brings(c, 'coin', { text: 'Sent', near: S().invoices.find((x) => x.id === k.bill)?.number }, () => pays(k)); await c.wait(120); await c.point({ text: 'Paid' }); await c.wait(800); } },

    { id: 'stars', name: 'The review', page: '/reputation?tab=reviews', light: 'star', say: 'Then it asks for the review. Five stars. Of course.',
      do: async (c) => { const k = her(c); if (!k.review) await brings(c, 'star', 'reputation.reviews', () => { thanks(k); }); await c.wait(120); await c.point({ id: k.review! }); await c.wait(900); } },

    { id: 'one', name: 'All in one place', page: '/conversations', light: 'message', say: 'One customer, one place. And you didn\'t lift a finger.', least: 3600,
      do: async (c) => {
        const k = her(c); allIn(k); lit({}); S().setFocus('conversation', k.id); await c.wait(300); for (const x of (short(c) ? ['call', 'day', 'coin'] : ['call', 'day', 'card', 'sms', 'coin', 'star']) as Parameters<typeof flies>[0][]) { flies(x, line(k)); await c.wait(110); }
        const t = typeof document === 'undefined' ? null : document.querySelector<HTMLElement>('[data-tour="conversations.thread"]'); t?.scrollTo?.({ top: 0, behavior: 'smooth' }); await c.wait(1300); t?.scrollTo?.({ top: t.scrollHeight, behavior: 'smooth' }); await c.wait(700); await c.point(line(k)); await c.wait(500);
      } },
  ] as Stop[]).map((s) => ({ ...s, skip: (c: Ctx) => (short(c) && !SHORT.includes(s.id)) || !!s.skip?.(c) })),
};
/** The same, by its own name: for the checks, where `act` is something else. */
export { act as tour };
