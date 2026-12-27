/**
 * WHAT HE DOES BY HIMSELF, out of what goes on (Chaim, Dec 27, 12:13 AM: "point to the people, try to be curious, talk to him, point to the screen. That's the main thing."). Nobody has to ask for it:
 * the talk says whether he listens or talks, the camera says where the one stands, and what's shown up there says where he points. The mark on the exact spot is the hand's (assistant/hand.ts).
 */
import { him } from '@/assistant/him';
import { real } from '@/frame/eyes';
import { see } from '@/see';
import { useStage } from '@/shows/stage';
import { cast } from './cast';

/** Where the one he talks with stands, 0 the left edge of the glass, 1 the right. Nobody seen: right in front of him. */
export const whereYou = (): number => { const e = see.eyes(); return e ? Math.max(0, Math.min(1, (e.x + 1) / 2)) : 0.5; };
/** Where on the glass a thing stands. */
export const whereOn = (e: Element): number => { const me = document.getElementById('kl-him'); if (!me || !e.isConnected) return 0.5; const r = real.rect(e), m = real.rect(me); return m.width ? Math.max(0, Math.min(1, (r.left + r.width / 2 - m.left) / m.width)) : 0.5; };

export function acts(): () => void {
  let aimed = '', lastYou = -1e9, lastUp = -1e9; const now = () => performance.now(), you = (every: number) => { if (now() - lastYou < every) return; if (cast.points('you', whereYou())) lastYou = now(); };
  const offs = [
    him.on((a) => {
      cast.feels(a.is === 'talks' ? 'talks' : a.is === 'listens' || a.is === 'hears' || a.is === 'thinks' ? 'listens' : 'stands');
      if (a.is === 'greets' && !cast.does('wave')) you(0);
      // whom his sentence is about (him.ts, `aims`): the one in front of him, or Kleegr above. A hand that points all the time says nothing, so not every sentence gets one
      const w = a.is === 'talks' ? a.aims : ''; if (w !== aimed) { aimed = w; if (w === 'you') you(8000); else if (w === 'screen' && !useStage.getState().point && now() - lastUp > 7000 && cast.points('up', 0.5)) lastUp = now(); }
    }),
    useStage.subscribe((s, was) => { if (s.point && s.point.n !== was.point?.n) { cast.points('up', whereOn(s.point.e)); lastUp = now(); } }),
    see.on((e) => { if (e.is === 'passing') cast.does('wave'); else if (e.is === 'came') you(0); else if (e.is === 'left') cast.does('wave'); else if (e.is === 'count' && e.n === 3) cast.does('take a picture'); }),
  ];
  return () => { for (const f of offs) f(); };
}
