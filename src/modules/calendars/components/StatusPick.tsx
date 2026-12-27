/** How it stands with an appointment: a box with the word, and a list with a search in groups. The list lies over everything, so a table never cuts it. */
import { useLayoutEffect, useRef, useState } from 'react';
import { Calendar, Check, ChevronDown, Frown, Search } from 'lucide-react';
import type { Appointment } from '@/types';
import { out } from '@/canvas/home';
import { spot } from '@/components/ui/Pop';
import { cx } from '@/utils';
import { STATUS } from '../time';

type Status = Appointment['status'];
export function StatusPick({ value, onPick }: { value: Status; onPick: (v: Status) => void }) {
  const [open, setOpen] = useState(false), box = useRef<HTMLButtonElement>(null), now = STATUS.find((x) => x.value === value), Sign = value === 'no_show' ? Frown : Calendar;
  return (
    <span className="inline-flex" onClick={(e) => e.stopPropagation()}>
      <button ref={box} type="button" aria-label={`Status: ${now?.label}`} aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen(!open)} className={cx('flex h-9 w-40 items-center gap-2 rounded-lg border bg-surface px-3 text-left text-sm font-medium text-ink-strong', open ? 'border-[#84adff]' : 'border-line-strong hover:bg-surface-sunken')}><Sign size={18} strokeWidth={1.7} className="shrink-0" /><span className="min-w-0 flex-1 truncate">{now?.label}</span><ChevronDown size={17} className="shrink-0" /></button>
      {open && out(<List at={box.current!} value={value} onPick={(v) => { setOpen(false); if (v !== value) onPick(v); }} onClose={() => setOpen(false)} />)}
    </span>);
}
function List({ at, value, onPick, onClose }: { at: HTMLElement; value: Status; onPick: (v: Status) => void; onClose: () => void }) {
  const layer = useRef<HTMLDivElement>(null), [pos, setPos] = useState<{ left: number; top: number } | null>(null), [q, setQ] = useState(''), w = q.trim().toLowerCase(), l = STATUS.filter((x) => !w || x.label.toLowerCase().includes(w));
  useLayoutEffect(() => { const b = layer.current; if (!b) return; const p = spot(at, b), high = 250; setPos({ left: Math.max(8, Math.min(p.x, p.wide - 240)), top: p.y + p.h + high > p.high ? Math.max(8, p.y - high - 4) : p.y + p.h + 4 }); }, [at]);
  return (
    <div ref={layer} data-pop className="fixed inset-0 z-[60]" onClick={(e) => { e.stopPropagation(); if (e.target === e.currentTarget) onClose(); }} onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); onClose(); } }}>
      <div role="listbox" aria-label="Status" style={pos ?? { left: 0, top: 0, visibility: 'hidden' }} className="animate-pop absolute flex max-h-[250px] w-[230px] flex-col rounded-lg bg-surface p-1.5 shadow-pop">
        <label className="mb-1 flex h-9 shrink-0 items-center gap-2 rounded-lg border border-[#84adff] px-2.5 ring-4 ring-[#d1e0ff]/60"><Search size={16} className="text-ink-gray" /><input autoFocus={matchMedia('(pointer: fine)').matches} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search a status" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" /></label>
        <div className="min-h-0 flex-1 overflow-y-auto">{l.map((x, i) => <div key={x.value} className={cx(i > 0 && 'border-t border-line')}><p className="px-2.5 pb-0.5 pt-2 text-sm text-ink-gray">{x.group}</p><button type="button" role="option" aria-selected={x.value === value} onClick={() => onPick(x.value)} className="flex h-9 w-full items-center gap-2 rounded px-2.5 text-left text-sm font-medium text-ink hover:bg-surface-sunken"><i className="h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: x.color }} /><span className="flex-1">{x.label}</span>{x.value === value && <Check size={16} className="text-brand" />}</button></div>)}{!l.length && <p className="px-2.5 py-4 text-13 text-ink-gray">Nothing with that name</p>}</div>
      </div>
    </div>);
}
