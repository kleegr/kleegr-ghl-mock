/** Words for a customer, with a button that puts something in: his first name, the amount, or one of the business's own custom values. */
import { useEffect, useRef, useState } from 'react';
import { Braces } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { AREA, FIELD } from '../components/parts';

const SAYS: Record<string, string> = { first: 'First name', amount: 'Amount', number: 'Number', for: 'What it\'s for', day: 'Due day', business: 'Your business', items: 'What was bought', link: 'The link', code: 'The code', coupon: 'The coupon', ready: 'Ready or on its way', pickup: 'Where to pick it up', words: 'The words with it' };
export function Values({ words, onChange, tokens, label, usual = '', quiet, line }: { words: string; onChange: (w: string) => void; tokens: string[]; label: string; /** What goes when he writes nothing. */ usual?: string; /** The label is only read out. */ quiet?: boolean; /** One line and not a box. */ line?: boolean }) {
  const own = useStore((s) => s.customValues), [open, setOpen] = useState(false), box = useRef<HTMLDivElement>(null), field = useRef<HTMLTextAreaElement & HTMLInputElement>(null);
  useEffect(() => { if (!open) return; const away = (e: MouseEvent) => { if (!box.current?.contains(e.target as Node)) setOpen(false); }; document.addEventListener('mousedown', away); return () => document.removeEventListener('mousedown', away); }, [open]);
  /** Where he was writing, else at the end. */
  const put = (t: string) => { const now = words || usual, i = field.current?.selectionStart ?? now.length, at = words ? i : now.length, before = now.slice(0, at), glue = before && !/\s$/.test(before) ? ' ' : ''; onChange(`${before}${glue}{${t}}${now.slice(at)}`); setOpen(false); };
  const item = (id: string, name: string) => <button key={id} type="button" role="menuitem" onClick={() => put(id)} className="block w-full rounded-md px-2.5 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken">{name}</button>;
  return (
    <div className="max-w-[565px]">
      <div className="mb-1.5 flex items-end justify-between gap-3"><span className={cx('text-sm font-medium text-ink', quiet && 'sr-only')}>{label}</span><div ref={box} className="relative ml-auto"><button type="button" aria-haspopup="menu" aria-expanded={open} aria-label={`Custom value for ${label}`} data-tour="payments.values" onClick={() => setOpen(!open)} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2 text-13 font-semibold text-brand-link hover:bg-brand-soft"><Braces size={14} />Custom value</button>
        {open && <div role="menu" className="animate-in absolute right-0 top-full z-30 mt-1 max-h-72 w-60 overflow-y-auto rounded-lg border border-line bg-surface p-1 shadow-pop">{tokens.map((t) => item(t, SAYS[t] ?? t))}{own.length > 0 && <p className="px-2.5 pb-1 pt-2 text-xs font-medium text-ink-gray">Your custom values</p>}{own.map((v) => item(v.name, v.name))}</div>}</div></div>
      {line ? <input ref={field} aria-label={label} value={words} placeholder={usual} onChange={(e) => onChange(e.target.value)} className={FIELD} /> : <textarea ref={field} aria-label={label} rows={3} value={words} placeholder={usual} onChange={(e) => onChange(e.target.value)} className={AREA} />}
    </div>
  );
}
