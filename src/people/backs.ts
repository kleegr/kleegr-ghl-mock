/** Eight are asked at once, and two of them ask something back first. They get an answer, and then they say yes. */
import { useStore } from '@/store/useStore';

/** "7:00 to 3:30" is eight and a half hours. */
function hoursOf(words: string): string | undefined {
  const m = words.match(/(\d{1,2})(?::(\d\d))? ?([ap]m)? (?:to|until|till) (\d{1,2})(?::(\d\d))? ?([ap]m)?/i); if (!m) return undefined;
  const from = (Number(m[1]) % 12) * 60 + Number(m[2] ?? 0), to = (Number(m[4]) % 12) * 60 + Number(m[5] ?? 0), n = (to - from + 720) % 720 / 60 || 12;
  return `${Math.floor(n)}${n % 1 ? ' and a half' : ''} hours, from ${m[1]}${m[2] ? `:${m[2]}` : ''} to ${m[4]}${m[5] ? `:${m[5]}` : ''}`;
}
type Say = string | ((asked: string) => string);
const OURS: [RegExp, Say][] = [
  [/who is this/i, () => `This is ${useStore.getState().account.name}.`],
  // work
  [/is there a ride/i, 'Yes, one goes from here. You get the name and the hour.'], [/how many hours|for how long/i, (w) => `${hoursOf(w) ?? 'Till the end of the day'}, lunch in between.`], [/only \w+ or all week/i, 'Only that day for now. If it goes well there\'s more.'],
  // an apartment, a house
  [/heat in the rent/i, 'Yes, heat and hot water.'], [/how many flights/i, 'One flight up.'], [/which floor/i, 'The second floor.'], [/can i come after 6/i, 'Yes, somebody is there until 7.'], [/when can we move in/i, 'On the first.'],
  [/how old is the roof/i, 'It stands in the papers, I\'m sending them now.'], [/how much are the taxes/i, 'It stands on the page of the house, I\'m sending it now.'], [/still on the market/i, 'Yes. That\'s why we write you today.'],
  // a visit, an hour, a price
  [/with the parts/i, 'Yes, parts and work.'], [/bring the parts/i, 'Yes, he brings everything.'], [/come after 4/i, 'Yes, after 4 is fine.'], [/have to be home/i, 'Somebody has to open the door, that\'s all.'], [/cost if he only looks/i, 'No, looking is free.'], [/two small things/i, 'Sure, tell him at the door.'],
  [/permit in the price/i, 'Yes, the permit too.'], [/power off/i, 'About three hours, in the morning.'], [/open walls/i, 'Only a small cut, and he closes it.'],
  [/bring my son/i, 'Yes, bring him along.'], [/new pictures/i, 'No, we have yours here.'], [/how long does it take/i, 'About 45 minutes.'],
  [/year or a month/i, 'That\'s for the whole year.'], [/same cover/i, 'Yes, the same, line by line.'], [/who is the company/i, 'It stands on the paper, I\'m sending it now.'],
  [/what papers do i bring/i, 'Last year\'s return and whatever came by mail. We look at it together.'], [/send it by whatsapp/i, 'Yes, a picture is enough.'], [/cost with one rental/i, 'A little more than last year. You hear the price before we start.'],
  [/how much is it/i, 'The same as always, nothing extra.'],
];
const HIS = { work: ['ok yes, i can', 'Good, then I\'m coming.', 'yes, put me in'], view: ['Good, we\'ll come.', 'ok, we\'ll be there', 'Perfect, see you then.'], slot: ['ok, I\'ll take it', 'Good, put me in.', 'perfect, yes'] };

/** What we answer to his question, and what he says then. */
export function backTo(question: string, asked: string, sort: keyof typeof HIS, n: number): { ours: string; his: string } | undefined {
  const say = OURS.find(([re]) => re.test(question))?.[1]; if (!say) return undefined;
  return { ours: typeof say === 'string' ? say : say(asked), his: HIS[sort][n % 3] };
}
