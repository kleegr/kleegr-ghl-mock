/**
 * HOW DEEP IT GOES (Chaim, Dec 27, 1:27 AM: "from construction to real big stores... it has to be complicated stuff. At the same time it has to be very simple for that particular user. We have to implement some questions we should ask in order to be able to understand how complicated we should be").
 * One small question at a time, each one behind something he just saw, two or three are enough. Out of the answers: how big his business is, what he gets, what is left out, and the one sentence that says why. `node scripts/check-size.mjs`.
 */
import { nowIndustry } from '@/store/industry';

export type Size = 'small' | 'middle' | 'big';
export interface Question { key: string; q: string; answers: string[] }
/** What he has many of, and from how many on it's no small thing any more. */
interface Many { /** "projects" */ many: string; /** Where it's kept in `knows`: places, or jobs at the same time. */ key: 'jobs' | 'places'; q: string; answers: string[]; middle: number; big: number; /** What each one of them needs when there are many: the sentence that shows he was understood. */ each: string }

const stores: Many = { many: 'stores', key: 'places', q: 'One store, or more?', answers: ['One', 'Two or three', 'More'], middle: 2, big: 3, each: 'every store gets its own stock, its own people and its own numbers, and you see all of them on one page' };
const offices: Many = { many: 'offices', key: 'places', q: 'One place, or more?', answers: ['One', 'Two or three', 'More'], middle: 2, big: 3, each: 'every office sees its own people, and you see all of it' };
const projects: Many = { many: 'projects', key: 'jobs', q: 'How many projects at once?', answers: ['One or two', 'Five or six', 'More than ten'], middle: 3, big: 6, each: 'every project gets its own page, with the subs, the changes, the payments and who still has to sign' };
const MANY: Record<string, Many> = {
  construction: projects, 'own-developer': projects, retail: stores, 'own-grocery': stores, 'own-furniture': stores, 'own-wholesale': { many: 'orders', key: 'jobs', q: 'How many orders a day?', answers: ['About ten', 'Fifty', 'Hundreds'], middle: 20, big: 60, each: 'every store you sell to has its own prices, its own orders and what it still owes' },
  'e-commerce': { many: 'orders', key: 'jobs', q: 'How many orders a day?', answers: ['About ten', 'Fifty', 'Hundreds'], middle: 20, big: 100, each: 'every order knows where it is, and only the ones that got stuck come to you' },
  'property-management': { many: 'apartments', key: 'jobs', q: 'How many apartments?', answers: ['About twenty', 'A hundred', 'More'], middle: 30, big: 100, each: 'every building has its own page, with who lives there, what\'s broken and who still owes' },
  staffing: { many: 'people out there', key: 'jobs', q: 'How many people do you send out?', answers: ['About ten', 'Fifty', 'Hundreds'], middle: 20, big: 50, each: 'every shift knows who\'s on it, who\'s missing and who has his papers' },
  'own-home-care': { many: 'aides', key: 'jobs', q: 'How many aides do you have?', answers: ['About ten', 'Fifty', 'Hundreds'], middle: 20, big: 50, each: 'every visit knows who goes, and whose papers run out' },
  'own-trucking': { many: 'trucks', key: 'jobs', q: 'How many trucks?', answers: ['Two or three', 'About ten', 'More'], middle: 4, big: 10, each: 'every truck has its driver, its load and its papers on one page' },
  'medical-dental': { ...offices, each: 'every doctor has his own calendar, and the front desk sees all of them' }, school: { many: 'children', key: 'jobs', q: 'How many children?', answers: ['About fifty', 'A few hundred', 'More'], middle: 80, big: 250, each: 'every child has a page: the parents, the bus, what\'s paid' },
};
export const manyOf = (trade = nowIndustry()?.key ?? ''): Many => MANY[trade] ?? { ...offices };

const WORD: Record<string, number> = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, couple: 2, few: 4, several: 6, dozen: 12, dozens: 30, hundreds: 300, thousands: 3000 };
const NUM = '(?:\\d[\\d,]*|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[- ](?:one|two|three|four|five|six|seven|eight|nine)|a couple(?: of)?|a few|a dozen|dozens|hundreds|thousands|(?:a |one |two |three |four |five |six |seven |eight |nine )?(?:hundred|thousand)(?: and)?(?: (?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety))?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|several)';
/** "fourteen", "about 60", "a couple of hundred", "more than ten": a number to go by. NaN = there's none in it. */
export function count(t: string): number {
  const w = t.toLowerCase().replace(/,(?=\d{3})/g, ''), more = /\b(?:more|over|plus)\b|\+/.test(w) ? 1.6 : 1; if (/\b(?:just|only) me\b|\bme alone\b|\bby myself\b/.test(w)) return 1; const d = w.match(/\d+/); if (d) return Number(d[0]) * (/^\s*(?:hundred)/.test(w.slice(w.indexOf(d[0]) + d[0].length)) ? 100 : 1) * more; let n = 0, any = false;
  for (const x of w.split(/[^a-z]+/)) { if (x === 'hundred' || x === 'thousand') { n = (n || 1) * (x === 'hundred' ? 100 : 1000); any = true; } else if (x in WORD && (x !== 'a' || false)) { n += WORD[x]; any = true; } } return any ? n * more : /^\W*more\b/.test(w) ? 30 : NaN;
}
const PLACE = new RegExp(`\\b(${NUM})\\s+(?:different |separate |\\w+ )?(?:locations?|stores?|shops?|branches|offices|places|warehouses|supermarkets|showrooms)\\b`, 'i'), JOBS = new RegExp(`\\b(${NUM})\\s+(?:different |open |active |running |big |\\w+ )?(?:projects?|jobs|sites|buildings|houses|homes|units|apartments|doors|trucks|vans|orders|shifts|aides|nurses|patients|children|kids|boys|campers|students|tenants|beds|loans|files|cases|policies|closings)\\b`, 'i'), RUNS = /\b(?:quick ?books|excel|spreadsheets?|google sheets?|paper(?! (?:goods|plates|cups|products|bags|compan|and party))|notebook|pen and paper|sticky notes?|monday|procore|buildertrend|build ?ium|app ?folio|yardi|salesforce|hub ?spot|zoho|outlook|gmail|whats ?app groups?|in my head|a program|an old system|shopify|square|clover)\b/gi;
/** "We deliver to three hundred stores": they buy from him, they aren't his. */ const SELLS = new RegExp(`\\b(?:(?:deliver|sell|supply|supplies|ship|distribut)\\w*\\b[^.?!]{0,24}?\\b(?:to|for)|supply|service|serve|work for)\\s+(?:about |over |around )?(?:the |our )?${NUM}\\s+(?:\\w+ )?(?:stores?|shops?|places|supermarkets|locations?|offices)\\b`, 'i'), ONCE = new RegExp(`\\b(${NUM})\\s+(?:\\w+ )?\\w+ (?:at a time|at once|at the same time|going (?:on|right now))\\b`, 'i');
/** "Two homes, 300 beds": the bigger number tells how big he is. */ const mostOf = (w: string) => [...w.matchAll(new RegExp(JOBS.source, 'gi'))].sort((a, b) => (count(b[1]) || 0) - (count(a[1]) || 0))[0] as RegExpMatchArray | undefined;
const SEES = /\b(?:should ?n[o']?t|must ?n[o']?t|can(?:no|')?t|do ?n[o']?t (?:want|need)|not supposed to|only|nobody (?:should|but me|else)|not everybody|just me|me and)\b[^.!?]{0,60}\b(?:see|sees|look|know|prices?|money|numbers|margins?|profit)\b|\b(?:sees?|knows?) (?:only|just) (?:his|her|their)\b|\bonly (?:his|her|their) own\b/i;
/** What one sentence of his says about the size of it. */
export function learnsSize(words: string): Record<string, string> {
  const out: Record<string, string> = {}, p = words.match(PLACE), j = mostOf(words) ?? words.match(ONCE), r = [...new Set((words.match(RUNS) ?? []).map((x) => x.toLowerCase()))], own = manyOf(); if (p && !SELLS.test(words)) out.places = p[1]; if (j) { out.jobs = j[1]; const n = j[0].split(/\s+/).pop()!.toLowerCase(); if (!/^(?:jobs?|once|now|on|time)$/.test(n)) out.things = n; } if (r.length) out.runs = r.join(', '); if (SEES.test(words)) out.sees = words.trim().replace(/\s+/g, ' ').slice(0, 110);
  if (own.key === 'jobs' && !out.jobs && new RegExp(`\\b${NUM}\\s+(?:\\w+ )?${own.many.split(' ')[0]}\\b`, 'i').test(words)) out.jobs = words.match(new RegExp(NUM, 'i'))![0]; return out;
}

export interface Scale { size: Size; people: number; places: number; jobs: number; /** Did he say anything that tells the size? */ sure: boolean; many: Many }
export function sizeOf(knows: Record<string, string>, trade?: string): Scale {
  const many = manyOf(trade), n = (k: string) => count(knows[k] ?? ''), people = /^more than/i.test(knows.team ?? '') ? 25 : n('team'), places = n('places'), jobs = n('jobs'), sure = [people, places, jobs].some((x) => !Number.isNaN(x)), own = many.key === 'jobs' ? jobs : places;
  const other = many.key === 'jobs' ? NaN : jobs; /* twelve projects or twenty five vans, in a trade that's asked for its offices */ const big = people >= 20 || places >= 3 || own >= many.big || other >= 10, middle = people > 5 || places >= 2 || own >= many.middle || other >= 4; return { size: big ? 'big' : middle || !sure ? 'middle' : 'small', people, places, jobs, sure, many };
}
/** The next question, the one that tells the most. Nothing: he told enough. At most three in a visit. */
export function asksNext(knows: Record<string, string>, trade?: string): Question | undefined {
  const s = sizeOf(knows, trade), { many } = s, asked = (knows.asked_ ?? '').split(' ').filter(Boolean), free = (k: string) => !knows[k] && !asked.includes(k), has = (trade ?? nowIndustry()?.key ?? '') in MANY; if (asked.length > 2) return undefined;
  if (has && free(many.key) && !(s.people < 3)) return { key: many.key, q: many.q, answers: many.answers }; if (free('team')) return { key: 'team', q: 'How many people work with you?', answers: ['Just me', 'Up to ten', 'More than ten'] };
  if (!has && s.people > 10 && free(many.key)) return { key: many.key, q: many.q, answers: many.answers };
  if (s.size === 'big' && free('sees')) return { key: 'sees', q: 'Should everybody see the prices?', answers: ['Yes, everybody', 'Only the office', 'Only me'] }; if (s.sure && s.size !== 'small' && free('runs')) return { key: 'runs', q: 'What do you run it on today?', answers: ['QuickBooks', 'Excel and WhatsApp', 'Paper'] };
  return free('reach') ? { key: 'reach', q: 'How do people reach you?', answers: ['They call', 'WhatsApp', 'Everything at once'] } : undefined;
}
/** Asked now: never a second time. */ export const askedIt = (knows: Record<string, string>, key: string): void => { const l = (knows.asked_ ?? '').split(' ').filter(Boolean); if (!l.includes(key)) knows.asked_ = [...l, key].join(' '); };
const NAMED = ['', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen'], up = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
const said = (raw: string) => (/^(?:about|over|more|up to|a |just|only|\w+ or \w+$)/i.test(raw) || /[a-z]/i.test(raw) ? raw.toLowerCase() : NAMED[Number(raw)] || raw);
/** Why it's just this for him, in one sentence. '' = he told nothing that would say it. */
export function whyOf(knows: Record<string, string>, trade?: string): string {
  const s = sizeOf(knows, trade), { many } = s, raw = knows[many.key] ?? ''; if (!s.sure) return '';
  if (s.size === 'small') return s.people === 1 ? 'Just you, so you need a few things that work by themselves, and nothing else.' : 'Small and quick, so just the few things that take work off you, and nothing else.';
  const own = many.key === 'jobs' ? s.jobs : s.places; if (s.size === 'big') return own >= many.middle && raw ? `${up(said(raw))}${new RegExp(many.many, 'i').test(raw) ? '' : ` ${many.many}`}, so ${many.each}.` : `${up(said(knows.team ?? 'many'))}${/people|guys|workers|men/i.test(knows.team ?? '') ? '' : ' people'}, so everybody sees his own work, and you see all of it.`;
  return own >= many.middle && raw ? `${up(said(raw))}${new RegExp(many.many, 'i').test(raw) ? '' : ` ${many.many}`}, so ${many.each}.` : s.people > 5 ? `${up(said(knows.team))}${/people|guys|workers|men/i.test(knows.team) ? '' : ' people'}, so everybody has to know what's his today, without calling you.` : '';
}
