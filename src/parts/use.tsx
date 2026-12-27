import { useMemo, type ReactNode } from 'react';
import { useStore } from '@/store/useStore';
import type { PartChange } from '@/store/parts';
import { keyOf, partId, placeOf, tellPart, type PartKind } from './registry';

type Item = { id: string; label?: string; name?: string; title?: string };
const NAMES = ['label', 'name', 'title'] as const;
const nameKey = (x: Item) => NAMES.find((k) => typeof x[k] === 'string');

/** Puts a place's pieces the way this business has them: without what's out, with his names, in his order. */
export function arrange<T>(place: string, items: T[], changes: PartChange[], key: (x: T) => string, rename: (x: T, name: string) => T): T[] {
  const mine = changes.filter((c) => placeOf(c.id) === place); if (!mine.length) return items;
  const by = new Map(mine.map((c) => [keyOf(c.id), c])), order = by.get('*')?.order;
  let l = items;
  if (order) {
    const at = new Map(order.map((k, i) => [k, i])), spot = new Map<T, number>(); let last = -1;      // one nobody has put anywhere stays behind the one it stood behind
    items.forEach((x, i) => { const k = at.get(key(x)); if (k !== undefined) last = k; spot.set(x, k ?? last + (i + 1) / 1000); });
    l = [...items].sort((a, b) => spot.get(a)! - spot.get(b)!);
  }
  return l.filter((x) => !by.get(key(x))?.out).map((x) => { const n = by.get(key(x))?.name; return n ? rename(x, n) : x; });
}

/**
 * One line around a fixed list, and each piece of it can go out, come back, move and be renamed:
 *   const tabs = useParts('contact.tabs', TABS, { where: 'on a customer', kind: 'tab' });
 */
export function useParts<T extends Item>(place: string, items: T[], about: { where: string; kind: PartKind; screen?: string }): T[] {
  const parts = useStore((s) => s.parts);
  items.forEach((x) => { const k = nameKey(x); tellPart({ id: partId(place, x.id), name: k ? x[k]! : x.id, ...about }); });
  return useMemo(() => arrange(place, items, parts, (x) => x.id, (x, name) => ({ ...x, [nameKey(x) ?? 'label']: name })), [place, items, parts]);
}

/** One piece by itself: <Part id="contact/score" name="Lead score" where="on a customer">...</Part> */
export function Part({ id, name, where, kind = 'section', screen, children }: { id: string; name: string; where: string; kind?: PartKind; screen?: string; children: ReactNode }) {
  tellPart({ id, name, where, kind, screen });
  const out = useStore((s) => s.parts.some((c) => c.id === id && c.out));
  return out ? null : <div data-part={id} style={{ display: 'contents' }}>{children}</div>;
}
