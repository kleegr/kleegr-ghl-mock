/** Nobody is there: Kleegr goes by as one business after the other (acts/plays), and the first touch or word ends it. The director only plays that, he decides nothing any more. */
import { act as idle } from '@/acts/plays';
import { nav } from '@/canvas/state';
import { director, useDirector } from '@/director/director';
import { useAlone } from '@/frame/alone';
import { light } from '@/light';
import { near } from '@/canvas/near';
import { useStore } from '@/store/useStore';
import { after, held } from './holds';
import { useNow } from './mind';

/** So long it's still after somebody left (ms). */ const WAITS = 1200;
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms)), here = () => nav.path().split('?')[0];
export function plays(): () => void {
  director.add(idle); director.follows = false; director.use({ async go(page) { if (nav.path() === page) return; nav.go(page); for (let i = 0; i < 40 && here() !== page.split('?')[0]; i++) await sleep(16); await sleep(120); }, point: async () => true, press: async () => true, type: async () => true, run: async () => ({ ok: false, did: '' }), say: async () => undefined, still: () => undefined, voice: () => false, trade: () => '', store: () => useStore.getState(), become: async () => undefined, view: async () => undefined, speed: () => undefined });
  let t: ReturnType<typeof setTimeout> | undefined; const empty = () => useAlone.getState().mode === 'empty' && useNow.getState().state === 'off', begins = () => { clearTimeout(t); t = setTimeout(() => { if (empty() && useDirector.getState().state === 'off') void director.play(idle.id); }, WAITS); }, ends = () => { clearTimeout(t); if (useDirector.getState().act) director.leave(); };
  /** His finger ended it: what he pressed is heard first (holds.ts), and the page he opened with it stays, only a list of that other business is no page of his. */ const over = () => { if (!held()) { ends(); return; } after(() => { if (useAlone.getState().mode === 'empty') return; ends(); if (/^\/lists\//.test(nav.path())) nav.go('/'); }); };
  const offs = [useAlone.subscribe((s, o) => { if (s.mode === o.mode) return; if (s.mode === 'empty') { director.fresh(); near.rest(); light.look(null); begins(); } else over(); }), useNow.subscribe((s, o) => { if (s.state !== o.state && s.state !== 'off') ends(); })]; if (empty()) begins(); return () => { offs.forEach((f) => f()); ends(); };
}
