/**
 * HOW HIS DEMONSTRATION ENDS: tomorrow morning on his own phone. Everything he used to call around for stands there already, one line for each thing he told, and "Nothing needs you right now". Behind it comes the code (visit.ts).
 */
import type { Notes } from '../index';
import { boss } from './cases/who';
import { flow } from './cases/flow';
import type { Case } from './show';
import { like, MOVES } from './lands';
import { reads } from './said';
import { xOf, type X } from './stories/say';

type Line = [string, string];
/** What became of each headache by the next morning. */
const BECAME: Record<string, (x: X) => Line> = {
  budget: (x) => [x.his.short, 'Inside the budget'], crew: () => ['Today, 7 AM', '9 of 9 are there'], where: (x) => [`Every ${x.one}`, 'Moves'], hours: () => ['Hours of the week', 'All in'], waiting: () => ['The other office', 'Signed'], me: () => ['Small things', 'Decided without you'],
  unused: () => ['Your people', 'All of them use it'], sees: () => ['The prices', 'Only you see them'], schedule: (x) => [x.now.full, 'Was done yesterday'], everywhere: () => ['41 messages', 'All answered'], missed: () => ['3 calls last night', 'All answered'], rush: () => ['64 calls yesterday', 'All answered'], followup: (x) => [x.now.full, 'Said yes'], quotes: () => ['The price from last night', 'Signed'],
  twice: () => ['Typed twice', 'Nothing'], status: () => ['\u201cWhere is it?\u201d', 'Nobody had to ask'], sign: () => ['The contract', 'Signed'], reviews: () => ['New on Google', '3 times five stars'], more: () => ['New jobs', '9'], sells: () => ['The empty shelf', 'Is full again'], back: () => ['What was out', 'Is back'], low: () => ['What ran low', 'Comes today'],
  wrong: (x) => [x.his.full, 'Has the right one'], leaves: () => ['His customers', 'Stayed with you'], extras: () => ['The extra', 'Signed, on the bill'], owed: () => ['Late bills', 'Reminded, money came in'], papers: () => ['Missing papers', 'All in'], tenants: () => ['No hot water', 'Fixed'], noshow: () => ['Today', 'Every hour is full'], callout: () => ['Who can\u2019t come', 'Somebody else is there'],
  between: () => ['The other store', 'Brought it'], orders: () => ['Orders last night', 'All written down'], billing: () => ['14 finished', '14 billed'], callback: () => ['Who waited for a call', 'Got one'], runsout: () => ['What runs out', 'Asked in time'], home: () => ['Today\u2019s visits', 'Everybody\u2019s home'], parts: () => ['38 visits', '38 drives'], service: () => ['A year later', 'They come again'], tasks: () => ['31 things yesterday', 'Done'],
  cancels: (x) => [x.now.full, 'Cancelled, and the day is full'], day: (x) => [x.now.full, 'Signed, the day is held'], delivered: () => ['12 stops yesterday', 'All with a picture'],
  lost: () => ['Who went quiet', '6 are back'], many: () => ['The same questions', 'Answered all night'], numbers: () => ['Yesterday\u2019s numbers', 'On your phone'], hire: () => ['Hector Ramos', 'Starts today'],
};
/** What stands there anyway, out of his own trade: never an answered call for everybody, and nobody's name twice. */
const ANYWAY: Record<string, Line[]> = {
  builds: [['Inspection at ten', 'The foreman knows'], ['Two subs for today', 'Both said yes'], ['The lumber', 'Comes at seven']], visits: [['Six stops today', 'Everybody has his'], ['Yesterday\u2019s jobs', 'All billed'], ['Reminders for today', 'Went out']], moves: [['Three moves today', 'Trucks and people are set'], ['The elevator', 'Is booked from nine'], ['Yesterday\u2019s moves', 'All billed']],
  fixes: [['Four repairs today', 'The parts are in the van'], ['Yesterday\u2019s repairs', 'All billed'], ['Yearly checks', 'Five were booked']], stores: [['Yesterday, all stores', 'Counted'], ['What ran low', 'Is ordered'], ['Who opens today', 'Said yes']], wholesale: [['31 orders for today', 'Written down'], ['Two late bills', 'Were reminded'], ['The first truck', 'Is loaded']],
  factory: [['Yesterday on the floor', '412 pieces'], ['The material', 'Comes at eight'], ['Five orders for today', 'Everybody has his']], online: [['58 orders last night', 'Printed'], ['Three came back', 'Paid back'], ['The full carts', 'Got one kind word']], food: [['Four parties on Sunday', 'All paid'], ['The shopping list', 'Is ready'], ['Forty lunches', 'Leave at eleven']],
  buildings: [['Rent this month', '22 of 24 are in'], ['The leak in 2B', 'Is fixed'], ['One empty apartment', 'Four want to see it']], hours: [['Every hour today', 'Is taken'], ['Reminders for today', 'Went out'], ['Forms for today', 'All filled in']], files: [['Papers for today', 'All in'], ['Two closings', 'Ready to sign'], ['Dates this week', 'Everybody knows']],
  sends: [['14 shifts today', 'All 14 are filled'], ['Yesterday\u2019s hours', 'All in'], ['One\u2019s license', 'Was renewed in time']], school: [['Who comes late', 'The office knows'], ['The trip on Sunday', 'All signed'], ['Tuition this month', 'Reminded']], giving: [['Yesterday\u2019s givers', 'All thanked'], ['Ten helpers for today', 'Said yes'], ['Receipts', 'Went out']],
  events: [['Sunday evening', '240 people, all set'], ['Three deposits', 'Came in'], ['The kitchen', 'Has the last number']], rides: [['11 rides before nine', 'Everybody has a driver'], ['The airport at six', 'Is on time'], ['Yesterday\u2019s rides', 'All billed']], rents: [['Four go out today', 'Checked and ready'], ['Two came back', 'With a picture'], ['Who\u2019s late', 'Was asked']],
  trucks: [['Five trucks out', 'All on time'], ['Yesterday\u2019s loads', 'All billed'], ['Papers of your drivers', 'Nothing runs out']], deals: [['Three want to see it', 'All have a time'], ['Two offers', 'Lie side by side'], ['Who went quiet', 'Was asked']], care: [['Last night', 'Quiet, and written down'], ['Today\u2019s shifts', 'All filled'], ['Two families', 'Got a word']],
  office: [['What\u2019s due today', 'Has a name on it'], ['Small extras', 'Stand on the bill'], ['Two clients waited', 'Got an answer']], any: [['What\u2019s due today', 'Has a name on it'], ['Yesterday\u2019s work', 'All billed'], ['Reminders for today', 'Went out']],
};
const anyway = (n: Notes): Line[] => ANYWAY[MOVES.test(n.does) ? 'moves' : like(n)] ?? ANYWAY.any;
/** His own lines first, each one once, and never more than one about the same thing. */
const lines = (n: Notes, ids: string[]): Line[] => { const x = xOf(reads(n)), own = ids.flatMap((id) => (BECAME[id] ? [BECAME[id](x)] : [])).filter(([k], i, l) => l.findIndex(([y]) => y === k) === i); return [...own, ...anyway(n)].slice(0, Math.max(3, Math.min(5, own.length + 1))); };
/** What stands there tomorrow morning, line by line. */
export const became = (n: Notes, ids: string[]): Line[] => lines(n, ids);
/** `ids`: the headaches he told, or the case he saw. */
export function rests(n: Notes, ids: string[]): Case {
  const rows = lines(n, ids);
  return flow({ id: RESTS, title: 'Tomorrow morning', people: [boss('Nothing. Because it\u2019s all done.')], begin: [{ who: 'boss', tag: 'Tomorrow, 7:30 AM', title: 'Nothing needs you right now', rows, press: 'Good', did: 'Have a good day', next: 'rests' }], steps: [{ id: 'rests', who: 'boss', to: [], say: 'Tomorrow, 7:30. Nothing needs you right now.', did: 'Nothing needs him.' }] });
}
/** Its name: on that morning nothing else asks him for a yes (screens/Boss.tsx). */ export const RESTS = 'rests';
