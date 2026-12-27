/**
 * HIS COMPANY GOES ON WHILE HE LOOKS AT IT (Chaim, Dec 27, 1:45 PM: it "shouldn't stand still either"; PLAYED.md, 55: 94 seconds and nothing moved). What happens is chosen by the page he's looking at (agents/demo/life.ts), and it happens
 * without a word: whoever isn't trying to go on gets no talk and no offer (3:04 PM). The first touch or word ends it.
 */
import { useEffect, useState } from 'react';
import { nav } from '@/canvas/state';

/** What happens then: the visit hands it over (agents/visit.ts). */
export const goes: { tick(page: string, quiet: number, k: number): Promise<string>; stops(): void } = { tick: async () => '', stops: () => undefined };
/** So long he only looks before something happens (ms). The next thing comes ten seconds after it (life.ts). */
export const WAITS = 7_000;
/** `rests`: his Kleegr stands there, nobody talks, nothing waits for an answer. */
export function useLives(rests: boolean): string {
  const [touched, touch] = useState(0);
  useEffect(() => { const f = (e: Event) => { if (e.isTrusted) touch((n) => n + 1); }; addEventListener('pointerdown', f, true); addEventListener('keydown', f, true); return () => { removeEventListener('pointerdown', f, true); removeEventListener('keydown', f, true); }; }, []);
  useEffect(() => { if (!rests) return; const from = performance.now(), t = setInterval(() => void goes.tick(nav.path().split('?')[0], performance.now() - from, 1), 400); return () => { clearInterval(t); goes.stops(); }; }, [rests, touched]);
  return '';
}
