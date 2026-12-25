/**
 * What stands there ready to press (Chaim, Dec 25, 1:55 PM: "it should have some pre-filled things that you can do"): real orders, in the words he'd say himself, and they go to
 * the same hands as a spoken one (Low.tsx). Always the ones that fit the page he looks at, in the words of his business. scripts/check-low.mjs runs every one of them in every business.
 */
import { hisWords } from '@/store/parts';
import { called } from '@/modules/opportunities/those';
import { useStore } from '@/store/useStore';
import type { Args } from '@/assistant/types';

/** `run`: the command, and what it gets. `looks`: it only shows something, nothing to take back. */
export interface Ask { say: string; run: [name: string, args: Args]; looks?: boolean }
type S = ReturnType<typeof useStore.getState>;
const people = (s: S) => (hisWords(s).Contacts ?? 'customers').toLowerCase(), cards = (s: S) => called(s as never, 2);
/** One plain word of his own ("patients", "loans"). "Cars in the shop" isn't one, and too long doesn't fit into the big letters. */
const fit = (x: string, or: string) => (/^(?!people)[a-z]{4,11}$/.test(x) ? x : or);

const ALL = {
  owes: { say: 'Who owes me money?', run: ['invoice.owing', {}], looks: true },
  remind: { say: 'Remind everybody who owes me', run: ['invoice.remind', { who: 'everybody', sure: 'yes' }] },
  bills: { say: 'Make me five bills', run: ['record.make', { what: 'invoices', how_many: 5 }] },
  prices: { say: 'Raise all my prices 10%', run: ['price.change', { what: 'all the prices', price: '10% more' }] },
  missed: { say: 'what if I miss a call?', run: ['call.comes-in', { answered: 'nobody' }] },
  writes: { say: 'Let somebody text me', run: ['message.comes-in', {}] },
  waiting: { say: 'Who waits for an answer?', run: ['message.waiting', {}], looks: true },
  week: { say: 'Fill up my next week', run: ['record.make', { what: 'appointments', how_many: 10, when: 'next week' }] },
  free: { say: 'when am I free?', run: ['calendar.free', {}], looks: true },
  late: { say: 'Finish all the late tasks', run: ['task.done', { which: 'the late ones' }] },
  month: { say: 'What came in this month?', run: ['report.read', { about: 'money', time: 'this month' }], looks: true },
  review: { say: 'Answer all my reviews', run: ['review.answer', { which: 'all of them' }] },
  best: { say: 'Who are my best customers?', run: ['report.best', {}], looks: true },
} satisfies Record<string, Ask>;
type Key = keyof typeof ALL | 'fifty' | 'twenty' | 'won' | 'big';
const own = (s: S): Record<'fifty' | 'twenty' | 'won' | 'big', Ask> => ({
  fifty: { say: `Make me fifty ${fit(people(s), 'customers')}`, run: ['record.make', { what: 'customers', how_many: 50 }] },
  twenty: { say: `Add twenty ${fit(cards(s), 'cards')}`, run: ['record.make', { what: 'opportunities', how_many: 20 }] },
  won: { say: 'I won the three biggest', run: ['deal.won', { which: 'the three biggest' }] },
  big: { say: 'Put the biggest on top', run: ['deal.sort', { by: 'amount' }], looks: true },
});

/** The page he looks at, and what one says there. The first four that fit; anywhere else the first line. */
const HERE: [RegExp, Key[]][] = [
  [/^\/opportunities/, ['twenty', 'won', 'big', 'fifty', 'missed']],
  [/^\/contacts/, ['fifty', 'writes', 'best', 'owes', 'missed']],
  [/^\/(payments|field-services\/(invoices|estimates))/, ['remind', 'bills', 'prices', 'owes', 'month']],
  [/^\/(calendars|field-services)/, ['week', 'free', 'missed', 'twenty', 'late']],
  [/^\/(conversations|phone|mail|whatsapp)/, ['writes', 'missed', 'waiting', 'remind', 'week']],
  [/^\/reputation/, ['review', 'missed', 'best', 'fifty']],
  [/^\/reporting/, ['month', 'best', 'owes', 'fifty']],
  [/^\/(tasks|productivity)/, ['late', 'week', 'fifty', 'owes']],
  [/^\/automations/, ['missed', 'writes', 'remind', 'week']],
];
const ANY: Key[] = ['fifty', 'owes', 'missed', 'week', 'late', 'month'];
/** Every one there is, for the check. */
export const every = (s: S = useStore.getState()): Record<string, Ask> => ({ ...ALL, ...own(s) });
/** The ones that stand there now. `did`: what he pressed already goes to the end. */
export function ready(path: string, n: number, did: string[] = [], s: S = useStore.getState()): (Ask & { key: string })[] {
  const all = every(s), l = [...new Set([...(HERE.find(([re]) => re.test(path))?.[1] ?? []), ...ANY])], fresh = l.filter((k) => !did.includes(k)); return [...fresh, ...l.filter((k) => did.includes(k))].slice(0, n).map((k) => ({ ...all[k], key: k }));
}
export const BACK: Ask = { say: 'Take that back', run: ['take.back', {}], looks: true };
