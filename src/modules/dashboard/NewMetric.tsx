/** "Create custom metrics": what is counted, how, and how it's drawn. It shows beside it at once. */
import { useState } from 'react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Win } from '@/components/ui/Pop';
import { SelectField } from '@/components/ui/SelectField';
import { cx } from '@/utils';
import { fieldsOf, listsFor, ownMetric, type Own } from './custom';
import { computeMetrics } from './metrics';
import { useDashboardData } from './metrics';
import { Draw } from './MetricBody';
import type { Draw as Kind } from './gallery';

const DRAWS: [Kind, string][] = [['number', 'Number'], ['ring', 'Donut'], ['bars', 'Bar'], ['curve', 'Line'], ['table', 'Table']];
export function NewMetric({ onClose, onMade }: { onClose: () => void; onMade: (o: Own) => void }) {
  const s = useStore(), data = useDashboardData(), lists = listsFor(s), [o, setO] = useState<Own>(() => ({ id: Date.now().toString(36), name: '', from: lists[0]?.[0] ?? 'customers', op: 'count', draw: 'number' }));
  const sums = fieldsOf(s, o.from, 'number'), splits = fieldsOf(s, o.from, 'choice'), put = (p: Partial<Own>) => setO((x) => ({ ...x, ...p })), label = 'mb-1.5 block text-sm font-medium text-ink-strong';
  const shown = ownMetric({ ...o, by: o.by ?? splits[0]?.id }).of({ s, c: computeMetrics(data, 'last90') });
  return (
    <Win title="Create custom metrics" width={760} onClose={onClose} footer={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!o.name.trim()} onClick={() => onMade({ ...o, name: o.name.trim(), by: o.by ?? splits[0]?.id })}>Create</Button></>}>
      <div className="grid gap-6 sm:grid-cols-2">
        <div className="space-y-4">
          <div><label className={label} htmlFor="metric-name">Name</label><input id="metric-name" autoFocus value={o.name} onChange={(e) => put({ name: e.target.value })} placeholder="For example: money still out" className="field h-10 w-full" /></div>
          <div><span className={label}>Object</span><SelectField tall label="Object" className="w-full" value={o.from} options={lists.map(([value, l]) => ({ value, label: l }))} onChange={(from) => put({ from, field: undefined, by: undefined, op: 'count' })} /></div>
          <div className="grid grid-cols-2 gap-2"><div><span className={label}>Show</span><SelectField tall label="Show" className="w-full" value={o.op} options={[{ value: 'count', label: 'Count' }, ...(sums.length ? [{ value: 'sum', label: 'Sum' }, { value: 'avg', label: 'Average' }] : [])] as { value: Own['op']; label: string }[]} onChange={(op) => put({ op, field: op === 'count' ? undefined : o.field ?? sums[0]?.id })} /></div>
            {o.op !== 'count' && <div><span className={label}>Of</span><SelectField tall label="Of" className="w-full" value={o.field ?? ''} options={sums.map((f) => ({ value: f.id, label: f.name }))} onChange={(field) => put({ field })} /></div>}</div>
          <div><span className={label}>Chart</span><div className="flex flex-wrap gap-1.5">{DRAWS.map(([k, l]) => <button key={k} type="button" aria-pressed={o.draw === k} onClick={() => put({ draw: k })} className={cx('h-9 rounded-lg border px-3 text-sm font-medium', o.draw === k ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong text-ink-strong hover:bg-surface-sunken')}>{l}</button>)}</div></div>
          {(o.draw === 'ring' || o.draw === 'bars') && <div><span className={label}>Split by</span><SelectField tall label="Split by" className="w-full" value={o.by ?? splits[0]?.id ?? ''} options={splits.map((f) => ({ value: f.id, label: f.name }))} onChange={(by) => put({ by })} /></div>}
        </div>
        <div className="flex min-h-[300px] flex-col rounded-lg border border-line"><p className="border-b border-line px-4 py-4 text-base font-semibold text-ink">{o.name || 'Preview'}</p><Draw x={shown} /></div>
      </div>
    </Win>);
}
