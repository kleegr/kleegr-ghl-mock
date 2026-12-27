/** What the director plays on in the real page, and who tells it that somebody talks, touches, comes or goes. */
import { ear } from './ears';
import { Hand, Speed } from '@/assistant/hand';
import { him } from '@/assistant/him';
import type { Talk } from '@/assistant/talk';
import { learnsSize } from '@/assistant/size';
import { nav, stay } from '@/canvas/state';
import { useNear } from '@/canvas/near';
import { useAlone } from '@/frame/alone';
import { useFrame } from '@/frame/parts';
import { nowIndustry, openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { see } from '@/see';
import { stage, useStage } from '@/shows/stage';
import { light } from '@/light';
import { act as build } from '@/acts/build';
import { act as end } from '@/acts/end';
import { act as hello } from '@/acts/hello';
import { awaits } from '@/channels/life';
import { act as idle } from '@/acts/plays';
import { act as tour } from '@/acts/tour';
import { act as works } from '@/acts/works';
import { director, useDirector } from './director';
import type { ActId } from './types';
import { shows, useView } from './view';

const talk = () => (globalThis as { klTalk?: Talk }).klTalk, wait = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), now = () => performance.now();
/** Read when nobody hears it. */
const reads = (line: string, k: number) => wait((900 + line.split(/\s+/).length * 280) * k);
/** What the voice may have of its own for this (TALK): the thought in its own words, and the way back to it. Until then word for word. */
type Tells = { tells?: (thought: string, o: { back?: string; act: ActId }) => Promise<void> };
let pace = 1;

export function wire(): () => void {
  document.documentElement.classList?.toggle('kl-in', useView.getState().v !== 'kleegr');
  director.add(...(director.act('idle') ? [] : [idle]) /* a version may have its own */, hello, tour, build, works, end);
  director.use({
    async go(page) { if (nav.path() === page) return; nav.go(page); for (let i = 0; i < 40 && nav.path().split('?')[0] !== page.split('?')[0]; i++) await wait(16); stay.turns?.(); await wait(140); },
    point: (t) => Hand.point(t), press: (t) => Hand.click(t), type: (t, w) => Hand.fill(t, w),
    async run(name, args, signal) { const t = talk(); if (!t) return { ok: false, did: '' }; const { made, looked } = t.work, r = await t.work.run(name, args, signal); Object.assign(t.work, { made, looked }); /* the show made that, he didn't order it */ return { ok: r.ok, did: r.did || r.say }; },
    async say(line, o) { if (o.act === 'idle') { await reads(line, pace); return; } const h = him as typeof him & Tells; if (h.tells) { await h.tells(line, o); return; } if (him.talks && !talk()?.line.paper) await him.says(line); else await reads(line, pace); },
    still() { Hand.halt(); talk()?.line.hush(true); setTimeout(() => talk()?.line.hush(false), 350); }, voice: () => him.talks && !talk()?.line.paper, trade: () => nowIndustry()?.key ?? '', store: () => useStore.getState(), become: (s) => light.become(s), view: shows, near: () => performance.now() - moved < 5000 || !!see.eyes?.(), told(w) { for (const [a, b] of Object.entries(learnsSize(w))) director.knows[a] ??= b; }, speed(p) { pace = p; Speed.k = 1 / Math.max(0.05, p); }, log: (w, d) => him.log(`director: ${w}`, d),
  });
  let moved = -1e9; const moves = () => { moved = performance.now(); }; if (typeof window !== 'undefined') for (const n of ['pointermove', 'pointerdown', 'touchmove']) addEventListener(n, moves, { passive: true, capture: true });
  const offs = [ear(director, { talk, him, quiet: () => !stage.on && !awaits() })]; /* never away from a call, or from the answer that's just coming */
  // an answer in between, or anything else that's shown while nobody plays: Kleegr comes out of the light for it
  let n = useNear.getState().n; offs.push(useNear.subscribe((s) => { if (s.n === n) return; n = s.n; if (s.e && !s.hand && useDirector.getState().state !== 'plays' && him.at.is !== 'rest') void shows('kleegr'); }), useStage.subscribe((s, o) => { if (s.on && !o.on) void shows('kleegr'); }));
  // he signs up: that stands where Kleegr stood, the light beside it
  offs.push(useFrame.subscribe((s, o) => { if (s.signs !== o.signs) void shows(s.signs ? 'own' : 'light'); }));
  // the act is over and what it drew itself is gone with it: Kleegr stands there, never an empty glass
  offs.push(useDirector.subscribe((s, o) => { if (s.act === o.act || s.act) return; const t = setTimeout(() => { if (!useDirector.getState().act && useView.getState().v === 'own' && !useFrame.getState().signs) void shows('kleegr'); }, 400); offs.push(() => clearTimeout(t)); }));
  // nobody there: act 0. Somebody comes: hello, in the same moment
  const mode = (m: string, was: string) => { const a = useDirector.getState().act; if (m === 'empty' && was !== 'empty') { director.fresh(); void shows('light'); void director.play('idle'); } else if (m === 'his' && (a === 'idle' || !a) && was !== 'asks') { director.leave(); void director.play('hello'); } };
  offs.push(useAlone.subscribe((s, o) => { if (s.mode !== o.mode) mode(s.mode, o.mode); }));
  // the camera: somebody comes close (Chaim, Dec 27, 1:06 AM: "It says hello only when they come close"). Without a camera a touch or a word
  offs.push(see.on((e) => { if (e.is === 'came' && useDirector.getState().act === 'idle') { director.leave(); void shows('light'); void director.play('hello'); } }));
  // his business is known, and nothing plays: the tour
  offs.push(useStore.subscribe((s, o) => { if (s.plan.kit === o.plan.kit || !nowIndustry()) return; setTimeout(() => { if (!director.plays && !director.seen('tour') && useAlone.getState().mode !== 'empty') void director.play('tour'); }, 600); }));
  // for us: `act=tour&trade=plumbing&pace=0.3` behind the address plays one act alone
  const q = (k: string) => new RegExp(`[?#&]${k}=([\\w.-]+)`).exec(`${location.search}${location.hash}`)?.[1], alone = q('act') as ActId | undefined;
  if (alone) { director.follows = q('on') === '1'; const t = setTimeout(() => { const k = q('trade'); if (k) openIndustry(k); (globalThis as { kleegrAlone?: { here(): void } }).kleegrAlone?.here(); director.leave(); void director.play(alone, { pace: Number(q('pace')) || undefined, from: q('stop') }); }, 1500); offs.push(() => clearTimeout(t)); } else if (useAlone.getState().mode === 'empty') mode('empty', ''); else if (useAlone.getState().mode === 'his') mode('his', '');
  return () => { offs.forEach((f) => f()); director.leave(); document.documentElement.classList?.remove('kl-in'); };
}
export { useView, now };
