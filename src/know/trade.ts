/**
 * What kind of business he has, out of his own words, so that "who has it now?" is about apartments for the one with buildings and about files for the lawyer. Only the bigger kinds that have cards of
 * their own (facts/big.json). It holds until he says something else, ten minutes at most: the next visitor has another business.
 */
const KINDS: [RegExp, string][] = [
  [/\b(?:general contractor|construction|contractor|developer|builders?|ground up|renovations?|we build (?:houses|homes|buildings))\b/i, 'build'],
  [/\b(?:stores?|locations|branches|showrooms?|supermarkets?|furniture|appliances?)\b/i, 'shops'],
  [/\b(?:wholesale(?:rs?)?|distribut(?:or|ors|ion|e)|import(?:er|s)?)\b/i, 'whole shops'],
  [/\b(?:property manage(?:r|ment)|landlord|apartments|buildings|tenants)\b/i, 'prop'],
  [/\b(?:staffing|employment agency|home ?care|nurses|aides|recruit(?:er|ing))\b/i, 'staffing'],
  [/\b(?:doctors?|medical|dental|dentist|clinic|law (?:firm|office)|lawyer|attorney|accounting|accountant|cpa|insurance (?:agency|office|broker))\b/i, 'office'],
  [/\b(?:factory|manufactur\w*|cabinets?|kitchens|woodwork|print ?shop)\b/i, 'factory'],
  [/\b(?:trucking|freight|logistics)\b/i, 'haul']
];
let is = '', since = 0;
/** Remembers what his words say about it, and gives what's known. */
export function trade(words: string, now = Date.now()): string { const k = KINDS.find(([r]) => /\b(?:we|i|my|our|i'?m|we'?re|us)\b/i.test(words) && r.test(words)); if (k) { is = k[1]; since = now; } return now - since < 600_000 ? is : ''; }
/** Somebody new stands there. */
export const forget = (): void => { is = ''; };
