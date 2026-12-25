/** What the two closed buttons open (Chaim, Dec 25, 2:52 PM: "it's going to open up a popup but you see a light version of it closed. By industry, by features"): real buttons in clean rows, only over the part under the desktop, never over Kleegr itself. One press on it and the talk begins. A press beside it, or on the cross, closes it. */
import { useEffect, useRef } from 'react';
import { X } from 'lucide-react';
import { byPress } from '@/frame/steady';

export interface Item { key: string; name: string; on?: boolean; go: () => void }
export function Pop({ title, items, close }: { title: string; items: Item[]; close: () => void }) {
  const box = useRef<HTMLDivElement>(null);
  useEffect(() => { const out = (e: Event) => { if (!box.current?.contains(e.target as Node)) close(); }, t = setTimeout(() => addEventListener('pointerdown', out, true), 0), key = (e: KeyboardEvent) => { if (e.key === 'Escape') close(); }; addEventListener('keydown', key); return () => { clearTimeout(t); removeEventListener('pointerdown', out, true); removeEventListener('keydown', key); }; }, [close]);
  return (
    <div ref={box} className="lo-pop" role="dialog" aria-label={title} data-tour="frame.pop">
      <h2>{title}</h2><button type="button" aria-label="Close" className="lo-shut" {...byPress(close)}><X /></button>
      <div className="lo-grid">{items.map((x) => <button key={x.key} type="button" data-key={x.key} aria-pressed={x.on} data-long={x.name.length > 15 || undefined} {...byPress(() => { close(); x.go(); })}>{x.name}</button>)}</div>
    </div>);
}
