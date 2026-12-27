/** A panel at the right edge says how wide it is while it's open, so the customer's phone stands beside it and not on it. */
import { useEffect } from 'react';
import { create } from 'zustand';
import type { ID } from '@/types';
import { useLive } from './live';

/** Whose talk is open on the page right now: what comes in from him is seen there, and nowhere else. */
export const useSeen = create<{ talk?: ID }>(() => ({ talk: undefined }));
export function useTalkOpen(id: ID) { useEffect(() => { useSeen.setState({ talk: id }); return () => useSeen.setState((s) => (s.talk === id ? { talk: undefined } : s)); }, [id]); }

export function useBeside(width: number) { useEffect(() => { if (!width) return; useLive.setState({ beside: width }); return () => useLive.setState({ beside: 0 }); }, [width]); }
