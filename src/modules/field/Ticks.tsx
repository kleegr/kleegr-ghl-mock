import type { Visit } from '@/types';
import { cx } from '@/utils';
import { Tick } from './bits';
import { act } from './useField';

/** The points of a visit's checklists: a tick, a line to write, one to pick or a date. Also stands on the worker's phone. */
export function Ticks({ v, big }: { v: Visit; big?: boolean }) {
  const row = cx('border-b border-line last:border-b-0', big ? 'min-h-[44px]' : 'min-h-[42px]'), put = (id: string, value: string) => act().fillVisit(v.id, id, value);
  return (
    <>{v.checklist.map((c) => {
      const must = c.must && <span className="ml-1 text-xs text-bad" title="Has to be done">*</span>;
      if (!c.kind || c.kind === 'check') return <Tick key={c.id} on={c.done} onChange={() => act().tickVisit(v.id, c.id)} tour="field.check" className={row}><span className={c.done ? 'text-ink-gray line-through' : ''}>{c.title}</span>{must}</Tick>;
      return (
        <label key={c.id} data-tour="field.check.fill" className={cx('block py-2.5', row)}><span className="mb-1.5 block text-sm text-ink">{c.title}{must}</span>
          {c.kind === 'choice' ? <select className="field h-9 rounded-lg" value={c.value ?? ''} onChange={(e) => put(c.id, e.target.value)}><option value="">Pick one</option>{(c.options ?? []).map((o) => <option key={o}>{o}</option>)}</select>
            : <input className="field h-9 rounded-lg" type={c.kind === 'date' ? 'date' : 'text'} value={c.value ?? ''} onChange={(e) => put(c.id, e.target.value)} />}
        </label>);
    })}</>
  );
}
