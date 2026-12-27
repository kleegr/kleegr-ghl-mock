/**
 * "Show me my team", "what does my secretary see?", "show me the driver's phone": his demonstration stands there again, on the screen of the one he means. The one thing he asked for most (Chaim, Dec 27, 9:02 AM: "how every
 * team member will see"), and once it was over nothing led back to it. An order with one of them in it ("give my driver the job on Main Street") is no such question.
 */
import { useVisitor } from '../index';
import { useShow, type Case, type Kind } from './show';

const KINDS: [Kind, string][] = [
  ['bills', 'book ?keeper|accountant|billing'], ['van', 'drivers?|truck|delivery (?:man|guy)'], ['customer', '(?:my )?(?:customers?|clients?|patients?|tenants?|parents?|borrowers?)'], ['store', 'stores?|shops?|cashiers?|store managers?|sales(?:man|woman|person|girl|people)'],
  ['site', 'foremen|foreman|workers?|guys?|men|man on the (?:road|job|site)|crews?|technicians?|techs?|installers?|field|site|plumbers?|electricians?|nurses?|aides?|cooks?|chefs?|teachers?'], ['office', 'secretary|secretaries|office(?: manager| girl)?|manager|receptionist|dispatcher|processor|assistant|estimator|loan officer'], ['boss', 'boss|owner|i|me'],
];
const HEAD = '^\\W*(?:(?:ok(?:ay)?|and|so|now|please|but|wow|nice|can you|could you|can we|can i|i want to|let me|let\'s)[, ]+)*', TEAM = '(?:my|the|our|his) (?:whole )?(?:team|people|demonstration|demo|story|example)';
const ALL = new RegExp(`${HEAD}(?:show(?: me)?|see|look at|open|play|go back to|back to|where(?:'s| is| are)) ${TEAM}(?:'s (?:screens?|phones?))?(?: (?:again|once more|please|now|from the (?:start|beginning)))*\\W*$|${HEAD}(?:what|how) (?:does|do|will|would|can) (?:(?:my|the|our) (?:whole )?(?:team|people|workers|employees|staff)|everybody|everyone|each (?:one|person|of them)) (?:sees?|looks?|gets?|have|use (?:it|this))(?: (?:here|there|in here|on (?:their|the) phones?))?\\W*$|${HEAD}(?:show(?: me)?|see) (?:what|how) (?:everybody|everyone|each (?:one|person)|(?:my|the) (?:team|people|workers|staff)) (?:sees?|gets?|has|have)\\b|${HEAD}who sees what\\W*$|${HEAD}(?:show me )?how (?:do|will|would)? ?(?:my|the|our) (?:team|people|workers|employees|staff) (?:use|work with) (?:it|this|kleegr)\\W*$`, 'i');
const ONE = [new RegExp(`${HEAD}(?:show me )?how (?:does|will|would)? ?(?:it|this|that|kleegr) looks? (?:like )?(?:for|to|on) (?:my |the |our )?([a-z ]{2,24}?)(?:'s phone)?\\W*$`, 'i'), new RegExp(`${HEAD}(?:show me |see |tell me )?(?:what|how) (?:does|do|will|would|can|is|are)? ?(?:my |the |our |a |an )?([a-z' ]{1,28}?) (?:gonna |going to |will )?(?:sees?|seeing|gets?(?! (?:paid|money|it|to))|has|have|looks?)(?: (?:on|in|from|at|there|here|it|like|again|now)\\b.{0,24})?\\W*$`, 'i'), new RegExp(`${HEAD}(?:show me|let me see|see|open|look at|go to|switch to|step into|be|play) (?:my |the |our )?([a-z ]{2,22}?)(?:'s|s')? (?:phone|screen|side|view|computer|tablet)\\W*$`, 'i')];

/** Whose screen he wants to see, by its id. '' = all of them, undefined = he said something else. */
export function asksTeam(w_: string): string | undefined {
  const c = (useVisitor.getState().demo as { its?: Case } | undefined)?.its, w = w_.replace(/[\u2018\u2019]/g, '\''); if (!c) return undefined; if (ALL.test(w)) return '';
  const said = ONE.map((r) => w.match(r)?.[1]?.trim()).find(Boolean)?.replace(/'s$/, '').toLowerCase(); if (!said || (/^(?:i|me)$/.test(said) && !/\b(?:phone|screen)\b/i.test(w)) /* "What do I see?": this page */) return undefined;
  const his = c.people.find((p) => p.name.toLowerCase().split(' ')[0] === said || p.name.toLowerCase() === said) ?? c.people.find((p) => p.role.toLowerCase() === said || p.role.toLowerCase().split(/\W+/).includes(said)); if (his) return his.id;
  const kind = KINDS.find(([, r]) => new RegExp(`^(?:${r})$`, 'i').test(said))?.[0]; if (!kind) return undefined; const near: Partial<Record<Kind, Kind[]>> = { van: ['site'], site: ['van', 'store'], bills: ['office'], office: ['store', 'bills'], store: ['office'] };
  return c.people.find((p) => p.kind === kind)?.id ?? near[kind]?.map((k) => c.people.find((p) => p.kind === k)?.id).find(Boolean) ?? '';
}
/** What he hears with it. */
export const teamLine = (): string => { const s = useShow.getState(), p = s.now?.people.find((x) => x.id === s.at); return !p || p.kind === 'customer' ? 'Here they are. Press on anybody.' : p.kind === 'boss' ? 'That\'s your phone. Press on anybody up there.' : `That's what ${p.name} sees. ${p.sees}.`.replace(/\.\.$/, '.'); };
