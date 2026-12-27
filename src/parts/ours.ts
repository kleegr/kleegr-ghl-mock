/**
 * What may be built on the spot is what Kleegr itself can do: a list, a field, a page, a counter.
 * A list that looks like something Kleegr doesn't have (stock that counts itself, a map of the
 * trucks, paying wages) isn't built. Then there's one sentence, and the talk goes on.
 */
export const TEAM = 'Our team can build that for you.';
const NOT: RegExp[] = [
  /\b(in[- ]?stock|stock|inventor(y|ies)|on the shel(f|ves)|on hand|sku|bar ?codes?|re-?order point|low quantity)\b/i,
  /\b(cash register|point of sale|pos (system|screen)|card reader|till)\b/i,
  /\b(gps|live (map|location|tracking)|real[- ]?time (map|location)|track(ing|er)? (of )?(my |the |our )?(trucks?|vans?|drivers?|vehicles?|crews?|cars?)|(trucks?|vans?|drivers?|vehicles?) (tracking|tracker|location|map)|where (are|is) (my|the|our) (trucks?|vans?|drivers?|crews?))\b/i,
  /\b(pay ?roll|pay ?che(ck|que)s?|pay(ing)? (the )?(wages|salaries)|direct deposit|tax filing|w-?2s?)\b/i,
  /\b(mls|(credit|irs|carrier|bank) (pulls?|feed|import|download|sync)|pull(s|ing)? (the |his |a )?(credit|tax(es)?|bank statements?))\b/i,
  /\b(loyalty points?|points? program|rewards? program)\b/i,
  /\b(counts?|goes|go|updates?|orders?|subtracts?|deducts?) (itself |itselves )?(down|up|off) (by itself|automatically|on its own)\b/i,
];
/** What Kleegr counts by itself already isn't built once more: there it stands. */
export const instead = (...words: (string | undefined)[]): string => (words.some((w) => !!w && NOT[0].test(w)) ? 'That counts by itself already, in the products. Say "how many are left", and you see it.' : TEAM);
export const notOurs = (...words: (string | undefined)[]): boolean => words.some((w) => !!w && NOT.some((re) => re.test(w)));
