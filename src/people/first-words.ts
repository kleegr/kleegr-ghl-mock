/** What somebody says who calls or writes for the first time, in each trade: his own words, never the name of a service on a price list. */
import type { Contact } from '@/types';

/** [what he wants, what he says, only in these months: 'cold' October to April, 'hot' May to September] */
type First = [string, string, ('cold' | 'hot')?];
const HOME: First[] = [['heat', 'Hi, we have no heat since this morning, and there\'s a baby in the house. Can somebody come?', 'cold'], ['somebody for the boiler', 'Hi, there\'s water under my boiler. Can somebody come and look?', 'cold'], ['somebody for the air conditioner', 'Hi, our air conditioner blows warm air. When can somebody come?', 'hot'], ['somebody for the drain', 'Hi, my kitchen drain is clogged again. Can somebody come today?', 'hot']];
export const FIRST: Record<string, First[]> = {
  construction: [['a new kitchen', 'Hi, we want a new kitchen. Could somebody come and look?'], ['an extension', 'Hello, we need two more bedrooms. Do you build extensions?'], ['the basement', 'Hi, we want to finish our basement. Can somebody come and look?']],
  'home-services': HOME,
  electricians: [['power', 'Hi, half my house has no power. Can somebody come today?'], ['a car charger', 'Hi, I\'m getting an electric car, and I need a charger at home. Can somebody come?']],
  'solo-contractor': [['the faucet', 'Hi, my faucet drips. Can you come this week?'], ['a list of small things', 'Hi, I have a list of small things in the house. Do you do half a day?']],
  staffing: [['two people for the warehouse', 'Hi, I need two people in my warehouse from Sunday on. Do you have somebody?'], ['three packers', 'Hi, we need three more people for packing, for two weeks.']],
  'property-management': [['an apartment', 'Hi, I\'m looking for a two bedroom apartment. Do you have something?'], ['to see the apartment', 'Hi, I saw the apartment online. Can I come and look at it?']],
  insurance: [['a price for the car', 'Hi, my car insurance went up again. Can you give me a price?'], ['insurance for the new house', 'Hi, we\'re buying a house, and I need insurance for it.']],
  accounting: [['help with a letter', 'Hi, I got a letter from the IRS. Can somebody look at it?'], ['books for the company', 'Hi, we opened a company this year. Can you do our books?']],
  'medical-dental': [['a time today', 'Hi, my daughter has a toothache since last night. Can somebody see her today?'], ['a checkup', 'Hi, we\'re new here. I need a checkup and a cleaning.']],
  'real-estate': [['to sell the house', 'Hi, we want to sell our house. What do you think it\'s worth?'], ['four bedrooms', 'Hi, we\'re looking for a house with four bedrooms. Do you have something?']],
  mortgage: [['a loan for a house', 'Hi, we found a house. How much of a loan could we get?'], ['a lower rate', 'Hi, my rate is over seven. Is it worth changing now?']],
  'law-firm': [['a lawyer for the closing', 'Hi, we\'re buying a house, and we need a lawyer for the closing.'], ['a will', 'Hi, my mother wants to write a will. How does that work?']],
  'auto-repair': [['a time for the car', 'Hi, my car makes a noise when I brake. When can I bring it?'], ['somebody to look at the car', 'Hi, my check engine light came on. When can I bring it?']],
  retail: [['a dress', 'Hi, do you have the navy dress in a size 6?'], ['a suit', 'Hi, I\'m looking for a boy\'s suit, size 10. Do you have it?']],
  'salon-spa': [['a wash and set', 'Hi, I need a wash and set for Sunday. Do you have something?'], ['a new one', 'Hi, I\'m looking for a new one, for the first time. How does it work?']],
  gym: [['a first visit', 'Hi, I want to come once and try it. When can I come?'], ['a class in the morning', 'Hi, I\'m looking for a class for women in the morning. Can I try it?'], ['one to one', 'Hi, I want ten hours one to one with a coach. When can I start?']],
  school: [['kindergarten', 'Hi, I\'m looking for a place in kindergarten. Can we come and see it?'], ['a math tutor', 'Hi, we need a math tutor for 7th grade, after 5. How much is it?'], ['the homework group', 'Hi, is there a place in the homework group for third grade?']],
  'event-venue': [['a hall for a wedding', 'Hi, they got engaged! Do you have a hall for 300 people?'], ['a hall for a dinner', 'Hi, we need a place for a company dinner, about 80 people.']],
  coaching: [['a first talk', 'Hi, I can\'t take one day off. When can we have a first talk?'], ['somebody for the numbers', 'Hi, I sell a lot and nothing is left. Can somebody look at it with me?']],
  'marketing-agency': [['a website', 'Hi, how much is a website for a small store?'], ['an ad for the paper', 'Hi, I need an ad for next week. Can you do that?']],
  'travel-agency': [['a week somewhere warm', 'Hi, we\'re four. When can we sit down about a trip in February?'], ['only a ticket', 'Hi, I need a ticket for next week. What does it cost?']],
  nonprofit: [['to help', 'Hi, I want to help. I have a car and an hour on Thursdays.'], ['something every month', 'Hi, I want to give something every month. How do I do that?']],
  restaurant: [['a table for six', 'Hi, do you have a table for six tonight?'], ['a party', 'Hi, we\'re making a party for forty people. Do you do that?']],
  'e-commerce': [['boxes with a name on them', 'Hi, I need sixty boxes with our name on them. How long does it take?'], ['the parcel', 'Hi, where is my order? It should have come yesterday.']],
};
/** What new ones want in this trade, as a thing: "a lower rate". Nothing for a trade nobody wrote down. */
export const newWants = (kit: string | undefined): string[] => { const m = new Date().getMonth(), now = m > 3 && m < 9 ? 'hot' : 'cold'; return (FIRST[kit ?? ''] ?? []).filter((x) => !x[2] || x[2] === now).map((x) => x[0]); };
/** Somebody new, who isn't on the board yet: what brings him. The same one always says the same. */
export function firstWords(c: Pick<Contact, 'id' | 'phone'>, kit: string | undefined, n: number): { wants: string; asks: string } | undefined {
  if (!/_new_|\d{12}/.test(c.id)) return undefined; const m = new Date().getMonth(), now = m > 3 && m < 9 ? 'hot' : 'cold', l = FIRST[kit ?? '']?.filter((x) => !x[2] || x[2] === now); if (!l?.length) return undefined;
  const [wants, asks] = l[n % l.length]; return { wants, asks };
}
