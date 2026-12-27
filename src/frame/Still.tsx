/**
 * "Still there?", big over the middle. What he can pick stays free below it, and it catches nothing itself: any touch is a yes, and goes to what lies there
 * (coordinator, Dec 25: a press after a long quiet was swallowed).
 */
import { useEffect } from 'react';
import { useAlone } from './alone';
import { Mark } from './pen';
import { useFrame } from './parts';
import { Place } from './Place';
import { one } from '@/one';

export function Still() {
  const signs = useFrame((s) => s.signs), asks = useAlone((s) => s.mode === 'asks') && (!one || signs) /* the one page says it in its line, and his Kleegr stays to be seen */; useEffect(() => { document.documentElement.classList.toggle('kl-asks', asks); return () => document.documentElement.classList.remove('kl-asks'); }, [asks]);
  return asks ? <Place part="still" className="st-still" style={{ top: 'var(--fr-page-y)', height: 'var(--fr-page-h)' }}><b role="status"><Mark x="still" at={0.1} /> there?</b></Place> : null;
}
