/**
 * "Still there?", big over the middle. What he can pick stays free below it, and it catches nothing itself: any touch is a yes, and goes to what lies there
 * (coordinator, Dec 25: a press after a long quiet was swallowed).
 */
import { useEffect } from 'react';
import { useAlone } from './alone';
import { Mark } from './pen';
import { Place } from './Place';

export function Still() {
  const asks = useAlone((s) => s.mode === 'asks'); useEffect(() => { document.documentElement.classList.toggle('kl-asks', asks); return () => document.documentElement.classList.remove('kl-asks'); }, [asks]);
  return asks ? <Place part="still" className="st-still" style={{ top: 'var(--fr-page-y)', height: 'calc(var(--fr-page-h) - 230px)' }}><b role="status"><Mark x="still" at={0.1} /> there?</b></Place> : null;
}
