import type { StoreApi } from 'zustand';
import { saidBy, swaps } from '@/store/called';
import { useStore } from '@/store/useStore';

/** The small ones the AI changes too, by a name: what stands in them can be taken back like everything else (assistant/back.ts). */
export const small = new Map<string, StoreApi<any>>(); // eslint-disable-line @typescript-eslint/no-explicit-any
/** Every small store that may hold his company's name in a sentence: the call that's open, a post half written, a talk that plays. The big store changes itself (account.setAccount). */
const named = new Set<StoreApi<any>>(); // eslint-disable-line @typescript-eslint/no-explicit-any
/** He said what his company is called, or changed it: in these it stands in the same second too. Whoever makes a small store that isn't `perVisitor` and holds words puts it in here. */
export function everywhere<S extends StoreApi<any>>(store: S): S { named.add(store); return store; } // eslint-disable-line @typescript-eslint/no-explicit-any
useStore.subscribe((s, was) => {
  if (s.account.name === was.account.name || s.visitor !== was.visitor) return; const l = swaps({ name: was.account.name, owner: '' }, { name: s.account.name, owner: '' }, { name: false, owner: false }); if (!l.length) return;
  for (const x of named) { const a = x.getState(), b = saidBy(a, l); if (b !== a) x.setState(b, true); }
});
/** A small store of one page (what was ticked, what was added to a list) that starts clean with the next visitor. */
export function perVisitor<S extends StoreApi<any>>(store: S, name = ''): S { // eslint-disable-line @typescript-eslint/no-explicit-any
  const first = store.getState();
  const who = (s: unknown) => (s as { visitor?: number }).visitor;
  useStore.subscribe((s, was) => { if (who(s) !== who(was)) store.setState(first, true); });
  if (name) small.set(name, store); return everywhere(store);
}
