/** "Still there?" on the whole tall screen, in the same quiet way as everything else. Any touch is a yes. */
import { useAlone } from './alone';
import { Place } from './Place';

export function Still() { const { mode } = useAlone(); return mode === 'asks' ? <Place part="still" className="st-still" style={{ top: 0, height: '100%' }}><button type="button">Still there?</button></Place> : null; }
