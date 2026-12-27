import { useId, useRef, useState, type ReactNode } from 'react';
import { Redo2, Tag, Undo2, Zap } from 'lucide-react';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { AREA, LABEL } from '../shared';
import { PILLS } from '../words';

/** Words with pills to press: {first} is shown as "First name". */
export function WordsField({ label, value, onChange, placeholder, pills = true, rows = 4, over, foot, tools }: { /** The row of signs on top of the box. */ tools?: boolean; /** Between the name and the box. */ over?: ReactNode; /** Under the box: how long it is. */ foot?: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; pills?: boolean; rows?: number }) {
  const id = useId(), area = useRef<HTMLTextAreaElement>(null);
  const [list, setList] = useState(false), [past, setPast] = useState<string[]>([]), [ahead, setAhead] = useState<string[]>([]), all = useStore((s) => s.links), site = useStore((s) => s.account.website), links = all.map((l) => `${site}/l/${l.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`), sign = 'grid h-7 w-7 place-items-center rounded text-ink-muted hover:bg-surface-sunken disabled:pointer-events-none disabled:text-line-strong';
  const type = (v: string) => { setPast((l) => [...l.slice(-30), value]); setAhead([]); onChange(v); };
  const put = (key: string, plain?: boolean) => { const a = area.current, i = a?.selectionStart ?? value.length, j = a?.selectionEnd ?? i, word = plain ? key : `{${key}}`, left = value.slice(0, i), gap = left && !/\s$/.test(left) ? ' ' : ''; type(`${left}${gap}${word}${value.slice(j)}`); requestAnimationFrame(() => { a?.focus(); const at = i + gap.length + word.length; a?.setSelectionRange(at, at); }); };
  return (
    <div>
      <label htmlFor={id} className={tools ? 'mb-1.5 block text-xs font-semibold uppercase tracking-wide text-ink-strong' : LABEL}>{label}</label>
      {over}
      {tools ? <div className="rounded border border-line-strong bg-surface focus-within:border-brand focus-within:ring-2 focus-within:ring-brand/20">
        <div className="flex h-10 items-center gap-0.5 border-b border-line px-1.5">
          <button type="button" aria-label="Custom values" title="Custom values" aria-expanded={list} onClick={() => setList(!list)} className={cx(sign, list && 'bg-brand-soft text-brand-link')}><Tag size={16} /></button>
          <button type="button" aria-label="Trigger links" title={links.length ? 'Trigger links' : 'No trigger links yet'} disabled={!links.length} onClick={() => put(links[0], true)} className={sign}><Zap size={16} /></button>
          <span className="mx-1 h-5 w-px bg-line" />
          <button type="button" aria-label="Undo" title="Undo" disabled={!past.length} onClick={() => { setAhead([value, ...ahead]); onChange(past[past.length - 1]); setPast(past.slice(0, -1)); }} className={sign}><Undo2 size={16} /></button>
          <button type="button" aria-label="Redo" title="Redo" disabled={!ahead.length} onClick={() => { setPast([...past, value]); onChange(ahead[0]); setAhead(ahead.slice(1)); }} className={sign}><Redo2 size={16} /></button>
        </div>
        <textarea id={id} aria-label={label} ref={area} rows={rows} value={value} placeholder={placeholder} onChange={(e) => type(e.target.value)} className="block w-full resize-none bg-transparent px-3 py-2 text-sm text-ink outline-none placeholder:text-ink-gray" />
      </div> : <textarea id={id} aria-label={label} ref={area} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={AREA} />}
      {foot && <p className="mt-1 text-right text-xs text-ink-gray">{foot}</p>}
      {pills && (!tools || list) && <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Put in">{PILLS.map(([key, name]) => <button key={key} type="button" onClick={() => put(key)} title={`{${key}}`} className="h-7 rounded-full border border-brand-line bg-brand-soft px-2.5 text-xs font-medium text-brand-link hover:bg-[#dbe6ff]">{name}</button>)}</div>}
    </div>
  );
}

const UNITS = [{ value: '1', label: 'minutes' }, { value: '60', label: 'hours' }, { value: '1440', label: 'days' }, { value: '10080', label: 'weeks' }];
/** So many minutes, hours, days or weeks. */
export function TimeField({ label, minutes, onChange, least = 1 }: { label: string; minutes: number; onChange: (m: number) => void; least?: number }) {
  const id = useId(), unit = [10080, 1440, 60].find((u) => minutes >= u && minutes % u === 0) ?? (minutes ? 1 : 1440), n = minutes / unit;
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <div className="flex items-center gap-2">
        <button type="button" aria-label="Less" onClick={() => onChange(Math.max(least, n - 1) * unit)} className="grid h-9 w-9 place-items-center rounded border border-line-strong text-lg text-ink-muted hover:bg-surface-sunken">−</button>
        <input id={id} aria-label={label} type="number" min={least} max={999} value={n} onChange={(e) => onChange(Math.min(999, Math.max(least, Math.round(Number(e.target.value)) || least)) * unit)} className="field h-9 w-16 text-center" />
        <button type="button" aria-label="More" onClick={() => onChange((n + 1) * unit)} className="grid h-9 w-9 place-items-center rounded border border-line-strong text-lg text-ink-muted hover:bg-surface-sunken">+</button>
        <SelectField label={`${label}, in`} value={String(unit)} options={UNITS} onChange={(u) => onChange(Math.max(least, n) * Number(u))} className="flex-1 [&>select]:h-9" />
      </div>
    </div>
  );
}

export function PersonField({ label, value, onChange, nobody }: { label: string; value?: ID; onChange: (id?: ID) => void; nobody: string }) {
  const users = useStore((s) => s.users);
  return <div><span className={LABEL}>{label}</span><SelectField label={label} tall value={value ?? ''} options={[{ value: '', label: nobody }, ...users.map((u) => ({ value: u.id, label: u.isCurrentUser ? `${u.name} (you)` : u.name }))]} onChange={(v) => onChange(v || undefined)} className="w-full" /></div>;
}

export function LineField({ label, value, onChange, options, placeholder }: { label: string; value: string; onChange: (v: string) => void; options?: string[]; placeholder?: string }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      <input id={id} aria-label={label} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="field h-10" />
      {!!options?.length && <div className="mt-2 flex flex-wrap gap-1.5">{options.map((o) => <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)} className={cx('h-7 rounded px-2 text-[13px]', o === value ? 'bg-brand-soft font-medium text-brand-link' : 'bg-[#f2f4f7] text-ink-muted hover:bg-line')}>{o}</button>)}</div>}
    </div>
  );
}
