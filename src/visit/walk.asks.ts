/**
 * What somebody who knows his trade asks him, and what he hears when his answer stands there (Chaim, Dec 25, 1:29 PM: "it's like asking the right questions to be able to answer
 * with the right answers"). First always what splits the trade: alone, or with a team. His answer builds it in front of him (team.set, lead.to, lead.from, program.connect), and
 * then comes one thing more he didn't think of. The programs of each trade, and which of them are really ready, stand in data/industries/ways.ts. Nothing in here is asked that
 * changes nothing on the glass. `node scripts/check-walk.mjs` plays every way.
 */
import type { Args } from '@/assistant/types';
import { wayOf } from '@/data/industries/ways';

export interface Way {
  /** Alone, or how many. */ asks: string; picks: string[];
  /** He's alone: his calendar stands there, and the AI picks up. */ alone: string;
  /** {n} people: they stand there. */ team: string; /** He and one more. */ two?: string;
  /** Another thing, behind it: the worker's phone, or a new one that goes round. */ even: string; evenDoes: [string, Args];
  /** Where his new ones come from. */ from: string; froms: string[];
}
const ROAD: [string, Args] = ['crew.phone', {}], ROUND: [string, Args] = ['lead.to', { how: 'in turn', after: '5 minutes' }];
const PHONE = 'And this is your worker\'s phone. No prices, one button.', NEXT = 'And a new one nobody calls in five minutes goes to the next.';
const ANY: Way = { asks: 'Just you, or do you have a team?', picks: ['Just me', '3 people', '8 people'], alone: 'One calendar, all yours. You\'re busy, and it picks up the phone.', team: '{n} people, each one with their own calendar.', even: NEXT, evenDoes: ROUND, from: 'How do new people find you?', froms: ['Google', 'Facebook', 'Word of mouth'] };
const field = (asks: string, one: string, x: Partial<Way> = {}): Partial<Way> => ({ asks, picks: ['Just me', `3 ${one}`, `6 ${one}`], alone: 'One day, all yours. You\'re under a sink, and it picks up.', team: `{n} ${one}, and everybody's day stands there.`, even: PHONE, evenDoes: ROAD, froms: ['Google', 'Word of mouth', 'My website'], ...x });
const W: Record<string, Partial<Way>> = {
  'home-services': field('Just you, or do you have guys on the road?', 'guys'),
  electricians: field('Just you, or do you have guys on the road?', 'guys', { alone: 'One day, all yours. You\'re on a ladder, and it picks up.' }),
  construction: field('Just you, or do you have a crew?', 'men', { alone: 'One day, all yours. You\'re on a roof, and it picks up.' }),
  'solo-contractor': field('Always alone, or do you take a helper?', 'men', { picks: ['Always alone', 'A helper', '3 men'], alone: 'One day, all yours. You\'re on a ladder, and it picks up.' }),
  'property-management': { asks: 'Just you, or do you have a super and an office?', picks: ['Just me', 'A super', '5 people'], team: '{n} people, and every repair knows whose it is.', from: 'Where do people see your empty apartments?', froms: ['Zillow', 'Facebook', 'A sign outside'] },
  mortgage: {
    asks: 'Just you, or do you have loan officers?', picks: ['Just me', '3 officers', '6 officers'], alone: 'One calendar, all yours. You\'re with a client, and it picks up.', team: '{n} loan officers, each one with their own borrowers.', even: 'And a lead nobody calls in five minutes goes to the next.',
    from: 'Where do your borrowers come from?', froms: ['Realtors', 'Facebook', 'Zillow'],
  },
  insurance: { asks: 'Just you, or do you have agents?', picks: ['Just me', '3 agents', '8 agents'], team: '{n} agents, each one with their own customers.', from: 'Where do your new customers come from?', froms: ['Google', 'Referrals', 'Facebook'] },
  accounting: { asks: 'Just you, or more people in the office?', team: '{n} people, and every return knows whose it is.', froms: ['Referrals', 'Google', 'Word of mouth'] },
  'medical-dental': { asks: 'One doctor, or more?', picks: ['Just one', '2 doctors', '5 doctors'], alone: 'One chair, one calendar. The front desk is busy, and it picks up.', team: '{n} doctors, {n} calendars, side by side.', even: 'And a new patient goes to whoever has time first.', froms: ['Google', 'Word of mouth', 'Insurance list'] },
  'real-estate': { asks: 'Just you, or do you have agents?', picks: ['Just me', '4 agents', '12 agents'], alone: 'One calendar, all yours. You\'re in a showing, and it picks up.', team: '{n} agents, each one with their own buyers.', from: 'Where do your buyers come from?', froms: ['Zillow', 'Facebook', 'A sign outside'] },
  retail: { asks: 'Just you, or more people in the store?', alone: 'One place for everything. You\'re with a customer, and it picks up.', team: '{n} people, and everybody sees who\'s waiting.', froms: ['Instagram', 'Google', 'They walk in'] },
  'e-commerce': { asks: 'Just you, or do you have a team?', team: '{n} people, and nobody answers twice.', from: 'Where do your orders come from?', froms: ['My website', 'Instagram', 'Google'] },
  'salon-spa': { asks: 'Just you, or do others work there too?', alone: 'One calendar, all yours. Your hands are full, and it picks up.', team: '{n} chairs, {n} calendars, side by side.', froms: ['Instagram', 'Word of mouth', 'Google'] },
  'auto-repair': { asks: 'Just you, or do you have mechanics?', picks: ['Just me', '3 mechanics', '6 mechanics'], alone: 'One lift, one calendar. You\'re under a car, and it picks up.', team: '{n} mechanics, and every car knows whose it is.', froms: ['Google', 'Word of mouth', 'My website'] },
  'law-firm': { asks: 'Just you, or are there more lawyers?', picks: ['Just me', '3 lawyers', '8 lawyers'], alone: 'One calendar, all yours. You\'re in court, and it picks up.', team: '{n} lawyers, each one with their own matters.', from: 'Where do your clients come from?', froms: ['Referrals', 'Google', 'Facebook'] },
  restaurant: { asks: 'Who takes the parties, just you or more?', alone: 'One book for the parties. The kitchen is loud, and it picks up.', team: '{n} people, and everybody sees the same book.', from: 'How do parties find you?', froms: ['Google', 'Instagram', 'They call'] },
  coaching: { asks: 'Just you, or are there more coaches?', picks: ['Just me', '3 coaches', '8 coaches'], alone: 'One calendar, all yours. You\'re in a session, and it picks up.', team: '{n} coaches, each one with their own clients.', from: 'Where do your clients come from?', froms: ['Referrals', 'Facebook', 'Instagram'] },
  'event-venue': { asks: 'Just you, or do you have a staff?', alone: 'One book for every evening. You\'re in the hall, and it picks up.', team: '{n} people, and everybody sees the same evening.', from: 'How do families find you?', froms: ['Word of mouth', 'Google', 'Instagram'] },
  gym: { asks: 'Just you, or are there more coaches?', picks: ['Just me', '3 coaches', '8 coaches'], alone: 'One calendar, all yours. You\'re in a class, and it picks up.', team: '{n} coaches, each one with their own classes.', from: 'How do new members find you?', froms: ['Instagram', 'Google', 'A friend'] },
  'marketing-agency': { asks: 'Just you, or do you have a team?', team: '{n} people, each one with their own clients.', from: 'Where do your clients come from?', froms: ['Referrals', 'LinkedIn', 'My website'] },
  nonprofit: { asks: 'Just you, or more people who call donors?', alone: 'One list, one calendar. You\'re out, and it picks up.', team: '{n} people, each one with their own donors.', even: 'And a new donor goes to whoever\'s next.', from: 'Where do your donors come from?', froms: ['A campaign', 'Friends', 'My website'] },
  school: { asks: 'Who talks to the parents, just you or more?', alone: 'One calendar, all yours. You\'re in a class, and it picks up.', team: '{n} people, and every family knows who\'s theirs.', even: 'And a new family goes to whoever\'s next.', from: 'How do new families find you?', froms: ['Other parents', 'Google', 'An open day'] },
  'travel-agency': { asks: 'Just you, or do you have agents?', picks: ['Just me', '3 agents', '8 agents'], alone: 'One calendar, all yours. You\'re on a call, and it picks up.', team: '{n} agents, each one with their own trips.', froms: ['Word of mouth', 'Google', 'WhatsApp'] },
  staffing: { asks: 'Just you, or more people in the office?', team: '{n} people, each one with their own clients.', from: 'Where do your workers come from?', froms: ['Facebook', 'Indeed', 'Friends'] },
};
/** A business nobody wrote about gets its question and its word for the people from what kind of work it is (data/industries/ways.ts). */
export const wayOf_ = (trade: string): Way => { if (W[trade] || !trade) return { ...ANY, ...W[trade] }; const x = wayOf(trade); return { ...ANY, asks: x.ask, picks: [x.alone, `3 ${x.many}`, `6 ${x.many}`].map((p) => (p.length > 22 ? p.replace(/ (?:on|in|who) .*$/, '') : p)), team: x.out ? `{n} ${x.many}, and everybody's day stands there.` : `{n} ${x.many}, each one with their own customers.`, even: x.out ? PHONE : NEXT, evenDoes: x.out ? ROAD : ROUND }; };

const NUMBERS = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'];
/** "{n} guys, {n} columns." The first word is big, the second isn't. */
export const inWords = (line: string, n: number): string => { let i = 0; return line.replace(/\{n\}/g, () => (i++ ? (NUMBERS[n] ?? String(n)).toLowerCase() : NUMBERS[n] ?? String(n))); };
/** How many work there, said without being asked ("I'm a mortgage broker with six loan officers", "I got four guys"): only when he plainly says it. */
export const team = (words: string): boolean => /\b(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|a few|few|a couple(?: of)?|some)\s+(?:other |more |good |full.?time )?(?:loan )?(?:guys|men|workers|officers|brokers|agents|lawyers|attorneys|mechanics|doctors|dentists|coaches|trainers|employees|techs|technicians|drivers|crews?|helpers|people(?! (?:call|ask|come|want|a (?:day|week|month|year)))|people (?:in (?:the|my) office|work\w*|on (?:the|my) team)|of us)\b|\b(?:just|only) (?:me|myself)\b|\bby myself\b|\bi'?m (?:all )?alone\b|\bone[- ]man\b|\bme and my (?:wife|husband|brother|sister|son|father|partner)\b/i.test(words);
/** What people in his trade work with, until he says it himself. Which of them are really ready stands in data/industries/ways.ts. */
const USES: Record<string, string[]> = { mortgage: ['Encompass', 'Calyx', 'LendingPad'], 'home-services': ['QuickBooks', 'Housecall Pro', 'ServiceTitan'], electricians: ['QuickBooks', 'Jobber', 'Housecall Pro'], construction: ['QuickBooks', 'Buildertrend', 'Excel'], 'solo-contractor': ['QuickBooks', 'My phone', 'Paper'], 'property-management': ['AppFolio', 'Buildium', 'Yardi'], insurance: ['EZLynx', 'Applied Epic', 'HawkSoft'], accounting: ['QuickBooks', 'Drake', 'Lacerte'], 'medical-dental': ['Dentrix', 'Open Dental', 'Eaglesoft'], 'law-firm': ['Clio', 'MyCase', 'Outlook'], retail: ['Square', 'Shopify', 'Clover'], 'e-commerce': ['Shopify', 'WooCommerce', 'Mailchimp'], gym: ['Mindbody', 'Stripe', 'Excel'], restaurant: ['Toast', 'Square', 'Paper'] };
export const uses = (trade: string) => USES[trade] ?? ['QuickBooks', 'Google Calendar', 'Excel'];
/** "Just me", "me and my brother", "six guys", "we're a big office": how many work for him (0 = he's alone), and his own word for them. Nothing = that was no answer to it. */
export function people(words: string, many: (w: string) => number | undefined): { n: number; what?: string } | undefined {
  const w = words.toLowerCase().replace(/[’`]/g, "'").replace(/[.!?,]+$/, '').trim(), n = many(w.replace(/\b(?:one|a) of\b/g, '')), what = w.match(/\b(?:\d+|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|a few|few|a couple of|couple of|some) (?:other |more |good |full.?time )?((?:[a-z]+ )?(?:guys|men|workers|officers|brokers|agents|lawyers|attorneys|mechanics|doctors|dentists|coaches|trainers|employees|techs|technicians|plumbers|electricians|installers|drivers|crews|helpers|teachers|secretaries|girls|stylists|managers|recruiters))\b/)?.[1];
  if (/\b(?:just|only) (?:me|myself|one)\b|\balone\b|\bby myself\b|\bmyself\b|\bone[- ]man\b|\bsolo\b|\bno (?:team|one else|employees|workers|guys)\b|^\W*(?:me|one|1|no+|nobody|none|nobody else|i'm it|i am the agent|one doctor|one crew)$/.test(w)) return { n: 0 };
  if (/\b(?:me|i|just) and (?:my |a |an |one )(?:wife|husband|brother|sister|son|daughter|father|partner|helper|secretary|assistant|guy|man|super|friend)\b|^(?:a|an|one|my) (?:super|helper|partner|secretary|assistant|wife|husband|brother|son)\b|\bboth of us\b|\bthe two of us\b|\btwo of us\b/.test(w)) return { n: 1 };
  if (n && n > 0) return { n: Math.min(n, 40), what }; return /\b(?:team|crews?|staff|office|guys|men|workers|agents?|officers?|employees|people|yes|yeah|yep|of course|sure|others|company|more|managers|coaches|teachers|helpers|attorneys|mechanics|a few)\b/.test(w) ? { n: 4, what: undefined } : undefined;
}
