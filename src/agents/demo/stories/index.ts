/**
 * THE HEADACHES KLEEGR HAS A STORY FOR. Each one is solved all the way, by his own people, in under half a minute; the one that fits his words best comes first. What he never said isn't told as if he had: a business that names nothing
 * gets the case most of its kind know (`usual`). Whatever nobody wrote a story for is built by the builder instead (plan.ts).
 */
import { notHis } from '../../profile/two';
import type { Notes, PlanScene } from '../../index';
import type { Case } from '../show';
import { visitor } from '../../index';
import { extra } from '../cases/extra';
import { elsewhere } from '../cases/elsewhere';
import { gift, missing, money, order, paper, repair, time } from '../cases/kinds';
import { listOf } from '../his';
import { pick } from '../index';
import { shortOf } from '../cases/short';
import { fullOf, contact, S } from '../his';
import { reads } from '../said';
import { line, moves, stood } from './real';
import { heard as itSaid, meantBy } from '../../profile/heard';
import { near } from '../../profile/tell';
import { kindInfo, kindOf, sizeOf } from '../../profile/kinds';
import { least } from '../vary';
import { GAPS } from './gaps';
import { GOODS } from './goods';
import { xOf, type Story as Told } from './say';
import { saysIt } from './says';
import { TALK } from './talk';
import { whenOf } from './when';
import { WORK } from './work';

export interface Story { id: string; name: string; need: string; before?(n: Notes): PlanScene[]; case?(n: Notes): Case | undefined; after?(n: Notes): PlanScene[]; /** It's this one, whatever his trade is. */ sure?: boolean }
/** The ones that were there before, with his own words in them. */
const old = (id: string, name: string, need: string, hears: RegExp, f: (n: Notes) => Case, ok: (n: Notes) => boolean = () => true, not?: RegExp) => ({ id, name, need, hears, not, ok, f });
/** Whoever sells to shops: their orders come from every side. */ const SELLS = /whole ?sale|distribut|supplier|factory|manufactur|import|bakery|food|paper goods|grocer|suppl(?:y|ies)/i;
const OLD = [
  old('extras', 'Extras that never get billed', 'extras.sign', /\bextras?\b|change orders?|chang(?:e|es|ing)\b.{0,30}\b(?:bill|paid|pay|charge|forget|forgot|free)|never (?:get )?bill|(?:forg[eo]t\w*|not) (?:to )?(?:bill|charge)/i, extra, (n) => !!listOf('Projects') || /build|construct|remodel|contract|kitchen|bath|roof|paint|floor|plumb|electric|install/i.test(n.does)),
  old('owed', 'Money that doesn\u2019t come in', 'bill.chase', /\bow(?:e|es|ed|ing)\b|\bcollect|\blate (?:bills?|payments?|payers?)|(?:get(?:ting)?|be|not) paid|don'?t pay|pay(?:s|ing)? (?:me )?late|\bchas(?:e|ing)\b|open (?:bills|invoices|balance)|\bbilling\b|\binvoic|cash ?flow|\bforg[eo]t\w*\b.{0,16}\bpay\b|\bdeposits?\b.{0,30}\b(?:forg[eo]t\w*|never|late|not|missing)\b|\b(?:forg[eo]t\w*|never|late|not|chas\w+)\b.{0,30}\bdeposits?\b/i, money),
  old('papers', 'Papers that are missing', 'papers.ask', /(?:missing|send|bring|chas\w+|collect\w*|get(?:ting)?|wait\w* for) (?:me |us )?(?:the |all (?:the )?|their |his )?(?:papers?|documents?|forms?|paperwork)|\bwho (?:sent|brought|gave|filled|signed) (?:me |us |in |out )?(?:what|it|them)|(?:papers?|documents?|forms?)\b.{0,24}\b(?:missing|late|lost|don'?t|never|forget)/i, paper, () => !!listOf('Files') || /mortgage|insur|law|account|bookkeep|title|tax|school|camp|permit|grant|loan|office|clinic|medical/i.test(`${visitor.get().notes.does}`)),
  old('tenants', 'Tenants and repairs', 'repair', /tenants?|repairs?\b.{0,20}\b(?:apartment|building|unit)|super\b/i, repair, () => !!listOf('Apartments')),
  old('noshow', 'Customers who don\u2019t come', 'remind', /(?:customers?|clients?|patients?|people|they|appointments?)\b.{0,24}\b(?:don'?t|doesn'?t|never|not|didn'?t|forget to) (?:show|come)|no[- ]?shows?|cancel(?:s|led|lation)?|empty (?:slots?|hours?|chairs?)|forget (?:the |their )?appointments?/i, time, () => true, /workers?|guys|crew|subs?\b|drivers?|aides?|staff|employees/i),
  old('callout', 'Somebody calls out in the morning', 'shift.fill', /call(?:s|ed|ing)? (?:out|in sick)|aides?|shifts?/i, missing, (n) => /staff|care|nurs|clean|secur|guard|aide/i.test(n.does)),
  old('orders', 'Orders from every side', 'orders.in', /\borders?\b.{0,30}\b(?:whats ?app|text|phone|email|call|paper|everywhere|lost|by hand|type)|(?:whats ?app|text|phone|email|by hand|type|typing).{0,30}\borders?\b|who ordered what/i, order, (n) => SELLS.test(n.does)),
  old('between', 'One store has it, the other doesn\u2019t', 'stores.move', /other stores?|another store|one (?:store |location )?has (?:it|them|some)?.{0,24}\bother|between (?:the |my )?stores/i, elsewhere, () => !!listOf('Between the stores')),
];
void gift;
const NEW: Told[] = [...WORK, ...GOODS, ...TALK, ...GAPS];
const plain = (t: string) => t.replace(/[\u2018\u2019]/g, "'").toLowerCase();
/** A complaint in the middle of what he says: "I have five stores and I never know what sells where". Not a question to Kleegr, not an order. */
const SORE = /\b(?:never|nobody|no one|don'?t|doesn'?t|didn'?t|can'?t|won'?t|not|always|every (?:day|time|week)|all day|forg[eo]t\w*|los[et]\w*|losing|miss\w*|too (?:much|many|long|late)|late|wait\w*|chas\w+|by hand|problem|headache|trouble|hard|crazy|mess|chaos|hate|waste|through me|in my head|over (?:the )?budget|call(?:s|ing)? (?:me|out)|owes?|twice|falls?|nights?|disappear\w*|cancel\w*|missing|last minute|again|on paper|excel|everywhere|kill\w*|non ?-?stop|leaves?|leaving|wrong|no idea|stress\w*|nightmare|behind|same time|one has|who (?:sent|ordered|has) what|broken?|damaged?|breaks?|forever|complain\w*|tak(?:e|es|ing) (?:(?:me|us) )?(?:\w+ )?(?:weeks?|forever|too long|so long|long|months?|days?|hours?)|more than|need more|more (?:customers|clients|business|sales|work)|slow|fined|fines|penalt\w*|find out|found out|stolen|steal\w*|what (?:my|our|the) \w+ (?:do|does|is doing|are doing)|figure out|struggl\w*|pain|worst|worr(?:y|ied)|stuck|weeks?)\b/i, ASKS = /\?\s*$|^\W*(?:can|could|does|do|is|are|will|what|how|who|where|when|why|show|open|let|make|build|send|add|call|text|book|stop|please|give|tell)\b/i;
export const heard = (n: Notes): string[] => [n.does, ...n.said.filter((x) => x.who === 'he' && !notHis(x.text, n.trade)).map((x) => x.text)].flatMap((t) => plain(t).split(/(?<=[.!?;])\s+/)).flatMap((whole) => { if (saysIt(whole, n.does)) return [whole]; if (isHe(whole)) return []; const l = halves(whole).filter((w) => w.split(' ').length > 1 && !isHe(w) && (SORE.test(w) || saysIt(w, n.does) || sounds(w, 0.6)) && !ASKS.test(w)); /* "They order by WhatsApp and we type it in again": only the whole of it says what it is */ return l.length && !l.some((w) => (WIDE[found(w, n)[0]?.id ?? ''] ?? 0) >= 5) ? [whole, ...l] : l; });
const halves = (t: string) => t.split(/,\s+|\s+(?:and|but|so|because|only)\s+(?=(?:i|we|my|our|they|nobody|everybody|everything|the|it|people|customers?|clients?|half|always|never|there)\b)/);
/** "I have a moving company, 3 trucks": that's who he is, and nobody's headache. */
const IS = /^\W*(?:(?:hi|hello|hey|so|well|ok(?:ay)?|yes|yeah)[, ]+)*(?:(?:i|we)(?:'m| am|'re| are| have| got| own| run| do| make| sell| build| work| manage)|my (?:company|business|store)|\d+|one|two|three|four|five|six|seven|eight|nine|ten|twelve|twenty)\b/, isHe = (w: string): boolean => IS.test(w) && !SORE.test(w) && !saysIt(w, '');
/** What he named himself, the first one first. Each headache gets one story, each story comes once. */
/** How the profiler calls a headache (profile/heads.ts), and which story ends it. */
const ENDS: Record<string, string> = { cost: 'budget', extras: 'extras', spend: 'me', outside: 'waiting', sign: 'sign', hours: 'hours', hire: 'hire', crew: 'crew', double: 'schedule', noshow: 'noshow', home: 'home', repairs: 'tenants', onway: 'status', who: 'schedule', returns: 'wrong', sells: 'sells', stock: 'low', orders: 'orders', service: 'service', runsout: 'runsout', papers: 'papers', cash: 'owed', billing: 'billing', owed: 'owed', quiet: 'followup', pricing: 'quotes', night: 'missed', many: 'many', phone: 'missed', callback: 'callback', first: 'missed', lost: 'lost', sales: 'leaves', sees: 'sees', tasks: 'tasks', system: 'unused', twice: 'twice', asks: 'status', everywhere: 'everywhere', where: 'where', head: 'me', numbers: 'numbers', stars: 'reviews', more: 'more', calm: 'me' };
/** Its story, when it fits his trade; two of them fit another way when they don't. */
/** Two on one day. With people on the road the day is who drives where. A hall, a dentist, a rental: whoever says yes first has it, and nobody can take it again. */
const DRIVE = new Set(['builds', 'visits', 'fixes', 'rides', 'care', '']), taken = (n: Notes): Story => ({ id: 'day', name: 'One day, given once', need: 'calendar', case: (x) => brief(pick(reads(x))) }), /** One who cancels in the morning is an empty chair at the dentist. With a truck, a crew or a hall it's the whole day. */ CHAIR = new Set(['hours', 'files', 'school', 'care', 'office', 'stores', 'deals', 'giving', '']),
  fits = (s: Story | undefined, n: Notes): Story | undefined => (s?.sure ? s : /* he misses them by day: no story about ten at night */ s?.id === 'missed' && !whenOf(n).night ? fromNew(NEW.find((x) => x.id === 'rush')!) : s?.id === 'schedule' && !DRIVE.has(kindOf(n)) ? taken(n) : s?.id === 'noshow' && /^(?:events|food)$/.test(kindOf(n)) ? taken(n) : s?.id === 'noshow' && !CHAIR.has(kindOf(n)) ? fromNew(NEW.find((x) => x.id === 'cancels')!) : s);
const ending = (id: string, n: Notes): Story | undefined => fits(ending_(id, n), n), ending_ = (id: string, n: Notes): Story | undefined => { const s = ENDS[id] ?? id, o = OLD.find((x) => x.id === s); /* whoever lends things out: they don't come back */ if (id === 'returns' && /\brent|lend|gemach|equipment|scaffold|\btools?\b/i.test(n.does)) return byId('back'); if (id === 'crew' && OLD.find((x) => x.id === 'callout')!.ok(n)) return byId('callout'); if (id === 'stock' && listOf('Between the stores')) return byId('between'); if (s === 'sells' && !(n.size.places && n.size.places > 1) && !/stores?|shops?|locations?|branch|restaurant|super ?market|chain/i.test([n.does, ...n.said.map((x) => x.text)].join(' '))) return byId('numbers'); return o && !o.ok(n) ? (s === 'orders' ? byId('everywhere') : /* no job that runs for months: one more wish is a price and a signature */ s === 'extras' ? byId('sign') : undefined) : byId(s); };
export function storiesOf(n: Notes): Story[] {
  const v = visitor.get(), byProfile = (v.profile?.hurts ?? []).filter((h) => h.sure === 'said').filter((h) => !h.words || !isHe(plain(h.words))), one = (w: string): Story | undefined => { const s = found(w, n)[0]; return s && (saysIt(w, n.does) || (WIDE[s.id] ?? 0) >= 7 || itSaid(w) || sounds(w, 0.7) || (s.id === 'twice' && /paper|excel|spread ?sheet/.test(w))) ? s : undefined; }, out: Story[] = [], /* "They don't show up" is one of the three */ CAME = ['crew', 'callout', 'noshow'], put = (s?: Story) => { if (s && !out.some((x) => x.id === s.id || (CAME.includes(s.id) && CAME.includes(x.id)))) out.push(s); };
  for (const h of n.hurts) put(found(plain(h), n)[0]); /* a word that means one thing only, in his order: "we drive out twice" is the part that isn't there, not the stock */ if (!n.hurts.length) for (const w of heard(n)) put(one(w)); /* what the profiler heard and no story here did */ if (out.length < n.hurts.length || !n.hurts.length) for (const h of byProfile) put((h.words && halves(plain(h.words)).map(one).find(Boolean)) || ending(h.id, n)); for (const w of heard(n)) if (!out.length || out.length < 3) put(found(w, n)[0]); return out.slice(0, 4);
}
/** The headache his sentence is this near to. */ const sounds = (w: string, from: number): string => { const x = near(w); return x.id && x.p >= from ? x.id : ''; };
/** All that fit a sentence, the best first: a narrow one before a wide one. */
export const found = (w: string, n: Notes): Story[] => found_(w, n).map((x) => fits(x, n)!);
function found_(w: string, n: Notes): Story[] {
  const said = saysIt(w, n.does), its = said === 'between' && !listOf('Between the stores') ? byId('sells') : /* somebody drives there, whatever else he does */ said === 'schedule' && /\b(?:drivers?|boys|guys|men|trucks?|vans?|rain\w*|snow\w*)\b/.test(w) ? { ...byId('schedule')!, sure: true } : said ? ending(said, n) : undefined; if (its) return [its, ...byWords(w, n).filter((x) => x.id !== its.id)]; return byWords(w, n);
}
function byWords(w: string, n: Notes): Story[] {
  const o = OLD.filter((s) => s.hears.test(w) && !s.not?.test(w) && s.ok(n)).map((s) => ({ s: fromOld(s), k: weight(s.id, w.match(s.hears)!) })), l = NEW.filter((s) => s.hears?.test(w) && !s.not?.test(w) && (!s.only || s.only.test(n.does))).map((s) => ({ s: fromNew(s), k: weight(s.id, w.match(s.hears!)!) })); /* a wig salon's "people" are customers */ const them = HOURS.test(n.does) && !/worker|staff|employ|girl|aide|tech/.test(w), all = [...o, ...l.filter((x) => x.s.id !== 'crew' || !(them || o.some((y) => y.s.id === 'callout')))].sort((a, b) => b.k - a.k), sure = all[0]?.k ?? 0;
  /* What the small model named counts first. Nothing here listens for it, or only a wide word does: the plain sentence it's nearest to (profile/tell.ts). */
  const id = all[0]?.s.id === 'delivered' ? '' : itSaid(w) || (sure >= 66 ? sounds(w, 0.95) : sure ? sounds(w, 0.7) : meantBy(w)), like = id ? ending(id, n) : undefined, rest = all.map((x) => x.s); return like ? [like, ...rest.filter((x) => x.id !== like.id)] : rest;
}
/** Whoever lives from appointments. */
const HOURS = /salon|\bwigs?\b|sheitel|barber|\bnails?\b|\bspa\b|dent(?:al|ist)|doctor|clinic|medical|therap|photograph|optic|optom|massage|tutor|coach|consult|\bgym\b|fitness|lash|makeup|law/i;
/** So sure is a word: "budget" means one thing, "messages" and "on paper" stand in many sentences. */
const WIDE: Record<string, number> = { everywhere: 3, twice: 3, where: 4, me: 5, low: 5, wrong: 5, waiting: 5, schedule: 5, sees: 4, more: 4, sign: 5, reviews: 6, hours: 6, followup: 7.5, noshow: 7, crew: 8, callout: 8, budget: 8, extras: 8, owed: 7, missed: 7, rush: 7, back: 8, orders: 8, billing: 8, callback: 8, runsout: 7, home: 8, parts: 9, delivered: 9, service: 9, tasks: 7, lost: 8, many: 8, numbers: 5, hire: 9, sells: 8, papers: 7, quotes: 7, status: 7, unused: 6, leaves: 7, tenants: 6, between: 8 };
const weight = (id: string, m: RegExpMatchArray) => (WIDE[id] ?? 5) * 10 + Math.min(9, m[0].length / 3);
const fromOld = (s: (typeof OLD)[number]): Story => ({ id: s.id, name: s.name, need: s.need, case: (n) => brief(s.f(reads(n))), after: AFTER[s.id] });
/** And then his own page, where it stands already. */
const AFTER: Record<string, () => PlanScene[]> = {
  extras: () => (listOf('Changes') ? [line('Changes', () => listOf('Changes')?.rows[0]?.id, 'You see every extra in one list, with its price.')] : []),
  owed: () => [stood('You see in your books that it\u2019s paid.', '/payments?tab=invoices', () => { const v = S().invoices.filter((x) => x.status === 'paid').sort((a, b) => +new Date(b.paidAt ?? 0) - +new Date(a.paidAt ?? 0))[0]; return v && fullOf(contact(v.contactId)); })],
};
/** One short line for every press. */ const brief = (c: Case): Case => ({ ...c, acts: c.acts.map((a) => ({ ...a, say: shortOf(c, a.id) })) });
const fromNew = (s: Told): Story => ({ id: s.id, name: s.name, need: s.need, before: s.before && ((n) => s.before!(xOf(reads(n)))), case: s.acts && ((n) => s.acts!(xOf(reads(n)))), after: s.after && ((n) => s.after!(xOf(reads(n)))) });
export const byId = (id: string): Story | undefined => { const o = OLD.find((s) => s.id === id), s = NEW.find((x) => x.id === id); return o ? fromOld(o) : s ? fromNew(s) : undefined; };
export const ALL = (): string[] => [...OLD.map((s) => s.id), ...NEW.map((s) => s.id)];
/** What most of his trade know (profile/kinds.ts), as stories, and the ones that nobody saw lately first. The answered call and the one inbox only for whoever told it himself (Chaim, 3:03 PM: "always bringing back people to the same example"). */
const ONLY = new Set(['missed', 'rush', 'many', 'everywhere']);
export const likelyOf = (n: Notes): Story[] => { const k = kindInfo(kindOf(n)), l = sizeOf(n) === 'alone' && k.alone ? [...k.alone, ...k.most] : k.most, out: Story[] = []; for (const id of l) { const s = ending(id, n); if (s && !ONLY.has(s.id) && s.id !== 'day' && !out.some((x) => x.id === s.id)) out.push(s); } return out.map((s, i) => ({ s, p: least(s.id) * 1.5 + i })).sort((a, b) => a.p - b.p).map((x) => x.s); };
/** Nothing bothers him yet: what most businesses of his kind know. Nobody says it's his. */
export const usual = (n: Notes): Story | undefined => (n.does ? { id: 'usual', name: 'What most of his kind know', need: '', case: (x) => brief(pick(reads(x))) } : undefined);
