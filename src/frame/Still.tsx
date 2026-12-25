/**
 * "Still there?", big over the middle. What he can pick stays free below it, and it catches nothing itself: any touch is a yes, and goes to what lies there
 * (coordinator, Dec 25: a press after a long quiet was swallowed).
 */
import { useAlone } from './alone';
import { Place } from './Place';

export function Still() { const { mode } = useAlone(); return mode === 'asks' ? <Place part="still" className="st-still" style={{ top: 'var(--fr-page-y)', height: 'calc(var(--fr-page-h) - 230px)' }}><b role="status">Still there?</b></Place> : null; }
