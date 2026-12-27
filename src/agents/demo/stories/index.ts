/**
 * THE HEADACHES KLEEGR HAS A STORY FOR. Each one is solved all the way, by his own people, in under half a minute; the one that fits his words best comes first. What he never said isn't told as if he had: a business that names nothing
 * gets the case most of its kind know (`usual`). Whatever nobody wrote a story for is built by the builder instead (plan.ts).
 */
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
import { headOf } from '../../profile/heads';
import { GAPS } from './gaps';
import { GOODS } from './goods';
import { xOf, type Story as Told } from './say';
import { TALK } from './talk';
import { WORK } from './work';

export interface Story { id: string; name: string; need: string; before?(n: Notes): PlanScene[]; case?(n: Notes): Case | undefined; after?(n: Notes): PlanScene[] }
/** The ones that were there before, with his own words in them. */
const old = (id: string, name: string, need: string, hears: RegExp, f: (n: Notes) => Case, ok: (n: Notes) => boolean = () => true, not?: RegExp) => ({ id, name, need, hears, not, ok, f });
/** Whoever sells to shops: their orders come from every side. */ const SELLS = /whole ?sale|distribut|supplier|factory|manufactur|import|bakery|food|paper goods|grocer/i;
const OLD = [
  old('extras', 'Extras that never get billed', 'extras.sign', /\bextras?\b|change orders?|chang(?:e|es|ing)\b.{0,30}\b(?:bill|paid|pay|charge|forget|forgot|free)|never (?:get )?bill|(?:forg[eo]t\w*|not) (?:to )?(?:bill|charge)/i, extra, (n) => !!listOf('Projects') || /build|construct|remodel|contract|kitchen|bath|roof|paint|floor|plumb|electric|install/i.test(n.does)),
  old('owed', 'Money that doesn\u2019t come in', 'bill.chase', /\bow(?:e|es|ed|ing)\b|\bcollect|\blate (?:bills?|payments?|payers?)|(?:get(?:ting)?|be|not) paid|don'?t pay|pay(?:s|ing)? (?:me )?late|\bchas(?:e|ing)\b|open (?:bills|invoices|balance)|\bbilling\b|\binvoic|cash ?flow/i, money),
  old('papers', 'Papers that are missing', 'papers.ask', /(?:missing|send|bring|chas\w+|collect\w*|get(?:ting)?|wait\w* for) (?:the |all (?:the )?|their |his )?(?:papers?|documents?|forms?|paperwork)|(?:papers?|documents?|forms?)\b.{0,24}\b(?:missing|late|lost|don'?t|never|forget)/i, paper, () => !!listOf('Files') || /mortgage|insur|law|account|title|tax|school|camp|permit|grant|loan|office|clinic|medical/i.test(`${visitor.get().notes.does}`)),
  old('tenants', 'Tenants and repairs', 'repair', /tenants?|repairs?\b.{0,20}\b(?:apartment|building|unit)|super\b/i, repair, () => !!listOf('Apartments')),
  old('noshow', 'Customers who don\u2019t come', 'remind', /(?:customers?|clients?|patients?|people|they|appointments?)\b.{0,24}\b(?:don'?t|doesn'?t|never|not|didn'?t|forget to) (?:show|come)|no[- ]?shows?|cancel(?:s|led|lation)?|empty (?:slots?|hours?|chairs?)|forget (?:the |their )?appointments?/i, time, () => true, /workers?|guys|crew|subs?\b|drivers?|aides?|staff|employees/i),
  old('callout', 'Somebody calls out in the morning', 'shift.fill', /call(?:s|ed|ing)? (?:out|in sick)|aides?|shifts?/i, missing, (n) => /staff|care|nurs|clean|secur|guard|aide/i.test(n.does)),
  old('orders', 'Orders from every side', 'orders.in', /\borders?\b.{0,30}\b(?:whats ?app|text|phone|email|call|paper|everywhere|lost|by hand|type)|(?:whats ?app|text|phone|email|by hand|type|typing).{0,30}\borders?\b/i, order, (n) => SELLS.test(n.does)),
  old('between', 'One store has it, the other doesn\u2019t', 'stores.move', /other stores?|another store|between (?:the |my )?stores/i, elsewhere, () => !!listOf('Between the stores')),
];
void gift;
const NEW: Told[] = [...WORK, ...GOODS, ...TALK, ...GAPS];
const plain = (t: string) => t.replace(/[\u2018\u2019]/g, "'").toLowerCase();
/** A complaint in the middle of what he says: "I have five stores and I never know what sells where". Not a question to Kleegr, not an order. */
const SORE = /\b(?:never|nobody|no one|don'?t|doesn'?t|didn'?t|can'?t|won'?t|not|always|every (?:day|time|week)|all day|forg[eo]t\w*|los[et]\w*|losing|miss\w*|too (?:much|many|long|late)|late|wait\w*|chas\w+|by hand|problem|headache|trouble|hard|crazy|mess|chaos|hate|waste|through me|in my head|over (?:the )?budget|call(?:s|ing)? (?:me|out)|owes?|twice|falls?|nights?|disappear\w*|cancel\w*|missing|last minute|again|on paper|excel|everywhere)\b/i, ASKS = /\?\s*$|^\W*(?:can|could|does|do|is|are|will|what|how|who|where|when|why|show|open|let|make|build|send|add|call|text|book|stop|please|give|tell)\b/i;
export const heard = (n: Notes): string[] => [n.does, ...n.said.filter((x) => x.who === 'he').map((x) => x.text)].flatMap((t) => plain(t).split(/(?<=[.!?;])\s+/)).flatMap((whole) => { const l = halves(whole).filter((w) => w.split(' ').length > 2 && SORE.test(w) && !ASKS.test(w)); /* "They order by WhatsApp and we type it in again": only the whole of it says what it is */ return l.length && !l.some((w) => (WIDE[found(w, n)[0]?.id ?? ''] ?? 0) >= 5) ? [whole, ...l] : l; });
const halves = (t: string) => t.split(/,\s+|\s+(?:and|but|so|because|only)\s+(?=(?:i|we|my|our|they|nobody|everybody|everything|the|it|people|customers?|clients?|half|always|never|there)\b)/);
/** What he named himself, the first one first. Each headache gets one story, each story comes once. */
/** How the profiler calls a headache (profile/heads.ts), and which story ends it. */
const ENDS: Record<string, string> = { cost: 'budget', extras: 'extras', spend: 'me', outside: 'waiting', sign: 'sign', hours: 'hours', hire: 'hire', crew: 'crew', double: 'schedule', noshow: 'noshow', home: 'home', repairs: 'tenants', onway: 'status', who: 'schedule', returns: 'wrong', sells: 'sells', stock: 'low', orders: 'orders', service: 'service', runsout: 'runsout', papers: 'papers', cash: 'owed', billing: 'billing', owed: 'owed', quiet: 'followup', pricing: 'quotes', night: 'missed', many: 'many', phone: 'missed', callback: 'callback', first: 'missed', lost: 'lost', sales: 'leaves', sees: 'sees', tasks: 'tasks', system: 'unused', twice: 'twice', asks: 'status', everywhere: 'everywhere', where: 'where', head: 'me', numbers: 'numbers', stars: 'reviews', more: 'more', calm: 'me' };
/** Its story, when it fits his trade; two of them fit another way when they don't. */
const ending = (id: string, n: Notes): Story | undefined => { const s = ENDS[id] ?? id, o = OLD.find((x) => x.id === s); if (id === 'crew' && OLD.find((x) => x.id === 'callout')!.ok(n)) return byId('callout'); if (id === 'stock' && listOf('Between the stores')) return byId('between'); return o && !o.ok(n) ? (s === 'orders' ? byId('everywhere') : undefined) : byId(s); };
export function storiesOf(n: Notes): Story[] {
  const v = visitor.get(), byProfile = (v.profile?.hurts ?? []).filter((h) => h.sure === 'said').map((h) => h.id), out: Story[] = [], SAME: Record<string, string> = { crew: 'callout', callout: 'crew' }, put = (s?: Story) => { if (s && !out.some((x) => x.id === s.id || x.id === SAME[s.id])) out.push(s); };
  for (const h of n.hurts) put(found(plain(h), n)[0]); /* what the profiler heard and no story here did */ if (out.length < n.hurts.length || !n.hurts.length) for (const id of byProfile) put(ending(id, n)); for (const w of heard(n)) if (!out.length || out.length < 3) put(found(w, n)[0]); return out.slice(0, 4);
}
/** All that fit a sentence, the best first: a narrow one before a wide one. */
export function found(w: string, n: Notes): Story[] {
  const o = OLD.filter((s) => s.hears.test(w) && !s.not?.test(w) && s.ok(n)).map((s) => ({ s: fromOld(s), k: weight(s.id, w.match(s.hears)!) })), l = NEW.filter((s) => s.hears?.test(w) && !s.not?.test(w) && (!s.only || s.only.test(n.does))).map((s) => ({ s: fromNew(s), k: weight(s.id, w.match(s.hears!)!) })); const all = [...o, ...l.filter((x) => x.s.id !== 'crew' || !o.some((y) => y.s.id === 'callout'))].sort((a, b) => b.k - a.k).map((x) => x.s), e = l.length + o.length ? undefined : ending(headOf(w), n); return e ? [e] : all;
}
/** So sure is a word: "budget" means one thing, "messages" and "on paper" stand in many sentences. */
const WIDE: Record<string, number> = { everywhere: 3, twice: 3, where: 4, me: 5, low: 5, wrong: 5, waiting: 5, schedule: 5, sees: 4, more: 4, sign: 5, reviews: 6, hours: 6, followup: 7.5, noshow: 7, crew: 8, callout: 8, budget: 8, extras: 8, owed: 7, missed: 7, back: 8, orders: 8, billing: 8, callback: 8, runsout: 7, home: 8, parts: 9, service: 9, tasks: 7, lost: 8, many: 8, numbers: 5, hire: 9, sells: 8, papers: 7, quotes: 7, status: 7, unused: 6, leaves: 7, tenants: 6, between: 8 };
const weight = (id: string, m: RegExpMatchArray) => (WIDE[id] ?? 5) * 10 + Math.min(9, m[0].length / 3);
const fromOld = (s: (typeof OLD)[number]): Story => ({ id: s.id, name: s.name, need: s.need, case: (n) => brief(s.f(reads(n))), after: AFTER[s.id] });
/** And then his own page, where it stands already. */
const AFTER: Record<string, () => PlanScene[]> = {
  extras: () => (listOf('Changes') ? [line('Changes', () => listOf('Changes')?.rows[0]?.id, 'And on your page it stands with the others.')] : []),
  owed: () => [stood('And in your books it says paid.', '/payments?tab=invoices', () => { const v = S().invoices.filter((x) => x.status === 'paid').sort((a, b) => +new Date(b.paidAt ?? 0) - +new Date(a.paidAt ?? 0))[0]; return v && fullOf(contact(v.contactId)); })],
};
/** One short line for every press. */ const brief = (c: Case): Case => ({ ...c, acts: c.acts.map((a) => ({ ...a, say: shortOf(c, a.id) })) });
const fromNew = (s: Told): Story => ({ id: s.id, name: s.name, need: s.need, before: s.before && ((n) => s.before!(xOf(reads(n)))), case: s.acts && ((n) => s.acts!(xOf(reads(n)))), after: s.after && ((n) => s.after!(xOf(reads(n)))) });
export const byId = (id: string): Story | undefined => { const o = OLD.find((s) => s.id === id), s = NEW.find((x) => x.id === id); return o ? fromOld(o) : s ? fromNew(s) : undefined; };
export const ALL = (): string[] => [...OLD.map((s) => s.id), ...NEW.map((s) => s.id)];
/** Nothing bothers him yet: what most businesses of his kind know. Nobody says it's his. */
export const usual = (n: Notes): Story | undefined => (n.does ? { id: 'usual', name: 'What most of his kind know', need: '', case: (x) => brief(pick(reads(x))) } : undefined);
