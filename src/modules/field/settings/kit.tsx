/** The shapes the settings are made of: a white sheet with its parts, a round choice with a line under it, a row with something at its right. */
import type { ReactNode } from 'react';
import { cx } from '@/utils';
import { Switch } from '../bits';
import { span } from '../words';
import type { FieldRules } from '@/store/fieldRules';

/** What a part of the settings gets: the rules with everything that isn't saved yet, and a way to change them. */
export interface Draft { r: FieldRules; set: (patch: Partial<FieldRules>) => void }

/** The sheet at the right: title, one gray line, then its parts with a thin line between them. */
export const Sheet = ({ title, sub, children, tour }: { title: string; sub?: ReactNode; children: ReactNode; tour?: string }) => (
  <section className="rounded-lg border border-line bg-surface px-5 pb-6 pt-5 shadow-card" data-tour={tour}>
    <h2 className="text-base font-semibold text-ink">{title}</h2>{sub && <p className="mt-1 text-13 text-ink-gray">{sub}</p>}
    <div className="mt-5 divide-y divide-line border-t border-line">{children}</div>
  </section>
);
export const Part = ({ title, sub, children, tour }: { title?: string; sub?: string; children: ReactNode; tour?: string }) => (
  <div className="py-5 last:pb-0" data-tour={tour}>{title && <h3 className="text-sm font-semibold text-ink">{title}</h3>}{sub && <p className="mt-0.5 text-13 text-ink-gray">{sub}</p>}<div className={title ? 'mt-3' : ''}>{children}</div></div>
);

export function Rounds<T extends string>({ name, value, onChange, options, tour }: { name: string; value: T; onChange: (v: T) => void; options: { value: T; label: string; line: string; more?: ReactNode }[]; tour?: string }) {
  return (
    <div role="radiogroup" aria-label={name} data-tour={tour} className="space-y-3.5">
      {options.map((o) => <div key={o.value}>
        <label className="flex cursor-pointer items-start gap-3"><input type="radio" name={name} className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer appearance-none rounded-full border border-line-strong bg-surface checked:border-[5px] checked:border-brand" checked={o.value === value} data-tour={tour && `${tour}.${o.value}`} onChange={() => onChange(o.value)} /><span className="min-w-0"><span className="block text-sm font-medium text-ink">{o.label}</span><span className="block text-13 text-ink-gray">{o.line}</span></span></label>
        {o.value === value && o.more && <div className="ml-7 mt-3 rounded-lg border border-line bg-surface-sunken p-4">{o.more}</div>}
      </div>)}
    </div>
  );
}
export const Row = ({ label, line, children }: { label: string; line?: string; children: ReactNode }) => (
  <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-3 first:pt-0 last:pb-0"><span className="min-w-0 max-w-[520px]"><span className="block text-sm font-medium text-ink">{label}</span>{line && <span className="block text-13 text-ink-gray">{line}</span>}</span>{children}</div>
);
export const Flip = ({ label, line, on, onChange, tour }: { label: string; line?: string; on: boolean; onChange: (on: boolean) => void; tour?: string }) => <Row label={label} line={line}><Switch on={on} label={label} tour={tour} onChange={onChange} /></Row>;
interface Choice { label: string; value: number; options: number[]; onChange: (n: number) => void; tour?: string; className?: string }
export const Pick = (p: Choice) => <PickAs {...p} say={span} />;
export const PickAs = ({ label, value, options, onChange, tour, className, say }: Choice & { say: (n: number) => string }) => (
  <select aria-label={label} data-tour={tour} className={cx('field h-9 rounded-md px-2.5', className ?? '!w-44')} value={value} onChange={(e) => onChange(Number(e.target.value))}>{[...new Set([...options, value])].sort((a, b) => a - b).map((n) => <option key={n} value={n}>{say(n)}</option>)}</select>
);
