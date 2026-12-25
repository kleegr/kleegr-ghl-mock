import { useContext, useEffect, useRef } from 'react';
import { Home } from '@/canvas/home';
import { useStore } from '@/store/useStore';
import type { FocusKind, ID } from '@/types';

const seen = new Map<FocusKind, number>();
/** True when a screen has opened exactly this one. The assistant presses the record itself when no screen did. */
export const opened = (kind: FocusKind, n: number) => seen.get(kind) === n;

/**
 * A screen says which records it can open. Whoever calls `setFocus('invoice', id)`,
 * by hand or by the assistant, then gets exactly that record, also when the
 * screen only opens a moment later. Each call opens once.
 * A piece on the empty canvas that lies behind keeps what it shows.
 */
export function useFocus(kinds: FocusKind | FocusKind[], open: (id: ID | undefined, kind: FocusKind) => void) {
  const focus = useStore((s) => s.focus), latest = useRef(open), home = useContext(Home);
  latest.current = open;
  const mine = Array.isArray(kinds) ? kinds : [kinds];
  useEffect(() => {
    if (!focus || !mine.includes(focus.kind) || seen.get(focus.kind) === focus.n || +(home?.closest<HTMLElement>('[data-deep]')?.dataset.deep ?? 0) > 0) return;
    seen.set(focus.kind, focus.n);
    latest.current(focus.id, focus.kind);
  }, [focus]); // eslint-disable-line react-hooks/exhaustive-deps
}
