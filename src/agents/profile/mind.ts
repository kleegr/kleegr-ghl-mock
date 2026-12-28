/**
 * THE SHORT NOTE FOR THE MIND (ONE-MIND.md, Dec 27, 7 PM: "PROFILE, DIRECTOR and LEARN never talk and never move the page: they put short notes into the mind's context"). After everything he says, in the same moment: who he is, what he told
 * already (never ask it again), the ONE thing worth finding out next and why, two things of Kleegr worth showing him and why, and what stays out. Never a sentence to say, never a page that changes. The rules write it at once; the small model that
 * hears a headache in any words gets a second; what the deep model thinks a few seconds later comes as another note only when it changes what's worth showing.
 */
import type { Him } from '@/mind/types';
import { count, learnsSize } from '@/assistant/size';
import { isOnly, saysBusiness, sellsIt, tradeFrom, tradeOf } from '@/assistant/ready';
import { useVisitor, visitor, type Need, type Notes, type Profile } from '../index';
import { start } from './index';
import { canOf } from './can';
import { himOf, usesOf } from './card';
import { head } from './heads';
import { infoOf, kindInfo, kindOf } from './kinds';
import { QUESTIONS } from './question';
import { askedAlready, needOf, picture, plain } from './read';
import { putRight } from './right';
import { aboutTalk, isAsking } from './talk';
import { friends } from './two';

/** How the mind can show it with its own tools (MIND-TOOLS.md): `do` where something happens in front of him, `show` where a page says it. */
const DO: Record<string, string> = {
  inbox: 'do customer_writes', whatsapp: 'do customer_writes, whatsapp', 'store.inbox': 'do customer_writes', 'ask.stores': 'do customer_writes', 'answer.clock': 'do customer_writes', 'chat.ai': 'do ai_answers', 'phone.ai': 'do his_call', 'missed.text': 'do missed_call', 'calls.written': 'show calls', 'phone.lines': 'show calls',
  'customer.page': 'show customer', 'one.name': 'show inbox', 'answers.ready': 'show inbox', 'went.quiet': 'do make_rule', 'left.customers': 'show team', salesmen: 'show team', rights: 'show team', 'ai.knows': 'show ai_chat', 'text.many': 'do mass_text', 'building.text': 'do mass_text', fill: 'do mass_text', 'mail.news': 'do mass_text',
  board: 'do move_job', projects: 'do move_job', 'files.board': 'do move_job', production: 'do move_job', loads: 'do move_job', 'orders.in': 'do move_job', hire: 'do move_job', vacancy: 'do move_job', 'its.here': 'do move_job', told: 'do move_job', 'one.task': 'show to_do', 'small.things': 'show to_do', 'open.close': 'show to_do',
  extras: 'do customer_signs', contract: 'do customer_signs', draws: 'do send_bill', bids: 'show form', daily: 'do worker_done', 'crew.day': 'show crew_day', drivers: 'show crew_day', visit: 'do give_to_worker', 'on.the.way': 'do give_to_worker', 'report.signed': 'do worker_done', 'price.size': 'do send_price', 'price.now': 'do send_price', 'yes.phone': 'do send_price',
  stores: 'show home', boss: 'show home', 'only.yours': 'build', complaints: 'show helpdesk', repair: 'show helpdesk', certificates: 'show helpdesk', account: 'show bill, the late ones', statement: 'show bill', rent: 'show bill, the late ones', 'bill.again': 'show bill, the late ones', 'bill.phone': 'do customer_pays', 'bill.done': 'do send_bill', 'bill.monthly': 'do send_bill', 'order.link': 'show form', intake: 'show form', hours: 'show form', giving: 'show form',
  commission: 'show numbers', 'owner.report': 'show numbers', 'from.where': 'show numbers', 'job.cost': 'show my_list', 'shop.online': 'show website', portal: 'show portal', booking: 'do book', remind: 'do remind', refill: 'do book', doctors: 'show calendar', deposit: 'do book', rentals: 'show calendar', books: 'show programs', 'big.program': 'show programs', 'phone.app': 'show worker_phone', 'move.over': 'show customers', stars: 'do ask_review', posts: 'show posts',
  'ask.ai': 'show other, "Ask AI"', 'ask.does': 'do other, his own words', 'own.list': 'do make_list', 'sub.papers': 'do make_list', permits: 'do make_list', machines: 'do make_list', parts: 'do make_list', units: 'do make_list', city: 'do make_list', 'worker.papers': 'do make_list',
};
/** A page of rules: it makes one in front of him. */
export const handOf = (x: Pick<Need, 'id' | 'page'>): string => DO[x.id] ?? (/automations/.test(x.page) ? 'do make_rule' : 'show other');

const REACH = /\b(?:they|people|customers?|clients?|tenants?|parents|patients|buyers?|families|somebody|everybody|everyone|he|she)\b[^.!?]{0,40}\b(?:call(?:s|ing)?|ring|writ(?:e|es|ing)|text(?:s|ing)?|message|email|whats ?app|walk(?:s|ing)? in|come(?:s)? in(?:to)?|order(?:s|ing)? (?:online|by))\b|\bby (?:phone|whats ?app|email|text)\b|\bthe phone (?:rings|never|doesn'?t)|\b(?:get|have) (?:\w+ )?(?:calls|messages|walk-?ins)\b|\bon whats ?app\b/i;
type What = 'does' | 'sells' | 'detail' | 'comes' | 'people' | 'trouble' | 'cost' | 'uses';
/** The mind asked for it already, whatever words it took. */
const ASKED: Record<What, RegExp> = { does: /\bwhat (?:do|does) (?:you|he|your)\b.{0,20}\bdo\b|\bfor a living\b|\bwhat(?:'s| is) your business\b|\bkind of (?:work|business)\b|\bwhat business\b/i, sells: /\bwhat (?:do|kind|things?|devices?).{0,24}\bsell\b|\bwhat'?s in (?:the|your) (?:store|shop)\b/i, detail: /^$/, comes: /\bhow do (?:they|people|customers|your customers).{0,30}\b(?:reach|find|get|come|order|contact|call)\b|\bcall(?:s)?,? (?:you )?or (?:do they )?(?:write|text|whats ?app|walk)|\bmostly (?:call|write|whats ?app)/i, people: /\bhow many (?:people|are you|of you|guys|workers|men|employees)\b|\bjust you\b|\bis it (?:only )?you\b/i, trouble: /\bwhat (?:goes|went) wrong\b|\bheadache\b|\bwhat (?:bothers|drives|eats|takes)\b|\bhardest\b|\bmost annoying\b|\bdoes that happen\b/i, cost: /\bhow (?:often|many times|much)\b.{0,40}\b(?:happen|lose|cost|worth|a (?:day|week|month))\b|\bwhat(?:'s| is) (?:one|that|a) .{0,20}worth\b/i, uses: /\bwhat do you use\b|\bhow do you (?:keep|do|write|track)\b.{0,24}\b(?:today|now|it)\b|\bon paper\b|\bin excel\b|\bwhere do you write\b/i };
export interface Next { what: What; /** The thing, not a question to repeat. */ find: string; why: string }
/** How many his things are "asked" already: a trouble he told and a question after it. */
const askedAfter = (n: Notes, words: string): boolean => { const at = n.said.findIndex((x) => x.who === 'he' && plain(x.text).toLowerCase().includes(plain(words).toLowerCase().slice(0, 24))); return at >= 0 && n.said.slice(at + 1).some((x) => x.who === 'you' && /\?/.test(x.text)); };
const answersMoney = /\$|\bhundred|\bthousand|\b(?:every|each|a|per) (?:day|week|month)\b|\bgo(?:es)? to the next\b|\blos(?:e|t|ing) (?:the |a |my )?(?:jobs?|customers?|money|sales?|deals?)\b/i;
/** The one thing still open that changes the most of what he sees, never one he told or was asked. */
export function nextOf(n: Notes, p: Profile, him: Him): Next | undefined {
  const he = n.said.filter((x) => x.who === 'he').map((x) => plain(x.text)), you = n.said.filter((x) => x.who === 'you').map((x) => x.text).filter((t) => /\?/.test(t)), all = he.join('. '), was = (w: What) => you.some((t) => ASKED[w].test(t)), told = p.hurts.find((h) => h.sure === 'said'), twice = you.filter((t) => ASKED.does.test(t)).length > 1, k = kindOf(n), i = infoOf(k, n), its = told?.words ?? told?.text ?? '', q_ = told?.id ? QUESTIONS[told.id]?.q : undefined, q = q_ && !(/whats ?app|e-?mail/i.test(q_) && !/\b(?:messages?|writ\w*|whats ?app|e-?mails?|texts?|calls?|orders?)\b/i.test(its)) && !(/how many stores/i.test(q_) && /stores?|shops?/i.test(`${him.size} ${him.does}`) && /\d|two|three|four|five|six|seven|eight|nine|ten/i.test(`${him.size} ${him.does}`)) && !(/driver|another store/i.test(q_) && /^(?:online|wholesale|factory)$/.test(k)) ? q_ : undefined;
  const guess = p.hurts.find((h) => h.sure === 'likely'), most = guess && head(guess.id)?.most, l: (Next | false | undefined)[] = [
    !him.does && !twice && { what: 'does', find: was('does') ? 'what he does for a living; you asked, he didn\'t say: give him what he wants first, then ask another way' : 'what he does for a living', why: 'then everything here turns into his own business' },
    /^(?:stores|wholesale|online|factory)$/.test(k) && !him.sells.length && !/\bsells?\b/i.test(him.does) && /^(?:retail |small |big |online |wholesale )?(?:stores?|shops?|business|wholesale\w*|factory|company)$/i.test(him.does) && { what: 'sells', find: `what he sells in his ${/shop/i.test(him.does) ? 'shop' : 'store'}`, why: 'then his own things lie on the shelf here' },
    !!told && !!q && !askedAlready(q, n) && !askedAfter(n, its) && { what: 'detail', find: `about his trouble: ${q.charAt(0).toLowerCase()}${q.slice(1).replace(/\?$/, '')}`, why: 'then his story is about exactly that' },
    !REACH.test(all) && { what: 'comes', find: k === 'stores' ? 'how his customers come to him: they walk in, call or write' : 'how a new customer gets to him today, and who takes care of it then', why: 'that\'s where his story begins' },
    !told && { what: 'trouble', find: most ? `what goes wrong by him; a guess he can put right: many ${i.many} ${most}` : 'what goes wrong by him, what he hates doing', why: 'that\'s what he buys it for' },
    n.size.people === undefined && !him.size && { what: 'people', find: 'how many they are', why: 'one man alone needs another Kleegr than ten' },
    !!told && !answersMoney.test(all) && { what: 'cost', find: 'what that trouble costs him: how often it happens, and what one of them is worth', why: 'then he says himself what it\'s worth to end it' },
    !him.uses.length && { what: 'uses', find: 'what he runs it on today: a system, Excel, paper, his head', why: 'then he hears what he can stop doing or paying for' },
  ]; return l.find((x): x is Next => !!x && (x.what === 'does' || !was(x.what)));
}
/** So many things he told of himself already: his business, his trouble, how a customer comes, how many they are, what he uses, and what he answered about his trouble. Four of them, the first two among them, and his own story can begin. */
export function knows(n: Notes, p: Profile, him: Him): number { const all = n.said.filter((x) => x.who === 'he').map((x) => plain(x.text)).join('. '), told = p.hurts.find((h) => h.sure === 'said'); return [him.does, told, REACH.test(all), him.size, him.uses.length, told && (askedAfter(n, told.words ?? told.text) || answersMoney.test(all))].filter(Boolean).length; }
const cut = (t: string, most: number) => { const w = t.split(' '); return w.length > most ? `${w.slice(0, most).join(' ')} ...` : t; };
/** Why this for him: his own words, or plainly a guess about businesses like his. `quoted`: what stands in the note already. */
const because = (x: Need, p: Profile, k: ReturnType<typeof kindInfo>, quoted: string): string => { const h = p.hurts.find((y) => y.id && y.id === x.ends && y.sure === 'said'), asked = x.why.match(/^You asked: "(.+?)\?*"/)?.[1], his = h?.words ?? x.why.match(/"(.+?)\.?"/)?.[1] ?? ''; return asked ? `he asked "${cut(asked, 12)}"` : x.sure === 'said' ? (!his || his === quoted ? 'that\'s his trouble' : `he said "${cut(his, 12)}"`) : `a guess, many ${k.many} ${(head(x.ends) ?? canOf(x.id)?.ends.map((id) => head(id)).find((y) => y?.most))?.most ?? 'show it to a friend'}`; };
/** Two of them, never two of one hand: what ends his own trouble first. */
export function worth(p: Profile): Need[] {
  const out: Need[] = []; for (const x of p.sees) if (out.length < 2 && !out.some((y) => handOf(y) === handOf(x))) out.push(x);
  /* he speaks of calls himself: then he plays his own customer, and Kleegr picks up. Nothing else shows it like that */ const h = p.hurts.find((y) => y.sure === 'said' && /\bcall(?:s|ing|ed)?\b(?! (?:them|people|him|her|out|in sick|back))|\bphones?\b|\bpicks? up\b/i.test(y.words ?? '')), c = h && canOf('phone.ai'); if (h && c && !out.some((x) => /^(?:phone\.ai|missed\.text)$/.test(x.id)) && !p.not.some((x) => x.id === 'phone' || x.id === 'ai')) { /* they call only to ask where it stands: what ends the call comes first, else the call itself */ const x = { ...needOf(c, h, ''), sure: 'said' as const }; if (/\b(?:where|when|what|status|ready|ask\w*|happening)\b/i.test(h.words ?? '')) out.splice(1, 1, x); else { out.unshift(x); out.length = Math.min(2, out.length); } } return out;
}
export interface MindNote { text: string; /** Changes only when something in it means something else. */ key: string; next?: Next; show: Need[]; him: Him; /** Enough for his own story. */ enough: boolean }
const saidHurts = (p?: Profile | null) => (p?.hurts ?? []).filter((h) => h.sure === 'said').map((h) => h.words ?? '').filter(Boolean);
/** The whole note. '' = there's nothing to say about him yet. */
export function noteOf(n: Notes, p: Profile, from?: Partial<Him>): MindNote {
  const him = himOf(n, from, saidHurts(p)), k = infoOf(kindOf(n), n), its = p.hurts.find((h) => h.sure === 'said')?.words ?? '', enough = !!him.does && !!its && knows(n, p, him) > 3, hurry = p.is.hurry > 1 && !!him.does, next = hurry ? undefined : nextOf(n, p, him), show = him.does || its || p.sees.some((x) => x.sure === 'said') ? worth(p) : [];
  const told = [him.sells.length && `sells ${him.sells.join(', ').toLowerCase()}`, him.size && him.size.toLowerCase(), its && `his trouble: "${cut(its, 16)}"`, him.uses.length && `runs it on ${him.uses.map((x) => (x === 'His head' || x === 'Paper' || x === 'A whiteboard' ? x.toLowerCase() : x)).join(', ')}`, him.name && `his name is ${him.name}`, him.company && `his company is ${him.company}`].filter(Boolean) as string[];
  const no = p.not.filter((x) => x.said).map((x) => x.name), out = p.not.filter((x) => !x.said).map((x) => x.name).slice(0, 3);
  const l = [(him.does || told.length) && `He told you, never ask it again: ${[him.does && him.does.charAt(0).toLowerCase() + him.does.slice(1), ...told].filter(Boolean).join(', ')}.`, hurry && 'He\'s in a hurry: ask nothing, let it happen.', next && `Find out next: ${next.find}. Why: ${next.why}.`, !next && !hurry && 'Nothing left to ask him, go to his own story.', show.length && `Worth showing: ${show.map((x, at) => `${at + 1}. ${handOf(x)} (${x.name}), ${because(x, p, k, its)}`).join('; ')}.`, enough && 'Enough is known for his own story.', (no.length || out.length) && `Leave out: ${[no.length && `${no.join(', ')} (he said no to it)`, ...out].filter(Boolean).join(', ')}.`].filter(Boolean) as string[];
  return { text: l.join('\n'), key: JSON.stringify([him.does, him.sells, him.size, him.troubles, him.uses, him.name, hurry, next?.what, next?.what === 'detail' ? next.find : '', show.map((x) => x.id), enough, no]), next, show, him, enough };
}

/** He turns to another business: "let's start again from scratch, I have a retail shop", "I'm not an electrician, I ...", "let's say I'm a dentist", "my friend here has a car lot". From there on only what he says about that one counts. */
const AGAIN = /\b(?:from scratch|start (?:again|over|new)|begin again|new business|another business)\b/i, SAY = /\b(?:let'?s say|what if|imagine|pretend|suppose|say)(?: that)?(?: if)? (?:i'?m|i am|i have|i run|i own|we'?re|we are|we have|i sell|i do)\b/i, NOT_A = /\b(?:i|we)(?:'m|'re| am| are) not (?:an? |the )?([a-z][a-z -]{2,28}?)(?=\s*(?:[.,;!]|\bbut\b|\b(?:i|we)\b|$))/i;
/** "I have a pizza store" out of the mouth of an electrician: the next man in line. "I also have a store", "I have a job in Monroe" are his own. */
const ME = /^\W*(?:(?:so|well|hi|hello|hey|yeah|yes|okay|ok|look|listen|no)[\s,]+)*(?:(?:i'?m|i am|we'?re|we are) an? |(?:i|we) (?:have|own|run|got) an? )/i, MORE = /\b(?:also|too|as well|another|second|besides|on the side|customers?|clients?|jobs?|problem|question|guy|worker|man)\b/i;
export function turnsTo(text: string, n: Notes): { does: string; trade: string } | undefined {
  const t = plain(text); if (!n.does) return undefined; const f = friends(t); if (f) return { does: f.does, trade: f.key }; const no = t.match(NOT_A)?.[1], say = t.match(SAY), again = AGAIN.test(t), his = `${n.does} ${n.trade}`.toLowerCase(); const next = n.trade && ME.test(t) && !MORE.test(t) && saysBusiness(t); if (!again && !say && !next && !(no && no.toLowerCase().split(' ').some((w) => w.length > 3 && his.includes(w.replace(/s$/, ''))))) { const r = putRight(t, n.does); return r && { does: r.does, trade: r.key }; }
  const rest = isOnly(say ? t.slice(say.index) : t).split(/(?<=[.!?])\s+/).filter((x) => !AGAIN.test(x) || SAY.test(x)).filter((x) => !aboutTalk(x) && !(isAsking(x) && !SAY.test(x))).join(' ').trim(); if (!rest) return undefined; const key = tradeOf(rest)?.key ?? (saysBusiness(rest) || sellsIt(rest) ? tradeFrom(rest).key : ''); return key && key !== n.trade ? { does: rest.slice(0, 160), trade: key } : undefined;
}

/** A business by its own word, also one nobody has made here: "I own a car lot", "I'm a mohel". Not "I'm his brother", "we have a problem". */
const A_BIZ = /\b(?:compan(?:y|ies)|business(?:es)?|stores?|shops?|agenc(?:y|ies)|salons?|offices?|car lots?|lots?|schools?|factor(?:y|ies)|restaurants?|warehouse|clinic|practice|firm|studio|gemach|organization|yeshiva|shul|camp|gym|bakery|deli|garage|dealership|farm|hotel|hall|center|service|brand)\b/i, A_MAN = /^\W*(?:\w+[\s,]+){0,3}(?:i'?m|i am) an? ((?:[a-z]+ ){0,2}[a-z]*(?:er|or|ist|ian|man|smith|mohel|sofer|chazan|agent|broker|nurse|dentist|lawyer|plumber|chef|coach|architect))\b/i, NO_MAN = /\b(?:customer|brother|sister|father|mother|partner|owner|visitor|member|user|worker|helper|believer|number|bother|computer|newcomer|stranger|beginner|winner|loser|driver here|friend|person)$/i;
const FROM = /\b(?:i'?m|i am|we'?re|we are|i have|we have|i own|we own|i run|we run|i got|we got|i do|we do|i sell|we sell|i make|we make|he has|he owns|he runs|he'?s an?|she has|she owns|she runs)\b/i;
/** Where in what he says his business stands, and which one it is. `does`: from there on, all he said about it. */
export function bizIn(text: string): { does: string; trade: string } | undefined {
  const l = plain(text).split(/(?<=[.!?])\s+/).filter((s) => !aboutTalk(s) && (!isAsking(s) || SAY.test(s))), knows_ = (t: string) => tradeOf(t)?.key, first = (t: string) => t.split(/,\s|\s(?:called|named)\s/)[0];
  for (const sure of [true, false]) for (const [at, s] of l.entries()) { const from = [...s.matchAll(new RegExp(FROM.source, 'gi'))].map((m) => m.index), cuts = from.length ? from : [0];
    for (const [i, c] of cuts.entries()) { /* what he says there, up to his next "we have": "I'm Moshe and we run a print shop" */ const part = first(s.slice(c, cuts[i + 1] ?? s.length)).trim(), rest = [s.slice(c), ...l.slice(at + 1)].join(' ').slice(0, 160), man = part.match(A_MAN)?.[1]; const key = knows_(part) ?? (cuts.length < 2 ? knows_(s.slice(c)) : undefined);
      if (sure ? !!key : !!sellsIt(part) || (from.length > 0 && A_BIZ.test(part) && saysBusiness(part)) || (!!man && !NO_MAN.test(man))) return { does: rest, trade: knows_(rest) ?? key ?? tradeFrom(part).key }; } } return undefined;
}
/** What a sentence says plainly, when the mind doesn't call `learned` for it: his business, how many they are, what he works with. */
export function hears(text: string, n: Notes): Partial<Omit<Notes, 'said'>> {
  const t = plain(text).split(/(?<=[.!?])\s+/).filter((x) => !aboutTalk(x)).join(' '), size = !t || (isAsking(t) && !SAY.test(t)) ? {} : learnsSize(t), num = (x?: string) => { const v = x ? Math.round(count(String(x).toLowerCase())) : NaN; return Number.isFinite(v) && v > 0 ? v : undefined; }, people = num(size.people), jobs = num(size.jobs), places = num(size.places), uses = usesOf([t]).filter((x) => !n.today.includes(x)), biz = t && !n.does ? bizIn(text) : undefined;
  return { ...(biz ?? {}), ...(people || jobs || places ? { size: { ...(people ? { people } : {}), ...(jobs ? { jobs } : {}), ...(places ? { places } : {}) } } : {}), ...(uses.length ? { today: uses } : {}) };
}
/** So long the small model may take to hear what bothers him, and so long nobody hears a second note after one. */ const WAIT = 900, REST = 2500;
/**
 * Runs while the mind is on. MIND calls `visitor.said('he', ...)` for every sentence of his and `visitor.said('you', ...)` for its own, and gives `note` its mind.note. `him`: what it wrote down with `learned`, for the card.
 * One note after each sentence of his, inside of a second or so, and only when it says something new; one more when the deep model turned what's worth showing around.
 */
export function tellsMind(to: { note(text: string): void; enough?(text: string): void; him?(): Partial<Him>; card?(him: Him): void }): () => void {
  const stop = start(); let key = '', said = 0, t: ReturnType<typeof setTimeout> | undefined, at = 0, full = false, due = 0, last: string | undefined, trade = '', before = '', moved = 0;
  const sends = () => { clearTimeout(t); t = undefined; const v = visitor.get(); if (!v.notes.said.length) return; const p = v.profile ?? picture(v.notes, v.rev), x = noteOf(v.notes, p, to.him?.()); if (!x.text || x.key === key) return; key = x.key; at = Date.now(); to.note(x.text); if (x.enough && !full) { full = true; to.enough?.(`${x.him.does}, trouble: ${x.him.troubles[0]}`); } };
  const off = useVisitor.subscribe((s) => {
    if (!s.rev && !s.notes.said.length) { clearTimeout(t); t = undefined; key = trade = before = ''; said = 0; full = false; last = undefined; return; }
    /* `learned` was quicker than the ear: the sentence it's out of comes a moment later */ if (s.notes.trade !== trade) { before = trade; trade = s.notes.trade; moved = Date.now(); }
    const l = s.notes.said.filter((x) => x.who === 'he'), fresh = l.length !== said || l[l.length - 1]?.text !== last; if (fresh) { said = l.length; last = l[l.length - 1]?.text; if (last) { const now = last, to_ = turnsTo(now, s.notes) ?? (s.notes.trade && before && before !== s.notes.trade && Date.now() - moved < 8000 && turnsTo(now, { ...s.notes, trade: before }) ? { does: s.notes.does, trade: s.notes.trade } : undefined); if (to_) { /* only this sentence is about the new one */ before = ''; queueMicrotask(() => { said = 1; useVisitor.setState((v) => ({ rev: v.rev + 1, profile: null, plan: null, pieces: [], ideas: [], notes: { does: to_.does, trade: to_.trade, name: '', size: {}, people: [], today: [], hurts: [], yes: [], no: [], said: v.notes.said.slice(-1) } })); const x = hears(now, visitor.get().notes); if (Object.keys(x).length) visitor.note(x); }); } else { const x = hears(now, s.notes); if (Object.keys(x).length) queueMicrotask(() => visitor.note(x)); } } to.card?.(himOf(s.notes, to.him?.(), saidHurts(s.profile))); clearTimeout(t); due = Date.now() + WAIT; t = setTimeout(sends, WAIT); return; }
    to.card?.(himOf(s.notes, to.him?.(), saidHurts(s.profile))); /* the small model heard it, or the deep one thought about it */ if (s.profile && s.profile.by === 'deep' && !t) { const left = Math.max(0, at + REST - Date.now()); t = setTimeout(sends, left); } else if (t && Date.now() < due - 250 && s.profile?.hurts.some((h) => h.sure === 'said')) { clearTimeout(t); t = setTimeout(sends, 60); }
  });
  return () => { off(); stop(); clearTimeout(t); };
}
