import { useState } from 'react';
import { Plus } from 'lucide-react';
import { TOWNS } from '@/data/people';
import { cx } from '@/utils';

/** The ZIP codes around here, each with its towns. */
export const NEAR: [string, string][] = [...new Set(TOWNS.map((t) => t[1]))].map((z): [string, string] => [z, TOWNS.filter((t) => t[1] === z).map((t) => t[0]).join(', ')]);
export const townsAt = (z: string) => NEAR.find((x) => x[0] === z)?.[1] ?? '';

/** Pressed = they go there. One that isn't on the list is written in. */
export function Zips({ value, onChange, tour }: { value: string[]; onChange: (l: string[]) => void; tour: string }) {
  const [more, setMore] = useState(''), all = [...NEAR, ...value.filter((z) => !NEAR.some((n) => n[0] === z)).map((z): [string, string] => [z, ''])], add = () => { const l = more.match(/\d{5}/g); if (l) { onChange([...new Set([...value, ...l])]); setMore(''); } };
  return (
    <div data-tour={tour}>
      <div className="flex flex-wrap gap-1.5">{all.map(([z, towns]) => { const on = value.includes(z); return <button key={z} type="button" aria-pressed={on} data-zip={z} onClick={() => onChange(on ? value.filter((x) => x !== z) : [...value, z])} className={cx('rounded-md border px-2.5 py-1.5 text-left text-13', on ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}><b className="block font-semibold">{z}</b>{towns && <span className="block text-xs text-ink-gray">{towns}</span>}</button>; })}</div>
      <span className="mt-2 flex gap-2"><input aria-label="Another ZIP code" className="field h-9 !w-44 rounded-md" inputMode="numeric" placeholder="Another ZIP code" value={more} onChange={(e) => setMore(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') { e.preventDefault(); add(); } }} /><button type="button" aria-label="Add the ZIP code" disabled={!/\d{5}/.test(more)} onClick={add} className="grid h-9 w-9 place-items-center rounded-md border border-line-strong text-ink-strong disabled:opacity-40"><Plus size={16} /></button></span>
    </div>
  );
}
