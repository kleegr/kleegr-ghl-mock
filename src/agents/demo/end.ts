/**
 * HOW HIS DEMONSTRATION ENDS: tomorrow morning on his own phone. Everything he used to call around for stands there already, one line for each thing he told, and "Nothing needs you right now". Behind it comes the code (visit.ts).
 */
import type { Notes } from '../index';
import { boss } from './cases/who';
import { flow } from './cases/flow';
import type { Case } from './show';
import { reads } from './said';
import { xOf, type X } from './stories/say';

type Line = [string, string];
/** What became of each headache by the next morning. */
const BECAME: Record<string, (x: X) => Line> = {
  budget: (x) => [x.his.short, 'Inside the budget'], crew: () => ['Today, 7 AM', '9 of 9 are there'], where: (x) => [`Every ${x.one}`, 'Moves'], hours: () => ['Hours of the week', 'All in'], waiting: () => ['The other office', 'Signed'], me: () => ['Small things', 'Decided without you'],
  unused: () => ['Your people', 'All of them use it'], sees: () => ['The prices', 'Only you see them'], schedule: (x) => [x.now.full, 'Was done yesterday'], everywhere: () => ['41 messages', 'All answered'], missed: () => ['3 calls last night', 'All answered'], followup: (x) => [x.now.full, 'Said yes'], quotes: () => ['The price from last night', 'Signed'],
  twice: () => ['Typed twice', 'Nothing'], status: () => ['\u201cWhere is it?\u201d', 'Nobody had to ask'], sign: () => ['The contract', 'Signed'], reviews: () => ['New on Google', '3 times five stars'], more: () => ['New jobs', '9'], sells: () => ['The empty shelf', 'Is full again'], back: () => ['What was out', 'Is back'], low: () => ['What ran low', 'Comes today'],
  wrong: (x) => [x.his.full, 'Has the right one'], leaves: () => ['His customers', 'Stayed with you'], extras: () => ['The extra', 'Signed, on the bill'], owed: () => ['Late bills', 'Reminded, money came in'], papers: () => ['Missing papers', 'All in'], tenants: () => ['No hot water', 'Fixed'], noshow: () => ['Today', 'Every hour is full'], callout: () => ['Who can\u2019t come', 'Somebody else is there'],
  between: () => ['The other store', 'Brought it'], orders: () => ['Orders last night', 'All written down'], billing: () => ['14 finished', '14 billed'], callback: () => ['Who waited for a call', 'Got one'], runsout: () => ['What runs out', 'Asked in time'], home: () => ['Today\u2019s visits', 'Everybody\u2019s home'], parts: () => ['38 visits', '38 drives'], service: () => ['A year later', 'They come again'], tasks: () => ['31 things yesterday', 'Done'],
  lost: () => ['Who went quiet', '6 are back'], many: () => ['The same questions', 'Answered all night'], numbers: () => ['Yesterday\u2019s numbers', 'On your phone'], hire: () => ['Hector Ramos', 'Starts today'],
};
/** What stands there anyway, after what he saw of Kleegr. */
const ANYWAY: ((x: X) => Line)[] = [(x) => [`${x.now.full}`, 'Called, booked and paid'], () => ['3 calls last night', 'All answered'], () => ['Reminders for today', 'Went out']];
/** What stands there tomorrow morning, line by line. */
export function became(n: Notes, ids: string[]): Line[] { const x = xOf(reads(n)), own = ids.flatMap((id) => (BECAME[id] ? [BECAME[id](x)] : [])); return [...own, ...ANYWAY.map((f) => f(x)).filter(([k]) => !own.some(([y]) => y === k))].slice(0, Math.max(3, Math.min(5, own.length + 1))); }
/** `ids`: the headaches he told, or the case he saw. */
export function rests(n: Notes, ids: string[]): Case {
  const x = xOf(reads(n)), own = ids.flatMap((id) => (BECAME[id] ? [BECAME[id](x)] : [])), rows = [...own, ...ANYWAY.map((f) => f(x)).filter(([k]) => !own.some(([y]) => y === k))].slice(0, Math.max(3, Math.min(5, own.length + 1)));
  return flow({ id: RESTS, title: 'Tomorrow morning', people: [boss('Nothing. Because it\u2019s all done.')], begin: [{ who: 'boss', tag: 'Tomorrow, 7:30 AM', title: 'Nothing needs you right now', rows, press: 'Good', did: 'Have a good day', next: 'rests' }], steps: [{ id: 'rests', who: 'boss', to: [], say: 'Tomorrow, 7:30. Nothing needs you right now.', did: 'Nothing needs him.' }] });
}
/** Its name: on that morning nothing else asks him for a yes (screens/Boss.tsx). */ export const RESTS = 'rests';
