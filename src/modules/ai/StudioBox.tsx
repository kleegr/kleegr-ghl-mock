import { useEffect, useRef, useState } from 'react';
import { ArrowUp, Plus } from 'lucide-react';
import { Popover } from '@/modules/dashboard/Popover';

const ADD = [['A button to book', 'with booking'], ['A form', 'with a form'], ['Your reviews', 'with the reviews'], ['Your services and prices', 'with our services'], ['Your hours', 'with our hours'], ['A picture', 'with a picture']];
/** The dark box to write in, on the start and in the builder. */
export function StudioBox({ label, hint, onSend, rows = 2, plus, start = '' }: { label: string; hint: string; onSend: (w: string) => void; rows?: number; plus?: boolean; start?: string }) {
  const [words, setWords] = useState(start), [open, setOpen] = useState(false), box = useRef<HTMLTextAreaElement>(null); useEffect(() => { const b = box.current; if (b) { b.style.height = 'auto'; b.style.height = `${Math.min(170, Math.max(rows * 22, b.scrollHeight))}px`; } }, [words, rows]);
  const send = () => { if (words.trim()) { const w = words.trim(); setWords(''); onSend(w); } };
  return (
    <form onSubmit={(e) => { e.preventDefault(); send(); }} className="rounded-xl border border-[#2b2f3a] bg-[#181b22] p-3 text-left focus-within:border-[#7f56d9]">
      <label><span className="sr-only">{label}</span><textarea ref={box} rows={rows} value={words} data-tour="studio.box" placeholder={hint} onChange={(e) => setWords(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }} className="block w-full resize-none bg-transparent text-sm leading-[22px] text-[#f7f7f7] outline-none placeholder:text-[#94979c]" /></label>
      <div className="mt-2 flex items-center justify-between">
        {plus ? <Popover open={open} setOpen={setOpen} align="left" width="w-60" trigger={<button type="button" aria-label="Add to the page" title="Add to the page" aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-8 w-8 place-items-center rounded-md text-[#cecfd2] hover:bg-white/10"><Plus size={17} /></button>}><ul className="p-1">{ADD.map(([l, w]) => <li key={l}><button type="button" onClick={() => { setWords(`${words.trim() || 'A page'} ${words.includes(' with ') ? w.replace('with', 'and') : w}`); setOpen(false); box.current?.focus(); }} className="block w-full rounded px-2.5 py-1.5 text-left text-sm text-ink hover:bg-surface-sunken">{l}</button></li>)}</ul></Popover> : <span />}
        <button type="submit" disabled={!words.trim()} aria-label="Send" data-tour="studio.send" className="grid h-8 w-8 place-items-center rounded-full bg-[#7f56d9] text-white hover:bg-[#6941c6] disabled:bg-[#42307d] disabled:text-[#b692f6]"><ArrowUp size={16} /></button>
      </div>
    </form>
  );
}
