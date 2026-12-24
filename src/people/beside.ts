/** A panel at the right edge says how wide it is while it's open, so the customer's phone stands beside it and not on it. */
import { useEffect } from 'react';
import { useLive } from './live';

export function useBeside(width: number) { useEffect(() => { if (!width) return; useLive.setState({ beside: width }); return () => useLive.setState({ beside: 0 }); }, [width]); }
