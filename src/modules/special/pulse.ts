/** Lane 7. What just changed on the page glows for a moment, so nobody has to look for it. */
import { useEffect, useRef, useState } from 'react';

/** The class for it, while it's new. `at`: which place, `what`: what stands in it. Another trade on the page is no change. */
export function usePulse(at: string, what: string): string {
  const was = useRef({ at, what }), [n, setN] = useState(0), old = was.current;
  if (old.at !== at) was.current = { at, what };
  useEffect(() => { if (was.current.what === what) return; was.current = { at, what }; setN((x) => x + 1); const t = setTimeout(() => setN(0), 2600); return () => clearTimeout(t); }, [at, what]);
  return n ? 'animate-new' : '';
}
