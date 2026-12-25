/**
 * A long list draws what one sees, and more as the end comes near: a thousand customers cost no more than forty.
 *   {list.map((x) => <Row key={x.id} ... />)}   becomes   <Few of={list}>{(x) => <Row key={x.id} ... />}</Few>
 * The one the page is asked to show (setFocus) and the one the AI's hand looks for (want) are always there. In a table: tag="tr".
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { create } from 'zustand';
import { useStore } from '@/store/useStore';

const useWanted = create<{ id: string | null }>(() => ({ id: null }));
/** This record has to stand on the page, also when it's far down in a long list. */
export const want = (id: string) => { if (useWanted.getState().id !== id) useWanted.setState({ id }); };

export function Few<T extends { id?: string }>({ of, children, n = 40, tag: Tag = 'span', id = (x) => x.id }: { of: T[]; children: (x: T, i: number) => ReactNode; n?: number; tag?: 'span' | 'tr' | 'li'; /** The record a line is about, when the line has no id of its own. */ id?: (x: T) => string | undefined }) {
  const [many, setMany] = useState(n), end = useRef<HTMLElement>(null), long = of.length > n, focus = useStore((s) => (long ? s.focus?.id : undefined)), hand = useWanted((s) => (long ? s.id : null));
  const at = long && (focus || hand) ? Math.max(...[focus, hand].map((k) => (k ? of.findIndex((x) => id(x) === k) : -1))) : -1, to = Math.max(many, at + 6), more = of.length > to;
  useEffect(() => {
    const e = end.current; if (!e || !more || typeof IntersectionObserver === 'undefined') return;
    const o = new IntersectionObserver((l) => { if (l.some((x) => x.isIntersecting)) setMany(to + n); }, { rootMargin: '600px 0px' }); o.observe(e); return () => o.disconnect();
  }, [more, to, n]);
  return <>{(more ? of.slice(0, to) : of).map(children)}{more && <Tag ref={end as never} aria-hidden className="block h-px" />}</>;
}
