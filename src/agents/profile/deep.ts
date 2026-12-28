/**
 * THE DEEP MODEL THINKS ABOUT HIM (Chaim, Dec 27, 1:22 PM; and "we should invest a little bit more and have a better product"). It gets what he said, word for word, and the first picture of read.ts, and gives back a better one: what really bothers him, what he has to see
 * and why, what's worth knowing next. It knows every line of can.ts by its name; its words stand on the server (words/deep-profile.txt), never in here.
 * Nothing is taken as it is: a headache he didn't say, a number he didn't say, a thing Kleegr doesn't have or he doesn't want falls out, and what's left is filled up with the first picture.
 */
import { deep } from '@/assistant/server';
import { TAKES_BACK } from './back';
import type { Hurt, Learned, Need, Notes, Profile } from '../index';
import { AREAS, canOf, type Kind } from './can';
import { head, headOf } from './heads';
import { kindInfo, KINDS, kindOf, sizeOf } from './kinds';
import { answerOf, QUESTIONS } from './question';
import { lately, latest, ONLY_SAID, PHONE } from './lately';
import { talks } from './talk';
import { askedAlready, fits, needOf, noes, speaksOfCalls, three } from './read';

interface Answer { kind?: string; many?: string; line?: string; hurts?: { id?: string; text?: string; words?: string }[]; likely?: (string | { id?: string; text?: string })[]; sees?: { id?: string; name?: string; why?: string; ends?: string }[]; not?: { id?: string; why?: string }[]; ask?: { q?: string; why?: string; what?: string; yes?: string } | null; is?: Record<string, unknown> }
const str = (x: unknown, n = 260): string => (typeof x === 'string' ? x.replace(/[\u2018\u2019]/g, "'").replace(/[\u201c\u201d]/g, '"').replace(/\s*[\u2013\u2014]\s*/g, ', ').replace(/\s+/g, ' ').trim().slice(0, n) : ''), list = <T,>(x: T[] | undefined): T[] => (Array.isArray(x) ? x : []);
const BAD = /\b(?:synergy|leverage|optimi[sz]e\w*|streamline\w*|solutions?|seamless\w*|robust|empower\w*|CRM|API|High ?Level|GoHigh\w*|GHL|LeadConnector|module|pipeline|workflow|undefined|null|guarantee\w*|free|discount)\b|[{}<>]|https?:|www\.|\$/i;
const all = (n: Notes): string => [n.does, n.name, ...n.hurts, ...n.today, ...(n.steps ?? []), ...(n.waits ?? []), ...(n.keeps ?? []), ...(n.tried ?? []), ...n.said.filter((x) => x.who === 'he').map((x) => x.text), JSON.stringify(n.size)].join(' . ').toLowerCase().replace(/[\u2018\u2019]/g, "'");
const words = (t: string): string[] => t.toLowerCase().match(/[a-z0-9']+/g) ?? [];
/** Really his words: nearly every one of them stands in what he said. */
export const hisWords = (t: string, n: Notes): boolean => { const w = words(t).map((x) => x.replace(/'/g, '')), a = new Set(words(all(n)).map((x) => x.replace(/'/g, ''))); return w.length > 0 && w.filter((x) => a.has(x)).length >= Math.max(1, w.length - Math.floor(w.length / 6)); };
const WORD = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
/** A sentence that may be said: plain, not too long, what stands in quotes is really his, and no number about him he didn't say. */
export function sound(t: string, n: Notes, most = 34): boolean {
  if (!t || BAD.test(t) || words(t).length > most || TAKES_BACK.test(t.replace(/"[^"]*"/g, ''))) return false; const a = all(n); for (const q of t.matchAll(/"([^"]+)"/g)) if (!hisWords(q[1], n)) return false; const bare = t.replace(/"[^"]*"/g, '');
  if ([...bare.matchAll(/\d[\d,.]*/g)].some((x) => !a.includes(x[0].replace(/[,.]/g, '')))) return false; return ![...bare.matchAll(/\byour (\w+) (?:\w+ )?\w+s\b/gi)].some((x) => { const k = WORD.indexOf(x[1].toLowerCase()); return k > 1 && !a.includes(String(k)) && !a.includes(WORD[k]); });
}
/** Says he said something, and there are no words of his in it: that's no quote. */ const CLAIMS = /\byou (?:said|told|asked|complained|mentioned)\b/i;

/** Its answer, held against what he said and what there is. Fewer than three good things to see = the first picture stays. */
export function read(a: Answer | undefined, base: Profile, n: Notes): Profile | undefined {
  if (!a || !Array.isArray(a.sees)) return undefined; const k = (str(a.kind) in KINDS ? str(a.kind) : kindOf(n)) as Kind, size = sizeOf(n), no = noes(n), saidBefore = base.hurts.filter((h) => h.sure === 'said');
  const hurts: Hurt[] = []; for (const x of list(a.hurts).slice(0, 5)) { const w = str(x.words, 140), id = head(str(x.id))?.id ?? '', text = head(id)?.name ?? str(x.text, 60); if (!w || !text || !hisWords(w, n) || talks(w, n.said.filter((x) => x.who === 'he').map((x) => x.text)) || hurts.some((h) => (id && h.id === id) || h.words === w)) continue; hurts.push({ id, text, sure: 'said', words: w }); }
  for (const h of saidBefore) if (h.id && !hurts.some((x) => x.id === h.id) && !hurts.some((x) => x.words && h.words && (x.words.toLowerCase().includes(h.words.toLowerCase()) || h.words.toLowerCase().includes(x.words.toLowerCase())))) hurts.push(h);
  const likely: Hurt[] = []; for (const x of list(a.likely).slice(0, 5)) { const id = head(typeof x === 'string' ? x : str(x.id))?.id ?? '', text = head(id)?.name ?? (typeof x === 'string' ? '' : str(x.text, 60)); if (!text || ONLY_SAID.test(id) || BAD.test(text) || /\d/.test(text) || [...hurts, ...likely].some((h) => (id ? h.id === id : h.text === text))) continue; likely.push({ id, text, sure: 'likely' }); }
  const mine = [...hurts, ...likely, ...(likely.length > 1 ? [] : base.hurts.filter((h) => h.sure === 'likely' && !hurts.some((x) => x.id === h.id) && !likely.some((x) => x.id === h.id)).slice(0, 3))];
  const sees: Need[] = []; for (const x of a.sees.slice(0, 8)) {
    const c = canOf(str(x.id, 40)); if (!c || !c.wow || /^(?:soon|no)$/.test(c.has) || no.includes(c.area) || sees.some((s) => s.id === c.id) || sees.length > 5) continue; if (size === 'alone' && c.from) continue; const h = mine.find((y) => y.id && y.id === str(x.ends)) ?? hurts.find((y) => c.ends.includes(y.id)) ?? mine.find((y) => c.ends.includes(y.id)), w = str(x.why), quotes = /"[^"]+"/.test(w), good = sound(w, n) && (!CLAIMS.test(w) || quotes), need = needOf(c, h, k, good ? w : undefined, /* what it says isn't quoted: then it's a guess, whatever it's for */ good ? (quotes ? 'said' : 'likely') : h?.sure ?? 'likely'), name = str(x.name, 48);
    sees.push(/^(?:own\.list|board|rule)$/.test(c.id) && name && !BAD.test(name) && !/\d/.test(name) && words(name).length < 9 ? { ...need, name } : need);
  }
  if (sees.length < 3 && sees.length < base.sees.length) return undefined; const most = size === 'alone' ? 4 : 6; for (const s of base.sees) if (sees.length < Math.min(most, 5) && !sees.some((x) => x.id === s.id) && fits(canOf(s.id)!, k, size, n, no)) sees.push(s);
  /* the headache he told stands first, whatever it thought */ const worst = hurts[0], at = worst ? sees.findIndex((s) => s.ends === worst.id || canOf(s.id)!.ends.includes(worst.id)) : 0; if (at > 0) sees.unshift(...sees.splice(at, 1)); /* his own answer picked the thing (question.ts) */ const way = worst?.words ? answerOf(worst.id, worst.words, n).way : undefined, its = way ? sees.find((x) => x.id === way) ?? base.sees.find((x) => x.id === way) : undefined; if (its) sees.splice(0, sees.length, its, ...sees.filter((x) => x.id !== its.id)); /* three different things in front, and no phone for somebody who didn't speak of calls */ const calls = speaksOfCalls(hurts), kept = calls ? sees : sees.filter((x) => x.sure === 'said' || !PHONE.test(x.id)), stay = kept.length > 2 ? kept : sees, fresh_ = [...stay.filter((x) => x.sure === 'said' || lately(x.id) < 1.5), ...stay.filter((x) => x.sure !== 'said' && lately(x.id) >= 1.5)]; sees.splice(0, sees.length, ...three(fresh_, calls));
  const not = [...base.not.filter((x) => x.said)]; for (const x of list(a.not).slice(0, 5)) { const r = AREAS.find((y) => y.id === str(x.id)), w = str(x.why, 120); if (r && !not.some((y) => y.id === r.id) && !sees.some((s) => canOf(s.id)!.area === r.id)) not.push({ id: r.id, name: r.name, why: sound(w, n, 16) ? w : 'It has nothing to do with your day.', said: false, pages: r.pages }); } if (not.length < 2) for (const x of base.not) if (!not.some((y) => y.id === x.id) && !sees.some((s) => canOf(s.id)!.area === x.id)) not.push(x);
  const q = str(a.ask?.q, 160), why = str(a.ask?.why, 90), own = base.ask && QUESTIONS[base.ask.what]?.q === base.ask.q ? base.ask : undefined, ask = own ? own : a.ask === null && n.does ? null : q && /\?$/.test(q) && sound(q, n, 26) && !askedAlready(q, n) ? { what: str(a.ask?.what, 24) || 'day', q, why: sound(why, n, 14) ? why : 'so I show you yours', ...(/\bright\?$/i.test(q) && headOf(str(a.ask?.yes, 80)) ? { yes: str(a.ask?.yes, 80) } : {}) } : base.ask;
  const is = { ...base.is }; for (const key of Object.keys(is) as (keyof typeof is)[]) { const v = Number(a.is?.[key]); if (Number.isFinite(v)) is[key] = Math.max(0, Math.min(3, Math.round(v))); }
  const line = str(a.line, 200), many = str(a.many, 40); return { ...base, by: 'deep', kind: many && !BAD.test(many) && !/\d/.test(many) && words(many).length < 5 ? many.toLowerCase() : k ? kindInfo(k).many : base.kind, line: sound(line, n, 32) && line ? line : base.line, hurts: mine.slice(0, 7), sees, not: not.slice(0, 6), ask, is };
}

/** What it gets: only what he said, and the first picture. */
export function input(n: Notes, base: Profile, learned: Learned | null): Record<string, unknown> {
  const { said, ...rest } = n, notes = Object.fromEntries(Object.entries(rest).filter(([, v]) => (Array.isArray(v) ? v.length : v && (typeof v !== 'object' || Object.keys(v).length))));
  return { notes, talk: said.slice(-16), first: { kind: kindOf(n), size: base.size, hurts: base.hurts.map((h) => (h.sure === 'said' ? `${h.id || 'other'}: ${h.words}` : `${h.id}, likely`)), sees: base.sees.map((s) => s.id), not: base.not.map((x) => x.id) }, no: noes(n), ...(latest().length ? { lately: latest() } : {}), ...(learned && learned.visits > 1 ? { before: learned.asked.slice(0, 6).map((x) => x.words) } : {}) };
}
/** undefined = nobody there, nothing better, or he said something new meanwhile: what stands there stays. */
export async function deeper(n: Notes, base: Profile, learned: Learned | null, signal: AbortSignal): Promise<Profile | undefined> {
  /* only "how much is it" so far: there's nothing to think about */ if (!n.does && !base.hurts.some((h) => h.sure === 'said')) return undefined;
  try { const a = await deep<Answer>('profile', input(n, base, learned), signal); return signal.aborted ? undefined : read(a, base, n); } catch { return undefined; }
}
