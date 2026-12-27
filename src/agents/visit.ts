/**
 * THE VISIT ON THE ONE PAGE. Chaim, Dec 27, 1:05 PM: "The users should be able to interview Kleegr, rather than the opposite way around ... if that is needed, understand the user's headache. If we need to build something ... we should ask."
 * So he leads. Only one thing begins by itself, and it's his own word that begins it: the headache he names gets fixed at once ("yes, number 3": the headache first, then it opens up). Nobody there: the demo plays (src/acts/plays); somebody touches or talks, it's over in the same moment and Kleegr is his to ask and to press. Nothing else in here begins by itself, not one of the parts leads to the next:
 *   his business is known    the big Kleegr goes away, a small clean one stays (small.ts)
 *   he names a headache      what ends it gets built in the same moment, all the way, and it says that this was one piece (fixes)
 *   visit.builds()           he wants the rest, or all of it: his whole company opens up around it
 *   visit.shows()            his own demonstration, through the screens of his team. Only when he wants to see it
 *   visit.next()             what the button beside the line does and says right now, for the page
 *   visit.goes(), holds()    go on, stand still: at his first word or press everything stands still, and only his "go on" goes on
 */
import type { ComponentType } from 'react';
import { create } from 'zustand';
import { Hand } from '@/assistant/hand';
import { him } from '@/assistant/him';
import type { Talk } from '@/assistant/talk';
import { near } from '@/canvas/near';
import { nav, stay } from '@/canvas/state';
import { director, useDirector } from '@/director/director';
import type { Act } from '@/director/types';
import { useView } from '@/director/view';
import { Alone, useAlone } from '@/frame/alone';
import { useFrame } from '@/frame/parts';
import { see } from '@/see';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { useVisitor, visitor, type Demo, type Hands, type Notes } from './index';
import { start as builder } from './builder';
import { Screens, start as shower } from './demo';
import { play, show, type Case } from './demo/show';
import { teamLine } from './demo/team';
import { opens, whoIs } from './builder/opens';
import { FIRST, small, stays, useSmall } from './small';
import { brief, long, takes } from './lines';
import { light } from '@/light';

const talk = () => (globalThis as { klTalk?: Talk }).klTalk, now = () => performance.now(), sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
/** What stands in the one line while something is built or shown. `voice`: it's heard, so only its name stands there. */
export const useVisit = create<{ line: string; /** Which scene of his demonstration plays. */ scene: string; /** In the middle of it he wanted something of his Kleegr ("show me my calendar"): it stands there until he says go on. */ aside: boolean }>()(() => ({ line: '', scene: '', aside: false }));
/** What the other lanes hand over: the picture of his demonstration (DATA), what plays when nobody is there (CREATIVE). */
export const parts: { Screens?: ComponentType<{ demo: Demo; scene: string; room: { w: number; h: number; wide: boolean; phone: boolean } }>; plays?: Act; starts: (() => () => void)[] } = { Screens, starts: [builder, shower] };
/** So long nobody touched the empty page: then the demo begins (seconds). */
const WAITS = 3;
/** 1 = as at the show. A test makes it faster. */ export const pace = { k: 1 };

/** He talked into the building, and nothing on the page moved for it (a question, one more thing about him): it goes on by itself when he has his answer (Chaim, Dec 27: "I obviously want him to talk while he's building"). His finger, or a page he asked for: only his "go on". */
let held_ = { at: 0, page: '', did: 0 }, finger = -9999;
const goesOn = (): boolean => { const v = visitor.get(), t = talk(), x = t?.times; if (!v.held || v.step !== 'builds' || !t || !x || finger > held_.at - 400 || here() !== held_.page || x.did > held_.did || x.busy || (v.asks && now() - held_.at < 9000 * pace.k)) return false; const paper = !!t.line.paper || !t.line.on, last = Math.max(x.he, x.you, held_.at); return now() - last > (paper ? 4600 : 1700) * pace.k && (paper || t.line.level() < 0.04); };
class Stopped extends Error { constructor() { super('stopped'); } }
let ctl = new AbortController(), turn = 0, wakes: (() => void) | null = null;
/** Over when it's over, or in the same moment when he talks. */
const or = <T,>(p: Promise<T>, s: AbortSignal): Promise<T> => (s.aborted ? (p.catch(() => undefined), Promise.reject(new Stopped())) : new Promise<T>((ok, no) => { const f = () => no(new Stopped()); s.addEventListener('abort', f, { once: true }); p.then((x) => { s.removeEventListener('abort', f); if (s.aborted) no(new Stopped()); else ok(x); }, (e) => { s.removeEventListener('abort', f); no(e); }); }));
const here = () => nav.path().split('?')[0];
const hands = (signal: AbortSignal, again: boolean): Hands => ({
  signal, again, notes: visitor.get().notes,
  go: (page) => or((async () => { nav.go(page); for (let i = 0; i < 40 && here() !== page.split('?')[0]; i++) await sleep(16); stay.turns?.(); await sleep(140); })(), signal),
  run: (name, args) => or((async () => { const t = talk(); if (!t) return { ok: false, did: '' }; const r = await t.work.run(name, args, signal); return { ok: r.ok, did: r.did || r.say }; })(), signal),
  point: (at) => or(Hand.point(at), signal), wait: (ms) => or(sleep(ms * pace.k), signal),
});
/** Said by the voice in its own words, or read: then shorter, row after row. */
async function tells(line: string, name: string, signal: AbortSignal, reads = brief(line)): Promise<void> {
  const t = talk(), voice = him.talks && !t?.line.paper; useVisit.setState({ line: voice ? name : reads }); if (voice) await or(him.tells(line, { act: 'build' }), signal); else await or(sleep(takes(reads) * pace.k), signal);
}
/** One thing after the other. `f` runs again from its beginning when it was cut in the middle. */
async function through(my: number, name: string, say: string, f: (h: Hands) => Promise<string>, o: { /** His "go on" ends it, it isn't said again. */ once?: boolean; reads?: string } = {}): Promise<string | null> {
  for (let again = false; ; again = true) {
    ctl = new AbortController(); const s = ctl.signal, told = tells(say, name, s, o.reads); told.catch(() => undefined);
    try { const did = await or(f(hands(s, again)), s); await told; await or(sleep(350 * pace.k), s); return did; } catch (e) {
      if (my !== turn) return null; if (!(e instanceof Stopped) && !s.aborted) { console.warn('visit', name, e); return ''; }
      useVisit.setState({ line: '' }); light.by(null); visitor.held(true); held_ = { at: now(), page: here(), did: talk()?.times.did ?? 0 }; await new Promise<void>((r) => { wakes = r; }); if (my !== turn) return null; visitor.held(false); if (o.once) return ''; /* a window he opened doesn't stand over what goes on */ for (let i = 0; i < 3 && document.querySelector('[role=dialog]'); i++) { document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); await sleep(260); }
    }
  }
}
async function plays(demo: Demo, my: number): Promise<void> {
  visitor.step('demo'); for (const x of demo.scenes) { useVisit.setState({ scene: x.id }); if ((await through(my, demo.title, x.say, (h) => x.do(h), { once: x.id === 'yours' })) === null) return; } if (my !== turn) return;
}
/** His business in his own words: "I have a construction company with 40 workers" > "A construction company with 40 workers." */
export function mine(n: Notes): string {
  let w = n.does.replace(/, sells .*$/i, '') /* what he sells came as an answer (assistant/notes.ts), he didn't say it in this sentence */.replace(/\u2019/g, "'").replace(/\s+/g, ' ').trim().replace(/^(?:(?:hi|hello|hey|yes|yeah|so|well|ok(?:ay)?|um+|uh+)\b[\s,.!]*)+/i, ''); if (w.length > 78) w = w.slice(0, 78).replace(/[,.;]?\s+\S*$/, '').replace(/[,.;]?\s+(?:and|or|with|but|so|we|i|the|a|in|of|for|to)$/i, '');
  w = w.replace(/^(?:i|we)(?:'m| am| are|'re)?(?: (?:have|own|run|got|do|sell|make|work|work in|in|a part of))+(?= )\s*/i, '').replace(/^(?:i|we)(?:'m| am| are|'re)\s+/i, '').replace(/^(?:i|we)\b/i, 'You').replace(/^it's\s+/i, '').replace(/\b(?:my|our)\b/gi, 'your').replace(/\b(?:we|I)\b/g, 'you').replace(/[\s.!,;]+$/, ''); return w ? `${w[0].toUpperCase()}${w.slice(1)}.` : '';
}
/** His point 2 of Dec 27, 9:02 AM ("He should explain everything, how Kleegr works"): one plain sentence, before anything gets built, and one of his customers opens with all of it on one page. */
const WORKS = 'This is how Kleegr works: everything about a customer is in one place, and it does the rest by itself.', WORKS_READ = 'Every customer on one page. The rest runs by itself.';
async function shows(h: Hands): Promise<string> {
  const s = useStore.getState(), n = (id: string) => Math.min(3, s.conversations.find((c) => c.contactId === id)?.messageIds.length ?? 0) + (s.opportunities.some((o) => o.contactId === id) ? 2 : 0) + (s.appointments.some((a) => a.contactId === id) ? 2 : 0) + (s.invoices.some((v) => v.contactId === id) ? 1 : 0), c = [...s.contacts].map((x) => ({ x, n: n(x.id) })).sort((a, b) => b.n - a.n)[0]?.x;
  if (c) await h.run('contact.open', { who: `${c.firstName} ${c.lastName}`.trim() }); return 'told';
}
/** Runs right now, by this file. */ let on = false;
/** When it began or went on. His "Yes, build it" and his "go on" are what started it: they don't stop it again. */ let began = -9999; const GRACE = 1200;
/** What stands in the line when something is through, for a while. */
const ends = (line: string, my: number, ms = 14_000): void => { light.by(null); useVisit.setState({ scene: '', line }); setTimeout(() => { if (my === turn && useVisit.getState().line === line) useVisit.setState({ line: '' }); }, ms); };
/** The headaches he named that were there when something was built last. A new one gets fixed at once, an old one waits until he wants the rest. */ let knew = new Set<string>(), soon: ReturnType<typeof setTimeout> | undefined;
const fresh = () => { const v = visitor.get(); return on || (v.step !== 'talks' && v.step !== 'his') || useFrame.getState().signs ? undefined : waits().filter((x) => x.first && x.way === 'in' && !knew.has(x.id)).sort((a, b) => a.first! - b.first!)[0]; };
const fixes = (): void => { if (soon || !fresh()) return; soon = setTimeout(() => { soon = undefined; const p = fresh(); if (p) { visitor.asks(''); void visit.builds([p.id], true); } }, 700 * pace.k); };
/** Pieces that wait: the ones that end his headache, the ones he said yes to just now, or all of them. */
const waits = () => visitor.get().pieces.filter((x) => x.state === 'waits');
export const visit = {
  /** He wants it built. `only`: these pieces (he said yes to one more thing). Else his headache first, alone; and when that one stands, or he named none, all of his company. */
  async builds(only?: string[], /** His headache, named just now: that one alone, all the way. */ ache = false): Promise<void> {
    if (on) { visit.goes(); return; } on = true; began = performance.now(); const my = ++turn, v = visitor.get(), more = v.step === 'his', fix = only || v.whole || v.pieces.some((x) => x.first && x.state === 'stands') ? [] : waits().filter((x) => x.first).sort((a, b) => a.first! - b.first!).slice(0, 1), alone = ache || fix.length > 0, mine = (id: string) => (only ?? fix.map((x) => x.id)).includes(id); visitor.step('builds'); knew = new Set(v.pieces.filter((x) => x.first).map((x) => x.id));
    if (!alone && !only && !v.whole && (await through(my, 'How Kleegr works', WORKS, shows, { once: true, reads: WORKS_READ })) === null) return;
    for (;;) {
      const p = waits().find((x) => (alone || only ? mine(x.id) : true)); if (!p) break; visitor.state(p.id, 'builds'); if (p.way === 'in') (p.menu ?? [p.page]).forEach(small.add); const did = await through(my, p.name, p.say, (h) => p.do(h), { reads: p.reads }); if (did === null) return; if (p.way === 'out') (p.menu ?? [p.page]).forEach(small.out); visitor.state(p.id, did ? 'stands' : 'failed', did);
    }
    if (my !== turn) return; on = false; if (!alone && !only) visitor.whole(); visitor.step('his'); if (!alone && !only) nav.go('/'); /* all of it, on his own first page */ void later(); ends(alone ? 'Fixed. That\u2019s one piece of your company.' : more && v.whole ? 'Done. What else do you want to know?' : 'This is your company. Ask me anything.', my);
  },
  /** His own demonstration: one of his customers goes through his team. */
  async shows(): Promise<void> {
    const d = visitor.get().demo; if (on || !d || !parts.Screens) return; on = true; began = performance.now(); const my = ++turn; await plays(d, my); if (my !== turn) return; if (!useVisit.getState().aside) nav.go('/'); /* his own first page, and not the last page that was built */ on = false; visitor.step('his'); void later(); ends('It\u2019s all yours. Ask me anything.', my);
  },
  /** The one thing he may want next, beside the line: nothing of it begins by itself. */
  next(v: Pick<ReturnType<typeof visitor.get>, 'step' | 'whole' | 'pieces' | 'demo'>, seen: boolean): { name: string; does(): void } | null {
    const w = v.pieces.some((x) => x.state === 'waits'); if (v.step === 'talks' && w) return { name: v.pieces.some((x) => x.first && x.state === 'waits') ? 'Fix it for me' : 'Build mine', does: () => void visit.builds() };
    if (v.step !== 'his') return null; if (!v.whole && w) return { name: 'Show me the rest', does: () => void visit.builds() }; return v.demo && parts.Screens && !seen ? { name: 'Watch my team use it', does: () => void visit.shows() } : null;
  },
  /** He talks, or he presses: it stands still. */
  holds(): void { const s = visitor.get().step; if ((s === 'builds' || s === 'demo') && !ctl.signal.aborted) { ctl.abort(); Hand.halt(); const t = talk(); if (him.talks && t && !t.line.paper && performance.now() - t.times.he > 600) t.breaks(); /* he talks: then the voice stops by itself */ } },
  goes(): void { began = performance.now(); const f = wakes; wakes = null; f?.(); },
  /** "Show me my team", "What does my secretary see?": they stand there again, as he left them, until he goes on. False: there's nothing to show. */
  async team(who: string): Promise<boolean> {
    const s = visitor.get(), d = s.demo; if (!d || !parts.Screens || !whoIs(s.notes) || s.step === 'builds') return false; if (s.step === 'demo') { useVisit.setState({ aside: false }); glass(); visit.holds(); if (who) show.look(who); return true; }
    ctl.abort(); visit.goes(); on = true; began = performance.now(); const my = ++turn, last = d.scenes.at(-1)!; visitor.step('demo'); useVisit.setState({ scene: last.id, aside: false }); const its = (d as { its?: Case }).its; if (its) play.begin(its); if (who) show.look(who);
    void (async () => { if ((await through(my, d.title, teamLine(), (h) => last.do(h), { once: true })) === null || my !== turn) return; on = false; visitor.step('his'); void later(); ends('It\u2019s all yours. Ask me anything.', my, 9000); })(); return true;
  },
  /** Somebody new, or he wants none of it. */
  ends(): void { turn++; on = false; clearTimeout(soon); soon = undefined; knew = new Set(); ctl.abort(); visit.goes(); light.by(null); useVisit.setState({ line: '', scene: '', aside: false }); },
};

/** Kleegr stands there, always. Only while he signs up, or in his own demonstration, something else stands in its place. */
const glass = () => { const v = useFrame.getState().signs || (visitor.get().step === 'demo' && parts.Screens && !useVisit.getState().aside) ? 'own' : 'kleegr'; if (useView.getState().v !== v) useView.setState({ v }); document.documentElement?.classList?.toggle('kl-in', v === 'own'); };
/** His business is known: only what he needs stays. */
function known(n: Notes): void {
  if (!whoIs(n)) return; opens(n); /* his trade as big as he said (builder/opens.ts) */ const s = visitor.get().step; if (s === 'plays' || s === 'asks') visitor.step('talks'); if (!useSmall.getState().lines) { small.only([...FIRST, '/opportunities']); /* wherever the playing stopped or he looked: it begins on his own dashboard */ nav.go('/'); }
  /* nobody hears it: then it stands there, in his words */ if (visitor.get().step === 'talks' && (!him.talks || !!talk()?.line.paper || !talk()?.line.on)) { const w = mine(n); useVisit.setState({ line: w }); /* that it might look complicated, and what's missing: the talk says it (him.ts) */ }
}
/** "Yes" to one more thing when his stands already: it's built at once. */
async function later(): Promise<void> { for (let i = 0; i < 40 && visitor.get().step === 'his'; i++) { const { whole, notes } = visitor.get(), l = waits().filter((x) => whole || notes.yes.includes(x.id) || x.id.startsWith('out:')); if (l.length) { void visit.builds(l.map((x) => x.id)); return; } await sleep(100); } }

export function runs(): () => void {
  glass(); Alone.shows = () => on && !visitor.get().held; /* it's being built, or his demonstration plays: he looks */ stays.is = () => !!whoIs(visitor.get().notes); if (parts.plays) director.add(parts.plays); director.follows = false; director.use({
    async go(page) { if (nav.path() === page) return; nav.go(page); for (let i = 0; i < 40 && here() !== page.split('?')[0]; i++) await sleep(16); stay.turns?.(); await sleep(140); }, point: async () => true, press: async () => true, type: async () => true, run: async () => ({ ok: false, did: '' }), say: async () => undefined, still: () => undefined, voice: () => false, trade: () => '', store: () => useStore.getState(), become: async () => undefined, view: async () => undefined, speed: () => undefined,
  });
  let t: ReturnType<typeof setTimeout> | undefined; const act = parts.plays?.id, begins = () => { clearTimeout(t); if (act) t = setTimeout(() => { if (useAlone.getState().mode === 'empty' && useDirector.getState().state === 'off') void director.play(act); }, WAITS * 1000); }, ends = () => { clearTimeout(t); director.leave(); };
  const mode = (m: string) => { if (m === 'empty') { visit.ends(); visitor.fresh(); small.gone(); director.fresh(); near.rest(); begins(); } else { ends(); if (visitor.get().step === 'plays') visitor.step('asks'); } };
  let heard = talk()?.times.he ?? 0, did = talk()?.times.did ?? 0, page = here(), kit = useStore.getState().plan.kit; const listens = setInterval(() => { const x = talk()?.times.he ?? 0; if (x > heard) { heard = x; if (x > began + GRACE) visit.holds(); } if (goesOn()) visit.goes();
    /* he asked for something of his Kleegr in the middle of his demonstration: it's shown, and not only said */ const v = visitor.get(), d = talk()?.times.did ?? 0; if (v.step !== 'demo' || !v.held) { did = d; page = here(); if (useVisit.getState().aside && !(v.step === 'demo' && v.held)) { useVisit.setState({ aside: false }); glass(); } } else if (!useVisit.getState().aside && (d > did || here() !== page)) { useVisit.setState({ aside: true }); glass(); } }, 120);
  const down = (e: Event) => { if (e.isTrusted && e.target instanceof Element && e.target.closest('[data-shell],[role=dialog],.q-demo')) { finger = now(); visit.holds(); } }; document.addEventListener('pointerdown', down, true);
  const offs = [
    useFrame.subscribe((s, o) => { if (s.signs !== o.signs) glass(); }), useAlone.subscribe((s, o) => { if (s.mode !== o.mode) mode(s.mode); }), see.on((e) => { if (e.is === 'came') ends(); }), him.on((a) => { if (a.is !== 'rest' && useDirector.getState().act) ends(); }),
    useVisitor.subscribe((s, o) => { if (s.step !== o.step) glass(); if (s.rev !== o.rev) { if (s.rev) known(s.notes); else small.gone(); } /* the voice says it by the notes: build it, go on */ if (s.step === 'builds' && o.step !== 'builds' && !on) void visit.builds(); if (o.held && !s.held) visit.goes(); if (s.pieces !== o.pieces || s.step !== o.step || s.asks !== o.asks) fixes(); if (s.step === 'his' && s.rev !== o.rev && (s.notes.yes.length > o.notes.yes.length || s.notes.no.length > o.notes.no.length)) void later(); }),
    // his Kleegr became his own by another way (the voice's own command): the notes say it too
    useStore.subscribe((s) => { if (s.plan.kit === kit) return; kit = s.plan.kit; const x = nowIndustry(); if (x && visitor.get().notes.trade !== x.key && !useDirector.getState().act /* the demo for nobody may be any business */) setTimeout(() => { const n = visitor.get().notes; if (n.trade !== x.key) visitor.note({ trade: x.key, does: n.does || x.label }); }, 1200) /* his own words come first (assistant/notes.ts) */; }),
    ...parts.starts.map((f) => f()),
  ];
  // a thing on the page is marked only while the AI does something there, never because of his own finger
  near.may = () => { const x = talk()?.times; return visitor.get().step === 'builds' || (!!x && (x.busy || now() - x.did < 3500)); };
  if (useAlone.getState().mode === 'empty') mode('empty');
  return () => { offs.forEach((f) => f()); clearInterval(listens); document.removeEventListener('pointerdown', down, true); visit.ends(); ends(); near.may = () => true; document.documentElement.classList?.remove('kl-in'); };
}
if (typeof window !== 'undefined') Object.assign(window, { klVisit1: visit, klPace1: pace });
