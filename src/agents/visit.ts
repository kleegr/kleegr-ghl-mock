/**
 * THE VISIT ON THE ONE PAGE (demo-system/ONE.md). Instead of director/wire.ts: nobody there, the demo may play (src/acts/plays, CREATIVE); somebody touches or talks, it's over in the same moment and Kleegr is his.
 * From then on nothing begins by itself. What gets built (step 3) and his own demonstration (step 4) run here, piece after piece, and stand still at his first word or press until he says "go on".
 */
import { him } from '@/assistant/him';
import type { Talk } from '@/assistant/talk';
import { near } from '@/canvas/near';
import { director, useDirector } from '@/director/director';
import { useView } from '@/director/view';
import { useAlone } from '@/frame/alone';
import { useFrame } from '@/frame/parts';
import { see } from '@/see';
import { useStore } from '@/store/useStore';
import type { Act } from '@/director/types';
import { visitor } from './index';

const talk = () => (globalThis as { klTalk?: Talk }).klTalk;
/** Kleegr stands there, always. Only while he signs up does the form stand in its place. */
const glass = () => { const v = useFrame.getState().signs ? 'own' : 'kleegr'; if (useView.getState().v !== v) useView.setState({ v }); document.documentElement?.classList?.toggle('kl-in', v === 'own'); };
/** What plays when nobody is there. Without it Kleegr just stands there. */
let plays: Act | null = null; export const playsWhenEmpty = (a: Act | null): void => { plays = a; };
/** So long nobody touched the empty page: then the demo begins (seconds). */
const WAITS = 12;

export function runs(): () => void {
  glass(); if (plays) director.add(plays); director.follows = false; director.use({
    go: async () => undefined, point: async () => true, press: async () => true, type: async () => true, run: async () => ({ ok: false, did: '' }), say: async () => undefined, still: () => undefined, voice: () => false, trade: () => '', store: () => useStore.getState(), become: async () => undefined, view: async () => undefined, speed: () => undefined,
  });
  let t: ReturnType<typeof setTimeout> | undefined; const begins = () => { clearTimeout(t); if (plays) t = setTimeout(() => { if (useAlone.getState().mode === 'empty' && useDirector.getState().state === 'off') void director.play(plays!.id); }, WAITS * 1000); }, ends = () => { clearTimeout(t); director.leave(); };
  const mode = (m: string) => { if (m === 'empty') { visitor.fresh(); director.fresh(); near.rest(); begins(); } else { ends(); if (visitor.get().step === 'plays') visitor.step('asks'); } };
  const offs = [useFrame.subscribe((s, o) => { if (s.signs !== o.signs) glass(); }), useAlone.subscribe((s, o) => { if (s.mode !== o.mode) mode(s.mode); }), see.on((e) => { if (e.is === 'came') ends(); }), him.on((a) => { if (a.is !== 'rest' && useDirector.getState().act) ends(); })];
  // a thing on the page is marked only while the AI does something there, never because of his own finger
  near.may = () => { const x = talk()?.times; return !!x && (x.busy || performance.now() - x.did < 3500); };
  if (useAlone.getState().mode === 'empty') mode('empty');
  return () => { offs.forEach((f) => f()); ends(); near.may = () => true; document.documentElement.classList?.remove('kl-in'); };
}
