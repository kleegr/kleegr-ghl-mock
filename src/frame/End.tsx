/**
 * FROM THE END OF A VISIT ON THE CODE IS BIG (Chaim, Dec 27, 1:44 PM: "Obviously number one", thirty people book a free demo). It's scanned from an arm's length, says in one line what for, and whoever has a phone that can't scan reads the
 * address, or takes one of our tablets. The strip on top grows for it, Kleegr stays under it, whole.
 */
import { useLayoutEffect } from 'react';
import { useVisitor } from '@/agents';
import { useCall } from '@/people/call';
import { DEMO, LINK, TABLET } from '@/modules/close/offer';
import { SYS, place, tops } from './parts';

/** His whole company stands there, or he saw his demonstration through. */
export const useEnds = (): boolean => { const his = useVisitor((s) => s.whole && s.step === 'his'), calls = useCall((s) => !!s.call?.guest && s.call.state !== 'over') /* on the phone the page has the room */; return his && !calls; };
export const MORE = 192;
/** The strip on top makes room, and takes it back. */
export function useRoomForIt(on: boolean): void { useLayoutEffect(() => { const more = on && !SYS.phone ? MORE : 0; if (tops.more === more) return; tops.more = more; place(); dispatchEvent(new Event('resize')); return () => { if (!tops.more) return; tops.more = 0; place(); dispatchEvent(new Event('resize')); }; }, [on]); }
/** What stands beside the code. */
export const EndWords = () => <div className="fr-end"><b>{DEMO}</b><strong>{LINK.replace('https://', '')}</strong><small>{TABLET}</small></div>;
