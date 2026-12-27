import type { StoreApi } from 'zustand';
import { useStore } from '@/store/useStore';

/** The small ones the AI changes too, by a name: what stands in them can be taken back like everything else (assistant/back.ts). */
export const small = new Map<string, StoreApi<any>>(); // eslint-disable-line @typescript-eslint/no-explicit-any
/** A small store of one page (what was ticked, what was added to a list) that starts clean with the next visitor. */
export function perVisitor<S extends StoreApi<any>>(store: S, name = ''): S { // eslint-disable-line @typescript-eslint/no-explicit-any
  const first = store.getState();
  const who = (s: unknown) => (s as { visitor?: number }).visitor;
  useStore.subscribe((s, was) => { if (who(s) !== who(was)) store.setState(first, true); });
  if (name) small.set(name, store); return store;
}
