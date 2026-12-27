/**
 * The words it caught in his sentence (Chaim, Dec 27: "It has to be something that makes it more impressive: how smart he is"). They light up while he still talks, before anybody thinks about it:
 * days and hours, how many of what, how people reach him, what he wants or doesn't want, what his business is about. At most three, the ones that say the most.
 * `node scripts/check-caught.mjs`
 */
export interface Piece { text: string; /** 0 = just a word, else its number */ hit: number }
const N = '(?:\\d[\\d,.]*|a (?:couple|few|dozen|hundred)|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|fifty|sixty|hundred|hundreds of|dozens of)(?: hundred| thousand| million)?';
const DAY = '(?:sundays?|mondays?|tuesdays?|wednesdays?|thursdays?|fridays?|saturdays?|weekends?|holidays?|mornings?|afternoons?|evenings?|nights?|days?|weeks?|months?|years?)';
const TELLS: [RegExp, number][] = [
  // what he doesn't want, with the thing itself: "don't want phone calls", "no more paper"
  [new RegExp(`\\b(?:(?:do not|don['’]?t|doesn['’]?t|didn['’]?t|never|can['’]?t) (?:want|get|have|know|see|answer|take|pay|show up|call back|pick up)|no(?: more)?|without|stop)(?: to)?(?: (?:any|my|the|more|get|receive|have|do|see))* (?:phone |missed |late |new |paper )?(?:calls?|texts?|messages?|emails?|invoices?|bills?|paper(?:work)?|spreadsheets?|appointments?|bookings?|reminders?|visits?|orders?|money|people|customers?|time)\\b`, 'gi'), 9],
  [/\bno[- ]shows?\b|\bnobody (?:picks up|answers|calls back|knows|tells me)\b|\b(?:pay|pays|paid|paying) (?:me )?late\b|\bdouble[- ]booked\b|\bfalls? through the cracks\b|\bmiss(?:ed|ing)? (?:a |my |the )?(?:calls?|leads?|jobs?|orders?)\b|\bowes? me(?: money)?\b|\bfollow(?:ing)?[- ]up\b/gi, 9],
  // when: "every Tuesday", "after 8 PM", "the night before"
  [new RegExp(`\\b(?:every|each|on|only on|not on|next|this|before|after|until|by|in the|at|the)? ?(?:${DAY})(?: (?:mornings?|afternoons?|evenings?|nights?|before|after))?\\b`, 'gi'), 5], [/\b(?:after|before|until|from|by|at|past|between)? ?\d{1,2}(?::\d\d)? ?(?:am|pm|a\.m\.|p\.m\.|o['’]?clock)\b/gi, 7], [/\b(?:after|before|past|until) (?:\d{1,2}|six|seven|eight|nine|ten|five|four)\b/gi, 6], [/\b(?:same day|right away|(?:the )?(?:day|night) before|at night|by itself|automatically)\b/gi, 6],
  // how many of what: "14 projects", "six people", "four stores"
  [new RegExp(`\\b${N} (?:big |different |open |new |full[- ]time )?(?:people|men|guys|workers|employees|drivers|crews?|teams?|stores?|locations?|branches|offices|projects?|jobs?|sites?|buildings?|units?|apartments?|tenants?|trucks?|vans?|customers?|clients?|orders?|calls?|leads?|properties|warehouses?|suppliers?|subs|subcontractors?|partners?|sales ?(?:men|people|reps)|managers?|kids|students|patients|beds|rooms|machines|products|items|invoices)\\b`, 'gi'), 8], [/\$ ?\d[\d,.]*(?: ?(?:k|thousand|million|m))?\b/gi, 7],
  // how people reach him, and what it's about
  [/\bwhats ?app(?: (?:groups?|messages?|status(?:es)?))?\b|\binstagram(?: (?:posts?|reels?))?\b|\bfacebook\b|\bgoogle(?: (?:reviews?|sheets?|calendar))?\b|\bquick ?books\b|\bexcel\b|\bspreadsheets?\b|\bnotebooks?\b|\bpaper\b/gi, 6],
  [/\b(?:phone |missed |cold )?calls?\b|\btexts?\b|\btext messages?\b|\be-?mails?\b|\bvoice ?mails?\b|\breels?\b/gi, 4], [/\b(?:change orders?|subcontractors?|purchase orders?|work orders?|payment plans?|deposits?|down payments?|commissions?|estimates?|proposals?|quotes?|contracts?|permits?|inspections?|inventory|deliver(?:y|ies)|payroll|time ?sheets?|leases?|rent|maintenance|insurance|referrals?|approvals?|reports?)\b/gi, 6],
  [/\b(?:appointments?|bookings?|calendar|schedules?|invoices?|bills?|payments?|reviews?|reminders?|follow[- ]ups?|leads?|pipeline|workflows?|automations?|websites?|funnels?|forms?|campaigns?|custom objects?|dashboards?|tasks?)\b/gi, 4],
  [/\b(?:construction|contractor|general contractor|kitchens?|plumb(?:er|ing)|electric(?:ian|al)|roof(?:ing|er)|hvac|real estate|property (?:manager|management)|mortgages?|insurance|wholesale|retail|supermarkets?|grocery|furniture|clothing|jewelry|catering|bakery|restaurants?|staffing|nursing home|home care|medical office|clinic|dentist|law(?:yer| firm| office)|accounting|bookkeeping|warehouse|trucking|logistics|manufactur(?:er|ing)|factory|import(?:er|ing)?|e-?commerce|amazon|school|camp|salon|car (?:dealer|service|leasing)|auto body|moving company|cleaning|landscaping|printing|marketing)\b/gi, 7],
];
const HOLLOW = /^(?:the |this |a )?(?:days?|weeks?|months?|years?|mornings?|afternoons?|evenings?|nights?)$/i;
/** His sentence in pieces, the caught ones with a number, in the order he said them. */
export function caught(sentence: string, most = 3): Piece[] {
  const s = sentence.replace(/\s+/g, ' ').trim(), found: { a: number; b: number; k: number }[] = [];
  for (const [re, k] of TELLS) for (const m of s.matchAll(re)) { const lead = m[0].length - m[0].trimStart().length, a = m.index! + lead, b = m.index! + m[0].trimEnd().length; if (b - a < 2 || HOLLOW.test(s.slice(a, b))) continue; found.push({ a, b, k: k + Math.min(2, (b - a) / 14) }); }
  const taken: typeof found = []; for (const f of found.sort((x, y) => y.k - x.k || x.a - y.a)) if (!taken.some((t) => f.a < t.b && t.a < f.b)) taken.push(f);
  const best = taken.slice(0, most).sort((x, y) => x.a - y.a), out: Piece[] = []; let at = 0; best.forEach((f, i) => { if (f.a > at) out.push({ text: s.slice(at, f.a), hit: 0 }); out.push({ text: s.slice(f.a, f.b), hit: i + 1 }); at = f.b; }); if (at < s.length) out.push({ text: s.slice(at), hit: 0 }); return out;
}
/** Does this caught word belong to what stands there? "every Tuesday" and "If it's Tuesday", "phone calls" and "Incoming call". */
const stems = (t: string) => (t.toLowerCase().match(/[a-z]{3,}|\d+/g) ?? []).filter((w) => !/^(?:the|and|for|not|dont|want|every|each|any|more|with|have|get|new|one|two|three)$/.test(w)).map((w) => w.replace(/(?:ies|ing|es|s)$/, '').slice(0, 7));
export const belongs = (word: string, there: string): boolean => { const a = stems(word), b = new Set(stems(there)); return a.some((x) => b.has(x)); };
/** Only the last thing he said, and no more than one can read in one look. */
export function lastSaid(all: string, words = 22): string { const parts = all.trim().split(/(?<=[.!?])\s+/).filter((x) => /\w/.test(x)); let out = parts.pop() ?? ''; while (parts.length && out.split(' ').length + parts[parts.length - 1].split(' ').length <= 14) out = `${parts.pop()} ${out}`; const w = out.split(' '); return w.length > words ? `\u2026${w.slice(-words).join(' ')}` : out; }
