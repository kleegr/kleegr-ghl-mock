import { ChevronDown } from 'lucide-react';
import { cx } from '@/utils';

/** A field to choose from: a real `<select>` in the shape of ours, so a finger and the assistant can use it. */
export function SelectField<T extends string>({ label, value, options, onChange, className, tall }: {
  /** Said to screen readers and to the assistant, not shown. */
  label: string;
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
  /** 40 high, for windows. */
  tall?: boolean;
}) {
  return (
    <span className={cx('relative inline-flex items-center', className)}>
      <select
        aria-label={label} value={value} onChange={(e) => onChange(e.target.value as T)}
        className={cx('w-full cursor-pointer appearance-none truncate rounded border border-line-strong bg-surface pl-2 pr-8 text-sm text-ink outline-none hover:border-ink-subtle focus:border-brand focus:ring-2 focus:ring-brand/20', tall ? 'h-10' : 'h-8', !value && /^Select/.test(options.find((o) => o.value === value)?.label ?? '') && '!text-ink-gray')}
      >
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <ChevronDown size={14} className="pointer-events-none absolute right-2.5 text-ink-gray" />
    </span>
  );
}
