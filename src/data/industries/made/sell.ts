/** Lane 12. What she asks and offers in a business nobody prepared (the shape is lane 4's, data/sell.ts): out of his own lines, and after that what fits the way he works. */
import type { Kind, Offer, Sell } from '@/data/sell';
import { low } from './build';
import type { Pack } from './pack';
import { KINDS } from './kinds';

type Row = [key: string, fits: string, hears: string, says: string, yes: string, word: string, piece: string, kind: Kind, args?: Record<string, unknown>];
/** `fits`: the letters of the kinds it's for (modules/steps/offers.ts), * = everybody. */
const MORE: Row[] = [
  ['call', '*', 'phone|calls?|busy|pick up|missed', 'Want to hear who picks up when you can\'t? You call.', 'Yes, I call', 'Go ahead, call.', 'call', 'phone'],
  ['onway', 'o', 'on (the|my) way|where (is|are)|late|driver|truck|van', 'Want them to know when your guy is on the way?', 'Yes, show me', 'One button in the van.', 'work.onway', 'team'],
  ['book', 'it', 'book|appointments?|schedule|times?|when can|lessons?', 'Want them to pick the hour themselves?', 'Yes, show me', 'The hours they see.', 'book', 'calendar'],
  ['class', 't', 'class(es)?|groups?|places|full|spots', 'Want to see one group with its places?', 'Show me', 'Who comes, who waits.', 'class', 'calendar'],
  ['three', 'fr', 'deposit|parts|payments?|balance', 'Want the price in three parts, each asked for by itself?', 'Yes, show me', 'In three parts.', 'invoice.thirds', 'bill'],
  ['many', 'gwf', 'tell (them|everybody)|new things|season|specials?|advertis', 'Should I write to everybody who bought before?', 'Yes, show me', 'One text, to all of them.', 'text.many', 'text'],
  ['date', 'crb', 'every year|once a|runs? out|expires?|deadline|dates?|remind|forget', 'Want it to remind them before the date?', 'Yes, show me', 'The next one.', 'own.date', 'list'],
  ['sign', 'orcfbs', 'sign|agreed|contract|never said|papers?', 'Want it signed on the phone?', 'Yes, show me', 'A name on it.', 'paper.sign', 'paper'],
  ['missed', '*', 'missed|couldn.?t pick up|call(ed)? back|voicemail|at night', 'Want a text to go out when you missed one?', 'Yes, show me', 'When you missed one.', 'rule', 'rule', { name: 'missed call' }],
  ['stars', '*', 'more (work|customers|jobs)|reviews?|google|word of mouth', 'Should I ask a happy one for a review?', 'Yes, ask', 'Asking.', 'review.ask', 'reviews'],
  ['day', 'oif', 'calendar|today|schedule|tomorrow|where do i', 'Want to see your day, hour by hour?', 'Show me', 'Your day.', 'day', 'calendar'],
  ['shelf', 'gw', 'online|shop|website|order', 'Want them to order at two in the morning?', 'Yes, show me', 'Your shelf, always open.', 'shop', 'site'],
  ['form', 'cbst', 'ask(s|ing)? the same|details|information|sign up|form', 'Want them to fill in the details themselves?', 'Yes, show me', 'What they fill in.', 'form', 'site'],
];
export function sellOf(p: Pack): Sell {
  const letters = KINDS[p.kind].letters, offers: Offer[] = [
    { key: 'quiet', hears: 'no answer|disappear|never call|quotes?|prices?|think about it|getting|more (work|customers|jobs)', says: 'Should I ask one who never answered your price?', yes: 'Yes, ask', word: 'Asking now.', what: { story: 'made-quiet', n: 1 }, kind: 'text' },
    { key: 'where', hears: 'ask(s|ing)? me|is it ready|where|when|all day|every five minutes|calls? me|headache|too many', says: 'Want to answer the one they ask all day with one press?', yes: 'Yes, show me', word: 'One press. Watch.', what: { story: 'made-where', n: 1 }, kind: 'list' },
    { key: 'pay', hears: 'don.?t pay|owes?|late|chas|collect|paid|money|bills?', says: 'Should I ask one of them for the money, nicely?', yes: 'Yes, ask', word: 'Asking, nicely.', what: { story: 'made-owes', n: 1 }, kind: 'bill' },
    { key: 'never', hears: 'never (agreed|said|ordered|told)|argu|fight|sign(ed)?|said .* different', says: 'Want to see how the "I never agreed" ends?', yes: 'Show me that one', word: 'Here it comes.', what: { story: 'made-owes', n: 2 }, kind: 'paper' },
    ...MORE.filter(([, f]) => f === '*' || [...letters].some((x) => f.includes(x))).map(([key, , hears, says, yes, word, piece, kind, args]): Offer => ({ key, hears, says, yes, word, what: { piece, ...(args ? { args } : {}) }, kind })),
  ];
  const one = low(p.one), many = low(p.many);
  return { asks: { open: { says: `What's harder by you, getting new ${many} or getting paid?`.split(' ').length <= 12 ? `What's harder by you, getting new ${many} or getting paid?` : 'What\'s harder by you, getting them or getting paid?', picks: { 'Getting them': 'quiet', 'Getting paid': 'pay', 'Everybody calls me': 'where' } }, more: { says: `Somebody asks about a ${one}. Do you know it, or do you go look?`, picks: { 'I go look': 'where', 'It\'s in my head': 'where' } } }, offers };
}
