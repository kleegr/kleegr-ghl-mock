/**
 * The real cases of a trade as a visit, like the contractor's (../troubles.ts): whatever he presses on the empty screen, he sees his own trouble first, step by
 * step, and the free demo only later. One case for each want leads, the others come when he says it or presses "Show me more". She offers every step, he says yes.
 */
import type { Piece, Trouble, Troubles, Want } from '../troubles';
import { DEMO, ELSE, HEARS, PHONE } from '../visits/words';
import type { Case, CaseStep } from './types';
import { CASES as accounting } from './accounting';
import { CASES as autoRepair } from './auto-repair';
import { CASES as coaching } from './coaching';
import { CASES as eCommerce } from './e-commerce';
import { CASES as eventVenue } from './event-venue';
import { CASES as gym } from './gym';
import { CASES as insurance } from './insurance';
import { CASES as lawFirm } from './law-firm';
import { CASES as marketingAgency } from './marketing-agency';
import { CASES as medicalDental } from './medical-dental';
import { CASES as mortgage } from './mortgage';
import { CASES as nonprofit } from './nonprofit';
import { CASES as realEstate } from './real-estate';
import { CASES as restaurant } from './restaurant';
import { CASES as retail } from './retail';
import { CASES as salonSpa } from './salon-spa';
import { CASES as school } from './school';
import { CASES as staffing } from './staffing';
import { CASES as travelAgency } from './travel-agency';

/** Which case leads for more customers, for the money and for less headache, and who calls while his hands are full: the name, what they say, and where he is just then. */
interface Row { cases: Case[]; lead: [string, string, string]; call: [who: string, says: string, first: string] }
const ROWS: Record<string, Row> = {
  accounting: { cases: accounting, lead: ['letter-not-signed', 'refund-came', 'missing-paper'], call: ['Sarah Hirsch', 'I got a letter from the IRS. I owe $1,900!', 'It\'s tax season, and the phone rings.'] },
  'auto-repair': { cases: autoRepair, lead: ['the-loaner', 'car-left', 'key-at-night'], call: ['Chany Moskowitz', 'Hi, my brakes make a noise. Can I bring it in tomorrow?', 'You\'re under a car, and the phone rings.'] },
  coaching: { cases: coaching, lead: ['offer-out', 'forty-minutes', 'three-in-a-row'], call: ['Sarah Hirsch', 'My store is busy, and nothing stays in the bank. Can we talk?', 'You\'re in the middle of a session. The phone rings.'] },
  'e-commerce': { cases: eCommerce, lead: ['left-in-the-cart', 'shop-owes', 'where-is-it'], call: ['Sarah Hirsch', 'Hi, where is my order?', 'You\'re packing, and the phone rings.'] },
  'event-venue': { cases: eventVenue, lead: ['held-date', 'other-half', 'last-number'], call: ['Sarah Hirsch', 'Hi, is the hall free on a Sunday in March?', 'You\'re setting up, and the phone rings.'] },
  gym: { cases: gym, lead: ['came-once', 'month-not-paid', 'full-class'], call: ['Sarah Hirsch', 'Hi, can I come once and try it?', 'You\'re on the floor with a class. The phone rings.'] },
  insurance: { cases: insurance, lead: ['quiet-price', 'late-month', 'certificate'], call: ['Sarah Hirsch', 'There\'s water all over my basement!', 'It\'s late in the evening, and the phone rings.'] },
  'law-firm': { cases: lawFirm, lead: ['told-me-everything', 'bill-not-paid', 'whats-with-my-case'], call: ['Raizy Engel', 'I got a paper from the court. The date is next week.', 'You\'re in court, and the phone rings.'] },
  'marketing-agency': { cases: marketingAgency, lead: ['nice-talk-then-nothing', 'one-small-change', 'no-yes'], call: ['Benzion Tauber', 'Hi, I lease cars. What does a month with you cost?', 'You\'re in a meeting, and the phone rings.'] },
  'medical-dental': { cases: medicalDental, lead: ['plan-waits', 'the-small-part', 'empty-chair'], call: ['Isaac Blum', 'Hi, I broke a tooth. Can somebody see me today?', 'The front desk is busy, and the phone rings.'] },
  mortgage: { cases: mortgage, lead: ['old-letter', 'appraisal-not-paid', 'closing-moved'], call: ['Yitzy Friedman', 'Hi, I found a house. How much can I borrow?', 'You\'re at a closing, and the phone rings.'] },
  nonprofit: { cases: nonprofit, lead: ['gave-last-year', 'late-pledges', 'no-driver'], call: ['Sarah Hirsch', 'Hi, how can I help out this week?', 'You\'re loading the van, and the phone rings.'] },
  'real-estate': { cases: realEstate, lead: ['quiet-buyer', 'bought-with-another', 'owner-calls'], call: ['Bracha Seidel', 'How much is the house on Willow Lane? Can I see it?', 'You\'re showing a house, and the phone rings.'] },
  restaurant: { cases: restaurant, lead: ['asks-for-a-room', 'office-lunch', 'new-number'], call: ['Sarah Hirsch', 'Hi, do you have a table for eight tonight?', 'The place is full, and the phone rings.'] },
  retail: { cases: retail, lead: ['came-in-not-told', 'house-account', 'late-supplier'], call: ['Sarah Hirsch', 'Hi, do you have brown boots in a size 29?', 'The store is full, and the phone rings.'] },
  'salon-spa': { cases: salonSpa, lead: ['tried-one-on', 'deposit-open', 'ready-not-told'], call: ['Perl Jacobs', 'Hi, how much is a wash and set?', 'You\'re in the middle of a cut. The phone rings.'] },
  school: { cases: school, lead: ['loved-it', 'tuition-late', 'bus-late'], call: ['Sarah Hirsch', 'Hi, is there still a place in kindergarten?', 'The bell just rang, and so does the phone.'] },
  staffing: { cases: staffing, lead: ['big-order-quiet', 'paid-my-people', 'no-show'], call: ['Eli Mandel', 'I\'m sick, I can\'t come Tuesday', 'It\'s five in the morning, and the phone rings.'] },
  'travel-agency': { cases: travelAgency, lead: ['price-is-out-and-quiet', 'the-rest-is-late', 'the-airline-moved-it'], call: ['Sarah Hirsch', 'Hi, we want to go to Florida in January. Can we talk?', 'You\'re on the other line, and the phone rings.'] },
};

/** The word on the button, out of her question: "Should I remind Rachel, nicely?" gets "Yes, remind Rachel". */
export function yesTo(offer: string): string {
  const q = offer.split(/(?<=[.!?]) /).pop()!; if (/\bshow you\b|\bwant to (see|look|hear)\b/i.test(q)) return 'Show me'; if (/\bwant to read\b/i.test(q)) return 'Let me read it'; if (/\bring\b|let it\?/i.test(q)) return 'Yes, let it ring';
  const m = q.match(/^(?:And )?(?:Then )?[Ss]hould I (\w+)(?: (?:and )?([A-Z][\w']+))?/); return !m ? 'Yes, please' : m[2] ? `Yes, ${m[1]} ${m[2].replace(/'s$/, '')}` : 'Yes, do it';
}
const END: Record<Want, Piece> = {
  more: { sight: { piece: 'deal.all' }, touch: 'drag', offer: 'Want to see all of them on one board?', yes: 'Put it together', first: 'Now everybody, on one board.', then: 'You see where each one stands, and who went quiet.', picks: [DEMO, ELSE] },
  paid: { sight: { owing: true, most: 5 }, touch: 'open', offer: 'Want to see all your bills on one page?', yes: 'Put it together', first: 'Now all your bills, on one page.', then: 'Who paid and who didn\'t. You didn\'t call anybody.', picks: [DEMO, ELSE] },
  less: { sight: { day: 'tomorrow' }, touch: 'open', offer: 'Want to see your whole day on one page?', yes: 'Put it together', first: 'Now your day, on one page.', then: 'It isn\'t in your head any more.', picks: [DEMO, ELSE] },
};
const step = (x: CaseStep, last: boolean): Piece => ({ sight: x.sight, offer: x.offer, yes: yesTo(x.offer), first: x.moves?.length ? 'Watch.' : 'Here it is.', then: x.then, ...(x.ready ? { ready: x.ready } : {}), ...(x.moves ? { moves: x.moves } : {}), ...(last ? { picks: [PHONE, DEMO] } : { on: true }) });
const story = (c: Case, leads: boolean): Trouble => ({ key: c.key, want: c.want, pick: c.pick, hears: new RegExp(`\\b(?:${c.hears})${leads ? `|${HEARS[c.want]}` : ''}`, 'i'), pieces: c.steps.map((x, i) => step(x, i === c.steps.length - 1)), end: END[c.want] });
/** All of them, by the business's key. */
export const FROM_CASES: Record<string, Troubles> = Object.fromEntries(Object.entries(ROWS).map(([trade, { cases, lead, call }]) => {
  const of = (key: string) => { const c = cases.find((x) => x.key === key); if (!c) throw new Error(`${trade}: no case ${key}`); return story(c, true); };
  return [trade, { three: lead.map(of) as Troubles['three'], more: cases.filter((c) => !lead.includes(c.key)).map((c) => story(c, false)),
    phone: { sight: { call: call[0] }, touch: 'speak', as: call[0], first: call[2], then: 'Answered. And nobody got up.', asks: 'How many called you since you walked in here?', picks: [{ say: 'Two or three', goes: 'end' }, { say: 'Too many', goes: 'end' }], also: [{ say: 'Put it together', goes: 'end' }, DEMO], moves: [{ do: 'call.comes-in', with: { who: call[0], why: call[1], answered: 'ai' } }] } }];
}));
/** What brings a case up, in his words, for her offers (visit/offers.ts). */
export const casesOf = (trade: string): { key: string; want: Want; hears: string; offer: string; yes: string }[] => { const r = ROWS[trade]; return r ? [...r.lead.map((k) => r.cases.find((c) => c.key === k)!), ...r.cases.filter((c) => !r.lead.includes(c.key))].map((c) => ({ key: c.key, want: c.want, hears: c.hears, offer: c.steps[0].offer, yes: yesTo(c.steps[0].offer) })) : []; };
