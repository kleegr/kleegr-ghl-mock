/**
 * Whose company was that? Out of a sentence, as it was heard or written: "It's Rozen Bilders again" is Rosen Builders. By sound, not by letters, and strict where it could be anybody: "a stone store" is no Stone Builders.
 */
const SMALL = /^(?:inc|llc|ltd|corp|co|company|group|the|and|of|a|an|my|our|services?|enterprises?|associates|sons?|brothers?|bros)$/;
/** What kind of business a word in a name stands for. Another kind right behind the same name is another company. */
const KIND: [RegExp, string][] = [[/^(?:build\w*|bild\w*|constr\w*|contract\w*|homes?|develop\w*|renovat\w*|remodel\w*)$/, 'build'], [/^plum\w*$/, 'plumb'], [/^electr\w*$/, 'electric'], [/^(?:heat\w*|cool\w*|hvac|air)$/, 'heat'], [/^roof\w*$/, 'roof'], [/^paint\w*$/, 'paint'], [/^(?:kitchens?|cabinet\w*|closets?|woodwork\w*|millwork)$/, 'kitchen'], [/^(?:floor\w*|carpets?|tiles?)$/, 'floor'], [/^(?:doors?|windows?|glass)$/, 'door'], [/^(?:realty|real|propert\w*|estates?|management|apartments?)$/, 'realty'], [/^insur\w*$/, 'insure'], [/^(?:funding|capital|mortgages?|loans?|lending|financ\w*)$/, 'loan'], [/^(?:law|legal|attorneys?|lawyers?)$/, 'law'], [/^(?:account\w*|tax\w*|bookkeep\w*|cpa)$/, 'tax'], [/^(?:travel|tours?)$/, 'travel'], [/^(?:cater\w*|foods?|baker\w*|cakes?|grocer\w*|restaurants?|pizza|meats?|deli)$/, 'food'], [/^(?:print\w*|signs?|graphics?)$/, 'print'], [/^(?:truck\w*|transport\w*|moving|movers?|logistics|delivery|cars?|limo|buses)$/, 'drive'], [/^clean\w*$/, 'clean'], [/^(?:landscap\w*|garden\w*|lawn)$/, 'garden'], [/^(?:suppl\w*|wholesal\w*|distribut\w*|imports?|trading)$/, 'supply'], [/^(?:stores?|shops?|boutique|fashions?|clothing|shoes|wigs?|jewel\w*|toys|judaica|books|furniture|gifts)$/, 'store'], [/^(?:medical|dental|dentists?|clinics?|therapy|pharmacy|doctors?|health)$/, 'health'], [/^(?:staffing|care|nurs\w*|agency)$/, 'staff'], [/^(?:auto|garage|tires?|collision)$/, 'auto'], [/^(?:security|alarms?|cameras?|locks?|locksmith)$/, 'lock']];
const kind = (w: string): string => KIND.find(([r]) => r.test(w))?.[1] ?? '';
export const wordsOf = (t: string): string[] => t.toLowerCase().replace(/[\u2018\u2019']s\b/g, 's').replace(/[\u2018\u2019'.]/g, '').replace(/&/g, ' and ').match(/[a-z]+|\d+/g) ?? [];
/** How it sounds: Klein, Kline and Cline are one, so are Weiss and Vice, Schwartz and Shwarts. */
export function sound(w: string): string {
  return w.replace(/^ch(?=[aeiou])/, 'h').replace(/tsch|tch|sch|sh/g, 'x').replace(/ch/g, 'k').replace(/ph/g, 'f').replace(/ck|q/g, 'k').replace(/c(?=[eiy])/g, 's').replace(/c/g, 'k').replace(/tz|ts|z/g, 's').replace(/w/g, 'v').replace(/dt$/, 't').replace(/ei|ey|ai|ay|ie|ee|ea|y/g, 'i').replace(/ou|oo|ow|au|eu/g, 'u').replace(/e$/, '').replace(/(?!^)h/g, '').replace(/(.)\1+/g, '$1');
}
const far = (a: string, b: string): number => { let r = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const n = [i]; for (let j = 1; j <= b.length; j++) n[j] = Math.min(r[j] + 1, n[j - 1] + 1, r[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); r = n; } return r[b.length]; };
/** Two that sound the same, or one letter apart when they're long enough for it. */
export const alike = (a: string, b: string): boolean => { const x = sound(a), y = sound(b); if (x === y) return !!x; const m = Math.max(x.length, y.length); return Math.min(x.length, y.length) > 3 && x[0] === y[0] && 1 - far(x, y) / m >= 0.78; };

const TALK = /^(?:hi|hello|hey|yes|yeah|yep|no|ok|okay|so|well|um|uh|its|it|is|im|i|am|we|were|are|was|this|that|the|a|from|with|of|at|again|back|here|please|and|name|called|company|business|my|our|show|him|her|them|us|me)$/;
/** How surely `words` names this company: 2 = the whole name, or nothing but the name. 1 = only a part of it, good when he says that he was here. 0 = no. */
export function names(words: string, name: string): 0 | 1 | 2 {
  const w = wordsOf(words).filter((x) => x !== 'and' && x !== 'the').slice(0, 60), all = wordsOf(name).filter((x) => !SMALL.test(x)); let core = all.filter((x) => !kind(x)); const its = [...new Set(all.map(kind).filter(Boolean))]; if (!core.length) core = all; if (!core.length || !w.length) return 0;
  const one = core.join(''); let best: 0 | 1 | 2 = 0;
  for (let n = 1; n <= Math.min(5, core.length + 1); n++) for (let i = 0; i + n <= w.length; i++) {
    if (!alike(w.slice(i, i + n).join(''), one)) continue; const after = w.slice(i + n, i + n + 3).filter((x) => !SMALL.test(x)).slice(0, 2).map(kind).filter(Boolean), before = kind(w[i - 1] ?? ''); if (its.length && after.length && !after.some((x) => its.includes(x))) continue;
    const rest = w.filter((x, j) => (j < i || j >= i + n) && !TALK.test(x) && !SMALL.test(x) && !its.includes(kind(x))), cue = /\b(?:from|called|name is|names|with|its|it is|we are|were|this is|im|i am)$/.test(w.slice(0, i).join(' '));
    const whole = its.length ? after.some((x) => its.includes(x)) || its.includes(before) : core.length > 1 || cue; best = Math.max(best, whole || !rest.length ? 2 : 1) as 1 | 2;
  } return best;
}
