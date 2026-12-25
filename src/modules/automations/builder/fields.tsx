import { useId, useRef, type ReactNode } from 'react';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { AREA, LABEL } from '../shared';
import { PILLS } from '../words';

/** Words with pills to press: {first} is shown as "First name". */
export function WordsField({ label, value, onChange, placeholder, pills = true, rows = 4, over, foot }: { /** Between the name and the box. */ over?: ReactNode; /** Under the box: how long it is. */ foot?: string; label: string; value: string; onChange: (v: string) => void; placeholder?: string; pills?: boolean; rows?: number }) {
  const id = useId(), area = useRef<HTMLTextAreaElement>(null);
  const put = (key: string) => { const a = area.current, i = a?.selectionStart ?? value.length, j = a?.selectionEnd ?? i, word = `{${key}}`, left = value.slice(0, i), gap = left && !/\s$/.test(left) ? ' ' : ''; onChange(`${left}${gap}${word}${value.slice(j)}`); requestAnimationFrame(() => { a?.focus(); const at = i + gap.length + word.length; a?.setSelectionRange(at, at); }); };
  return (
    <div>
      <label htmlFor={id} className={LABEL}>{label}</label>
      {over}
      <textarea id={id} ref={area} rows={rows} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className={AREA} />
      {foot && <p className="mt-1 text-right text-xs text-ink-gray">{foot}</p>}
      {pills && <div className="mt-2 flex flex-wrap gap-1.5" aria-label="Put in">{PILLS.map(([key, name]) => <button key={key} type="button" onClick={() => put(key)} title={`{${key}}`} className="h-7 rounded-full border border-brand-line bg-brand-soft px-2.5 text-xs font-medium text-brand-link hover:bg-[#dbe6ff]">{name}</button>)}</div>}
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
        <input id={id} type="number" min={least} max={999} value={n} onChange={(e) => onChange(Math.min(999, Math.max(least, Math.round(Number(e.target.value)) || least)) * unit)} className="field h-9 w-16 text-center" />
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
      <input id={id} value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} className="field h-10" />
      {!!options?.length && <div className="mt-2 flex flex-wrap gap-1.5">{options.map((o) => <button key={o} type="button" aria-pressed={o === value} onClick={() => onChange(o)} className={cx('h-7 rounded px-2 text-[13px]', o === value ? 'bg-brand-soft font-medium text-brand-link' : 'bg-[#f2f4f7] text-ink-muted hover:bg-line')}>{o}</button>)}</div>}
    </div>
  );
}
