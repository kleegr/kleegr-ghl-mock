/**
 * Lane 7. The real cases of a trade: what its owner brings up by himself ("a tenant has no heat", "a sub didn't come", "a class that's full"), ready to be
 * shown. Nothing of it stands on the screen before he asked for it or said yes, and he goes through it in any order: every step stands alone.
 * `case.list` tells the AI what there is, `case.show` does one step (src/modules/data). `node scripts/check-cases.mjs` plays them all.
 */
import type { Move, Sight, Want } from '../troubles';

export interface CaseStep {
  /** What she says before it, a question he can answer with yes, fourteen words at most: "Should I text her?" */
  offer: string;
  /** What comes then. */
  sight: Sight;
  /** Done before it comes, so that it stands there finished. */
  ready?: Move[];
  /** What really happens on it, one after the other. Without any, he only looks. */
  moves?: Move[];
  /** When it's done: what came of it, fourteen words at most, out of the records and nothing more. */
  then: string;
}
export interface Case {
  /** Small letters and dashes: no-heat */
  key: string;
  want: Want;
  /** On a button, five words at most, and one understands it alone: "No heat at night". */
  pick: string;
  /** The words that bring it up, with | between, small letters: "no heat|cold apartment|boiler is out". No word that half of the other cases have too. */
  hears: string;
  /** What stands in his records about it, for the one who talks: who, what, how much, since when. True every day, so days are counted from today. */
  facts: string;
  /** One to four. */
  steps: CaseStep[];
}
