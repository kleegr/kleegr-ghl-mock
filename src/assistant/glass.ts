/**
 * What may stand in front of a visitor (Chaim's helper played it, Dec 27, 2:43 PM: of 25 questions 9 got their answer, four times the thinking part had it right and the page showed a tool's own note instead: "(True, say it in your own few words.)
 * On the page right now, by itself: ..."). So: on the glass stand the AI's OWN words, or a sentence of ours that was written for him. What a tool reports is for the thinking part, whatever tool comes later.
 * Every report is written down here the moment it comes back (work.ts); the last door before his eyes (paper.ts) lets nothing of it through that nobody made into a sentence for him. scripts/check-glass.mjs
 */
const soft = (t: string): string => t.toLowerCase().replace(/[\u2018\u2019]/g, "'").replace(/[^a-z0-9$']+/g, ' ').trim();
const reports: string[] = [], ours: string[] = [], has = new Set<string>();
const lines = (t: string): string[] => t.split(/(?<=[.!?\u2026]["\u201d')]?)\s+(?=["\u201c(A-Z0-9$])/).filter((x) => x.trim());
/** A tool reported this. */ export function reported(...l: (string | undefined)[]): void { for (const x of l) { const s = soft(x ?? ''); if (s.length > 5 && reports[reports.length - 1] !== s) reports.push(s); } if (reports.length > 60) reports.splice(0, reports.length - 60); }
/** This one is written for him: his own answer out of the thinking part, or a sentence of ours. */
export function forGlass(t_: string): string { const t = t_.replace(ASIDE, ''); for (const x of [t, ...lines(t)]) { const s = soft(x); if (s && !has.has(s)) { has.add(s); ours.push(s); } } while (ours.length > 400) has.delete(ours.shift()!); return t; }
/** Notes to the one who talks, in whatever clothes they come. */
const INNER = /\(True\b|\bsay it in your own\b|\bin your own (?:few )?words\b|\bOn the page right now, by itself\b|\bdon['\u2019]t do it once more\b|\bsay only what\b|\bthe voice\b|\bNever (?:say|read|tell)\b|^(?:INV|EST|REQ|JOB|TIC)-\d|\bhis (?:whole )?(?:kleegr|business now)\b|\bnobody else stands there\b|\bhe (?:sees|asked|wants|said) (?:it|that|this|now)\b|\bonly (?:when|if) he\b|\bThe lines behind it\b/i;
/** What a tool adds in brackets for the one who talks: "(The lines behind it, only when he asks: ...)", "(True, say it ...)". It never gets this far (his own words of Dec 27, 3:28 PM on the test page). */ const ASIDE = /\s*\((?:True,|The lines behind it|Say it|Only (?:when|if) he)[\s\S]*$/i;
const fromTool = (s: string): boolean => s.length > 9 && reports.some((r) => r.includes(s) || (r.length > 24 && s.includes(r)));
/** The price has one sentence, whoever says it. "$97 a month: up to 3 people, one part" stood there for the second man of the same day (42). */
export const PRICE_ = 'It starts at $97 a month and goes up with what you need. We don\u2019t charge per user.';
const PRICED = /(?:\$\s?97|\bninety[- ]seven)\b/i, OTHERS = /(?:\$\s?(?:197|297|497)|\b(?:one|two|three|four|five) (?:ninety|hundred and ninety)[- ]seven)\b|\bup to (?:three|fifteen|forty|\d+) (?:people|users|logins)\b.{0,40}\bparts?\b/i, FINE = /\bstart(?:s|ing)?\b|\bfrom\b|\bbegins?\b/i;
const priced = (l: string[]): string[] => { let told = false; return l.flatMap((x) => { if (!((PRICED.test(x) && !FINE.test(x)) || OTHERS.test(x))) return /\bcost extra by use\b/i.test(x) && l.some((y) => PRICED.test(y)) ? [] : [x]; if (told) return []; told = true; return [PRICE_]; }); };
/** The last door. '' = nothing in it was for him. */
export function onGlass(t: string): string {
  const w = t.replace(ASIDE, '').replace(/^\s*Done:\s*/i, '').trim(), all = priced(lines(w)); if (has.has(soft(w)) && all.join(' ') === lines(w).join(' ')) return INNER.test(w) ? all.filter((x) => !INNER.test(x)).join(' ') : w;
  return all.filter((x) => { const s = soft(x); return !!s && !INNER.test(x) && (has.has(s) || !fromTool(s)); }).join(' ').trim();
}
/** It didn't go, and nobody has a better word for it. */ export const NOPE = 'That one didn\u2019t go. Tell me once more what you want, in other words?';
/** What a tool asks back is written for him when it's a question and speaks to him: "Yossi is there until 12. Should Luis go?" Everything else stays inside. '' = not for him. */
export function asksBack(say: string): string { const w = say.trim().split('\n')[0]; return w && w.length < 220 && /\?["\u201d]?$/.test(w) && !INNER.test(w) && !/\b(?:he|him|his|the visitor|the customer)\b/i.test(w) ? forGlass(w) : ''; }
