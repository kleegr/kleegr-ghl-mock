/** The little window for our own people: the Kleegr logo on top, held for five seconds. A visitor never sees it. */
import { Alone, useAlone } from '@/frame/alone';
import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import type { Talk } from '@/assistant/talk';
import { Show } from '@/show/player';
import { useStore } from '@/store/useStore';
import { here } from './device';
import { setBooth, useBooth } from './flag';
import { mayGreet, useHello } from '@/versions/quiet/hello';

const shut = () => useBooth.setState({ door: false });
/** Everything fresh, and it plays by itself again. */
export function startOver(): void { shut(); if (useAlone.getState().mode !== 'off') { Alone.next(); return; } const t = (window as unknown as { klTalk?: Talk }).klTalk; if (t) t.next(); else useStore.getState().resetDemo(); Show.begin(); }

export function WayOut() {
  const greets = useHello((s) => s.may), open = useBooth((s) => s.door); useEffect(() => { if (!open) return; const t = setTimeout(shut, 20_000); return () => clearTimeout(t); }, [open]);
  if (!open) return null;
  return createPortal(
    <div className="bo-door" role="dialog" aria-modal="true" aria-label="For our team" onClick={(e) => { if (e.target === e.currentTarget) shut(); }}>
      <section><h2>For our team</h2>
        <button type="button" onClick={() => { location.href = '/check'; }}>Check page<small>Touch, sound, microphone, internet</small></button>
        <button type="button" aria-pressed={greets} onClick={() => mayGreet(!greets)}>Says hello by itself: {greets ? 'on' : 'off'}<small>{greets ? 'When somebody stands in front of it. Press to switch it off: the hall is too loud, or two screens talk at each other' : 'It waits until somebody touches it. Press to switch it on again'}</small></button>
        <button type="button" onClick={startOver}>Start over<small>Everything fresh, and it plays by itself</small></button>
        <button type="button" onClick={() => setBooth(false)}>Leave full screen<small>To come back: Check page, then Start the show. {here('Opened by the Kleegr file? Alt and F4 closes it, two times, else it comes back', 'Then swipe up from the bottom, and you are on the home screen')}</small></button>
        <button type="button" className="go" onClick={shut}>Back to the show</button>
      </section>
    </div>, document.documentElement);
}
