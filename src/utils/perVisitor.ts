import type { StoreApi } from 'zustand';
import { useStore } from '@/store/useStore';

/** A small store of one page (what was ticked, what was added to a list) that starts clean with the next visitor. */
export function perVisitor<S extends StoreApi<any>>(store: S): S { // eslint-disable-line @typescript-eslint/no-explicit-any
  const first = store.getState();
  const who = (s: unknown) => (s as { visitor?: number }).visitor;
  useStore.subscribe((s, was) => { if (who(s) !== who(was)) store.setState(first, true); });
  return store;
}
