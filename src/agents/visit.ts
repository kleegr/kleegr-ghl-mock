/**
 * THE VISIT ON THE ONE PAGE. He leads: he asks, and Kleegr answers and shows (Chaim, Dec 27, 1:05 PM). And beside that somebody plans a demonstration for just him (1:22 PM, demo/plan.ts): what Kleegr is, short, and then his own.
 * This file runs that plan, scene after scene, on his real Kleegr and on the screens of his people, and lets him break in at any second.
 *   his business is known    the talk goes on (what he does, how many, what bothers him), and meanwhile all of Kleegr goes by on the real pages, part after part (demo/whole.ts, `tours`). Nothing of his own yet: the others are making it
 *   his own is ready         the part that runs ends, and it goes over by itself: his page, his name, his things (Chaim, 3:25 PM: "1, by itself"). Not while he talks or touches something
 *   he asks in between       everything stands still, he gets his answer, and when he's quiet it goes on by itself; when what he said changes the plan, the new plan goes on
 *   he presses               it's his. One press that opened nothing, and it goes on by itself; else only his [Go on]
 *   "enough", "let me try"   it ends at once, and all of it is his (mine)
 *   visit.builds()           begins, or goes on      visit.next()   what the button beside the line does and says right now, for the page
 */
import type { ComponentType } from 'react';
import { start as learner } from './learn';
import { create } from 'zustand';
import { Hand } from '@/assistant/hand';
import { him } from '@/assistant/him';
import type { Talk } from '@/assistant/talk';
import { near } from '@/canvas/near';
import { useCall } from '@/people/call';
import { nav, stay } from '@/canvas/state';
import { director, useDirector } from '@/director/director';
import type { Act } from '@/director/types';
import { useView } from '@/director/view';
import { Alone, useAlone } from '@/frame/alone';
import { useFrame } from '@/frame/parts';
import { leave } from '@/modules/memberships/meet';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { useVisitor, visitor, type Demo, type Hands, type Notes } from './index';
import { HIS, his } from './his';
import { start as builder } from './builder';
import { Screens, start as shower } from './demo';
import { usualPage } from './demo/faces';
import { askOf, codes, forgets, lays, pieceOf, seen, type Shot } from './demo/plan';
import { reads_ as counted, stoodThere } from './demo/vary';
import { again as anew } from './demo/overview';
import { storiesOf } from './demo/stories';
import { life } from './demo/life';
import { newWhole, partOf, shown, wasFirst, wholeOf, type Part } from './demo/whole';
import { goes as lives } from '@/acts/plays/lives';
import { play, show, type Case } from './demo/show';
import { teamLine } from './demo/team';
import { opens, whoIs } from './builder/opens';
import { FIRST, small, stays, useSmall } from './small';
import { brief, long, takes } from './lines';
import { light } from '@/light';

const talk = () => (globalThis as { klTalk?: Talk }).klTalk, now = () => performance.now(), sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** What stands in the one line while something is built or shown. `voice`: it's heard, so only its name stands there. */
export const useVisit = create<{ line: string; /** Which scene of his demonstration plays. */ scene: string; /** In the middle of it he wanted something of his Kleegr ("show me my calendar"): it stands there until he says go on. */ aside: boolean; /** The five minutes are over and the visit finishes nicely (Chaim, Dec 27, 3:01 PM). Once in a visit; true from the moment the end begins by itself. */ five: boolean; /** Which part of all of Kleegr goes by right now, beside the talk. '' = none. */ tour: string; /** "Wow!": the page he loves stays, and not a word is said or written until one of them asks or touches. */ loves: boolean }>()(() => ({ line: '', scene: '', aside: false, five: false, tour: '', loves: false }));
/** What the other lanes hand over: the picture of his demonstration (DATA), what plays when nobody is there (CREATIVE). */
export const parts: { Screens?: ComponentType<{ demo: Demo; scene: string; room: { w: number; h: number; wide: boolean; phone: boolean } }>; plays?: Act; starts: (() => () => void)[] } = { Screens, starts: [builder, shower, learner] };
/** So long nobody touched the empty page: then the demo begins (seconds). */
const WAITS = 3;
/** 1 = as at the show. A test makes it faster. */ export const pace = { k: 1 };

/** It stands still because he talked or pressed. It goes on by itself when he has his answer and is quiet; when his finger opened something it's his, and only his "go on" goes on. */
/** "Wow!", and he calls a friend over: the page he loves stays, he shows it himself. No next scene, no word, no code, until one of them asks or touches (Chaim, 3:09 PM: "1, say nothing"). */ let loves = 0; const loved = (at: number): void => { loves = at; if (useVisit.getState().loves !== !!at) useVisit.setState({ loves: !!at }); };
let held_ = { at: 0, page: '', did: 0 }, finger = -9999, taps = 0;
const goesOn = (): boolean => {
  const v = visitor.get(), t = talk(), x = t?.times; if (!v.held) return false; if (loves) { if ((x?.he ?? 0) > loves + 1500 || finger > loves + 1500) loved(0); else return false; } const paper = !t || !!t.line.paper || !t.line.on, moved = here() !== held_.page, last = Math.max(x?.he ?? 0, x?.you ?? 0, his.last(), finger, held_.at), quiet = now() - last;
  /* something waits for his yes */ if (his.asked()) return false; const ordered = his.ordered(held_.at - 1500) && (finger < held_.at - 400 || taps < 2);
  if (finger > held_.at - 400 && !ordered) return taps < 2 && !moved && !document.querySelector('[role=dialog]') && quiet > 5000 * pace.k;
  if (his.busy() || (!paper && t!.line.level() > 0.04) || him.at.is === 'thinks' || him.at.is === 'hears') return false; /* he asked, and no word came back yet: a page that opened is no answer (PLAYED 46, 48) */ if (x && x.he > held_.at - 1500 && x.you < x.he && now() - x.he < 12_000 * pace.k) return false; /* he asked something: he has his answer, and it waits until he goes on (his word or the button) */ if (wondered()) return false; const said = him.at.line; /* what he ordered stands there: it's his, until he says go on or is quiet for long */ if (ordered) return quiet > (HIS + (paper ? takes(said) : 0)) * pace.k; const asks = !!v.asks || /\?["\u201d]?\s*$/.test(said);
  return quiet > ((paper ? 1500 + takes(said) : 1700) + (asks ? 17_000 : 0) /* a question stays till he answers, about twenty seconds (Dec 27, 5:11 PM) */ + (moved || (x?.did ?? 0) > held_.did ? 3500 : 0)) * pace.k;
};
/** What stopped it was a question of his. */ const QUESTION = /\?\s*$|^\W*(?:(?:ok(?:ay)?|so|and|but|well|wait|hey|one second)[\s,]+)*(?:can|could|does|do (?:i|you|they|we)|how|what|when|where|why|who|which|is|are|will|would|show me|open|let me see)\b/i;
const wondered = (): boolean => { const l = visitor.get().notes.said, w = [...l].reverse().find((x) => x.who === 'he')?.text ?? '', x = talk()?.times; return !!x && x.he > held_.at - 2500 && QUESTION.test(w.trim()); };
class Stopped extends Error { constructor() { super('stopped'); } }
let ctl = new AbortController(), turn = 0, wakes: (() => void) | null = null;
/** Over when it's over, or in the same moment when he talks. */
const or = <T,>(p: Promise<T>, s: AbortSignal): Promise<T> => (s.aborted ? (p.catch(() => undefined), Promise.reject(new Stopped())) : new Promise<T>((ok, no) => { const f = () => no(new Stopped()); s.addEventListener('abort', f, { once: true }); p.then((x) => { s.removeEventListener('abort', f); if (s.aborted) no(new Stopped()); else ok(x); }, (e) => { s.removeEventListener('abort', f); no(e); }); }));
const here = () => nav.path().split('?')[0];
const hands = (signal: AbortSignal, again: boolean): Hands => ({
  signal, again, notes: visitor.get().notes,
  go: (page) => or((async () => { nav.go(page); for (let i = 0; i < 40 && here() !== page.split('?')[0]; i++) await sleep(16); stay.turns?.(); await sleep(140); })(), signal),
  run: (name, args) => or((async () => { const t = talk(); if (!t) return { ok: false, did: '' }; const r = await t.work.run(name, args, signal); his.shows(); return { ok: r.ok, did: r.did || r.say }; })(), signal),
  point: (at) => or(Hand.point(at), signal), wait: (ms) => or(sleep(ms * pace.k), signal),
});
/** Said by the voice in its own words, or read: then shorter, row after row. */
async function tells(line: string, name: string, signal: AbortSignal, reads = brief(line)): Promise<void> {
  const t = talk(), voice = him.talks && !t?.line.paper; useVisit.setState({ line: voice ? name : reads }); if (voice) await or(him.tells(line, { act: 'build' }), signal); else await or(sleep(takes(reads) * pace.k), signal);
}
/** He wants the next one. */ let skips = false;
/** One thing after the other. `f` runs again from its beginning when it was cut in the middle. 'else': what he said meanwhile puts something else first. */
async function through(my: number, name: string, say: string, f: (h: Hands) => Promise<string>, o: { /** His "go on" ends it, it isn't said again. */ once?: boolean; reads?: string; /** Does it still come now? */ still?: () => boolean } = {}): Promise<string | null> {
  for (let again = false; ; again = true) {
    ctl = new AbortController(); const s = ctl.signal, told = tells(say, name, s, o.reads); told.catch(() => undefined);
    try { const did = await or(f(hands(s, again)), s); if (did) { await told; await or(sleep(350 * pace.k), s); } return did; } catch (e) {
      if (my !== turn) return null; if (!(e instanceof Stopped) && !s.aborted) { console.warn('visit', name, e); return ''; }
      if (!skips) { useVisit.setState({ line: '' }); light.by(null); taps = finger > now() - 400 ? 1 : 0; visitor.held(true); held_ = { at: now(), page: here(), did: talk()?.times.did ?? 0 }; await new Promise<void>((r) => { wakes = r; }); if (my !== turn) return null; visitor.held(false); }
      /* a window he opened doesn't stand over what goes on */ for (let i = 0; i < 3 && document.querySelector('[role=dialog]'); i++) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(260); }
      if (skips) { skips = false; return 'skipped'; } if (o.once) return ''; if (o.still && !o.still()) return 'else';
    }
  }
}
/** His five minutes are nearly over: the story that runs gets its end, and then comes the last page. */
/** His visit began: his first word, else his first touch. */ let from = 0, spoke = false; const FIVE = 285_000 /* the end itself takes the rest of the five minutes */, late = () => !!from && !ended() && now() - from > FIVE * pace.k, /** Tomorrow morning and the code: he had them. They never come a second time by themselves. */ ended = () => seen.has('end.code');
const WOW = /\b(?:wow|amazing|unbelievable|incredible|i love (?:it|this|that)|love it|(?:this|that)(?:'?s| is) (?:great|perfect|exactly|crazy good|genius|what i need)|i need (?:this|that)|exactly what i)\b/i;
/** The first scene of the newest plan that he hasn't seen. */
const comes = (only?: (id: string) => boolean): Shot | undefined => {
  const p = visitor.get().plan; if (!p) return undefined; const l = ([...p.overview, ...p.scenes] as Shot[]).filter((x) => !seen.has(x.id) && (!only || only(x.id))), of = (id: string) => id.split('.')[0], now_ = [...seen].at(-1);
  return late() && now_ ? l.find((x) => (of(x.id) === of(now_) && of(now_) !== 'o') || of(x.id) === 'end') : l[0];
};
/** It stopped because he was quiet. */ let quiet = false;
/** Nobody reads a page in three seconds: each one stands at least so long, longer when there's a lot on it. */ const STANDS = 6200;
async function reads(h: Hands, x: Pick<Shot, 'do' | 'say' | 'secs'>, least = STANDS): Promise<string> { const t = now(), did = await x.do(h), rest = Math.max(least, x.secs * 1000) - (now() - t) / pace.k; if (did && rest > 60) await h.wait(rest); return did; }
/** What he sees: his real Kleegr, or the screens of his people when it happens there. */
async function plays(my: number, only?: (id: string) => boolean): Promise<boolean> {
  let piece = '', from_ = now(); quiet = false; for (let x = comes(only); x; x = comes(only)) {
    /* a piece is over, and he said, asked and touched nothing in it: he isn't trying to go on, so nothing goes on (Chaim, 3:04 PM) */ const p = pieceOf(x.id); if (p !== piece) { if (piece && piece !== 'own' && !x.asked && !only && !late() && Math.max(talk()?.times.he ?? 0, finger) < from_ + 300) { quiet = true; break; } piece = p; from_ = now(); counted(p); }
    const its = x.id; if (its === 'end.rests' && late()) says5(); x.sets?.(); useVisit.setState({ scene: its.split('.').pop() ?? '', aside: false }); visitor.step(x.who ? 'demo' : 'builds'); const did = await through(my, x.say, x.say, (h) => reads(h, x!), { reads: x.say, still: () => comes(only)?.id === its }); if (did === null) return false; if (did !== 'else') { seen.add(its); if (did && did !== 'skipped') stoodThere(x.key ?? its); }
  } return my === turn;
}
/** His business in his own words: "I have a construction company with 40 workers" > "A construction company with 40 workers." */
export function mine(n: Notes): string {
  let w = n.does.replace(/, sells .*$/i, '') /* what he sells came as an answer (assistant/notes.ts), he didn't say it in this sentence */.replace(/\u2019/g, "'").replace(/\s+/g, ' ').trim().replace(/^(?:(?:hi|hello|hey|yes|yeah|so|well|ok(?:ay)?|um+|uh+)\b[\s,.!]*)+/i, ''); if (w.length > 78) w = w.slice(0, 78).replace(/[,.;]?\s+\S*$/, '').replace(/[,.;]?\s+(?:and|or|with|but|so|we|i|the|a|in|of|for|to)$/i, '');
  w = w.replace(/^(?:i|we)(?:'m| am| are|'re)?(?: (?:have|own|run|got|do|sell|make|work|work in|in|a part of))+(?= )\s*/i, '').replace(/^(?:i|we)(?:'m| am| are|'re)\s+/i, '').replace(/^(?:i|we)\b/i, 'You').replace(/^it's\s+/i, '').replace(/\b(?:my|our)\b/gi, 'your').replace(/\b(?:we|I)\b/g, 'you').replace(/[\s.!,;]+$/, ''); return w ? `${w[0].toUpperCase()}${w.slice(1)}.` : '';
}
/** Runs right now, by this file. */ let on = false;
/** When it began or went on. His "Yes, build it" and his "go on" are what started it: they don't stop it again. */ let began = -9999; const GRACE = 1200;
/** It's over: his, since then. */ let hisAt = -9999;
const over = (line: string, my: number): void => { on = false; hisAt = now(); told = aches(); usualPage(); if (visitor.get().step === 'demo') nav.go('/'); /* he comes from the screens of his people: his own first page */ visitor.step('his'); void later(); ends(line, my); };
/** What stands in the line when something is through, for a while. */
const ends = (line: string, my: number, ms = 14_000): void => { light.by(null); useVisit.setState({ scene: '', line }); setTimeout(() => { if (my === turn && useVisit.getState().line === line) useVisit.setState({ line: '' }); }, ms); };
/** Pieces that wait: what he said yes to just now. */
const waits = () => visitor.get().pieces.filter((x) => x.state === 'waits');
/** All of his company is in: what the builder thought of and nobody showed him piece by piece stands there now too, without a word. */
async function sets(): Promise<void> {
  const quiet: Hands = { signal: new AbortController().signal, again: true, notes: visitor.get().notes, go: async () => undefined, point: async () => true, wait: async () => undefined, run: async (name, args) => { const t = talk(); if (!t) return { ok: false, did: '' }; const r = await t.work.run(name, args, new AbortController().signal); his.shows(); return { ok: r.ok, did: r.did || r.say }; } };
  for (const p of waits()) { if (p.way === 'out' && p.id !== 'less') continue; if (p.id === 'less') { visitor.state(p.id, 'stands', 'Only what you need is in your menu.'); continue; } if (/^(?:pipeline|object|automation|form):/.test(p.id)) small.shows(p.id.split(':')[1]); else if (!/^(?:inbox|agent|bill|calendar|form|sees|report)$/.test(p.id)) { const did = await p.do(quiet).catch(() => ''); visitor.state(p.id, did ? 'stands' : 'failed', did); if (!did) continue; } (p.menu ?? [p.page]).forEach(small.add); visitor.state(p.id, 'stands', `${p.name} is in.`); }
}
// ── all of Kleegr goes by, while he talks ──
const tour = { on: false, /** It went by, or it was cut off for his own. */ over: false, my: 0, ctl: new AbortController(), page: '', goes: false, at: 0, part: 0, /** He wants his own now. */ want: false, skip: false, /** So many parts stood there to their end. */ parts: 0 };
/** A question to him is open: all of Kleegr stands still until he answers, or until he only wants to look. */ let asked_ = '', askedAt = -9999; const ANSWERS = 15_000, asksHim = (): boolean => { const l = him.at.line, q = visitor.get().asks || (/\?["\u201d]?\s*$/.test(l) ? l : ''); if (q && q !== asked_) { asked_ = q; askedAt = now(); } /* it goes from the line and comes back: it's the same one, and he had his time */ return !!q && (talk()?.times.he ?? 0) < askedAt + 300 && now() - askedAt < ANSWERS * pace.k; };
const speaks = () => /^(?:hears|thinks)$/.test(him.at.is), LEAST = (): number => (aches() ? 3 : 8) /* who told what bothers him waits for that one: three pieces of the whole, and then his (played on Dec 27, 6:33 PM: 40 seconds were too long for him) */, MOST_ = 11, LONG = 82_000;
/** It moves on its own page, and while he speaks it stands still. */
const beside = (signal: AbortSignal): Hands => {
  const h = hands(signal, false); return { ...h, go: async (page) => { tour.goes = true; try { await h.go(page); tour.page = here(); } finally { tour.goes = false; } }, wait: async (ms) => { await h.wait(ms); for (let i = 0; i < 120 && (speaks() || asksHim()); i++) await h.wait(150 / pace.k); } };
};
/** Somebody else opened a page, or his finger did: he looks at that now. */
/** He's on the phone with his own company: everything else stands still, and the pages behind the call belong to the call (people/Follow.tsx). */ let rang = -9999; const /** He asked for a meeting in the middle of it: the last page stands there, and everything waits till he closes it. It went away with the next page (Dec 27). */ signing = (): boolean => useFrame.getState().signs && useVisit.getState().scene !== 'code' /* there it opened it itself */, phones = (): boolean => { const c = useCall.getState().call, y = (!!c && c.guest && c.state !== 'over') || signing(); if (y) rang = now(); return y; };
const away = () => phones() || finger > tour.part || his.asked() || his.ordered(tour.part) || (!tour.goes && !!tour.page && here() !== tour.page) || !!document.querySelector('[role=dialog]');
/** What he asked for stands there, he has his answer, and he's quiet: then it goes on. */
async function rests(my: number, moved: boolean): Promise<void> {
  const from_ = now(), part = tour.part, dialog = () => !!document.querySelector('[role=dialog]'), closes = async () => { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(200); };
  for (;;) {
    if (my !== tour.my || tour.want) return; if (!moved && his.ordered(Math.max(part, tour.at))) moved = true; /* he was quicker than its first page */ if (phones()) { moved = true; await sleep(200); continue; } const t = talk(), x = t?.times, paper = !t || !!t.line.paper || !t.line.on, he = x?.he ?? 0, did = his.ordered(part);
    /* a window that nobody opened himself is gone. What his order opened is his */ if (moved && dialog() && finger < part && !did && he < part && !his.busy()) await closes();
    if (loves && (he > loves + 1500 || finger > loves + 1500)) loved(0);
    /* whatever it is that waits: nobody said or touched anything, so it's nobody's */ if (moved && !loves && !his.asked() && !his.busy() && !speaks() && now() - Math.max(from_, he, finger, his.last()) > (did ? HIS : 0) + 14_000 * pace.k) { if (dialog()) await closes(); return; }
    if (!loves && !speaks() && !his.asked() && !asksHim()) {
      if (moved && tour.skip) { tour.skip = false; if (dialog()) await closes(); return; } /* "go on" */
      const last = now() - (moved ? Math.max(he, x?.you ?? 0, his.last(), finger, rang + 4000 /* what came of his call stands there: he looks at it */) : 0), long = (did ? HIS : 5000) + (paper ? takes(him.at.line) : 0);
      if (!moved ? !dialog() && (!his.busy() || now() - from_ > 12_000 * pace.k) : !his.busy() && !types() && !/^talks$/.test(him.at.is) && !(dialog() && finger > part) && last > long * pace.k) { if (dialog()) await closes(); return; }
    }
    await sleep(120);
  }
}
/** His own is ready: all of Kleegr went by, eight parts of it, calmly, so that he knows what it is as a whole; and enough is known of him (PROFILE's `enough`), or it went by long enough. "Show me mine": at once. */
const ready = (): boolean => { const v = visitor.get(), t = (now() - tour.at) / pace.k, deep = v.profile?.by === 'deep' && v.profile.rev === v.rev; return tour.want || (tour.parts >= LEAST() && (t > (aches() ? 30_000 : LONG) || (!!v.profile?.enough && (deep || t > (aches() ? 15_000 : 34_000))))); };
async function tours(): Promise<void> {
  const my = ++tour.my; Object.assign(tour, { on: true, over: false, want: false, skip: false, parts: 0, at: now(), page: '' }); newWhole(); small.only([]); let last: Part | undefined; await sleep(120); /* his trade's things are laid out */ if (my !== tour.my) return;
  for (;;) {
    const moved = !!last && away(); if (moved) { useVisit.setState({ line: '' }); light.by(null); } await rests(my, moved); if (my !== tour.my) return; if (moved) { tour.part = now(); tour.page = here(); }
    if (moved) for (const y of wholeOf(visitor.get().notes)) if (y.page.split('?')[0] === here() && here() !== '/') shown.add(y.id); /* that he saw already */
    if (ready()) { for (let i = 0; i < 100 && !tour.want && (speaks() || types()); i++) await sleep(120); if (my !== tour.my) return; /* he ordered something in that moment */ if (!tour.want && away()) { last ??= wholeOf(visitor.get().notes)[0]; continue; } break; }
    const x = shown.size < MOST_ ? wholeOf(visitor.get().notes).find((y) => !shown.has(y.id)) : undefined; if (!x) break; if (!shown.size) wasFirst(x.id);
    tour.ctl = new AbortController(); const s = tour.ctl.signal; tour.part = now(); tour.page = ''; useVisit.setState({ line: x.say, tour: x.id }); says_(x.say); let did = '', cut = false; try { did = await or(reads(beside(s), x, 6000), s); } catch (e) { cut = e instanceof Stopped || s.aborted; if (!cut) console.warn('visit', x.id, e); } if (my !== tour.my) return;
    if (did) { stoodThere(x.key ?? x.id); tour.parts++; } if (!cut || tour.skip || now() - tour.part > 3500 * pace.k) shown.add(x.id); tour.skip = false; last = x;
  }
  tour.on = false; tour.over = true; useVisit.setState({ tour: '', line: '' }); if (visitor.get().step === 'talks') void visit.builds();
}
/** Nobody has said anything for a moment, and no question to him is open: then the voice says the part in its own words. Else it's only read. */
const says_ = (w: string): void => { const t = talk(), x = t?.times; if (!him.talks || !t || t.line.paper || speaks() || him.at.is === 'talks' || visitor.get().asks || now() - Math.max(x?.he ?? 0, x?.you ?? 0) < 2600) return; void him.tells(w, { act: 'build' }).catch(() => undefined); };
/** It's over, wherever it stands. */ const leaves = (): void => { if (!tour.on && !tour.over) return; tour.my++; tour.on = false; tour.over = true; tour.ctl.abort(); leave(); if (useVisit.getState().tour) useVisit.setState({ tour: '' }); };

/** So many headaches he had told when it began or ended last: one more, and it begins again with that one. */ let told = 0, soon: ReturnType<typeof setTimeout> | undefined;
const aches = () => storiesOf(visitor.get().notes).length;
const fixes = (): void => { const v = visitor.get(); if (soon || on || tour.on || aches() <= told || (v.step !== 'talks' && v.step !== 'his') || useFrame.getState().signs) return; soon = setTimeout(() => { soon = undefined; const w = visitor.get(); if (on || tour.on || aches() <= told || (w.step !== 'talks' && w.step !== 'his')) return; visitor.asks(''); void visit.builds(); }, 700 * pace.k); };
/** He told his business and says nothing more: then it begins by itself. As long as a question to him is open it waits longer. */
const begins_ = (): void => { const v = visitor.get(), t = talk(), x = t?.times; if (on || tour.on || v.step !== 'talks' || !whoIs(v.notes) || useFrame.getState().signs || phones() || his.busy() || him.at.is === 'thinks' || him.at.is === 'hears' || him.at.is === 'talks' || his.asked()) return; const paper = !t || !!t.line.paper || !t.line.on, asks = !!v.asks || /\?["\u201d]?\s*$/.test(him.at.line), quiet = now() - Math.max(x?.he ?? 0, x?.you ?? 0, x?.did ?? 0, finger, since, rang + 4000); if (types()) return; /* he told what bothers him: nobody asks on, it's shown */ if (quiet > (his.ordered(Math.max(since, (x?.he ?? 0) - 1500)) ? HIS : aches() ? 1600 : (asks ? 9000 : 4000) + (paper ? takes(him.at.line) : 0)) * pace.k) void visit.builds(); };
/** "What else can it do?", "ok, show me something else": he wants the next piece, in whatever words. */ const ELSE = /\b(?:what else|anything else|something else|another one|(?:show|give|tell) me (?:some ?)?more|more (?:please|of (?:this|that|it))|go on|keep going|continue|what'?s next|next one|and (?:now|then) what|what (?:more )?can (?:it|you|this|kleegr) (?:also |still )?do|the rest)\b/i;
/** He's through, or he wants none of it. */ const THROUGH = /\b(?:no|not|don'?t|stop|enough|bye|later|that'?s (?:it|all)|leave (?:it|me)|have to go|gotta go|got to go|thanks?|thank you)\b/i;
const short = (w: string, n: number): boolean => w.trim().split(/\s+/).length <= n;
/** One piece is over and the next ones are ready. He says something: he gets his answer, reads it, and the next page of his business comes by itself, one at a time. He says nothing: nothing comes (Chaim, 3:04 PM). His own finger is on it: only his "go on" or the button. */
const more_ = (): void => {
  const v = visitor.get(), t = talk(), x = t?.times; if (on || tour.on || loves || v.step !== 'his' || !x || x.he < hisAt + 300 || finger > x.he || !comes() || useFrame.getState().signs || his.asked() || his.busy() || types() || /^(?:thinks|hears|talks)$/.test(him.at.is) || document.querySelector('[role=dialog]')) return;
  if (phones() || now() - rang < 8000) return; if (x.you < x.he && now() - x.he < 12_000 * pace.k) return; /* no answer yet */
  const w = ([...v.notes.said].reverse().find((y) => y.who === 'he')?.text ?? '').replace(/[\u2018\u2019]/g, "'").trim(), paper = !!t!.line.paper || !t!.line.on, line = him.at.line; if (THROUGH.test(w) && !ELSE.test(w)) return;
  const waits_ = his.ordered(x.he - 1500) ? HIS : QUESTION.test(w) ? 14_000 : 6000, open_ = !!v.asks || /\?["\u201d]?\s*$/.test(line);
  if (now() - Math.max(x.he, x.you, his.last()) > (waits_ + (paper ? takes(line) : 0) + (open_ ? 6000 : 0)) * pace.k) void visit.builds();
};
/** Two friends at one screen: what each of them has seen. */ const eyes = new Map<string, string[]>();
/** His friend's business stands there now ("no, do his, he has car leasing"), or he turned out to be somebody else: that one gets his own demonstration, from the beginning. "Back to me": it goes on where he was. */
const turnsTo = (was: string, is: string): void => {
  if (!was || !is || was === is || visitor.get().notes.trade !== is) return; const step = visitor.get().step; if (step !== 'his' && step !== 'builds' && step !== 'demo') return;
  eyes.set(was, [...seen]); const back = eyes.get(is); turn++; on = false; ctl.abort(); Hand.halt(); const f = wakes; wakes = null; f?.(); light.by(null); forgets(); back?.forEach((id) => seen.add(id)); told = 0; hisAt = since = now(); if (!back) from = now(); useVisit.setState({ line: '', scene: '', aside: false, five: false }); lays(); visitor.step('talks');
};
/**
 * FIVE MINUTES, AND IT FINISHES NICELY (Chaim: "2, finish nicely"). Once, and never in the middle of his question: he has his answer, he read it, nobody types, presses or phones. When his demonstration runs, its story ends first.
 * The page says it with useVisit's `five`, and with the event 'kl-five' on the window. The one line is said by the voice, or read. He asks on: he gets his answers, and it doesn't come again.
 */
const FINE = 'You saw the most important things. In a free demo our team shows you the rest, with your own business.';
const five_ = (): void => {
  if (!late() || useVisit.getState().five || loves) return; const v = visitor.get(), t = talk(), x = t?.times; if (useFrame.getState().signs) return; /* he's at the last page already */ const paper = !t || !!t.line.paper || !t.line.on, call = useCall.getState().call;
  if (types() || his.busy() || /^(?:thinks|hears|talks)$/.test(him.at.is) || (!paper && t!.line.level() > 0.04) || (call && call.state !== 'over' && call.guest) || document.querySelector('[role=dialog]') || his.asked()) return; const touched = now() - finger, quiet = now() - Math.max(x?.he ?? 0, x?.you ?? 0, x?.did ?? 0);
  if (x && x.he > 0 && x.you < x.he && now() - x.he < 12_000 * pace.k) return; /* he's quiet for a while already: he isn't trying to go on */ if (Math.min(touched, now() - (x?.he ?? 0)) > 60_000 * pace.k) return; if (touched < 6000 * pace.k || quiet < ((paper ? takes(him.at.line) : 0) + 2500) * pace.k) return;
  if (on) { if (v.held) visit.goes(); return; } /* it runs: its story ends, then the end comes by itself (`comes`) */ if (v.step !== 'his' && v.step !== 'talks') return; void visit.fine();
};
const says5 = (): void => { if (useVisit.getState().five) return; useVisit.setState({ five: true }); if (typeof window !== 'undefined') window.dispatchEvent(new Event('kl-five')); };
/** He's writing something right now. */
const types = (): boolean => { const e = document.activeElement; return (e instanceof HTMLInputElement || e instanceof HTMLTextAreaElement) && !!e.value.trim(); };
/** His business is known since then. */ let since = -9999;
/** "Enough", "let me try it myself": it's his. "Next", "skip that": the next scene. Written and spoken end up in the notes (visitor.said). */
const ENOUGH = /^\W*(?:(?:ok(?:ay)?|no|please|thanks?|thank you|wow|nice|good|great|so|now|alright|that'?s|enough|stop|i (?:got|get) it)[, .!]+)*(?:(?:that'?s )?enough|stop(?: it| this| that| the (?:demo|show))?|(?:can i|let me|i want to|i'?d like to|i wanna|may i) (?:try|play|touch|do|see|look)(?: (?:with )?(?:it|this|that|around|around myself|myself|for myself|by myself|on my own|alone))*|(?:it'?s )?my turn|i got it|i get it|i(?:'ve| have) seen enough|i saw enough)(?: (?:now|please|thanks|thank you|already|myself))*\W*$/i, NEXT = /^\W*(?:(?:ok(?:ay)?|yes|yeah|please|good|nice|i know(?: that)?)[, .!]+)*(?:next(?: (?:one|thing))?|skip(?: (?:it|this|that|ahead))?|faster|move on|something else)(?: please)?\W*$/i;
/** "Show me mine". */ const MINE = /\b(?:show|see|do|build|make|give|go to|start)\b.{0,24}\b(?:mine|my (?:own|business|company|store|demo|one))\b|\bhow (?:would|will|does) (?:it|this) look (?:for|with) (?:me|us|mine|my)\b/i;
/** "Go on", "show me more", "what else": the next piece. */ const GOES = /^\W*(?:(?:ok(?:ay)?|yes|yeah|sure|please|good|nice|great|cool|wow|so|and)[, .!]+)*(?:go on|go ahead|continue|keep going|(?:show me )?(?:some )?more|show me(?: the rest| everything| all)?|what else(?: (?:can (?:it|you) do|do you have|is there))?|next(?: one)?|and then|yes|sure)(?: please)?\W*$/i;
const steers = (w_: string): void => { const w = w_.replace(/[\u2018\u2019]/g, "'"); /* his yes to "Send it?" is no "go on" */ if (his.answers(w)) return; if (tour.on) { if (MINE.test(w)) tour.want = true, tour.ctl.abort(); else if (NEXT.test(w) || (GOES.test(w) && tour.ctl.signal.aborted)) { tour.skip = true; tour.ctl.abort(); } else if (WOW.test(w)) { loved(now()); tour.ctl.abort(); } } if (!on) { /* he won't wait for it to begin */ if (ENOUGH.test(w) && visitor.get().step === 'talks' && whoIs(visitor.get().notes)) { clearTimeout(soon); soon = undefined; const my = ++turn; void sets().then(() => { if (my === turn) visitor.whole(); }); leaves(); over('It\u2019s yours. Touch anything.', my); } else if (visitor.get().step === 'his' && ((GOES.test(w) && comes()) || visit.wants(w))) void visit.builds(); return; } if (ENOUGH.test(w)) visit.mine(); else if (NEXT.test(w)) visit.skips(); else if (WOW.test(w)) { loved(now()); visit.holds(); } else if (visitor.get().held && GOES.test(w)) setTimeout(() => visit.goes(), 200); else if (visit.wants(w)) /* "ok what else can it do", in the middle of one: the next one */ setTimeout(() => visit.skips(), 200); };
export const visit = {
  /** His own demonstration as it would come for this sentence, and one scene of it alone, to look at it (scripts only). */ plays_(does: string, size: Notes['size'] = {}, more: string[] = []): string[] { alone = true; on = true; turn++; leaves(); visitor.fresh(); forgets(); anew(); visitor.note({ does, size }); [does, ...more].forEach((w) => visitor.said('he', w)); opens(visitor.get().notes); lays(); const p = visitor.get().plan!; return ([...p.overview, ...p.scenes] as Shot[]).map((x) => `${x.id} ${x.as ?? x.page}`); },
  async shot(i: number): Promise<string> { const p = visitor.get().plan!, x = ([...p.overview, ...p.scenes] as Shot[])[i]; if (!x) return 'none'; x.sets?.(); visitor.step(x.who ? 'demo' : 'builds'); useVisit.setState({ line: x.say, scene: x.id.split('.').pop() ?? '' }); return `${x.id}: ${await x.do(hands(new AbortController().signal, false))}`; },
  /** One part of all of Kleegr alone, to look at it (scripts only). */ async part(id: string): Promise<string> { leaves(); const x = wholeOf(visitor.get().notes).concat(partOf(id, visitor.get().notes) ?? []).find((y) => y.id === `all.${id}`); if (!x) return 'none'; useVisit.setState({ line: x.say }); return x.do(hands(new AbortController().signal, false)); },
  /** "What else can it do?": he asks for the next page of his own, and there is one. */ wants: (w: string): boolean => { const x = w.replace(/[\u2018\u2019]/g, "'"); return ELSE.test(x) && short(x, 9) && !/\b(?:no|not|don'?t|stop|enough)\b/i.test(x) && !tour.on && /^(?:his|builds|demo)$/.test(visitor.get().step) && !!comes(); },
  /** Why it waits right now (scripts only). */ why_: (): string => JSON.stringify({ on: tour.on, parts: tour.parts, goes: tour.goes, page: tour.page, here: here(), phones: phones(), asked: his.asked(), busy: his.busy(), ordered: his.ordered(tour.part), finger: Math.round((now() - finger) / 100) / 10, part: Math.round((now() - tour.part) / 100) / 10, asks: asksHim(), speaks: speaks(), types: types(), dialog: !!document.querySelector('[role=dialog]'), loves: !!loves, him: him.at.is }),
  /** All of Kleegr goes by right now. */ goesBy: (): boolean => tour.on && !tour.want,
  /** It begins, or it goes on. `only`: these pieces, he said yes to one more thing. */
  async builds(only?: string[]): Promise<void> {
    if (on) { visit.goes(); return; } leaves(); on = true; clearTimeout(soon); soon = undefined; began = performance.now(); const my = ++turn; told = aches(); if (!only) { lays(); if (!comes()) only = waits().map((x) => x.id); }
    if (only) { visitor.step('builds'); for (;;) { const p = waits().find((x) => only.includes(x.id)); if (!p) break; visitor.state(p.id, 'builds'); if (p.way === 'in') (p.menu ?? [p.page]).forEach(small.add); const did = await through(my, p.name, p.say, (h) => p.do(h), { reads: p.reads }); if (did === null) return; if (p.way === 'out') (p.menu ?? [p.page]).forEach(small.out); visitor.state(p.id, did ? 'stands' : 'failed', did); } if (my !== turn) return; over('Done. What else do you want to know?', my); return; }
     if (!(await plays(my))) return; if (quiet) { over('', my); return; } await sets(); if (my !== turn) return; visitor.whole(); over(useFrame.getState().signs ? '' : 'It\u2019s all yours. Touch it, or ask me anything.', my);
  },
  /** The five minutes are over: the one line, tomorrow morning, and the code. */
  async fine(): Promise<void> {
    if (on || ended()) return; leaves(); on = true; clearTimeout(soon); soon = undefined; began = performance.now(); const my = ++turn; says5(); if (!whoIs(visitor.get().notes)) { on = false; seen.add('end.code'); void him.tells(FINE, { act: 'build' }).catch(() => undefined); codes.opens(); return; }
    lays(); visitor.step('builds'); if ((await through(my, FINE, FINE, async (h) => { await h.wait(300); return 'said'; }, { reads: FINE })) === null) return; if (!(await plays(my, (id) => id.startsWith('end.')))) return; await sets(); if (my !== turn) return; visitor.whole(); over('', my);
  },
  /** The rest of it, when he had enough before. */
  async shows(): Promise<void> { await visit.builds(); },
  /** He had enough of watching: at once it's his, with all of his company in it. */
  mine(): void { if (!on) return; const my = ++turn; ctl.abort(); const f = wakes; wakes = null; f?.(); Hand.halt(); useVisit.setState({ aside: false }); void sets().then(() => { if (my === turn) visitor.whole(); }); over('It\u2019s yours. Touch anything.', my); },
  /** The next scene, please. */
  skips(): void { if (!on) return; skips = true; began = performance.now(); if (visitor.get().held) visit.goes(); else ctl.abort(); },
  /** The one thing he may want next, beside the line. */
  next(v: Pick<ReturnType<typeof visitor.get>, 'step' | 'whole' | 'pieces' | 'demo'>, _seen: boolean): { name: string; does(): void } | null {
    if (v.step === 'talks') return { name: tour.on ? 'Show me mine' : 'Show me', does: () => { if (tour.on) { tour.want = true; tour.ctl.abort(); } else void visit.builds(); } }; return v.step === 'his' && comes() ? { name: askOf(comes(), visitor.get().notes), does: () => void visit.builds() } : null;
  },
  /** He talks, or he presses: it stands still. */
  holds(): void { const s = visitor.get().step; if ((s === 'builds' || s === 'demo') && !ctl.signal.aborted) { ctl.abort(); Hand.halt(); const t = talk(); if (him.talks && t && !t.line.paper && performance.now() - t.times.he > 600) t.breaks(); /* he talks: then the voice stops by itself */ } },
  goes(): void { began = performance.now(); const f = wakes; wakes = null; f?.(); },
  /** "Show me my team", "What does my secretary see?": they stand there again, as he left them, until he goes on. False: there's nothing to show. */
  async team(who: string): Promise<boolean> {
    const s = visitor.get(), d = s.demo; if (!d || !parts.Screens || !whoIs(s.notes) || s.step === 'builds') return false; if (s.step === 'demo') { useVisit.setState({ aside: false }); glass(); visit.holds(); if (who) show.look(who); return true; }
    leaves(); ctl.abort(); visit.goes(); on = true; began = performance.now(); const my = ++turn, last = d.scenes.at(-1)!; visitor.step('demo'); useVisit.setState({ scene: last.id, aside: false }); const its = (d as { its?: Case }).its; if (its) play.begin(its); if (who) show.look(who);
    void (async () => { if ((await through(my, d.title, teamLine(), (h) => last.do(h), { once: true })) === null || my !== turn) return; on = false; visitor.step('his'); void later(); ends('It\u2019s all yours. Ask me anything.', my, 9000); })(); return true;
  },
  /** Somebody new, or he wants none of it. */
  ends(): void { mine_ = ''; leaves(); tour.over = false; newWhole(); turn++; on = false; clearTimeout(soon); soon = undefined; told = 0; ctl.abort(); visit.goes(); light.by(null); forgets(); anew(); life.fresh(); skips = spoke = false; eyes.clear(); hisAt = -9999; loved(0); his.fresh(); from = 0; since = -9999; useVisit.setState({ line: '', scene: '', aside: false, five: false, tour: '' }); },
};

/** Kleegr stands there, always. Only while he signs up, or in his own demonstration, something else stands in its place. */
const glass = () => { const v = useFrame.getState().signs || (visitor.get().step === 'demo' && parts.Screens && !useVisit.getState().aside) ? 'own' : 'kleegr'; if (useView.getState().v !== v) useView.setState({ v }); document.documentElement?.classList?.toggle('kl-in', v === 'own'); };
/** His business is known: only what he needs stays. */
/** Somebody looks at single scenes with a script: nothing goes on by itself. */ let alone = false; /** What stood there about him last. */ let mine_ = '';
function known(n: Notes): void {
  if (alone) return;
  if (!whoIs(n)) return; opens(n); /* his trade as big as he said (builder/opens.ts) */ const s = visitor.get().step; if (s === 'plays' || s === 'asks') { since = now(); visitor.step('talks'); if (!tour.on && !useSmall.getState().lines) void tours(); }
  /* nobody hears it: then it stands there, in his words */ if (visitor.get().step === 'talks' && (!him.talks || !!talk()?.line.paper || !talk()?.line.on)) { const w = mine(n); if (w !== mine_) useVisit.setState({ line: (mine_ = w) }); /* the same line again stood over "9 of us, and how much can one guy load in a day" (Dec 27, 6:20 PM) */ /* that it might look complicated, and what's missing: the talk says it (him.ts) */ }
}
/** "Yes" to one more thing when his stands already: it's built at once. */
async function later(): Promise<void> { for (let i = 0; i < 40 && visitor.get().step === 'his'; i++) { const { whole, notes } = visitor.get(), l = waits().filter((x) => (whole && x.id !== 'less') || notes.yes.includes(x.id) || x.id.startsWith('out:')); if (l.length) { void visit.builds(l.map((x) => x.id)); return; } await sleep(100); } }

export function runs(): () => void {
  codes.opens = () => him.demo(); Object.assign(lives, { tick: life.tick, stops: life.stops }); glass(); Alone.shows = () => (on && !visitor.get().held) || tour.on; /* it's being built, or his demonstration plays: he looks */ stays.is = () => !!whoIs(visitor.get().notes); if (parts.plays) director.add(parts.plays); director.follows = false; director.use({
    async go(page) { if (nav.path() === page) return; nav.go(page); for (let i = 0; i < 40 && here() !== page.split('?')[0]; i++) await sleep(16); stay.turns?.(); await sleep(140); }, point: async () => true, press: async () => true, type: async () => true, run: async () => ({ ok: false, did: '' }), say: async () => undefined, still: () => undefined, voice: () => false, trade: () => '', store: () => useStore.getState(), become: async () => undefined, view: async () => undefined, speed: () => undefined,
  });
  let t: ReturnType<typeof setTimeout> | undefined; const act = parts.plays?.id, begins = () => { clearTimeout(t); if (act) t = setTimeout(() => { if (useAlone.getState().mode === 'empty' && useDirector.getState().state === 'off') void director.play(act); }, WAITS * 1000); }, ends = () => { clearTimeout(t); director.leave(); };
  const mode = (m: string) => { if (m === 'empty') { visit.ends(); visitor.fresh(); small.gone(); director.fresh(); near.rest(); begins(); } else { ends(); if (!from) from = now(); if (visitor.get().step === 'plays') visitor.step('asks'); } };
  let heard = talk()?.times.he ?? 0, did = talk()?.times.did ?? 0, page = here(), kit = useStore.getState().plan.kit; const listens = setInterval(() => { const x = talk()?.times.he ?? 0; if (x > heard) { heard = x; if (x > began + GRACE) visit.holds(); } if (phones()) { if (!visitor.get().held) visit.holds(); } else if (now() - rang > 4000 && goesOn()) visit.goes(); if (tour.on && !tour.ctl.signal.aborted && now() - tour.part > 200 && away()) tour.ctl.abort(); asksHim(); begins_(); more_(); five_();
    /* he asked for something of his Kleegr in the middle of his demonstration: it's shown, and not only said */ const v = visitor.get(), d = talk()?.times.did ?? 0; if (v.step !== 'demo' || !v.held) { did = d; page = here(); if (useVisit.getState().aside && !(v.step === 'demo' && v.held)) { useVisit.setState({ aside: false }); glass(); } } else if (!useVisit.getState().aside && (d > did || here() !== page)) { useVisit.setState({ aside: true }); glass(); } }, 120);
  const down = (e: Event) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('[data-shell],[role=dialog],.q-demo')) { finger = now(); taps++; visit.holds(); } }; document.addEventListener('pointerdown', down, true);
  const offs = [
    useFrame.subscribe((s, o) => { if (s.signs !== o.signs) glass(); if (s.signs && !o.signs && signing()) { if (tour.on) tour.ctl.abort(); else visit.holds(); } }), useAlone.subscribe((s, o) => { if (s.mode !== o.mode || (s.mode === 'empty' && (visitor.get().rev || visitor.get().notes.said.length)) /* it was empty and somebody only talked or wrote: made empty once more, nothing of him may stay (PLAYED.md 87) */) mode(s.mode); }), /* somebody comes close: versions/quiet/hello.ts, it's his visit then */ him.on((a) => { if (a.is !== 'rest' && useDirector.getState().act) ends(); }),
    /* the notes are through with him first (profile/two.ts) */ useVisitor.subscribe((s, o) => { if (s.notes.trade !== o.notes.trade && o.notes.trade && s.notes.trade) { const a = o.notes.trade, b = s.notes.trade; setTimeout(() => turnsTo(a, b), 250); } }),
    useVisitor.subscribe((s, o) => { if (s.step !== o.step) glass(); if (s.rev !== o.rev) { if (s.rev) known(s.notes); else small.gone(); } /* the voice says it by the notes: build it, go on */ if (s.step === 'builds' && o.step !== 'builds' && !on) void visit.builds(); if (o.held && !s.held) visit.goes(); if (s.rev !== o.rev || s.step !== o.step || s.asks !== o.asks) fixes(); if (s.notes.said !== o.notes.said) { const w = s.notes.said.at(-1); if (w?.who === 'he') { if (!spoke) { spoke = true; from = now(); } steers(w.text); } } if (s.step === 'his' && s.rev !== o.rev && (s.notes.yes.length > o.notes.yes.length || s.notes.no.length > o.notes.no.length)) void later(); }),
    // his Kleegr became his own by another way (the voice's own command): the notes say it too
    useStore.subscribe((s) => { if (s.plan.kit === kit) return; kit = s.plan.kit; his.fits(); const x = nowIndustry(); if (x && visitor.get().notes.trade !== x.key && !useDirector.getState().act /* the demo for nobody may be any business */) setTimeout(() => { const n = visitor.get().notes; if (n.trade !== x.key) visitor.note({ trade: x.key, does: n.does || x.label }); }, 1200) /* his own words come first (assistant/notes.ts) */; }),
    ...parts.starts.map((f) => f()),
  ];
  // a thing on the page is marked only while the AI does something there, never because of his own finger
  near.may = () => { const x = talk()?.times, v = visitor.get(); if (on && useVisit.getState().scene && !v.held) return false; /* the scenes light up what they mean themselves (demo/stage.ts) */ return v.step === 'builds' || (!!x && (x.busy || now() - x.did < 3500)); };
  if (useAlone.getState().mode === 'empty') mode('empty');
  return () => { offs.forEach((f) => f()); clearInterval(listens); document.removeEventListener('pointerdown', down, true); visit.ends(); ends(); near.may = () => true; document.documentElement.classList?.remove('kl-in'); };
}
if (typeof window !== 'undefined') Object.assign(window, { klVisit1: visit, klPace1: pace });
