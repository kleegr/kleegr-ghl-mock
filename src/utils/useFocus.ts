import { useEffect, useRef } from 'react';
import { useStore } from '@/store/useStore';
import type { FocusKind, ID } from '@/types';

const seen = new Map<FocusKind, number>();
/** True when a screen has opened exactly this one. The assistant presses the record itself when no screen did. */
export const opened = (kind: FocusKind, n: number) => seen.get(kind) === n;

/**
 * A screen says which records it can open. Whoever calls `setFocus('invoice', id)`,
 * by hand or by the assistant, then gets exactly that record, also when the
 * screen only opens a moment later. Each call opens once.
 */
export function useFocus(kinds: FocusKind | FocusKind[], open: (id: ID | undefined, kind: FocusKind) => void) {
  const focus = useStore((s) => s.focus), latest = useRef(open);
  latest.current = open;
  const mine = Array.isArray(kinds) ? kinds : [kinds];
  useEffect(() => {
    if (!focus || !mine.includes(focus.kind) || seen.get(focus.kind) === focus.n) return;
    seen.set(focus.kind, focus.n);
    latest.current(focus.id, focus.kind);
  }, [focus]); // eslint-disable-line react-hooks/exhaustive-deps
}
