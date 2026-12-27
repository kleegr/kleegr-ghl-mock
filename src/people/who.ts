/**
 * The made-up people behind the contacts. Each one has a manner of his own and a reason
 * to be there, taken from what already stands in the account: his talks, his deal, the services.
 */
import type { Contact, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { noName } from '@/utils';
import { firstWords } from './first-words';

export type Manner = 'short' | 'warm' | 'careful' | 'busy' | 'formal';
export interface Person {
  id: ID; first: string; last: string; name: string; manner: Manner;
  /** What he's there for, as a thing: "a boiler tune-up". */
  wants: string;
  /** The same as he'd say it himself. */
  asks: string;
  place: string;
  voice: 'woman' | 'man';
  /** What he answers when somebody asks him about it. */
  knows: { about: string; says: string }[];
  /** Always the same number for the same person, 0 to 99. */
  n: number;
}

const WOMEN = new Set('libby malky angela chany esty leah linda gitty faigy maria sarah miriam nancy rachel diane rivky shaindy blimi toby hindy raizy chaya perl yides goldy ruchy susan karen patricia lisa donna carol teresa ana rosa elena'.split(' '));
export const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return (h >>> 0) % 100; };
export const low = (s: string) => (/^([A-Z][a-z]|A )/.test(s) ? s[0].toLowerCase() + s.slice(1) : s);
const MANNERS: Manner[] = ['warm', 'short', 'careful', 'warm', 'busy', 'short', 'formal', 'careful'];
/** "wants to sell", "half the house is dark": what somebody said, not the name of a thing. "You asked about a wants to sell" never comes out of it. */
export const isSaid = (s: string) => /^(a |an )?(wants?|buys?|sells?|needs?|to|has|half|something|somebody|no|(two|three|four|five|six|seven|eight|nine|ten) people)\b|\b(is|are|doesn't|don't|won't|hurts?|burst|came|broke|leaks|stopped|went)\b/i.test(s.trim());
const a = (s: string) => (isSaid(s) || /^(a|an|the|my|our|two|three|some|\d)\b/i.test(s) || /(s|ing|work|service|cleaning)$/i.test(s.split(/[,(]/)[0].trim()) ? s : `${/^[aeiou]/i.test(s) ? 'an' : 'a'} ${s}`);

/** `people` in a plan: lane 7 can say for a trade who these people are. The first one goes to the first contact, and so on. */
export interface PlanPerson { wants?: string; asks?: string; manner?: Manner; knows?: { about: string; says: string }[] }

/** Behind a number nobody knew: who that is. The card only has the number until they say their name. */
export const strangers = new Map<ID, { firstName: string; lastName: string }>();

export function personOf(card: Contact): Person {
  const s = useStore.getState(), i = s.contacts.findIndex((x) => x.id === card.id), behind = strangers.get(card.id), c = behind && noName(card) ? { ...card, ...behind } : card, n = hash(c.id + (behind?.firstName ?? c.firstName)), own = (s.plan as { people?: PlanPerson[] }).people, deal = s.opportunities.find((o) => o.contactId === c.id && o.status === 'open')?.name.split(', ').slice(1).join(', '), told: PlanPerson | undefined = own?.length && !/_new_|\d{12}/.test(c.id) ? own[Math.max(0, i) % own.length] : deal ? undefined : firstWords(c, s.plan.kit, n);
  const service = s.products.filter((p) => p.kind === 'service')[n % Math.max(1, s.products.filter((p) => p.kind === 'service').length)]?.name ?? s.account.work.one, thing = told?.wants ?? low(deal || service), manner = told?.manner ?? MANNERS[(n + Math.max(0, i)) % MANNERS.length];
  return {
    id: c.id, first: c.firstName || c.lastName, last: c.lastName, name: `${c.firstName} ${c.lastName}`.trim(), manner, wants: told?.wants ?? a(thing), n,
    asks: told?.asks ?? { warm: `Hi! I need ${a(thing)}. When could somebody help me?`, short: `need ${thing}, when can you do it`, careful: `Hi, I'm asking about ${a(thing)}. How does it work, and how much is it about?`, busy: `${thing[0].toUpperCase() + thing.slice(1)}. This week if you can.`, formal: `Good day. I would like ${a(thing)}. Please let me know when that is possible.` }[manner],
    place: [c.street, c.town].filter(Boolean).join(', ') || s.account.town, voice: WOMEN.has(c.firstName.toLowerCase()) ? 'woman' : 'man', knows: told?.knows ?? [],
  };
}
