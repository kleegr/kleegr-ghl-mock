/**
 * HOW DEEP IT GOES (Chaim, Dec 27, 1:27 AM: "from construction to real big stores... it has to be complicated stuff. At the same time it has to be very simple for that particular user. We have to implement some questions we should ask in order to be able to understand how complicated we should be").
 * One small question at a time, each one behind something he just saw, two or three are enough. Out of the answers: how big his business is, what he gets, what is left out, and the one sentence that says why. `node scripts/check-size.mjs`.
 */
import { madeOf } from '@/data/industries/made/now';
import { nowIndustry } from '@/store/industry';

export type Size = 'small' | 'middle' | 'big';
export interface Question { key: string; q: string; answers: string[] }
/** What he has many of, and from how many on it's no small thing any more. */
interface Many { /** "projects" */ many: string; /** Where it's kept in `knows`: places, or jobs at the same time. */ key: 'jobs' | 'places'; q: string; answers: string[]; middle: number; big: number; /** What each one of them needs when there are many: the sentence that shows he was understood. */ each: string }

const stores: Many = { many: 'stores', key: 'places', q: 'One store, or more?', answers: ['One', 'Two or three', 'More'], middle: 2, big: 3, each: 'every store gets its own stock, its own people and its own numbers, and you see all of them on one page' };
const offices: Many = { many: 'offices', key: 'places', q: 'One place, or more?', answers: ['One', 'Two or three', 'More'], middle: 2, big: 3, each: 'every office sees its own people, and you see all of it' };
const projects: Many = { many: 'projects', key: 'jobs', q: 'How many projects at once?', answers: ['One or two', 'Five or six', 'More than ten'], middle: 3, big: 6, each: 'every project gets its own page, with the subs, the changes, the payments and who still has to sign' };
const MANY: Record<string, Many> = {
  construction: projects, 'own-developer': projects, retail: stores, 'own-store': stores, 'own-grocery': stores, 'own-furniture': stores, 'own-wholesale': { many: 'orders', key: 'jobs', q: 'How many orders a day?', answers: ['About ten', 'Fifty', 'Hundreds'], middle: 20, big: 60, each: 'every store you sell to has its own prices, its own orders and what it still owes' },
  'own-factory': { many: 'orders', key: 'jobs', q: 'How many orders at once?', answers: ['About ten', 'Fifty', 'Hundreds'], middle: 10, big: 40, each: 'every order knows which machine it\'s on, by when it\'s promised and who still owes' },
  'e-commerce': { many: 'orders', key: 'jobs', q: 'How many orders a day?', answers: ['About ten', 'Fifty', 'Hundreds'], middle: 20, big: 100, each: 'every order knows where it is, and only the ones that got stuck come to you' },
  'property-management': { many: 'apartments', key: 'jobs', q: 'How many apartments?', answers: ['About twenty', 'A hundred', 'More'], middle: 30, big: 100, each: 'every building has its own page, with who lives there, what\'s broken and who still owes' },
  staffing: { many: 'people out there', key: 'jobs', q: 'How many people do you send out?', answers: ['About ten', 'Fifty', 'Hundreds'], middle: 20, big: 50, each: 'every shift knows who\'s on it, who\'s missing and who has his papers' },
  'own-home-care': { many: 'aides', key: 'jobs', q: 'How many aides do you have?', answers: ['About ten', 'Fifty', 'Hundreds'], middle: 20, big: 50, each: 'every visit knows who goes, and whose papers run out' },
  'own-trucking': { many: 'trucks', key: 'jobs', q: 'How many trucks?', answers: ['Two or three', 'About ten', 'More'], middle: 4, big: 10, each: 'every truck has its driver, its load and its papers on one page' },
  'medical-dental': { ...offices, each: 'every doctor has his own calendar, and the front desk sees all of them' }, 'own-medical-office': { ...offices, each: 'every doctor has his own calendar, and the front desk sees all of them' }, school: { many: 'children', key: 'jobs', q: 'How many children?', answers: ['About fifty', 'A few hundred', 'More'], middle: 80, big: 250, each: 'every child has a page: the parents, the bus, what\'s paid' },
};
export function manyOf(trade?: string): Many; export function manyOf(trade: string, known: true): Many | undefined;
/** `known`: only for a business that's in the list, never the offices for everybody else. */
export function manyOf(trade = nowIndustry()?.key ?? '', known = false): Many | undefined { return MANY[trade] ?? (/^own-/.test(trade) && madeOf(trade)?.pack.kind === 'shop' ? (/wholesale|distribut|by the case/i.test(`${madeOf(trade)!.pack.trade} ${madeOf(trade)!.pack.does}`) ? MANY['own-wholesale'] : stores) : known ? undefined : { ...offices }); }

const WORD: Record<string, number> = { a: 1, one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15, sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20, thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70, eighty: 80, ninety: 90, couple: 2, few: 4, several: 6, dozen: 12, dozens: 30, hundreds: 300, thousands: 3000 };
const NUM = '(?:\\d[\\d,]*|(?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety)[- ](?:one|two|three|four|five|six|seven|eight|nine)|a couple(?: of)?|a few|a dozen|dozens|hundreds|thousands|(?:a |one |two |three |four |five |six |seven |eight |nine )?(?:hundred|thousand)(?: and)?(?: (?:twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety))?|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|several)';
/** "fourteen", "about 60", "a couple of hundred", "more than ten": a number to go by. NaN = there's none in it. */
export function count(t: string): number {
  const w = t.toLowerCase().replace(/,(?=\d{3})/g, ''), more = /\b(?:more|over|plus)\b|\+/.test(w) ? 1.6 : 1; if (/\b(?:just|only) me\b|\bme alone\b|\bby myself\b/.test(w)) return 1; const d = w.match(/\d+/); if (d) return Number(d[0]) * (/^\s*(?:hundred)/.test(w.slice(w.indexOf(d[0]) + d[0].length)) ? 100 : 1) * more; let n = 0, any = false;
  for (const x of w.split(/[^a-z]+/)) { if (x === 'hundred' || x === 'thousand') { n = (n || 1) * (x === 'hundred' ? 100 : 1000); any = true; } else if (x in WORD && (x !== 'a' || false)) { n += WORD[x]; any = true; } } return any ? n * more : /^\W*more\b/.test(w) ? 30 : NaN;
}
/** He puts his own number right, in the same sentence: "twenty, no wait, twenty two guys", "not six people, sixteen", "sixteen, not six people". Only what he means stays (HIS-ASKS 11 and 35). The same sentence back = nothing was put right. */
const NUMB = `(${NUM})(?![\\w-])`, UNIT = '(?:\\s+(?!(?:and|but|so|no|not|now|today|wait|sorry|actually|or|of|at|in|we|i|it|um|uh)\\b)([a-z]{3,}))?', UM = '(?:[\\s,.;!-]|\\b(?:um+|uh+)\\b)*', TURNS = '(?:no,? wait|no,? no|no,? sorry|no|wait|sorry|actually|i mean(?:t)?|make (?:that|it)|or rather|rather|scratch that)(?:[ ,.]+(?:no|wait|actually|sorry|it\'?s|it is|we\'?re|we have|we are|like|about|more like|i mean|i meant|make (?:that|it)))*';
const PUT = new RegExp(`\\b${NUMB}${UNIT}${UM}\\b${TURNS}\\b${UM}${NUMB}${UNIT}`, 'i'), NOTBUT = new RegExp(`\\bnot (?:just |only )?${NUMB}${UNIT}${UM}(?:but |it'?s |it is |we'?re |we have |we are )?${NUMB}${UNIT}`, 'i'), BUTNOT = new RegExp(`\\b${NUMB}${UNIT}${UM}(?:and |it'?s )?not ${NUMB}${UNIT}`, 'i');
const ITIS = new RegExp(`^\\W*(?:(?:no|ok(?:ay)?|actually|sorry|wait|well|and|so|i mean)[, ]+)*(?:make|put|write) (?:it|that|down)(?: to)? (?=${NUM} (?:people|guys|men|workers|employees|stores|projects|jobs|trucks|apartments|units|offices|locations)\\b)`, 'i');
export function corrected(w: string): string {
  const t = w.replace(/[\u2018\u2019]/g, "'"), as = (n: string, u?: string, or?: string) => `${n}${u ?? or ? ` ${u ?? or}` : ''}`;
  for (const [r, f] of [[NOTBUT, (m: RegExpMatchArray) => as(m[3], m[4], m[2])], [PUT, (m: RegExpMatchArray) => as(m[3], m[4], m[2])], [BUTNOT, (m: RegExpMatchArray) => as(m[1], m[2], m[4])]] as const) { const m = t.match(r); if (m && m[1].toLowerCase() !== m[3].toLowerCase()) return t.replace(m[0], f(m)); }
  /* "make it sixteen people" is no order either */ return t.replace(ITIS, '') === t ? w : t.replace(ITIS, '');
}
/** What a business has many of. A thing counts only in the plural ("six project managers" are no six projects), and one alone only when he says he has just that one ("one store called" isn't his size). */
const SITS = '(?:nursing homes|hotels|motels|clinics|restaurants|pharmacies|salons|gyms|gas stations|stations|laundromats|car washes|locations|stores|shops|branches|offices|places|warehouses|supermarkets|showrooms|plants|factories)', WORKS: Record<string, string> = { projects: 'projects|jobs|sites|buildings|houses|homes|kitchens|renovations|developments', orders: 'orders|shipments|deliveries|pallets', apartments: 'units|apartments|doors|rentals|tenants', 'people out there': 'shifts|aides|nurses|workers out|people out|temps', aides: 'aides|nurses|patients|clients|shifts', trucks: 'trucks|vans|trailers|drivers|buses', children: 'children|kids|students|boys|girls|campers' };
const EACH = 'projects|jobs|sites|buildings|houses|homes|kitchens|units|apartments|doors|trucks|vans|orders|shifts|aides|nurses|patients|children|kids|boys|campers|students|tenants|beds|shipments|loans|files|cases|policies|closings|buses|ambulances|machines|excavators|routes|rooms|crews';
/** "Laundromats, four", "gas stations, five of them". */ const BEHIND = new RegExp(`\\b(stations|laundromats|car washes|stores|shops|supermarkets|hotels|motels|restaurants|pharmacies|clinics|nursing homes|branches|locations)\\s*,?\\s*(?:we (?:have|own|run) |i (?:have|own|run) )?(${NUM})(?: of them)?\\W*$`, 'i');
/** Whoever works for two hundred companies has two hundred of something, and sells them no goods. */ const FOR = 'companies|clients|firms|businesses|families|accounts';
const many = (unit: string) => new RegExp(`(?<before>\\b(?:last|first|next|another|other|every|each|lost|missed|finished|closed|sold|cancell?ed)\\s+)?(?<![$\\w])(?<n>${NUM})\\s+(?:(?:different|separate|open|active|running|big|small|of our own|own|retail|grocery|new) |(?!hundred|thousand|dozen|or\\b|and\\b|to\\b|of\\b|in\\b|a\\b|dollars|people|guys|men|workers|managers|months?|years?|days?|hours?|weeks?|percent)\\w+ )?(?<what>${unit})\\b(?<after>\\s+(?:are |is |were |was )?(?:late|behind|stuck|over budget|not done|missing|called|asked|waiting|didn'?t|yesterday|tomorrow|this morning|at night)\\b)?`, 'gi');
/** "Nine tire and auto repair shops": two to five words that name the kind may stand between, never one that belongs to another thing ("nine guys in the shops"). */
const KINDOF = new RegExp(`(?<![$\\w])(${NUM})\\s+((?:(?!(?:in|at|for|on|of|from|with|to|or|by|the|my|our|we|i|who|that|is|are|have|people|guys|men|workers|employees|mechanics|drivers|techs|hundred|thousand|years?|days?|months?|hours?|weeks?|percent|dollars)\\b)[a-z][\\w'-]*\\s+){2,5})(${SITS.slice(3, -1)})\\b`, 'i');
/** The first number of his that really says how many he has of it. */
const howMany = (words: string, unit: string): { n: string; what: string } | undefined => { for (const m of words.matchAll(many(unit))) { const g = m.groups!; if (!g.before && !g.after && !/^(?:one|a)$/i.test(g.n)) return { n: g.n, what: g.what }; } const one = words.match(new RegExp(`(?:\\b(?:have|own|run|got|just|only|with|it'?s)\\s+(?:just |only )?|^\\W*(?:(?:yes|yeah|no|so|about|just|only)\\W+)*(?=one (?:\\w+ )?\\w+\\W*(?:$|at a time|right now|and\\b|,)))(one)\\s+(?:\\w+ )?(${unit.replace(/ies\b/g, 'y').replace(/ches\b/g, 'ch').replace(/s\b/g, '')})\\b(?!\\s+\\w*(?:man|men|er|ers|people|guys?|girls?)\\b)`, 'i')); return one ? { n: one[1], what: one[2] } : undefined; };
/** "Two homes, 300 beds": the bigger number tells how big he is. */
const mostOf = (words: string, units: string) => units.split('|').flatMap((u) => { const x = howMany(words, u); return x ? [x] : []; }).sort((a, b) => (count(b.n) || 0) - (count(a.n) || 0))[0];
/** "We deliver to three hundred stores", or a wholesaler who says "three hundred stores": they buy from him, they aren't his. */
const SELLS = new RegExp(`\\b(?:deliver|sell|supply|supplies|ship|distribut|service|work (?:for|with)|bill)\\w*\\b[^.?!]{0,30}?\\b${NUM}\\s+(?:\\w+ )?(?:stores?|shops?|places|supermarkets|groceries|restaurants|locations?|offices|accounts|customers|schools|contractors)\\b`, 'i'), WHOLESALE = /\b(?:wholesal\w*|distribut\w*|manufactur\w*|factory|importers?|we import|suppliers? (?:of|to|for))\b/i, HISOWN = /\b(?:(?:my|our) own|we (?:have|own|run|opened)|i (?:have|own|run|opened)|locations|branches)\b/i;
const BUYERS = 'stores|shops|places|supermarkets|groceries|grocery stores|restaurants|accounts|customers|buyers|schools|contractors|retailers|pharmacies|camps|offices|locations';
/** "Twenty at a time", "two hundred a day": no word for what it is, his trade says it. */
const ATONCE = new RegExp(`(?<![$\\w])(${NUM})\\s+(?:\\w+ ){0,2}?(?:at a time|at once|at the same time|going (?:on|right now)|in the works)\\b`, 'i'), ADAY = new RegExp(`(?<![$\\w])(${NUM})\\s+(?:\\w+ )?(?:a|per|every|each) (?:day|night|morning)\\b(?!\\s*(?:for|each worker|a man))`, 'i'), RUNS = /\b(?:quick ?books|excel|spreadsheets?|google sheets?|paper(?! (?:goods|plates|cups|products|bags|compan|and party))|notebook|pen and paper|sticky notes?|monday|procore|buildertrend|build ?ium|app ?folio|yardi|salesforce|hub ?spot|zoho|outlook|gmail|whats ?app groups?|in my head|a program|an old system|shopify|square|clover)\b/gi;
const SENDS = new RegExp(`\\b(?:send|sends|sent|place|places|placed|put|supply|provide)\\b[^.?!]{0,25}?\\b(${NUM})\\s+(?:\\w+ )?(?:people|workers|men|guys|girls|temps|boys)\\b`, 'i');
const ONCE = new RegExp(`\\b(${NUM})\\s+(?:\\w+ )?\\w+ (?:at a time|at once|at the same time|going (?:on|right now))\\b`, 'i');
const SEES = /\b(?:should ?n[o']?t|must ?n[o']?t|can(?:no|')?t|do ?n[o']?t (?:want|need)|not supposed to|only|nobody (?:should|but me|else)|not everybody|just me|me and)\b[^.!?]{0,60}\b(?:see|sees|look|know|prices?|money|numbers|margins?|profit)\b|\b(?:sees?|knows?) (?:only|just) (?:his|her|their)\b|\bonly (?:his|her|their) own\b/i;
/** What one sentence of his says about the size of it. */
export function learnsSize(words_: string): Record<string, string> {
  const words = corrected(words_);
  const out: Record<string, string> = {}, now = nowIndustry()?.key ?? '', own = manyOf(), with_ = (x: { n: string; what: string }, plain: RegExp) => (plain.test(x.what) ? x.n : `${x.n} ${x.what}`);
  const sv = words.match(SELLS), sells = !!sv || ((now === 'own-wholesale' || WHOLESALE.test(words)) && !HISOWN.test(words)), p = howMany(sv ? words.slice(0, sv.index) : words, SITS) ?? (sv ? undefined : ((b) => (b && !/^(?:one|a)$/i.test(b[1]) ? { n: b[1], what: b[3] } : undefined))(words.match(KINDOF))) ?? (sv ? undefined : ((b) => (b && !/^(?:one|a)$/i.test(b[2]) ? { n: b[2], what: b[1] } : undefined))(words.match(BEHIND))); // "three stores, and we sell to forty schools"
  if (p && now === 'construction' && /clinic|hotel|restaurant|pharmac|nursing/i.test(p.what)) { out.jobs = p.n; out.things = 'buildings'; p.n = ''; } // who builds four clinics has four projects, and no clinic
  if (p?.n && !sells && /^\W*(?:(?:i|we) )?(?:office )?(?:clean|service|servic|protect|guard|paint)\w*\b/i.test(words) && !/\b(?:have|own|locations|branches)\b/i.test(words)) { out.jobs = p.n; out.things = p.what.toLowerCase(); p.n = ''; } // "cleaning, 45 offices": those are who he cleans for
  if (sells) { const b = howMany(sv ? words.slice(sv.index) : words, BUYERS); if (b) out.buyers = with_(b, /^stores$/i); } if (p?.n && (!sells || sv)) out.places = p.n;
  // what his own trade counts comes before anything else: a builder with nine trucks and fourteen projects has fourteen
  const his = own.key === 'jobs' ? WORKS[own.many] : '', j = (his && howMany(words, his)) || (his && !/people|aides/.test(own.many) ? undefined : mostOf(words, EACH)) || (sells || his ? undefined : howMany(words, FOR));
  const sent = own.many === 'people out there' ? words.match(SENDS) : null; if (j ?? sent) out.jobs = j?.n ?? sent![1]; if (j && !/^jobs?$/i.test(j.what)) out.things = j.what.toLowerCase();
  if (out.places && /^homes$/i.test(j?.what ?? '') && j?.n === p?.n) { delete out.jobs; delete out.things; } // "six nursing homes" are his places
  if (!out.jobs && own.many === 'apartments') { const b = howMany(words, 'buildings|houses|properties|complexes'); if (b && !out.places) out.places = `${b.n} ${b.what}`; }
  if (!out.jobs && his) { const k = words.match(ATONCE) ?? (/orders|people|children/.test(own.many) ? words.match(ADAY) : null); if (k && !/^(?:one|a)$/i.test(k[1])) out.jobs = k[1]; }
  if (!out.jobs && !his) { const k = words.match(ONCE); if (k) out.jobs = k[1]; }
  const r = [...new Set((words.match(RUNS) ?? []).map((x) => x.toLowerCase()))]; if (r.length) out.runs = r.join(', '); if (SEES.test(words)) out.sees = words.trim().replace(/\s+/g, ' ').slice(0, 110);
  return out;
}

export interface Scale { size: Size; people: number; places: number; jobs: number; /** Stores and customers he sells to. */ buyers: number; /** Did he say anything that tells the size? */ sure: boolean; many: Many }
/** "6 project managers": whoever has them has many more people, but he didn't say how many. */
const CHIEFS = /\b(?:managers|foremen|supers|supervisors|estimators)$/i;
export function sizeOf(knows: Record<string, string>, trade?: string): Scale {
  const many = manyOf(trade), n = (k: string) => count(knows[k] ?? ''), chiefs = CHIEFS.test(knows.team ?? ''), people = /^more than/i.test(knows.team ?? '') ? 25 : chiefs ? NaN : n('team'), places = n('places'), jobs = n('jobs'), buyers = n('buyers'), sure = chiefs || (/^(?:crews|shifts)$/.test(knows.things ?? '') && jobs >= 3) || [people, places, buyers, many.key === 'jobs' || jobs >= (new RegExp(`^(?:${FOR})$`).test(knows.things ?? '') ? 40 : 4) ? jobs : NaN].some((x) => !Number.isNaN(x)), own = many.key === 'jobs' ? jobs : places;
  const other = many.key === 'jobs' ? NaN : new RegExp(`^(?:${FOR})$`).test(knows.things ?? '') ? jobs / 10 : jobs; /* twelve projects or twenty five vans, in a trade that's asked for its offices */
  const crews = /^(?:crews|shifts)$/.test(knows.things ?? '') ? jobs : NaN; /* three crews, three shifts: that's nobody with a van */
  const big = people >= 20 || crews >= 3 || other >= 10 || places >= 3 || own >= many.big || buyers >= 100 || (chiefs && n('team') >= 4), middle = chiefs || people > 5 || other >= 4 || places >= 2 || own >= many.middle || buyers >= 15; return { size: big ? 'big' : middle || !sure ? 'middle' : 'small', people, places, jobs, buyers, sure, many };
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
  const own = many.key === 'jobs' ? s.jobs : s.places, sells = s.buyers >= 15 ? `${up(said(knows.buyers))}${/^[\w\s-]+ (?:shops|places|supermarkets|groceries|restaurants|accounts|customers|buyers|schools|contractors|retailers|pharmacies|camps|offices|locations)$/i.test(knows.buyers) ? '' : ' stores'} you sell to, so every one of them has its own prices, its own orders and what it still owes.` : '';
  if (sells && !(own >= many.middle)) return sells; if (many.key === 'jobs' && !(own >= many.middle) && s.places >= 2) return `${up(said(knows.places))}${/ /.test(knows.places.trim()) && /[a-z]s$/i.test(knows.places) ? '' : ' places'}, so ${many.each}.`;
  const noun = many.key === 'jobs' && knows.things && !/^(?:sites|buildings|houses|homes|units|doors|workers)$/.test(knows.things) ? knows.things : many.many; /* 300 beds are no 300 aides */
  if (many.key !== 'jobs' && s.jobs >= 4 && knows.things && !(s.places >= many.middle) && !(s.people > 5)) return `${up(said(knows.jobs))} ${knows.things}, so every one of them stands on one page, with who has it and what's next, and you see all of it.`;
  if (s.size === 'big') return own >= many.middle && raw ? `${up(said(raw))}${new RegExp(noun, 'i').test(raw) ? '' : ` ${noun}`}, so ${many.each}.` : `${up(said(knows.team ?? 'many'))}${/people|guys|workers|men|managers|super|estimators/i.test(knows.team ?? '') ? '' : ' people'}, so everybody sees his own work, and you see all of it.`;
  return own >= many.middle && raw ? `${up(said(raw))}${new RegExp(noun, 'i').test(raw) ? '' : ` ${noun}`}, so ${many.each}.` : s.people > 5 ? `${up(said(knows.team))}${/people|guys|workers|men|managers|super|estimators/i.test(knows.team) ? '' : ' people'}, so everybody has to know what's his today, without calling you.` : '';
}
