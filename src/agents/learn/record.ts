/**
 * WRITES DOWN ONE VISIT while it goes on, as text and never as sound, and hands it over when he's gone. It looks and never touches: nothing on the page waits for it, and when it breaks the visit goes on.
 *   what he said and what he read or heard as an answer · which of our questions that was (topics.ts) · which pages, how long, who opened them · what was built, his demonstration, where he left
 * "Don't save this", said, written or pressed (`Learn.nothing()`): in that second all of it is gone, and nothing of this visit is kept or sent any more.
 */
import { nav } from '@/canvas/state';
import { industryOf } from '@/data/industries';
import { useVisitor, type Notes } from '../index';
import { lead } from '../mind';
import { kindOf } from './kind';
import { useFrame } from '@/frame/parts';
import { done, typed, useClose } from '@/modules/close/state';
import { deeds } from '@/tools/features';
import { nameOf, refsOf } from './topics';
import { again, forgets, hears, leaves } from './back';
import type { Seen, Visit } from './types';

interface Turn { who: 'he' | 'you' | 'screen'; text: string; /** When he began to say it. What he says is written down a moment later than the answer begins. */ at?: number }
interface TalkLike { memory: { turns: Turn[]; /** What the thinking part wrote down about him (KNOW). */ notes?: string[] }; times: { he: number; you: number; did: number; busy: boolean } }
/** ONE MIND (src/mind) hears, talks and leads the screen: there's no klTalk then, it tells each whole sentence and the card itself (modules/after: said, card, missed, over). */
export interface Card { does?: string; sells?: string[]; size?: string; troubles?: string[]; uses?: string[]; name?: string; company?: string; trade?: string }
let fed: Turn[] = []; /** The mind leads this visit. */ export const led = (): boolean => fed.length > 0 || !!rec?.card;
interface Rec { /** The card on the glass: only his own words. */ card?: Card; id: string; at: number; from: number; last: number; turns: Map<Turn, { t: number; seen: number; text: string; /** The mind had no answer to it. */ miss?: 'no' | 'team'; /** What Kleegr showed for it (tools/features.ts), and the page that stood there then. */ shown?: string; page?: string }>; did: object | undefined; notes: Notes; step: string; pages: Map<string, { secs: number; presses: number; by: 'he' | 'it' }>; page: string; presses: number; code: boolean; gave: Visit['gave']; built: string[]; aches: string[]; saw: Set<string>; called: string; names: Record<string, string>; demo: { title: string; of: number; seen: Set<string>; stopped: number } | null; /** What stood in the notes when the father took over from his child: that isn't his. */ old?: Set<string>; client?: boolean; off: boolean; /** Off because a child stands there. */ child?: boolean }
const now = () => performance.now(), talk = () => (globalThis as { klTalk?: TalkLike }).klTalk, NOW = 'kl.visit.now', IDLE = 30_000;
const WOW = /\b(?:wow|amazing|incredible|impressive|unbelievable|beautiful|gevald\w*|moiradig|that'?s (?:great|nice|perfect|crazy|exactly|what i (?:need|want))|i (?:like|love|need|want) (?:it|that|this)|no way|very (?:nice|good|smart)|how do i get (?:this|it)|where do i sign|sign me up|can i take it)\b/i;
/** What Chaim wants out of a talk first (Dec 27, 1:44 PM): that he books the free demo. */
const WANT = /\b(?:how do i (?:get|buy|start|sign|order|book)|where do i (?:sign|book|scan|pay)|sign me up|i(?:'ll| will| want to| wanna|'d like to| would like to) (?:book|try it|take it|get it|sign up|start|buy it|call you|scan)|i want (?:it|this|one)\b(?! to)|book (?:a|the|me a|my) (?:free )?(?:demo|meeting|call)|let'?s (?:do it|start|go for it|book)|(?:can|could|should) (?:somebody|someone|you|your (?:team|people)) call me|have (?:somebody|someone) call me|let me (?:scan|take a picture)|who do i (?:talk|speak) to|when can (?:we|i) start|send me (?:the |an? )?(?:info\w*|link|offer))\b/i;
const NO = /\bno, (?:that|it|kleegr|this) (?:it )?(?:doesn'?t|can'?t|isn'?t)|\bthat it doesn'?t do\b|\bit (?:doesn'?t|can'?t) do that\b|\bisn'?t there\b/i, TEAM = /\bdon'?t know (?:that )?for sure\b|\b(?:our|the) team (?:right here |here )?(?:can build|builds|does|knows|can say|can tell|tells)\b|\brather ask the team\b/i;
/** He doesn't want that it's kept. Only about the talk itself: "Don't save this customer" is an order. */
const NOTHING = /\b(?:don'?t|do not|not to|stop|no|(?:don'?t|do not) want (?:you |it |this |them |anybody )?to) (?:save|sav(?:e|ing)|record|recording|keep|keeping|store|storing)(?: (?:this|me|us|it|that|any of (?:this|it)|what i (?:said|say)|(?:this|the|our|my) (?:talk|conversation|name|number|info\w*|details|voice)))?\W*$|\b(?:delete|erase|forget) (?:what i (?:said|told you)|(?:this|the|our|my) (?:talk|conversation|recording|info\w*|details))\b/i;
export const wantsNothing = (w: string): boolean => w.split(/\s+/).length < 13 && NOTHING.test(w.replace(/[\u2019]/g, "'").trim());

const own = (w: string) => w.replace(/[\u2018\u2019]/g, "'").trim();
/** A child stands there, by its own words (Chaim's answer 41): nothing of it is kept, from its first word on. "My father started the business" is no child, "my Tatty is over there" is one. */
const CHILD = /\b(?:i'?m|i am) (?:only |just |almost |already )?(?:five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|[5-9]|1[0-5])(?: and a half)?(?: years? old)?(?=\W*$|[,.!?]| and (?!\w+ (?:people|guys|men|workers))| years? old)|\b(?:i'?m|i am) (?:a|just a|only a) (?:kid|child|boy|girl)\b|\bi'?m in (?:\w+ grade|cheder|yeshiva ketana)\b|\bmy (?:tatty|totty|tati|daddy|mommy|mami|abba|ima)\b[^.?!]{0,16}\b(?:is (?:right |over )*(?:there|here|coming|inside|outside|busy|at the)|works|said|told|sent|went)\b/i;
const KID = /^\W*(?:it'?s |that'?s |this is )?a (?:child|kid|boy|girl)\b.*\bkeep nothing\b/i;
/** The father himself, after the child: a new visit begins with that sentence. */
const GROWN = /\b(?:i'?m|i am) (?:his|her|the|their) (?:father|mother|dad|tatty|totty|mom|parent|boss)\b|\b(?:that'?s|this is|he'?s|she'?s) my (?:son|daughter|boy|girl|kid|child|grandson|granddaughter)\b|\bmy (?:son|daughter|boy|girl|kid|child)\b[^.?!]{0,12}\b(?:showed|told|called|brought|said|dragged|sent)\b/i;
export const isChild = (w: string): boolean => CHILD.test(own(w));
/** He has Kleegr already (Chaim's answer 38). "If I have Kleegr, do I need QuickBooks?" is somebody who doesn't. */
const CLIENT = /\b(?:i|we)(?:'ve| have|'re| are| use|'m| am)?(?: already| been)*(?: got| had| using| use| on| with| paying(?: for)?)*(?: already)? kleegr\b(?! (?:be|do|can|would|will))|\bkleegr (?:already|for (?:\w+ ){1,3}(?:months?|years?|weeks?))\b|\b(?:i'?m|we'?re|i am|we are) (?:already )?(?:a|your|an? existing|one of your|kleegr) (?:kleegr )?(?:clients?|customers?)\b/i, MAYBE = /\b(?:if|when|once|suppose|before|should|could|can|would|want|need|like|how|why|what)\b[^.?!]{0,24}$/i;
export const isClient = (w_: string): boolean => (own(w_).match(/[^.?!]+[.?!]*/g) ?? []).some((w) => { const m = CLIENT.exec(w); return !!m && !MAYBE.test(w.slice(0, m.index)) && !/\?\s*$/.test(w); });
const KNOWN = /\b(?:he'?s|she'?s|he is|she is|they'?re|is) (?:already )?(?:a|our|an existing|a kleegr) (?:kleegr )?client\b(?! of (?:his|their|her))|\bhas kleegr (?:already|for)\b/i;

let rec: Rec | null = null, over: (v: Visit) => void = () => undefined, saved = 0;
const noKeep = (on: boolean) => { Object.assign(globalThis, { klNoKeep: on }); };
const fresh = (): Rec => ({ id: `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`, at: Date.now(), from: now(), last: now(), turns: new Map(), did: deeds.last, notes: { ...useVisitor.getState().notes }, step: '', pages: new Map(), page: '', presses: 0, code: false, gave: { how: '' }, built: [], aches: [], saw: new Set(), called: '', names: {}, demo: null, off: false });
const begin = (): Rec => (rec ??= fresh()), here = () => nav.path().replace(/^(\/[^?#]*)(?:\?(?:.*&)?(tab=[\w-]+)[^#]*|\?[^#]*)?(?:#.*)?$/, (_, p: string, t?: string) => `${p.split('/').slice(0, 3).join('/')}${t ? `?${t}` : ''}`);

/** What's there up to now, as it's sent. */
function made(r: Rec, end: Visit['end']): Visit {
  const n = r.notes, c = r.card, my = <T,>(l: T[] = []): T[] => (r.old ? l.filter((x) => !r.old!.has(JSON.stringify(x))) : l), both = (a: string[], b: string[] = []): string[] => [...a, ...my(b).filter((x) => x.trim() && !a.some((y) => y.toLowerCase() === x.toLowerCase()))], trade = n.trade || c?.trade || '', talked: Seen[] = []; const l = [...r.turns].sort(([, a], [, b]) => a.t - b.t);
  for (const [i, [t, x]] of l.entries()) {
    if (t.who === 'screen' || !x.text.trim()) continue; const at = Math.round((x.t - r.from) / 1000);
    if (t.who === 'you') { const text = x.text.replace(/\s+/g, ' ').trim().slice(0, 400), last = [...talked].reverse().find((y) => y.who === 'he'); if (last && !last.miss && !/^kleegr\.(?:price|setup)/.test(last.refs?.[0] ?? '')) { if (NO.test(text.replace(/\u2019/g, "'"))) last.miss = 'no'; else if (TEAM.test(text.replace(/\u2019/g, "'"))) last.miss = 'team'; } talked.push({ t: at, who: 'you', text }); continue; }
    const next = l.slice(i + 1).findIndex(([y]) => y.who === 'he'), answer = l.slice(i + 1, next < 0 ? undefined : i + 1 + next).filter(([y]) => y.who === 'you').map(([, y]) => y.text).join(' ').slice(0, 300), parts = x.text.replace(/\s+/g, ' ').trim().match(/[^.?!]+[.?!]*/g) ?? [];
    for (const [k, s] of parts.entries()) { const text = s.trim().slice(0, 400), end = k === parts.length - 1; if (!text) continue; const refs = refsOf(text, end ? { answer, page: x.page, shown: x.shown } : {}), wow = WOW.test(text.replace(/\u2019/g, "'")), want = WANT.test(text.replace(/\u2019/g, "'")); talked.push({ t: at, who: 'he', text, ...(refs.length ? { refs } : {}), ...(wow ? { wow: 1 as const } : {}), ...(want ? { want: 1 as const } : {}), ...(x.miss && end ? { miss: x.miss } : {}) }); }
  }
  const names: Record<string, string> = { ...r.names }; for (const x of talked) for (const f of x.refs ?? []) names[f.split('#')[0]] = nameOf(f);
  return {
    v: 1, id: r.id, at: r.at, secs: Math.max(0, Math.round((r.last - r.from) / 1000)), end, step: r.step, screen: `${innerWidth}x${innerHeight}`, does: n.does || c?.does || '', trade, kind: kindOf(trade), called: r.called || (industryOf(trade)?.label ?? ''), names, name: n.name || c?.company || '', size: n.size, people: my(n.people), today: both(my(n.today), c?.uses), hurts: both(my(n.hurts), c?.troubles), steps: my(n.steps), waits: my(n.waits), keeps: my(n.keeps), tried: my(n.tried), runs: my([n.runs ?? ''])[0] ?? '', asked: my(n.asked), aches: r.old ? [] : r.aches, saw: [...r.saw], yes: my(n.yes), no: my(n.no),
    talk: talked.slice(-160), pages: [...r.pages].map(([page, p]) => ({ page, ...p, secs: Math.round(p.secs) })).filter((p) => p.secs || p.presses), presses: r.presses, code: r.code, gave: r.gave, built: r.built, ...(again() ? { again: 1 as const } : {}), ...(r.client ? { client: 1 as const } : {}), ...(c ? { card: { name: my([c.name ?? ''])[0] ?? '', sells: my(c.sells), size: c.size ?? '' } } : {}), demo: r.demo ? { title: r.demo.title, of: r.demo.of, seen: r.demo.seen.size, stopped: r.demo.stopped } : null, last: r.page,
  };
}
/** Did anybody really stand there? A single tap in passing is no visit. */ const real = (r: Rec) => [...r.turns.keys()].some((t) => t.who === 'he') || r.presses > 4 || !!r.gave.how;
const forget = () => { try { localStorage.removeItem(NOW); } catch { /* nothing there */ } };
export function ends(end: Visit['end']): void { const r = rec; rec = null; fed = []; noKeep(false); forget(); if (r && !r.off && real(r)) over(made(r, end)); }
/** He doesn't want it kept: all of it goes, now, and nothing comes after it. */
export function nothing(child = false): void { const r = begin(); if (fed.length) fed = [{ who: 'screen', text: '' }] /* nothing of his words, only that somebody stands there */; Object.assign(r, { off: true, child, client: false, code: false, gave: { how: '' }, notes: { does: '', trade: '', name: '', size: {}, people: [], today: [], hurts: [], yes: [], no: [], said: [] }, built: [], aches: [], demo: null, card: undefined }); r.saw.clear(); r.turns.clear(); r.pages.clear(); forget(); forgets(); noKeep(true); watch.keeps(false); }
/** Tells the small line on the screen. */ export const watch = { keeps: (_on: boolean): void => undefined };
/** The father is here now: a new visit begins with his sentence, and nothing of what the child said is in it. */ const skip = new WeakSet<Turn>();
function takes(from: Turn, l: Turn[]): void { for (const x of l) { if (x === from) break; skip.add(x); } leaves(); const n = useVisitor.getState().notes, c = rec?.card; rec = fresh(); rec.old = new Set([...(c?.troubles ?? []), ...(c?.uses ?? []), ...(c?.sells ?? []), c?.name ?? '', ...n.people, ...n.today, ...n.hurts, ...(n.steps ?? []), ...(n.waits ?? []), ...(n.keeps ?? []), ...(n.tried ?? []), n.runs ?? '', ...(n.asked ?? []), ...n.yes, ...n.no].map((x) => JSON.stringify(x))); noKeep(false); watch.keeps(true); }
export const keeps = (): boolean => !rec?.off;

/** Reads every sentence once. false: from now on nothing of him is kept. */
function reads(l: Turn[], at: number): boolean {
  for (const x of l) { if (skip.has(x)) continue; if (x.who === 'he' && x.text.trim()) begin(); if (rec?.off && rec.child && x.who === 'he' && GROWN.test(own(x.text))) takes(x, l); if (!rec || rec.off) continue; const was = rec.turns.get(x); if (!was) { rec.turns.set(x, { t: x.at ?? at, seen: at, text: x.text }); if (x.at) rec.from = Math.min(rec.from, x.at); } else if (was.text !== x.text) { was.text = x.text; was.seen = at; } if (x.who === 'he' && (!was || was.seen === at)) { rec.last = at; if (wantsNothing(x.text)) { nothing(); return false; } if (!rec.old && isChild(x.text)) { nothing(true); return false; } if (isClient(x.text)) rec.client = true; } }
  return true;
}
/** The mind tells one whole sentence, in the second it was said or written. false: nothing of him is kept (he doesn't want it, or it's a child). */
export function tells(who: 'he' | 'you', text: string, at?: number): boolean { if (text.trim()) { fed.push({ who, text, ...(at ? { at: Math.min(now(), now() - (Date.now() - at)) } : {}) }); reads(fed, now()); } return keeps(); }
/** The card as it stands now, whole, each time something new is on it. */
export function tellsCard(c: Card): void { const r = begin(); if (!r.off) r.card = { ...c }; }
/** What he said last couldn't be answered: `no` = Kleegr hasn't got it, `team` = our team knows it. */
export function tellsMiss(k: 'no' | 'team', text = ''): void { const w = text.replace(/\s+/g, ' ').trim(), l = rec && !rec.off ? [...rec.turns].reverse().filter(([t]) => t.who === 'he') : [], x = (w ? l.find(([t]) => t.text === w) : l[0])?.[1]; if (x) x.miss = k; }
let tick = 0;
function looks(there: () => boolean): void {
  const t = talk(), at = now(); if (!there() && !led()) return;
  if (!reads(lead() ? fed /* the mind tells each one itself; what stands in klTalk then are the same ones once more */ : [...(t?.memory.turns ?? []), ...fed], at)) return;
  if (rec && !rec.off) for (const k of t?.memory.notes ?? []) { if (KID.test(k) && !rec.old) { nothing(true); return; } if (KNOWN.test(k)) rec.client = true; }
  const r = rec; if (!r || r.off) return; hears([...r.turns].filter(([x]) => x.who === 'he').map(([, x]) => x.text)); const p = here(), v = useVisitor.getState();
  if (useFrame.getState().signs) r.code = true;
  const c = useClose.getState(); if (done(c.step)) { const phone = c.step === 'home' ? c.home : c.step === 'sent' && c.by === 'text' ? c.to : c.phone, email = c.step === 'sent' && c.by === 'email' ? c.to : c.email; r.gave = { how: c.step === 'booked' || c.step === 'called' ? c.step : 'sent', ...(c.name ? { name: c.name } : {}), ...(phone ? { phone } : {}), ...(email ? { email } : {}) }; } else if (!r.gave.how && typed()) r.gave = { how: 'typed' };
  if (p !== r.page) { r.page = p; const by = at - (t?.times.did ?? -9e9) < 2500 || t?.times.busy || /^(?:builds|demo)$/.test(v.step) ? 'it' : 'he'; if (!r.pages.has(p)) r.pages.set(p, { secs: 0, presses: 0, by }); }
  const his = [...r.turns].reverse().find(([y]) => y.who === 'he')?.[1]; if (his) { if (deeds.last && deeds.last !== r.did) { r.did = deeds.last; his.shown = deeds.last.id; } if (at - his.t < 12_000) his.page = p; }
  if (at - r.last < IDLE || v.step === 'demo' || v.step === 'builds') { const g = r.pages.get(p); if (g) g.secs += 0.5; if (at - r.last >= IDLE && !v.held) r.last = at - IDLE + 1; }
  if (++tick % 30 === 0 && at - saved > 14_000 && real(r)) { saved = at; try { localStorage.setItem(NOW, JSON.stringify(made(r, 'closed'))); } catch { /* full: then only when he goes */ } }
}
const VIEW = '[data-shell],[role=dialog],.q-demo,#kl-ai,[data-idea]';
/** Runs as long as the page is there. `there`: somebody stands in front of it. */
export function starts(there: () => boolean, onEnd: (v: Visit) => void): () => void {
  over = onEnd; try { const l = JSON.parse(localStorage.getItem(NOW) ?? 'null') as Visit | null; forget(); if (l?.v === 1) setTimeout(() => over(l), 0); } catch { /* nothing there */ }
  const down = (e: Event) => { if (!e.isTrusted || (!there() && !led()) || !(e.target instanceof Element) || !e.target.closest(VIEW)) return; const r = begin(); if (r.off) return; r.presses++; r.last = now(); const g = r.pages.get(here()); if (g) g.presses++; }, key = (e: Event) => { if (e.isTrusted && rec) rec.last = now(); }, hide = () => ends('closed');
  const safe = <T extends unknown[]>(f: (...a: T) => void) => (...a: T) => { try { f(...a); } catch (e) { console.warn('learn', e); } }, d = safe(down), k = safe(key), h = safe(hide); addEventListener('pointerdown', d, true); addEventListener('keydown', k, true); addEventListener('pagehide', h);
  const t = setInterval(safe(() => looks(there)), 500);
  const off = useVisitor.subscribe(safe((s) => { const r = rec; if (!r || r.off || (s.step === 'plays' && !led()) || !s.rev) return; r.notes = s.notes; r.step = s.step; const l = s.pieces.filter((p) => p.state === 'stands' && p.way === 'in').map((p) => p.name); if (l.length) r.built = l; if (s.profile) { r.aches = s.profile.hurts.filter((x) => x.sure === 'said' && x.id).map((x) => x.id); r.called = s.profile.kind || r.called; for (const x of s.profile.sees) r.names[x.id] = x.name; } if (s.demo && s.step === 'demo') { r.demo ??= { title: s.demo.title, of: s.demo.scenes.length, seen: new Set(), stopped: 0 }; r.demo.of = s.demo.scenes.length; } }));
  return () => { clearInterval(t); off(); removeEventListener('pointerdown', d, true); removeEventListener('keydown', k, true); removeEventListener('pagehide', h); };
}
/** A scene of his demonstration plays, or it was stopped (the page tells it, agents/visit.ts). */
export const scene = (id: string): void => { if (!rec || rec.off || !id) return; rec.demo?.seen.add(id); const need = useVisitor.getState().plan?.scenes.find((x) => x.id === id)?.need; if (need) rec.saw.add(need); };
export const stopped = (): void => { if (rec?.demo) rec.demo.stopped++; };
