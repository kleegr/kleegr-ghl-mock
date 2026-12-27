/**
 * SOMEBODY IS THERE, also when nobody talks: then he stays close and with them, and doesn't go back to waving somebody over (played Dec 27, 12:40 AM). The show's screen knows it by itself (frame/alone.ts:
 * from the first touch until it's quiet for fifty seconds), the camera knows it (came, left), and anywhere else it's the last touch.
 */
import { useEffect, useState } from 'react';
import { see } from '@/see';
import { useStage } from '@/shows/stage';
import { useAlone } from '@/frame/alone';

export const STAYS = 45000;
/** `mode`: what the show's screen says. `touch`: how long ago the last touch was. `seen`: the camera has somebody in front. `shows`: something is being shown. */
export const isThere = (mode: string, touch: number, seen: boolean, shows: boolean): boolean => seen || shows || mode === 'his' || mode === 'asks' || (mode === 'off' && touch < STAYS);
export function useThere(): boolean {
  const mode = useAlone((s) => s.mode), shows = useStage((s) => s.on), [seen, saw] = useState(false), [touched, touch] = useState(false);
  useEffect(() => { let t: ReturnType<typeof setTimeout> | undefined; const f = () => { touch(true); clearTimeout(t); t = setTimeout(() => touch(false), STAYS); }; addEventListener('pointerdown', f, true); addEventListener('keydown', f, true); return () => { clearTimeout(t); removeEventListener('pointerdown', f, true); removeEventListener('keydown', f, true); }; }, []);
  useEffect(() => see.on((e) => { if (e.is === 'came') saw(true); else if (e.is === 'left' || (e.is === 'camera' && e.now !== 'on')) saw(false); }), []);
  return isThere(mode, touched ? 0 : Infinity, seen, shows);
}
