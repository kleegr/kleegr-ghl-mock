/**
 * The real Kleegr, only (Chaim, Dec 25): one menu, one set of names, one layout in every trade, the way it stands in his own account. A trade lives in the records alone:
 * its customers, stages, prices, texts, automations. False brings back the older way: a menu cut down to what the trade uses, with its own words and its own page on top.
 */
export const REAL = true;

/** Where in the real Kleegr the things stand that the trade's own page showed. Told by modules/special/put.ts, so that nothing here needs the store. */
export const stands = { special: (): string => '/opportunities' };
/** Pages the real one doesn't have, and the real page of the same thing. */
const INSTEAD: [RegExp, () => string][] = [
  [/^\/special(?=$|[/?#])/, () => stands.special()],
  [/^\/guides(?=$|[/?#])/, () => '/launchpad'],
  [/^\/watch(?=$|[/?#])/, () => '/'],
];
export const realPath = (path: string): string => (REAL ? INSTEAD.find(([r]) => r.test(path))?.[1]() ?? path : path);
