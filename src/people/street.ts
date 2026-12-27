/** The address in what somebody says, at any moment of the call: "12 Forest Road, Monsey", "Forest Road 12", "our house on Forest Road". */
const TYPE = '(?:street|st|road|rd|avenue|ave|lane|ln|drive|dr|court|ct|place|pl|way|boulevard|blvd|circle|terrace|parkway|pkwy|highway|hwy|square)', NOT = '(?!(?:minutes?|people|hours?|days?|weeks?|years?|months?|men|guys|thousand|million|hundred|percent|bedrooms?|kids|children|of|am|pm|times?)\\b)';
export interface Street { street: string; town?: string; /** With the number of the house. */ whole: boolean }
const up = (s: string) => s.replace(/\b[a-z]/g, (x) => x.toUpperCase()).replace(/\bRd\b/, 'Road').replace(/\bAve\b/, 'Avenue').replace(/\bLn\b/, 'Lane').replace(/\bDr\b/, 'Drive').replace(/\bCt\b/, 'Court').trim();
export function streetOf(words: string): Street | undefined {
  const w = words.trim(), full = w.match(new RegExp(`\\b(\\d{1,5}[a-z]?(?:-\\d+)?) ${NOT}((?:[a-z][a-z'.-]* ){0,2}?[a-z][a-z'.-]+ ${TYPE})\\b\\.?(?:,? (?:in )?([A-Z][a-z]+(?: (?!And\\b|The\\b|My\\b|I\\b)[A-Z][a-z]+)?))?`, 'i')), town = (x?: string) => (x && /^[A-Z]/.test(x) && !/^(And|The|My|I|We|It|Yes|No|Please|Can|Is)\b/.test(x) ? x.trim() : undefined);
  if (full) return { street: `${full[1]} ${up(full[2])}`, town: town(full[3]), whole: true };
  const back = w.match(new RegExp(`\\b((?:[A-Z][a-z'-]+ ){1,2}${TYPE}),? (?:number |no\\.? ?|#)?(\\d{1,5})\\b(?:,? (?:in )?([A-Z][a-z]+))?`, 'i')); if (back && /[A-Z]/.test(back[1][0])) return { street: `${back[2]} ${up(back[1])}`, town: town(back[3]), whole: true };
  const route = w.match(/\b(\d{1,5}) (route|rt\.?|highway) (\d{1,3}[a-z]?)\b/i); if (route) return { street: `${route[1]} Route ${route[3]}`, whole: true };
  const name = w.match(new RegExp(`(?:\\b(?:on|at|from|off|near|is|it's|over on|corner of) |^(?:It's )?)((?:[A-Z][a-z'-]+ ){1,2}${TYPE.replace(/\w+/g, (x) => `${x[0].toUpperCase()}${x.slice(1)}|${x}`).replace(/\(\?:\w\|\w/, '(?:')})\\b`)); if (name) return { street: up(name[1]), whole: false };
  return undefined;
}
/** Only the number, after "What number on Forest Road?" */
export const numberOf = (words: string) => words.trim().match(/^(?:it'?s |number |no\.? ?|#)*(\d{1,5}[a-z]?)[.! ]*$/i)?.[1];
