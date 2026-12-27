import { useState } from 'react';
import { useStore } from '@/store/useStore';

const kept = new Map<string, { of: number; value: unknown }>();
/** Puts it there from outside, for a list that opens next. */
export const keep = (key: string, value: unknown) => { kept.set(key, { of: useStore.getState().demoRevision, value }); };
/** What stands there now, for this visitor. */
export const keptNow = (key: string) => { const x = kept.get(key); return x && x.of === useStore.getState().demoRevision ? x.value : undefined; };
/** Like useState, but still there when somebody opens a record and comes back to the list. A new visitor starts clean. */
export function useKept<T>(key: string, first: T) {
  const of = useStore((s) => s.demoRevision), was = kept.get(key), [value, put] = useState<T>(was && was.of === of ? (was.value as T) : first);
  return [value, (next: T) => { kept.set(key, { of, value: next }); put(next); }] as const;
}
