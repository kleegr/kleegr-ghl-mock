/** Who belongs to whom: "his brother", "her accountant", also a company. Said once, it stands on both pages. */
import type { ID } from '@/types';
import type { Tie } from '@/data/more/people';
import { useStore, type StoreState } from '@/store/useStore';
import { fullName } from '@/utils';

/** What people usually are to each other. */
export const AS = ['spouse', 'parent', 'child', 'brother', 'sister', 'brother-in-law', 'sister-in-law', 'neighbor', 'business partner', 'accountant', 'lawyer', 'bookkeeper', 'secretary', 'worker', 'boss', 'landlord', 'tenant', 'sent us by', 'friend'];
const SAME = /^(spouse|neighbor|business partner|partner|friend|cousin|brother-in-law|sister-in-law|colleague|competitor)$/i, TURN: Record<string, string> = { parent: 'child', father: 'child', mother: 'child', child: 'parent', son: 'parent', daughter: 'parent', husband: 'spouse', wife: 'spouse', worker: 'boss', boss: 'worker', landlord: 'tenant', tenant: 'landlord' };
type S = Pick<StoreState, 'contacts' | 'companies' | 'ties'>;
export interface Side { tie: Tie; id: ID; name: string; company: boolean; /** What this one is, seen from the page one stands on. */ is: string }
/** What somebody is AT a company. */
const AT = /^(worker|employee|boss|owner|manager|secretary|partner|business partner|driver|bookkeeper)$/i, an = (w: string) => `${/^[aeiou]/i.test(w) ? 'an' : 'a'} ${w}`;
export const nameOf = (s: Pick<S, 'contacts' | 'companies'>, id: ID): string | undefined => { const c = s.contacts.find((x) => x.id === id); return c ? fullName(c) : s.companies.find((x) => x.id === id)?.name; };
/** Everybody who's tied to this one, the way it reads from here. */
export function tiesOf(s: S, id: ID): Side[] {
  return s.ties.flatMap((tie): Side[] => { const mine = tie.a === id, other = mine ? tie.b : tie.b === id ? tie.a : undefined; if (!other) return []; const name = nameOf(s, other); if (!name) return []; const w = tie.as.toLowerCase(), firm = s.companies.some((x) => x.id === tie.b); if (firm && AT.test(w)) return [{ tie, id: other, name, company: mine, is: mine ? `is ${an(w)} there` : `${w} here` }]; return [{ tie, id: other, name, company: s.companies.some((x) => x.id === other), is: mine || SAME.test(w) ? tie.as : TURN[w] ?? (/^sent us/.test(w) ? 'sent to us' : `has ${nameOf(s, id)?.split(' ')[0]} as ${/^[aeiou]/.test(w) ? 'an' : 'a'} ${tie.as}`) }]; });
}
/** Puts two together. The same two in the same way once only. */
export function tie(a: ID, b: ID, as: string): Tie | undefined { const s = useStore.getState(), w = as.trim().replace(/^(his|her|their|the|a|an|my)\s+/i, '') || 'friend'; if (a === b) return undefined; const old = s.ties.find((t) => (t.a === a && t.b === b) || (t.a === b && t.b === a)); if (old) { s.changeIn('ties', old.id, { a, b, as: w }); return { ...old, a, b, as: w }; } return s.addTo('ties', { a, b, as: w }); }
export const line = (s: S, t: Tie) => { const a = nameOf(s, t.a) ?? 'Somebody', b = nameOf(s, t.b) ?? 'somebody'; return AT.test(t.as) && s.companies.some((x) => x.id === t.b) ? `${a} is ${an(t.as)} at ${b}` : /^sent us/i.test(t.as) ? `${b} sent ${a} to us` : `${b} is ${a}'s ${t.as}`; };
