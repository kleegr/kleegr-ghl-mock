import type { Job } from '@/types';
import { taxNow } from '@/store/commerce';
import { breakdown } from '@/store/fieldMath';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { useField } from './useField';
import { cash } from './words';

/** What a job's total is made of, line by line, and what comes on top on the invoice. */
export function Breakdown({ job, className }: { job: Job; className?: string }) {
  const d = useField(), tax = useStore((s) => s.commerce), t = taxNow(tax), b = breakdown(d, job, t?.rate), rows: [string, number, boolean?][] = [...job.lines.map((l): [string, number] => [`${l.name}${l.qty > 1 ? ` × ${l.qty}` : ''}`, l.qty * l.rate]), ['Job total', b.total, true], ...(b.tax ? [[`${t!.name}, ${t!.rate}%`, b.tax], ['On the invoice', b.all, true]] as [string, number, boolean?][] : [])];
  return <dl data-tour="field.job.sums" className={cx('space-y-1.5 rounded-lg bg-surface-sunken px-3 py-2.5 text-13', className)}>{rows.map(([k, n, bold], i) => <div key={i} className={cx('flex justify-between gap-3', bold ? 'border-t border-line pt-1.5 font-semibold text-ink' : 'text-ink-muted')}><dt className="min-w-0 truncate">{k}</dt><dd className="shrink-0">{cash(n)}</dd></div>)}</dl>;
}
