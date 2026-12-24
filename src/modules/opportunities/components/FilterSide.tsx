/** Advanced filters: the status, the smart tags, what people filter by most, and any other field; all of it or one of it. Saved, it's a list with a name. */
import { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { NONE, passes, type Filters } from '@/store/cards';
import { factsOf, nameFor, ready, type Cond, type Op } from '@/store/cardRules';
import type { Opportunity } from '@/types';
import { Button } from '@/components/ui/primitives';
import { Drawer, Field } from '@/components/ui/Drawer';
import { SelectField } from '@/components/ui/SelectField';
import { cx, money } from '@/utils';
import { STATUSES } from '../deals';
import { CondRow, startOf } from './CondRow';
import { Label } from './Label';
import { AndOr } from './SmartTags';

/** What has a place of its own up there. Whatever else is asked for stands below as a rule. */
const PLACES: [string, Op[]][] = [['label', ['is']], ['owner', ['is']], ['source', ['is']], ['tags', ['is']], ['value', ['min', 'max']], ['days', ['min', 'max']], ['created', ['last']], ['task', ['over', 'today', 'next', 'empty']]];

export function FilterSide({ value, deals, naming, onApply, onSave, onClose }: { value: Filters; /** It becomes a new list: the name is asked for right away. */ naming?: boolean; /** All of this pipeline, to count what fits. */ deals: Opportunity[]; onApply: (f: Filters) => void; /** As a list with a name. */ onSave?: (name: string, f: Filters) => void; onClose: () => void }) {
  const s = useStore(), facts = factsOf(s), [f, setF] = useState(value), [name, setName] = useState<string | null>(naming ? '' : null);
  const own = (c: Cond, i: number) => PLACES.some(([field, ops]) => field === c.field && ops.includes(c.op)) && f.conds.findIndex((y) => y.field === c.field && (c.field === 'value' || c.field === 'days' ? y.op === c.op : PLACES.find(([z]) => z === c.field)![1].includes(y.op))) === i;
  const at = (field: string, ...ops: Op[]) => f.conds.findIndex((c, i) => c.field === field && ops.includes(c.op) && own(c, i)), get = (field: string, ...ops: Op[]) => f.conds[at(field, ...ops)]?.value[0] ?? '';
  const put = (c: Cond, ...same: Op[]) => { const i = at(c.field, ...(same.length ? same : [c.op])), out = !c.value.some(Boolean) && !['over', 'today', 'empty'].includes(c.op); setF({ ...f, conds: i < 0 ? (out ? f.conds : [...f.conds, c]) : out ? f.conds.filter((_, j) => j !== i) : f.conds.map((y, j) => (j === i ? c : y)) }); };
  const pick = (field: string, any: string) => { const g = facts.field(field)!; return <Field label={g.name}><SelectField tall label={g.name} className="w-full" value={get(field, 'is')} options={[{ value: '', label: any }, ...g.options!().map(([value, label]) => ({ value, label }))]} onChange={(v) => put({ field, op: 'is', value: v ? [v] : [] })} /></Field>; };
  const amount = (field: string, op: 'min' | 'max', label: string, sign: string) => <Field label={label}><input inputMode="decimal" aria-label={label} className="field !h-10" value={get(field, op)} onChange={(e) => put({ field, op, value: [e.target.value.replace(/[^0-9.]/g, '')] })} placeholder={sign} /></Field>;
  const labels = f.conds[at('label', 'is')]?.value ?? [], task = f.conds[at('task', 'over', 'today', 'next', 'empty')], rest = f.conds.map((c, i) => ({ c, i })).filter(({ c, i }) => !own(c, i));
  const clean: Filters = { ...f, conds: f.conds.filter((c) => ready(c, facts)) }, fit = deals.filter((o) => passes(clean, o, facts)), auto = nameFor(clean.conds, facts), title = name?.trim() || auto, save = () => { if (title) { onSave!(title, clean); onClose(); } };
  return (
    <Drawer open onClose={onClose} title={naming ? 'New list' : 'Advanced filters'} footer={name === null ? <><button onClick={() => setF(NONE)} className="mr-auto h-10 text-sm font-medium text-brand-link">Clear all</button>{onSave && <Button variant="secondary" data-tour="opportunities.saveList" onClick={() => setName('')}>Save as list</Button>}<Button data-tour="opportunities.applyFilters" onClick={() => { onApply(clean); onClose(); }}>Apply</Button></>
      : <span className="flex w-full items-center gap-2"><input autoFocus={!naming} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} placeholder={auto || 'Name of the list'} aria-label="Name of the list" className="field !h-9 min-w-0 flex-1" /><Button variant="secondary" onClick={() => (naming ? onClose() : setName(null))}>{naming ? 'Cancel' : 'Back'}</Button><Button data-tour="opportunities.saveListNow" disabled={!title} onClick={save}>Save list</Button></span>}>
      <div className="space-y-5" data-tour="opportunities.filterPanel">
        <p className="rounded-lg bg-[#eff4ff] px-3 py-2.5 text-sm font-medium text-brand-link" data-tour="opportunities.filterCount">{fit.length} {fit.length === 1 ? 'opportunity' : 'opportunities'}, {money(fit.reduce((n, o) => n + o.monetaryValue, 0))}</p>
        <div><p className="text-sm font-semibold text-ink-strong">Status is</p><div className="mt-1 grid grid-cols-2">{STATUSES.map((x) => <label key={x.value} className="flex h-10 cursor-pointer items-center gap-2.5 text-sm text-ink-strong"><input type="checkbox" className="tick" checked={f.status.includes(x.value)} onChange={() => setF({ ...f, status: f.status.includes(x.value) ? f.status.filter((y) => y !== x.value) : [...f.status, x.value] })} />{x.label}</label>)}</div></div>
        <div className="flex items-center justify-between gap-3 border-t border-line pt-4"><p className="text-sm font-semibold text-ink-strong">{f.any ? 'And one of these fits' : 'And all of these fit'}</p><AndOr any={!!f.any} onChange={(any) => setF({ ...f, any })} /></div>
        <div><p className="text-sm font-semibold text-ink-strong">Smart tag</p><div className="mt-1.5 flex flex-wrap gap-2">{s.smartTags.filter((t) => t.on || labels.includes(t.id)).map((t) => { const on = labels.includes(t.id); return <button key={t.id} type="button" aria-pressed={on} onClick={() => put({ field: 'label', op: 'is', value: on ? labels.filter((x) => x !== t.id) : [...labels, t.id] })} className={cx('flex h-10 items-center gap-1.5 rounded-lg border px-2.5', on ? 'border-brand bg-[#eff4ff]' : 'border-line-strong hover:bg-surface-sunken')}><Label tag={t} />{on && <Check size={15} className="text-brand" />}</button>; })}{!s.smartTags.length && <p className="text-13 text-ink-gray">No smart tag yet.</p>}</div></div>
        {pick('owner', 'Anybody')}
        <div className="grid grid-cols-2 gap-3">{amount('value', 'min', 'Value from', '$')}{amount('value', 'max', 'up to', '$')}</div>
        <div className="grid grid-cols-2 gap-3">{amount('days', 'min', 'Days in this step from', '7')}{amount('days', 'max', 'to at most', '30')}</div>
        <Field label="Next task"><SelectField tall label="Next task" className="w-full" value={task?.op ?? ''} options={[{ value: '', label: 'Any' }, { value: 'over', label: 'Overdue' }, { value: 'today', label: 'Due today' }, { value: 'next', label: 'In the next 7 days' }, { value: 'empty', label: 'No task' }]} onChange={(op) => (op ? put({ field: 'task', op: op as Op, value: op === 'next' ? ['7'] : [] }, 'over', 'today', 'next', 'empty') : setF({ ...f, conds: f.conds.filter((c) => c !== task) }))} /></Field>
        <Field label="Created"><SelectField tall label="Created" className="w-full" value={get('created', 'last')} options={[{ value: '', label: 'Any time' }, ...[...new Set(['1', '7', '30', '90', get('created', 'last')])].filter(Boolean).map((n) => ({ value: n, label: n === '1' ? 'Today' : `Last ${n} days` }))]} onChange={(v) => put({ field: 'created', op: 'last', value: v ? [v] : [] })} /></Field>
        {pick('source', 'Any')}{pick('tags', 'Any')}
        <div><p className="text-sm font-semibold text-ink-strong">More filters</p>
          {rest.length > 0 && <div className="mt-2 space-y-2">{rest.map(({ c, i }) => (c.field === 'label' ? null : <CondRow key={i} cond={c} facts={facts} onChange={(n) => setF({ ...f, conds: f.conds.map((y, j) => (j === i ? n : y)) })} onGone={() => setF({ ...f, conds: f.conds.filter((_, j) => j !== i) })} />))}</div>}
          <button type="button" data-tour="opportunities.addFilter" onClick={() => setF({ ...f, conds: [...f.conds, startOf(facts.fields.find((x) => /^(own|row|c):/.test(x.id)) ?? facts.field('stage')!)] })} className="mt-1 flex h-10 items-center gap-1.5 text-sm font-medium text-brand-link"><Plus size={15} />Add a filter</button></div>
      </div>
    </Drawer>
  );
}
