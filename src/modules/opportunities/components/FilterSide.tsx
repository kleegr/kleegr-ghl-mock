/** Advanced filters: boxes with rules. All rules of a box fit, or all of another box. With a name on top it becomes a list of its own. */
import { useState } from 'react';
import { ChevronDown, Pencil, Plus, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { NONE, type Filters } from '@/store/cards';
import { asks, factsOf, nameFor, OPS, optionsOf, ready, type CardField, type Cond, type Facts, type Op } from '@/store/cardRules';
import type { Opportunity } from '@/types';
import { Choose, OldFoot, OldSide, type Option } from '@/components/ui/Pop';
import { cx } from '@/utils';
import { startOf } from './CondRow';

const EMPTY: Cond = { field: '', op: 'is', value: [] }, same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
/** As the boxes show it: the status is a rule like any other. */
export function boxesOf(f: Filters): Cond[][] {
  const box = (status: string[], conds: Cond[]): Cond[] => [...(status.length ? [{ field: 'status', op: 'is' as Op, value: status }] : []), ...conds];
  return [...(f.any && f.conds.length > 1 ? f.conds.map((c) => box(f.status, [c])) : [box(f.status, f.conds)]), ...(f.or ?? []).map((g) => box(g.status, g.conds))].filter((b) => b.length);
}
export function filtersOf(boxes: Cond[][]): Filters {
  const l = boxes.filter((b) => b.length).map((b) => { const at = b.findIndex((c) => c.field === 'status' && c.op === 'is'); return { status: (at < 0 ? [] : b[at].value) as Opportunity['status'][], conds: b.filter((_, i) => i !== at) }; });
  if (!l.length) return NONE; const [main, ...or] = l; return or.length ? (l.every((g) => g.conds.length === 1 && same(g.status, main.status)) ? { status: main.status, any: true, conds: l.flatMap((g) => g.conds) } : { ...main, or }) : main;
}

const WORDS: Partial<Record<Op, string>> = { is: 'Is any of', not: 'Is none of', has: 'Contains', more: 'Is greater than', less: 'Is less than', min: 'Is at least', max: 'Is at most', before: 'Is before', after: 'Is after', last: 'In the last', next: 'In the next', today: 'Is today', over: 'Is past', empty: 'Is empty', filled: 'Is not empty' };
const words = (f: CardField | undefined, op: Op) => (op === 'is' && f && asks(f, 'is') !== 'pick' ? 'Is' : op === 'not' && f && asks(f, 'not') !== 'pick' ? 'Is not' : WORDS[op] ?? op);
const BOX = '[&>button]:!min-h-[40px] [&>button]:!border-line-strong [&>button]:!px-3 [&>button]:!text-sm', IN = 'h-10 w-full min-w-0 rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink outline-none placeholder:text-ink-gray focus:border-[#84adff] focus:ring-4 focus:ring-[#d1e0ff]';

function Row({ c, facts, labels, onChange, onDrop }: { c: Cond; facts: Facts; labels: [string, string][]; onChange: (c: Cond) => void; onDrop: () => void }) {
  const tag = c.field === 'label', f = facts.field(c.field), fields: Option[] = [{ value: 'label', label: 'Smart tags', group: 'Opportunity' }, ...facts.fields.filter((x) => !x.hidden).map((x) => ({ value: x.id, label: x.name, group: x.group }))], ops: Op[] = tag ? ['is', 'not'] : f ? OPS[f.kind] : [], what = tag ? 'pick' : f ? asks(f, c.op) : 'words', v = c.value[0] ?? '';
  const pickField = (id: string) => { if (id === c.field) return; const g = facts.field(id); onChange(id === 'label' ? { field: 'label', op: 'is', value: [] } : { ...startOf(g!), value: g!.kind === 'yesno' ? ['yes'] : [] }); }, pickOp = (op: Op) => onChange({ ...c, op, value: f && asks(f, op) !== what ? [] : c.value }), unit = f && ['last', 'next'].includes(c.op) ? 'days' : f?.kind === 'days' ? 'days' : '';
  return (
    <div data-tour="opportunities.rule">
      <div className="grid grid-cols-[218fr_258fr] gap-2">
        <span className="relative block"><Choose label="Field" className={cx(BOX, '[&>button>svg:last-child]:hidden', !c.field && '[&>button]:!border-[#fda29b]')} width={300} value={c.field} options={fields} search="Search fields" hint="Select" onPick={([id]) => pickField(id)} /><Pencil size={16} className="pointer-events-none absolute right-3 top-3 text-ink-gray" />{!c.field && <span className="mt-1 block text-xs text-bad">Field cannot be empty</span>}</span>
        {c.field ? <Choose label="Rule" className={BOX} value={c.op} options={ops.map((op) => ({ value: op, label: words(tag ? undefined : f, op) }))} onPick={([op]) => pickOp(op as Op)} /> : <span className="flex h-10 items-center justify-between rounded-lg border border-line bg-[#f9fafb] px-3 text-sm text-ink-subtle">Select<ChevronDown size={14} /></span>}
      </div>
      <div className="mt-3 flex items-start justify-between gap-4">
        <span className="relative block w-[384px] min-w-0">
          {what === 'pick' ? <Choose label="Value" many={f?.kind !== 'yesno'} className={BOX} value={c.value} hint="Please select" search={(tag ? labels : optionsOf(f!)).length > 6 ? 'Search...' : undefined} options={(tag ? labels : optionsOf(f!)).map(([value, label]) => ({ value, label }))} onPick={(value) => onChange({ ...c, value })} />
            : what === 'day' ? <input type="date" aria-label="Value" value={v} onChange={(e) => onChange({ ...c, value: [e.target.value] })} className={IN} />
            : what === 'nothing' ? null
            : <>{f?.kind === 'money' && <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-ink-gray">$</span>}<input aria-label="Value" disabled={!c.field} inputMode={what === 'number' ? 'decimal' : undefined} value={v} onChange={(e) => onChange({ ...c, value: [what === 'number' ? e.target.value.replace(/[^0-9.]/g, '') : e.target.value] })} placeholder="Please Input" className={cx(IN, f?.kind === 'money' && '!pl-7')} />{unit && <span className="pointer-events-none absolute right-3 top-2.5 text-sm text-ink-gray">{unit}</span>}</>}
        </span>
        <button type="button" onClick={onDrop} aria-label={`Take out: ${tag ? 'Smart tags' : f?.name ?? 'the empty one'}`} className="grid h-10 w-9 shrink-0 place-items-center rounded-lg border border-line-strong bg-surface text-ink-muted hover:bg-surface-sunken hover:text-bad"><Trash2 size={17} /></button>
      </div>
    </div>);
}

export function FilterSide({ value, naming, onApply, onSave, onClose }: { value: Filters; /** It becomes a new list: its name stands on top. */ naming?: boolean; onApply: (f: Filters) => void; onSave?: (name: string, f: Filters) => void; onClose: () => void }) {
  const s = useStore(), facts = factsOf(s), [boxes, setBoxes] = useState<Cond[][]>(() => boxesOf(value)), [name, setName] = useState(''), labels = s.smartTags.filter((t) => t.on).map((t): [string, string] => [t.id, t.name.replace(/\{days\}/g, '…').replace(/\{value\}/g, '$…')]);
  const put = (i: number, box: Cond[]) => setBoxes(box.length ? boxes.map((b, j) => (j === i ? box : b)) : boxes.filter((_, j) => j !== i)), clean = filtersOf(boxes.map((b) => b.filter((c) => ready(c, facts)))), bare = boxes.some((b) => b.some((c) => !c.field)), title = name.trim() || nameFor(clean.conds, facts) || 'New list';
  return (
    <OldSide title={naming ? 'New smart list' : 'Advanced filters'} width={550} tour="opportunities.filterPanel" onClose={onClose}
      footer={<><button type="button" disabled={!boxes.length} onClick={() => setBoxes([])} className="mr-auto h-10 px-1 text-sm font-semibold text-ink-strong disabled:opacity-40">Clear all</button><OldFoot onClick={onClose}>Cancel</OldFoot>{naming ? <OldFoot main tour="opportunities.saveListNow" off={bare} onClick={() => { onSave?.(title, clean); onClose(); }}>Save</OldFoot> : <OldFoot main tour="opportunities.applyFilters" off={bare} onClick={() => { onApply(clean); onClose(); }}>Apply</OldFoot>}</>}>
      {naming && <label className="mb-5 block text-sm font-medium text-ink-strong">Smart list name<input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder={title} aria-label="Name of the list" className={cx(IN, 'mt-1.5')} /></label>}
      {boxes.map((box, i) => (
        <div key={i}>
          {i > 0 && <p className="relative my-3.5 flex justify-center before:absolute before:inset-x-0 before:top-1/2 before:h-px before:bg-line"><span className="relative rounded-full border border-line bg-[#f9fafb] px-2.5 text-xs font-medium leading-6 text-ink-gray">OR</span></p>}
          <div data-tour="opportunities.filterBox" className="rounded-lg border border-[#f2f4f7] bg-[#f9fafb] p-2">
            {box.map((c, j) => <div key={j}>{j > 0 && <p className="py-2 pl-1 text-xs font-medium text-ink-gray">AND</p>}<Row c={c} facts={facts} labels={labels} onChange={(n) => put(i, box.map((x, k) => (k === j ? n : x)))} onDrop={() => put(i, box.filter((_, k) => k !== j))} /></div>)}
            <button type="button" onClick={() => put(i, [...box, EMPTY])} className="mt-2 flex h-9 items-center gap-1.5 px-1.5 text-sm font-semibold text-ink-strong hover:text-ink"><Plus size={17} />Add nested filter</button>
          </div>
        </div>))}
      <button type="button" data-tour="opportunities.addFilter" onClick={() => setBoxes([...boxes, [EMPTY]])} className={cx('flex h-9 items-center gap-1.5 rounded-lg border border-line-strong px-3.5 text-sm font-semibold text-ink-strong hover:bg-surface-sunken', boxes.length > 0 && 'mt-4')}><Plus size={17} />Add filter</button>
    </OldSide>);
}
