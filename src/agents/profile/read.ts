/**
 * THE FIRST PICTURE OF HIM, in the same moment, by plain rules and without a server (Chaim, Dec 27, 1:22 PM: "will create a profile for this user: what he does, how he actually is, and what type of profile ... What is it that this user needs to see").
 * Out of the notes and out of every sentence of his: what he does, how big, what bothers him (his words before what's only likely), how he talks, what he has to see, best first, what he doesn't need, and the one thing worth knowing next.
 * Only what he said is 'said'. Everything else is about businesses like his and stays 'likely'. The deep model (deep.ts) thinks about the same and makes it better.
 */
import { best, card } from '@/know';
import { breath } from '../builder/breath';
import { knownHurt, short, twoOf, WRONG } from '../builder/helps';
import type { Fact, Hurt, Learned, Manner, Need, Not, Notes, Profile } from '../index';
import { areaOf, AREAS, canOf, canOfCard, CANS, OKS, type Can, type Kind, type Size } from './can';
import { head, headOf, HEADS } from './heads';
import { heard, heardIn, meantBy, sameWords } from './heard';
import { nearest } from './tell';
import { atLeast, infoOf, kindInfo, kindOf, manyAsk, sizeOf } from './kinds';
import { answerOf, QUESTIONS } from './question';
import { aboutTalk, isAsking, talks } from './talk';
import { notHis } from './two';
import { ANSWERS, CALLS, ONLY_SAID, justNow, lately, other, PHONE, WRITES } from './lately';

const ASKS = /\?\s*$|^\W*(?:(?:ok(?:ay)?|so|and|but|well|yes|yeah|no|wait|hey|hi)[\s,]+)*(?:can|could|does|do (?:i|you|they|we)|how|what|when|where|why|who|is|are|will|would|show|open|build|make|give|let me|let's|go|put|i want to see|i wanna see)\b/i;
/** "dont", "cant", "nobodys": the way people write on a screen. */
/** Straight apostrophes, and "dont" is "don't". */ export const plain = (t: string): string => t.replace(/[\u2019`]/g, "'").replace(/\b(do|does|did|is|are|was|were|has|have|had|would|should|could|wo|ca)nt\b/gi, "$1n't").replace(/\s+/g, ' ').trim();
const he = (n: Notes): string[] => n.said.filter((x) => x.who === 'he' && !notHis(x.text, n.trade)).map((x) => plain(x.text)).filter(Boolean);
const cut = (t: string, most = 16): string => { const w = t.replace(/^(?:(?:and|but|so|also|well|um+|uh+|yes|yeah|then|because|like|you know)[\s,]+)+(?=\w)/i, '').replace(/[\s.!,;?]+$/, '').split(/\s+/); return w.length > most ? w.slice(0, most).join(' ') : w.join(' '); };
const same = (a: string, b: string): boolean => { const x = a.toLowerCase().replace(/[^a-z0-9 ]/g, ''), y = b.toLowerCase().replace(/[^a-z0-9 ]/g, ''); return !!x && !!y && (x.includes(y) || y.includes(x)); };
/** Words that say how much it bothers him. */ const LOUD = /\b(?:worst|biggest|most|crazy|kills?|killing|hate|every (?:single )?(?:day|time|week|night)|all day|always|nightmare|disaster|headaches?|can'?t (?:take|stand)|number one|main (?:thing|problem)|drives? me)\b/i;

export interface Told { /** What bothers him, the worst first. */ hurts: Hurt[]; /** What he asked for: things to show, how often. */ asked: { can: Can; words: string; times: number }[] }
/** What goes wrong by him, out of the notes and out of every sentence, and what he asked about. The same thing twice is worse than two things once. */
export function told(n: Notes, k: Kind = '', /** So many of his sentences were about another business: what can't bother this one falls out. */ since = 0): Told {
  const old = new Set<string>(), l: { id: string; words: string; p: number; at: number; from: number }[] = [], asked = new Map<string, { can: Can; words: string; times: number }>(); let at = 0;
  /* `from`: which sentence of his it's out of. Out of another one, he said it twice; the notes and the sentence itself are once */ const says = he(n), add = (words: string, p: number, from = says.findIndex((t) => sameWords(words, t)), its = '') => { const w = cut(plain(words)); if (!w || talks(words, says)) return; const id = its || about(w, k), was = l.find((x) => (id ? x.id === id : !x.id && same(x.words, w))); at++; if (!was) l.push({ id, words: w, p: p + (LOUD.test(w) ? 3 : 0), at, from }); else if (!same(was.words, w) && from >= 0 && was.from >= 0 && from !== was.from) { was.p += 4; if (LOUD.test(w)) was.p += 2; } };
  for (const h of n.hurts) twoOf(h).forEach((x) => add(x, 6));
  he(n).slice(0, since).forEach((t) => HEADS.forEach((h) => { if (h.is.test(short(t)) && !CANS.some((c) => c.wow && c.for?.includes(k) && c.ends.includes(h.id))) old.add(h.id); }));
  for (const [which, t] of says.entries()) { const its = heardIn(t); /* the small model heard this one: it knows better than any pattern */ its?.forEach((h) => add(h.words, 5, which, h.id)); for (const s of t.split(PARTS_)) {
    const w = s.replace(/[.!,]+$/, '').trim(); if (w.split(/\s+/).length < 2 || aboutTalk(w)) continue;
    if (ASKS.test(s) || isAsking(s)) { /* the same thing again, in other words */ const once = [...asked.values()].find((a) => { const x = big(a.words); return [...big(w)].some((y) => x.has(y)); }); if (once) { once.times++; continue; } const c = wants(w); if (c) { const was = asked.get(c.id); if (!was) asked.set(c.id, { can: c, words: cut(w), times: 1 }); else if (!same(was.words, w)) was.times++; } continue; }
    if (its || NOT_NEEDED.test(w)) continue; const parts = w.split(/\s+/).length > 15 || /,/.test(w) ? [...new Set([...breath(w), ...twoOf(w)])] : twoOf(w);
    const bad = parts.filter((x) => !n.hurts.some((h) => same(h, x)) && x !== n.does && isHurt(x)), known = bad.filter((x) => meantBy(x)); /* what's only half of a thought says nothing beside the half that does */ for (const x of known.length ? known : bad) add(x, 5, which);
  } }
  // what he told in his steps counts too: on whom he waits, what he tried before
  for (const x of n.waits ?? []) add(`we wait for ${x.replace(/^(?:on|for) /i, '')}`, 4); for (const x of n.tried ?? []) add(`we had ${x.replace(/^(?:we )?(?:had|tried) /i, '')} and nobody used it`, 3);
  for (const q of n.asked ?? []) { const c = wants(q); if (c && !asked.has(c.id)) asked.set(c.id, { can: c, words: cut(q), times: 1 }); }
  const hurts = l.filter((x) => !old.has(x.id)).sort((a, b) => b.p - a.p || a.at - b.at).slice(0, 6).map(({ id, words }): Hurt => ({ id, text: head(id)?.name ?? words, sure: 'said', words })); return { hurts, asked: [...asked.values()].sort((a, b) => b.times - a.times) };
}
/** The long words of a question: what it's about. */ const big = (t: string) => new Set((t.toLowerCase().match(/[a-z]{6,}/g) ?? []).map((x) => x.replace(/(?:ing|ed|es|s)$/, '')).filter((x) => !/^(?:kleeg|kleegr|custom|people|system|really|always|should|could|somebod|everyth|someth)/.test(x)));
/** A complaint, and not only a word that could be one. */
export const isHurt = (x: string): boolean => { const h = heard(x); if (h !== undefined) return !!h; const id = headOf(x); return id ? !HEADS.find((h) => h.id === id)!.soft || WRONG.test(short(x)) : knownHurt(x) || !!nearest(x); };
/** "People don't show up" are his workers when he sends people, and his patients when he's a dentist. */
const about = (w: string, k: Kind): string => { const id = meantBy(w); if (/^(?:crew|noshow)$/.test(id) && !heard(w) && !/\b(?:workers?|crews?|subs?|aides?|nurses?|drivers?|guys|cleaners?|guards?|teachers?|technicians?|customers?|patients?|clients?|appointments?|shifts?|call(?:s|ed|ing)? (?:out|in sick))\b/i.test(w)) return /^(?:hours|events|fixes|deals|office|food|school|files)$/.test(k) ? 'noshow' : 'crew'; return id; };
/** His sentences, and a question in the middle of one is its own: "invitations and signs, can people see a sample and say ok on the phone". */
const PARTS_ = /(?<=[.!?])\s+|(?:(?<=,)|(?<=, (?:and|so|but)))\s+(?=(?:can|could|does|do|is there) (?:people|customers?|clients?|everybody|somebody|they|he|she|it|i|we|you|parents|my|the|a|any)\b)/i;
const NOT_NEEDED = /\b(?:i|we) (?:really |also )?(?:don'?t|do not|won'?t|never) (?:really )?(?:need|want|use|have|like|do)\b/i;
/** What he asks about ("can it remind my customers?"): the card that knows it, and the line it belongs to. */
export function wants(words: string): Can | undefined {
  if (OKS.test(words)) return CANS.find((c) => c.id === 'contract');
  const b = best(words), c = b && b.s >= 1.3 ? canOfCard(b.c.id) : undefined, h = headOf(words); if (c && !c.wow) return undefined; /* about Kleegr itself: the talker answers that */ if (c && (!h || c.ends.includes(h))) return c; return (h ? CANS.filter((x) => x.wow && x.ends[0] === h).sort((x, y) => y.wow - x.wow)[0] : undefined) ?? c;
}

const count = (l: string[], r: RegExp): number => l.filter((t) => r.test(t)).length, most = (x: number): number => Math.max(0, Math.min(3, Math.round(x)));
/** How he talks, only that. */
export function manner(n: Notes): Manner {
  const l = he(n), w = l.map((t) => t.split(/\s+/).length), few = w.filter((x) => x < 3).length, long = w.filter((x) => x > 14).length, q = l.filter((t) => ASKS.test(t)).length;
  return {
    hurry: most(count(l, /(?<!\btoo |\bso |\bvery )\b(?:quick(?:ly)?|hurry|no time|don'?t have (?:the )?time|one minute|two minutes|short(?:er)?|get to the point|just show|come on|faster|i have to go|gotta go)\b/i) * 1.6 ),
    doubts: most(count(l, /\b(?:tried|had) (?:\w+ ){0,4}(?:system|program|software|crm|before)|\bnobody (?:uses|used)|\bdoes it really|\bfor real\b|\btoo good|\bwhat'?s the catch|\bcatch\b|\bcomplicated\b|\bexpensive\b|\bdon'?t (?:believe|trust|need (?:this|it|a system))|\bnot sure\b|\bwhy (?:should|would) i\b|\bi (?:already )?have (?:a |my )?(?:system|program|spreadsheet|crm|excel)|\bworks? fine\b|\bnever works?\b/i) * 1.5 + (n.tried?.length ? 1.5 : 0)),
    curious: most(q * 0.7 + count(l, /\b(?:what else|how does|how do you|and can it|interesting|tell me more|show me more)\b/i)),
    technical: most(count(l, /\b(?:api|webhooks?|integrat\w*|zapier|csv|crm|database|backend|sql|oauth|hipaa|sso|server|cloud|encrypt\w*|automation|pipeline|trigger|export|import)\b/i) * 1.5),
    quiet: most(l.length > 1 && !long ? (few / l.length) * 3 : 0),
    warm: most(count(l, /\b(?:wow|nice|cool|beautiful|amazing|i like|love (?:it|this)|great|perfect|geshmak|unbelievable|i need (?:this|that)|haha|lol)\b/i) * 1.3),
  };
}

const KIN = '(father|son|brother|partner|wife|husband|boss|mother|sister|uncle|manager|bookkeeper|secretary|father[- ]in[- ]law|son[- ]in[- ]law|brother[- ]in[- ]law)', MY = `\\b(?:my|our|the) (?:\\w+ )?${KIN}\\b`;
/* the longer names first, so that a father-in-law is no father */ const kin = (l: string[], ...r: string[]): string | undefined => { for (const t of [...l].reverse()) for (const x of r) { const m = t.match(new RegExp(x.replace('(father|son|', '(father[- ]in[- ]law|son[- ]in[- ]law|brother[- ]in[- ]law|father|son|'), 'i')); if (m) return m[1].toLowerCase(); } return undefined; };
/** Who has to say yes, and who doubts, by plain words: "my father has to say yes", "I have to show it to my partner", "my father doesn't believe in computers". The notes know better, when they know. */
export function others(n: Notes): { decides?: string; doubts?: string } {
  const l = he(n), decides = n.decides || kin(l, `${MY} (?:is the (?:boss|one who (?:decides|signs))|decides|(?:has|have|needs|got) to (?:say yes|approve|decide|see (?:it|this)|agree|ok|okay))`, `\\b(?:have|need|got|want|gotta) (?:to )?(?:first )?(?:ask|talk (?:it over )?(?:to|with)|speak (?:to|with)|show(?: it| this)?(?: to)?|check with|discuss(?: it| this)? with) ${MY.slice(2)}`, `\\b(?:up to|decision of) ${MY.slice(2)}`),
    doubts = n.doubts || kin(l, `${MY}(?:,? (?:he|she))? (?:doesn'?t|does not|didn'?t|won'?t|never) (?:\\w+ )?(?:believe|trust|want|like|need|see)`, `${MY}(?:,? (?:he|she))? (?:says?|thinks?|said) (?:that )?(?:we|it|i|he|she|this)\\b.{0,30}(?:don'?t need|too (?:much|expensive|complicated)|not for us|fine (?:like|the way)|works? (?:fine|on paper)|waste)`, `${MY} is (?:against|not (?:sure|convinced)|old[- ]?fashioned|afraid of)`);
  return { ...(decides ? { decides } : {}), ...(doubts ? { doubts } : {}) };
}

const NUM = (k: number, one: string, many: string) => `${k} ${k === 1 ? one : many}`;
function facts(n: Notes): Fact[] {
  const out: Fact[] = [], put = (text: string, words?: string) => { if (text.trim()) out.push({ text, sure: 'said', ...(words ? { words } : {}) }); }; if (n.does) put(n.does, n.does); if (n.name) put(`The business is called ${n.name}`);
  if (n.size.people) put(n.size.people === 1 ? 'Works alone' : NUM(n.size.people, 'person', 'people')); if (n.size.jobs) put(`${n.size.jobs} at the same time`); if (n.size.places) put(NUM(n.size.places, 'place', 'places'));
  for (const p of n.people) put(`${p.many ? `${p.many} ` : ''}${p.role}${p.name ? `: ${p.name}` : ''}`); for (const t of n.today) put(`Works today with ${t}`, t); if (n.steps?.length) put(`One customer goes: ${n.steps.join(', ')}`); for (const w of n.waits ?? []) put(`Waits for ${w}`, w); for (const k of n.keeps ?? []) put(`Wants to keep ${k}`, k); for (const t of n.tried ?? []) put(`Tried before: ${t}`, t); if (n.runs) put(`Would run it: ${n.runs}`); const o = others(n); if (o.decides) put(`The ${o.decides} has to say yes`); if (o.doubts) put(`The ${o.doubts} has doubts`); return out;
}
/** Safe to say, only his words: "Construction, we build apartment buildings, 40 people. "The extras never get billed.""" */
function lineOf(n: Notes, hurts: Hurt[]): string { if (!n.does) return ''; const s = n.size, size = [s.people ? (s.people === 1 ? 'alone' : `${s.people} people`) : '', s.places && s.places > 1 && !n.does.includes(String(s.places)) ? `${s.places} places` : ''].filter((x) => x && !n.does.toLowerCase().includes(x)).join(', '), w = hurts.find((h) => h.sure === 'said')?.words; return `${cut(n.does, 20)}${size ? `, ${size}` : ''}.${w ? ` "${w[0].toUpperCase()}${w.slice(1)}."` : ''}`; }

/** What he said no to: an id of a piece ("bill", "agent:x") or his own words. */
const KINDS_OF_PIECE: Record<string, string> = { bill: 'money', calendar: 'calendar', agent: 'phone', form: 'forms', sees: 'team', report: 'numbers' };
/** What the pieces are called (the builder writes it down), so that a no with a finger on "Payments" says the same as "no payments". A no to one thing ("Bills from subs") isn't a no to all of them. */ export const called = new Map<string, string>();
export const noes = (n: Notes): string[] => [...new Set(n.no.flatMap((w) => { const k = KINDS_OF_PIECE[w.split(':')[0]], name = called.get(w) ?? ''; return k ? [k] : /^[a-z]+:/.test(w) ? (name && !/\s/.test(name) ? [areaOf(name)].filter(Boolean) : []) : [areaOf(w)].filter(Boolean); }))];
/** Which corner a piece of the builder's stands in. */ export const cornerOf = (kind: string, name: string): string => KINDS_OF_PIECE[kind] ?? areaOf(name);
/** Nothing in his words speaks for it. */
const SPEAKS: Record<string, RegExp> = { store: /\bstores?\b|\bshops?\b|\bonline\b|\bsell/i, courses: /\bteach|\bcourse|\blesson|\bschool|\btrain/i, field: /\bdriv|\btechnician|\bdeliver|\binstall|\bvans?\b|\btrucks?\b|\bservice calls?/i, marketing: /\bads?\b|\bmarketing|\bcustomers\b|\breviews?\b|\binstagram|\bfacebook/i, calendar: /\bappointment|\bcalendar|\bbook|\bschedul/i, team: /\bpeople\b|\bpartner/i };
const WHY_NOT: Record<string, string> = { store: 'You don\'t sell online.', courses: 'You don\'t teach lessons.', field: 'Nobody of yours drives from house to house.', marketing: 'Your customers come because somebody told them about you.', calendar: 'Nobody makes an appointment to buy from you.', team: 'It\'s only you.', numbers: 'You know your numbers without a report.', tasks: 'It\'s only you, nobody has to be told.' };
/** What such a business has nothing to do with, as long as he doesn't speak of it. */ export const notFor = (n: Notes): string[] => leaves(n, kindOf(n), sizeOf(n)).filter((x) => !x.said).map((x) => x.id);
function leaves(n: Notes, k: Kind, size: Size): Not[] {
  const all = [n.does, ...n.hurts, ...he(n)].join('. '), no = noes(n), l: Not[] = no.map((id) => { const a = AREAS.find((x) => x.id === id)!; return { id, name: a.name, why: 'You said you don\'t need it.', said: true, pages: a.pages }; });
  for (const id of [...kindInfo(k).not, ...(size === 'alone' ? ['team', 'tasks', 'numbers'] : [])]) { if (l.some((x) => x.id === id) || SPEAKS[id]?.test(all)) continue; const a = AREAS.find((x) => x.id === id); if (a && k) l.push({ id, name: a.name, why: WHY_NOT[id] ?? 'It has nothing to do with your day.', said: false, pages: a.pages }); } return l.slice(0, 6);
}

const COSTS: Record<string, number> = { yes: 0, first: 0.6, switch: 1, plan: 1, build: 1.6 };
const orders = (c: Can): string[] => { for (const id of c.cards) { const l = id.endsWith('*') ? undefined : card(id)?.show; if (l?.length) return l.slice(0, 3); } return []; };
/** Why just this for just him, in words one can say to him. What's only likely is said about others. */
export const whyOf = (c: Can, h: Hurt | undefined, k: Kind, /** the how manyeth reason of its kind in this answer: six that begin the same way read like a form */ at = 0): string => { const w = h?.words ? h.words[0].toUpperCase() + h.words.slice(1) : ''; return h?.sure === 'said' && w ? [`You said "${h.words}." ${c.does}`, `"${w}." ${c.does}`, `${c.does} That one is for "${h.words}."`][at % 3] : h && !at ? `Most ${kindInfo(k).many} ${head(h.id)?.most ?? 'have that'}. ${c.does}` : c.does; };
export const needOf = (c: Can, h: Hurt | undefined, k: Kind, why = whyOf(c, h, k), sure: Need['sure'] = h?.sure ?? 'likely'): Need => ({ id: c.id, name: c.name, why, sure, ends: h?.id ?? '', page: c.page, show: orders(c), cards: c.cards.filter((x) => !x.endsWith('*')).slice(0, 6), has: c.has, ...(c.but ? { but: c.but } : {}) });
const wordsOf = (n: Notes): string => [n.does, ...n.hurts, ...he(n)].join('. ');
/** May he see it at all: it's for such a business, he's that big, and he didn't say no. */
export const fits = (c: Can, k: Kind, size: Size, n: Notes, no = noes(n)): boolean => c.wow > 0 && !!c.page && !/^(?:soon|no)$/.test(c.has) && (!c.for || !k || c.for.includes(k) || !!c.also?.test(wordsOf(n))) && (!c.only || c.only.test(wordsOf(n))) && atLeast(size, c.from) && (!c.places || (n.size.places ?? 0) > 1 || /\b(?:stores|locations|branches|chain|offices)\b/i.test(n.does)) && !no.includes(c.area);
/** What he has to see, best first: his own headache all the way, then what he asked for, then what makes people like him call a friend over. */
export function sees(n: Notes, k: Kind, size: Size, hurts: Hurt[], asked: Told['asked']): Need[] {
  const no = noes(n), i = infoOf(k, n), may = CANS.filter((c) => fits(c, k, size, n, no)), out: { c: Can; h?: Hurt; words?: string }[] = [], has = (c: Can) => out.some((x) => x.c.id === c.id), push = (c: Can | undefined, h?: Hurt, words?: string) => { if (c && !has(c) && out.length < 6) out.push({ c, h, words }); };
  const said = hurts.filter((h) => h.sure === 'said'), calls = said.some((h) => CALLS.test(h.id)) || asked.some((a) => a.can.area === 'phone'), writes = calls || said.some((h) => WRITES.test(h.id)) || asked.some((a) => ANSWERS.test(a.can.id));
  const wow = (c: Can) => { const w = i.wow.indexOf(c.id); return c.wow + (w >= 0 ? 2.4 - w * 0.3 : 0) + (c.for ? 0.8 : 0) + (c.also?.test(wordsOf(n)) ? 2 : 0) - COSTS[c.has]; };
  const ends = (id: string) => may.filter((c) => c.ends.includes(id) && (calls || !PHONE.test(c.id))).sort((a, b) => (wow(b) + (b.ends[0] === id ? 3 : b.ends[1] === id ? 1.2 : 0)) - (wow(a) + (a.ends[0] === id ? 3 : a.ends[1] === id ? 1.2 : 0)));
  const again = asked.find((a) => a.times > 1); if (again && fits(again.can, k, size, n, no)) push(again.can, undefined, again.words); const corner = (c: Can) => out.some((x) => x.c.area === c.area || x.c.page === c.page);
  said.forEach((h, at) => { if (!h.id) { push(may.find((c) => c.id === (/\b(?:list|many|each|every|where|find|piece|which)\b/i.test(h.words ?? '') ? 'own.list' : 'rule')), h); return; } const way = canOf(answerOf(h.id, h.words ?? '', n).way ?? ''), l = way && fits(way, k, size, n, no) ? [way, ...ends(h.id).filter((c) => c !== way)] : ends(h.id); /* what stands there ends this one too */ if (at && l[0] && has(l[0])) return; /* the next headache gets a thing out of another part of Kleegr, when one ends it as well */ push((at && l[0] !== way ? l.find((c) => !corner(c) && c.ends.indexOf(h.id) <= Math.max(1, l[0]?.ends.indexOf(h.id) ?? 0)) : undefined) ?? l[0], h); const two = l.slice(1).find((c) => c.area !== l[0].area || (c.wow > 2 && c.ends[0] === h.id)); if (!at && said.length < 3 && two) push(two, h); });
  for (const a of asked) if (fits(a.can, k, size, n, no)) push(a.can, undefined, a.words);
  const likely = hurts.filter((h) => h.sure === 'likely'), rest = may.filter((c) => !has(c)).map((c) => ({ c, h: likely.find((h) => c.ends.includes(h.id)), p: wow(c) - lately(c.id) - (justNow(c.id) ? 2 : 0) + Math.max(0, ...likely.map((h, at) => (c.ends[0] === h.id ? 2.2 - at * 0.3 : c.ends.includes(h.id) ? 1 - at * 0.15 : 0))) })).sort((a, b) => b.p - a.p);
  /* not three of one corner, and not twice the same headache */ const areas = new Map<string, number>(); out.forEach((x) => areas.set(x.c.area, (areas.get(x.c.area) ?? 0) + 1)); const ended = new Set(out.map((x) => x.h?.id).filter(Boolean)); const room = size === 'alone' ? 3 : 6;
  for (const twice of [false, true]) for (const x of rest) { if (out.length >= Math.max(room, Math.min(out.length, 6))) break; if (has(x.c) || (!calls && PHONE.test(x.c.id) && out.length < 4) || (!writes && ANSWERS.test(x.c.id) && !out.length) || (areas.get(x.c.area) ?? 0) > (twice ? 2 : /^(?:rules|money)$/.test(x.c.area) ? 1 : 0) || (!twice && x.h && ended.has(x.h.id))) continue; areas.set(x.c.area, (areas.get(x.c.area) ?? 0) + 1); if (x.h) ended.add(x.h.id); push(x.c, x.h); }
  let told = 0, guess = 0; return three(out.map((x) => (x.words ? needOf(x.c, x.h, k, `You asked: "${x.words}?" ${x.c.does}`, 'said') : needOf(x.c, x.h, k, whyOf(x.c, x.h, k, x.h ? (x.h.sure === 'said' ? told++ : guess++) : 0)))), writes);
}
/** What everybody could have: a board, all of one customer, the numbers. The real model put the board among the first three for 10 of 24 owners (Dec 27, 4:35 PM), so what only his trade has goes before it. */
const ANYBODY = /^(?:board|customer\.page|boss|ask\.ai|ask\.does)$/;
/** The first three are three different things, each out of another part of Kleegr: what hurts him most stays first, and what stands in the same corner as one before it comes after them. And nobody begins with a call that gets answered who didn't speak of calls. */
export function three(l: Need[], writes: boolean): Need[] {
  const rest = [...l], out: Need[] = [], area = (x: Need) => canOf(x.id)?.area ?? x.page; while (rest.length) { const may = (x: Need) => (writes || out.length || x.sure === 'said' || !ANSWERS.test(x.id)) && !out.some((y) => area(y) === area(x) || y.page === x.page), own = out.length > 2 ? 0 : rest.findIndex((x) => may(x) && (x.sure === 'said' || !ANYBODY.test(x.id))), i = own >= 0 ? own : rest.findIndex(may); out.push(...rest.splice(Math.max(0, i), 1)); } return out;
}
/** He told a trouble with calls or messages himself, or asked about it. */
export const speaksOfCalls = (hurts: Hurt[]): boolean => hurts.some((h) => h.sure === 'said' && (CALLS.test(h.id) || WRITES.test(h.id)));

/** It was asked already, in these or nearly these words: never twice. */
const SMALL = new Set('the and for you your who what when does how that this with then right them they have are is it a an of or in on so me i show one'.split(' ')), bag = (t: string) => new Set((t.toLowerCase().match(/[a-z']{3,}/g) ?? []).filter((w) => !SMALL.has(w)));
export const askedAlready = (q: string, n: Notes): boolean => { const a = bag(q); return n.said.some((x) => { if (x.who !== 'you') return false; const b = bag(x.text), hit = [...a].filter((w) => b.has(w)).length; return hit >= Math.min(a.size, Math.max(2, Math.ceil(a.size * 0.5))); }); };
/** The one thing that would change the most, as a guess or a friendly question with its reason (Chaim, Dec 27, 1:34 PM). The first that wasn't asked yet; he's in a hurry or says little: nothing after what he does. */
export function nextAsk(n: Notes, k: Kind, size: Size, hurts: Hurt[], is: Manner): Profile['ask'] {
  const i = infoOf(k, n), l: NonNullable<Profile['ask']>[] = [], short_ = is.hurry > 1 || is.quiet > 1; if (!n.does) return askedAlready('what do you do, what kind of business', n) ? null : { what: 'does', q: 'What do you do?', why: 'so I can show you your own business, and not somebody else\'s' };
  const m = manyAsk(k); if (!size || (m.key === 'places' && !n.size.places) ) l.push({ what: m.key, q: m.q, why: m.why }); const said = hurts.filter((h) => h.sure === 'said'); if (short_) return l.find((x) => !askedAlready(x.q, n)) ?? null;
  /* another one for the next visitor of the same kind */ if (!said.length) { const ways = [{ what: 'day', q: i.day, why: 'so I start where it hurts you', yes: i.yes }, ...Object.entries(i.next).filter(([id]) => !CALLS.test(id)).map(([id, q]) => ({ what: id, q, why: 'so I show you that one first', ...(/\bright\?$/i.test(q) && head(id) ? { yes: head(id)!.like } : {}) }))], first = other(ways); l.push(first, ...ways.filter((x) => x !== first)); }
  /* he just told a trouble: one question that makes it his own story, before anything else, and none when he said it already */ for (const h of [...said].reverse()) { const a = answerOf(h.id, h.words ?? '', n); if (h.id && !a.asked && !a.way) { l.unshift({ what: h.id, q: QUESTIONS[h.id].q, why: 'so I show you exactly that' }); break; } }
  for (const h of said) if (h.id && i.next[h.id]) l.push({ what: h.id, q: i.next[h.id], why: 'so I build exactly that' }); return l.find((x) => !askedAlready(x.q, n)) ?? null;
}

/**
 * Is it him already? His business and one of his troubles: yes. His business and how many they are: only when he was asked what's hard for him and didn't say, or he told three things and none of them is a trouble. A business alone: no, two builders have nothing in common;
 * but whoever said four things and nothing more of himself doesn't wait for ever. When the whole of Kleegr was shown to its end and he says nothing, the DIRECTOR may begin with the business alone: better his trade than nothing.
 */
export function enoughOf(n: Notes, hurts: Hurt[], size: Size): { enough: boolean; misses: Profile['misses'] } {
  const does = !!n.does.trim(), told = hurts.some((h) => h.sure === 'said') || n.hurts.length > 0, sized = !!size || !!(n.size.people || n.size.jobs || n.size.places), l = n.said, said = l.filter((x) => x.who === 'he').length, at = l.findIndex((x) => x.who === 'you' && /\bright\?|\bbother|\bheadache|\bhard(?:est)?\b|\bworst\b|\bannoy|\bdrives? you\b/i.test(x.text)), answered = at >= 0 && l.slice(at + 1).some((x) => x.who === 'he');
  return { enough: does && (told || (sized && (answered || said > 2)) || said > 3), misses: [...(does ? [] : ['does' as const]), ...(told ? [] : ['hurts' as const]), ...(sized ? [] : ['people' as const])] };
}

/** All of it. `learned`: what earlier visitors of his kind told moves only what's likely. */
export function picture(n: Notes, rev: number, learned: Learned | null = null, since = 0): Profile {
  const k = kindOf(n), size = sizeOf(n), i = infoOf(k, n), t = told(n, k, since), have = new Set(t.hurts.map((h) => h.id)), more = learned && learned.visits > 2 && learned.trade === n.trade ? learned.hurts.filter((h) => h.times > 1).map((h) => h.id).filter((id) => head(id) && !ONLY_SAID.test(id)) : [];
  const likely = !n.does ? [] : [...new Set([...((size === 'alone' && i.alone) || i.most), ...more])].map((id, at) => ({ id, p: at - (more.includes(id) ? 2.5 - more.indexOf(id) * 0.5 : 0) })).sort((a, b) => a.p - b.p).map((x) => x.id).filter((id) => !have.has(id)).slice(0, Math.max(2, 5 - t.hurts.length)).map((id): Hurt => ({ id, text: head(id)!.name, sure: 'likely' }));
  const hurts = [...t.hurts, ...likely], is = manner(n); return { rev, by: 'rules', trade: n.trade, kind: k ? i.many : '', size, line: lineOf(n, hurts), facts: facts(n), ...others(n), ...enoughOf(n, hurts, size), hurts, is, sees: n.does || t.asked.length || t.hurts.length ? sees(n, k, size, hurts, t.asked) : [], not: leaves(n, k, size), ask: nextAsk(n, k, size, hurts, is) };
}
