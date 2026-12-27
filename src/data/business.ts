/**
 * One business, described in a few lines. Everything in the demo is made out of this:
 * customers, chats, deals, calendar, jobs, bills, rules, reviews, the AI's knowledge.
 * Change the plan and the whole account is another business, with nothing left of the one before.
 */
import { HOME_WORDS, type OfficeWords } from './industries/office-words';
import type { Channel, FieldType, Show, Step, TriggerKind } from '@/types';

export interface PlanService { name: string; price: number; minutes: number; category?: string; about?: string }
export interface PlanProduct { name: string; price: number; about?: string }
export interface PlanChat { channel?: Channel; /** The customer first, then us, turn about. */ words: string[]; subject?: string }
/**
 * An automation of this trade. `when` and `steps` are plain words (src/data/rules.ts makes real steps out of them);
 * a step that words can't say stands there as a step: { kind: 'crowd', who: 'Workers: Free = Yes', text: '...', then: [...], others: '...' }.
 */
export interface PlanRule {
  name: string;
  when: string;
  steps: (string | PlanStep)[];
  on?: boolean;
  /** What starts it, when the words alone could be read two ways. */
  kind?: TriggerKind;
  only?: string;
  /** For "wrote": only when one of these stands in it. */
  says?: string;
  /** For "wrote": only somebody who isn't on the board yet. */
  fresh?: boolean;
  /** Also in the evening and early in the morning. Without it texts wait for office hours. */
  always?: boolean;
  /** How it's shown side by side: who does it, his words, what he answers. */
  show?: Show;
}
export type PlanStep = Omit<Partial<Step>, 'then' | 'yes' | 'no'> & { kind: Step['kind']; then?: (string | PlanStep)[]; /** For "if": what happens each way. */ yes?: (string | PlanStep)[]; no?: (string | PlanStep)[] };
export interface PlanStaff { name: string; title: string; field?: boolean; /** What he may open. Nothing said: no money for who goes out, everything for the office. */ sees?: 'all' | 'own' | 'no-money' }
export interface PlanDeal { what: string; amount: number; /** 1 = the first step of the board. */ step?: number }
export interface PlanList { one: string; many: string; icon?: string; fields: { name: string; type?: FieldType; options?: string[] }[]; rows: (string | number | boolean)[][] }

export interface BusinessPlan {
  name: string;
  owner: string;
  /** What it does, in the owner's own words. */
  trade: string;
  town: string;
  color: string;
  work: { one: string; many: string };
  services: PlanService[];
  products: PlanProduct[];
  /** The last two steps are always won and lost, in the owner's words. */
  board: { name: string; steps: string[]; /** Where a job goes when the price got a yes. */ yes?: string };
  calendars: string[];
  staff: PlanStaff[];
  chats: PlanChat[];
  deals: PlanDeal[];
  visits: string[];
  tasks: string[];
  reviews: { stars: number; words: string }[];
  rules: PlanRule[];
  faq: { q: string; a: string }[];
  gaps: string[];
  lists: PlanList[];
  tickets: string[];
  projects: string[];
  /** The page where people sign up on his website. Without it, made out of the services. */
  signUp?: PlanSignUp;
  /** What somebody new writes first, the way people really ask here: "Hi, do you have a one bedroom?" */
  asks?: string;
  /** One of the ready trades in data/industries: its own people, boards, papers and calls go over what's made here. */
  kit?: string;
  /** How big he is, when his trade stands there in that size (industries/deep). */
  size?: import('./industries/kit').Size;
  /** The numbers he said about his business: people, places, jobs at once. */
  told?: { people?: number; places?: number; jobs?: number; how?: 'makes' | 'cases' | 'drives' | 'homes' };
  /** What the marketing pages say in this trade. Without it, made out of the services. */
  office?: OfficeWords;
  /** What he put on his WhatsApp Status, the newest first. */
  statuses?: string[];
  /** What this trade's owner doesn't need, what he calls things, and his own pieces. */
  parts?: import('@/store/parts').Shape;
  /** Several get asked the same thing at once ("can you come Monday?"): what one of them asks back first. */
  askBack?: string[];
  /** Who the customers are, in the order of the contacts: what each one wants and says (src/people). */
  /** Alone, or so many people: the two ways a business can stand (data/team.ts). None = the way it was written. */
  way?: import('./team').TeamWay;
  people?: { wants?: string; asks?: string; manner?: 'short' | 'warm' | 'careful' | 'busy' | 'formal'; knows?: { about: string; says: string }[] }[];
}
export interface PlanSignUp { title: string; text?: string; /** The one question, with what to pick from. */ question: string; options: string[]; button?: string; thanks?: string; more?: { name: string; type?: FieldType; options?: string[] }[] }

export const OWNER = 'Mendy Fried';

const HOME: BusinessPlan = {
  name: 'Maple Hill Home Services',
  owner: OWNER,
  trade: 'Heating, cooling, plumbing and electric for homes',
  town: 'Spring Valley',
  color: '#1f6f54',
  office: HOME_WORDS,
  work: { one: 'Job', many: 'Jobs' },
  services: [
    { name: 'In-home estimate', price: 0, minutes: 45, category: 'Estimates', about: 'We come, look and give you a price in writing.' },
    { name: 'Boiler tune-up', price: 189, minutes: 60, category: 'Heating', about: 'Cleaning, safety check and a new filter.' },
    { name: 'AC tune-up', price: 149, minutes: 60, category: 'Cooling', about: 'Coils, coolant and drain, before the hot days.' },
    { name: 'Drain cleaning', price: 175, minutes: 60, category: 'Plumbing', about: 'One drain, up to 50 feet.' },
    { name: 'Leak repair', price: 225, minutes: 120, category: 'Plumbing', about: 'Find it, fix it, dry it.' },
    { name: 'Water heater repair', price: 380, minutes: 120, category: 'Plumbing', about: 'Parts for the usual repairs are on the truck.' },
    { name: 'Thermostat installation', price: 240, minutes: 60, category: 'Heating', about: 'With the thermostat, set up on your phone.' },
    { name: 'Water heater replacement', price: 1850, minutes: 240, category: 'Plumbing', about: '50 gallon, old one taken away.' },
    { name: 'Electrical panel upgrade', price: 2450, minutes: 360, category: 'Electric', about: '200 amp, permit included.' },
    { name: 'Boiler replacement', price: 6900, minutes: 480, category: 'Heating', about: 'High efficiency, one day, 10 year warranty on parts.' },
  ],
  products: [
    { name: 'Furnace filter, 16 x 25', price: 28 },
    { name: 'Smart thermostat', price: 165 },
    { name: 'Water alarm', price: 45 },
    { name: 'Yearly service plan', price: 29, about: 'Every month. Two tune-ups a year and no fee for coming out.' },
  ],
  board: { name: 'Jobs', steps: ['New call', 'Estimate booked', 'Estimate sent', 'Thinking it over', 'Said yes', 'Won', 'Lost'] },
  calendars: ['In-home estimate', 'Service visit', 'Office'],
  staff: [
    { name: 'Rivky Adler', title: 'Office manager' },
    { name: 'Shaya Roth', title: 'Heating and cooling', field: true },
    { name: 'Luis Ortega', title: 'Plumbing', field: true },
    { name: 'Yossi Landau', title: 'Electric', field: true },
  ],
  chats: [
    { channel: 'sms', words: ['Hi, no hot water since this morning. Can somebody come today?', 'Hi! Yes. Luis can be there between 1 and 3. Does that work?', 'Yes please. 14 Maple Lane, side door', 'You\'re in. You\'ll get a text when he\'s on the way.', 'Thank you!! There\'s also a drip under the kitchen sink, can he look at it too?'] },
    { channel: 'whatsapp', words: ['How much is a new boiler, about? House is 2,400 square feet', 'Depends on the house. Shaya comes, measures and gives you a price in writing. No charge for that.', 'Ok when', 'Monday at 10 or Tuesday at 2?', 'Tuesday 2'] },
    { channel: 'email', subject: 'Estimate for the panel upgrade', words: ['Thanks for coming by. Could you send me the estimate for the panel, and does it include the permit?', 'Attached. Yes, the permit and the inspection are in the price.', 'Looks good. My husband wants to know if you can do it before the 15th.'] },
    { channel: 'webchat', words: ['Do you work in Pomona?', 'Yes, every day. What do you need done?', 'Two bathrooms drain very slowly', 'We can come tomorrow morning at 9 or 11. Drain cleaning is $175 for one.', '9 is good'] },
    { channel: 'sms', words: ['Did you get my message about the invoice? I think I paid it twice', 'Let me look... You\'re right, two payments came in on the 3rd. I\'m sending one back today.', 'Thanks for being so quick'] },
    { channel: 'whatsapp', words: ['The thermostat you put in shows E4', 'Take it off the wall, wait ten seconds and put it back. Does it still show?', 'Gone! You\'re a lifesaver'] },
    { channel: 'facebook', words: ['Saw the truck on our street. Do you do central air for an attic apartment?', 'We do. Could you send a picture of the attic?', 'Sending tonight'] },
    { channel: 'sms', words: ['Can we move tomorrow to after 12? I\'m in the city in the morning', 'Sure. 12:30 with Yossi?', 'Perfect'] },
    { channel: 'instagram', words: ['Love the before and after of that boiler room. Where are you located?', 'Thank you! Spring Valley, and we go all over Rockland.', 'Ok, I\'ll call next week'] },
    { channel: 'email', subject: 'Service plan', words: ['We\'d like the yearly plan for our three rental houses. Is there a price for three?', 'Yes, $75 a month for all three, two visits a year in each.', 'Please send the paper to sign.'] },
    { channel: 'webchat', words: ['Is anybody there? Water is coming through the ceiling', 'Yes. Turn the main valve off, it\'s usually where the water comes into the house. Luis is calling you right now.', 'Found it. Thank you'] },
    { channel: 'sms', words: ['Your guy left his flashlight here', 'Ha, thank you! Luis will pick it up on Thursday.'] },
  ],
  deals: [],
  visits: [],
  tasks: ['Call back about the boiler price', 'Order the 200 amp panel', 'Send the permit papers to the town', 'Pick up the flashlight', 'Ask about the three rental houses', 'Pay the parts supplier', 'New tires for the second truck', 'Send pictures of the attic job', 'Check the warranty on the water heater', 'Close last month\'s bills'],
  reviews: [
    { stars: 5, words: 'Called at 8, they were here at 10, hot water by 12. And they left the floor cleaner than before.' },
    { stars: 5, words: 'Shaya explained everything and didn\'t try to sell me a new boiler when a part was enough.' },
    { stars: 2, words: 'Waited a whole afternoon and nobody told me they were running late. The work itself was fine.' },
    { stars: 5, words: 'Fair price, in writing, and it stayed that price.' },
    { stars: 4, words: 'Good work. Took one visit more than planned because of a part.' },
    { stars: 5, words: 'They texted me when they were on the way. Such a small thing, and nobody else does it.' },
    { stars: 5, words: 'The panel was done in one day, permit and all.' },
    { stars: 3, words: 'Nice people, but I had to call twice for the bill.' },
  ],
  rules: [],
  faq: [
    { q: 'Where do you work?', a: 'All of Rockland, and nearby in Orange and Bergen.' },
    { q: 'Do you charge for an estimate?', a: 'No. We come, look and give you the price in writing.' },
    { q: 'When are you open?', a: 'Sunday to Thursday 9 to 6, Friday until 1.' },
    { q: 'Do you give a warranty?', a: 'One year on our work, and the maker\'s warranty on parts.' },
    { q: 'How can I pay?', a: 'Card from your phone, check or bank transfer.' },
  ],
  gaps: ['Do you also clean dryer vents?', 'Can I pay the boiler in payments?'],
  lists: [
    { one: 'Equipment', many: 'Equipment', icon: 'wrench', fields: [{ name: 'Unit' }, { name: 'Customer', type: 'customer' }, { name: 'Brand' }, { name: 'Installed', type: 'date' }, { name: 'Warranty ends', type: 'date' }, { name: 'Next service', type: 'date' }, { name: 'Condition', type: 'choice', options: ['Good', 'Watch it', 'Replace soon'] }],
      rows: [['Boiler', 1, 'Weil', -900, 120, 14, 'Good'], ['Water heater', 2, 'Bradley', -2100, -60, 6, 'Watch it'], ['Central air', 4, 'Carrow', -1500, 300, 95, 'Good'], ['Boiler', 6, 'Peerling', -5200, -1700, 9, 'Replace soon'], ['Electrical panel', 7, 'Square', -300, 3300, 200, 'Good'], ['Water heater', 9, 'Bradley', -3000, -900, 21, 'Replace soon'], ['Thermostat', 11, 'Nestor', -40, 690, 325, 'Good']] },
  ],
  tickets: ['Paid twice by mistake', 'The pilot light went out again', 'Wrong name on the invoice', 'Floor got scratched', 'Needs a letter for the insurance', 'When does the part come in?'],
  projects: ['12 apartments, new heating', 'Second truck', 'Winter service plans'],
};

export const HOME_PLAN: BusinessPlan = HOME;

const low = (s: string) => (/^[A-Z][a-z]/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);

/** Fills in what nobody said, out of the services. Not a word of another trade gets in. */
export function completePlan(p: Partial<BusinessPlan> & { board?: Partial<BusinessPlan['board']> }): BusinessPlan {
  const trade = p.trade?.trim() || 'My business';
  const services = p.services?.length ? p.services : [{ name: 'First appointment', price: 0, minutes: 30 }, { name: 'Standard order', price: 250, minutes: 60 }, { name: 'Large order', price: 950, minutes: 120 }];
  const s = (i: number) => services[i % services.length];
  const n = (i: number) => low(s(i).name);
  const usd = (x: number) => '$' + x.toLocaleString('en-US');
  const price = (i: number) => (s(i).price ? `${s(i).name} is ${usd(s(i).price)}.` : 'There\'s no charge for that.');
  const many = low(p.work?.many ?? 'Orders');
  const one = low(p.work?.one ?? 'Order');
  const steps = p.board?.steps?.length ? [...p.board.steps] : ['New', 'Talked', 'Price sent', 'Thinking it over', 'Said yes', 'Won', 'Lost'];
  const chats: PlanChat[] = [
    { channel: 'sms', words: [`Hi, I need ${n(0)}. When do you have time?`, 'Hi! Tomorrow at 11 or at 3. Which is better?', '3 is good', 'You\'re in for 3. You\'ll get a reminder.', 'Thank you. Should I bring anything?'] },
    { channel: 'whatsapp', words: [`How much is ${n(1)}?`, price(1), 'Ok, I have to ask at home. I\'ll let you know'] },
    { channel: 'email', subject: s(2).name, words: [`Could you send me a price for ${n(2)}, in writing?`, `Here it is. ${price(2)} Everything we talked about is in there.`, 'Looks good. Can it be ready before the 15th?'] },
    { channel: 'webchat', words: ['Are you open on Sunday?', 'Yes, from 9 to 6. What do you need?', `${s(3).name}, for two`, 'Sunday at 10 or at 1?', '10'] },
    { channel: 'sms', words: ['I think I paid the bill twice', 'Let me look... You\'re right. I\'m sending one back today.', 'Thanks for being so quick'] },
    { channel: 'whatsapp', words: [`It came out beautiful, thank you!! My sister wants ${n(4)} too`, 'So nice to hear! Send me her number and I\'ll text her.'] },
    { channel: 'facebook', words: [`Do you also do ${n(5)}?`, `We do. ${price(5)}`, 'Good to know'] },
    { channel: 'sms', words: ['Can we move tomorrow to after 12?', 'Sure. 12:30?', 'Perfect'] },
    { channel: 'instagram', words: ['Where are you located?', `${p.town ?? 'Spring Valley'}, five minutes from the Thruway.`, 'Ok, I\'ll come by next week'] },
    { channel: 'email', subject: 'Question about my order', words: [`When is my ${one} ready?`, 'On Tuesday. You\'ll get a text the minute it is.', 'Great'] },
    { channel: 'webchat', words: ['Is anybody there?', 'Yes! How can I help?', `I want to ask about ${n(1)}`] },
    { channel: 'sms', words: ['I left my umbrella at your place', 'It\'s here waiting for you!'] },
  ];
  return {
    parts: p.parts,
    ...(p.way ? { way: p.way } : {}),
    name: p.name?.trim() || 'My Business',
    owner: p.owner?.trim() || OWNER,
    trade,
    town: p.town?.trim() || 'Spring Valley',
    color: p.color || '#1f6f54',
    work: { one: p.work?.one ?? 'Order', many: p.work?.many ?? 'Orders' },
    services,
    products: p.products ?? [],
    board: { name: p.board?.name?.trim() || (p.work?.many ?? 'Orders'), steps, ...(p.board?.yes ? { yes: p.board.yes } : {}) },
    calendars: p.calendars?.length ? p.calendars : [s(0).name, 'Appointment', 'Office'],
    staff: p.staff?.length ? p.staff : [{ name: 'Rivky Adler', title: 'Office' }, { name: 'Shaya Roth', title: 'Customers', field: true }, { name: 'Luis Ortega', title: 'Customers', field: true }, { name: 'Yossi Landau', title: 'Customers', field: true }],
    chats: p.chats?.length ? [...p.chats, ...chats.slice(p.chats.length)] : chats,
    deals: p.deals ?? [],
    visits: p.visits ?? [],
    tasks: p.tasks?.length ? [...p.tasks, ...['Call back about the price', 'Pay the supplier', 'Close last month\'s bills'].slice(0, Math.max(0, 8 - p.tasks.length))] : [`Call back about ${n(1)}`, `Order what's missing for ${n(2)}`, 'Pay the supplier', `Send the price for ${n(0)}`, 'Answer the reviews', 'Close last month\'s bills', `Pictures of the last ${n(3)}`, 'New cards for the front desk'],
    reviews: p.reviews?.length ? p.reviews : [
      { stars: 5, words: `Best place for ${n(0)}. They remembered me from last year.` }, { stars: 5, words: 'Fair price, and it stayed that price.' }, { stars: 2, words: 'I waited half an hour and nobody said why. The work itself was good.' },
      { stars: 5, words: 'They texted me the minute it was ready. Such a small thing, and nobody else does it.' }, { stars: 4, words: `Very happy with ${n(2)}. Took a day longer than planned.` }, { stars: 5, words: 'Friendly, quick, and they pick up the phone.' }, { stars: 3, words: 'Nice people, but I had to call twice for the bill.' },
    ],
    rules: p.rules ?? [],
    faq: p.faq?.length ? p.faq : [
      { q: `How much is ${n(1)}?`, a: price(1) }, { q: 'When are you open?', a: 'Sunday to Thursday 9 to 6, Friday until 1.' }, { q: 'Where are you?', a: `${p.town ?? 'Spring Valley'}. We text you the address when you book.` }, { q: 'How can I pay?', a: 'Card from your phone, check or cash.' }, { q: `How long does ${n(0)} take?`, a: `About ${s(0).minutes >= 60 ? `${Math.round(s(0).minutes / 30) / 2} hour${s(0).minutes > 60 ? 's' : ''}` : `${s(0).minutes} minutes`}.` },
    ],
    gaps: p.gaps?.length ? p.gaps : [`Can I pay ${n(2)} in payments?`, 'Do you come to the house?'],
    lists: p.lists ?? [],
    tickets: p.tickets?.length ? p.tickets : ['Paid twice by mistake', 'Wrong name on the bill', `Not happy with ${n(1)}`, `When is my ${one} ready?`, 'Needs a copy of the receipt', 'Wants to change the day'],
    projects: p.projects?.length ? p.projects : [`More ${many} for the summer`, 'New website', 'Second location'],
    ...(p.kit ? { kit: p.kit } : {}), ...(p.size ? { size: p.size } : {}), ...(p.told ? { told: p.told } : {}), ...(p.office ? { office: p.office } : {}), ...(p.statuses ? { statuses: p.statuses } : {}), ...(p.signUp ? { signUp: p.signUp } : {}), ...(p.asks ? { asks: p.asks } : {}), ...(p.people ? { people: p.people } : {}), ...(p.askBack ? { askBack: p.askBack } : {}),
  };
}

/** Words for the sign-up page when the plan brings none. */
export function signUpFor(p: Pick<BusinessPlan, 'name' | 'trade' | 'services'>): PlanSignUp {
  const options = p.services.slice(0, 6).map((x) => x.name);
  if (/staff|temp|worker/i.test(p.trade)) return { title: 'Work with us', text: 'Tell us who you are. We text you the minute something fits.', question: 'What are you looking for?', options: ['Work for myself', 'Workers for my place', 'Only weekends off', 'Something steady'], button: 'Sign up' };
  if (/school|tutor|cheder|lesson|course/i.test(p.trade)) return { title: 'Sign up', text: 'Leave your name and we call you about a place.', question: 'What is it for?', options, button: 'Sign up' };
  return { title: 'New here? Sign up', text: 'Tell us what you need. You hear from us today.', question: 'What do you need?', options, button: 'Sign up' };
}
