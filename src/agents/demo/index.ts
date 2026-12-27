/**
 * THE ONE WHO PREPARES HIS DEMONSTRATION (Chaim, Dec 27, 9:02 AM). It works beside the talk: out of the shared notes it makes one customer of his with one real case and his team, so that it stands ready when the building ends.
 * First out of his own Kleegr, at once and without a server. What he didn't say isn't made up as if he had: the people without a name of his get the ones that stand in his Kleegr. `node scripts/check-demo.mjs`.
 */
import { agent, visitor, type Notes } from '../index';
import { elsewhere } from './cases/elsewhere';
import { extra } from './cases/extra';
import { allSaid, listOf } from './his';
import { demoOf, type Case } from './show';

/** Which case is his. */
export function pick(n: Notes): Case {
  const w = allSaid(n), stores = /\bstores?\b|\bshops?\b|\bretail\b|supermarket|grocer/.test(n.does.toLowerCase()) && ((n.size.places ?? 0) > 1 || !!listOf('Between the stores')); if (stores || (listOf('Between the stores') && !listOf('Projects'))) return elsewhere(n);
  void w; return extra(n);
}
export const make = (n: Notes) => demoOf(pick(n));
export const start = () => agent(async (n, signal) => { if (!signal.aborted) visitor.demo(make(n)); });
export { Screens } from './Screens';
