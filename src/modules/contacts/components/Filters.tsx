/** "Filters": groups of conditions. Within a group all of them fit, between groups one is enough. */
import { useState } from 'react';
import { CopyPlus, Filter, Plus, Trash2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Choose, Foot, Side, type Option } from '@/components/ui/Pop';
import { cx } from '@/utils';
import { DAYS, listFields, newId, noValue, opsOf, ready, rule, type Group, type ListField, type Rule } from '../list';

export const fieldOptions = (l: ListField[]): Option[] => l.filter((f) => f.id !== 'name').map((f) => ({ value: f.id, label: f.name, icon: f.icon, group: f.group }));
const MONTHS = Array.from({ length: 12 }, (_, i) => ({ value: String(i + 1), label: new Date(2026, i, 1).toLocaleDateString('en-US', { month: 'long' }) }));
const IN = 'h-8 w-full min-w-0 rounded-lg border border-line bg-surface px-2.5 text-13 text-ink outline-none placeholder:text-ink-gray focus:border-[#84adff] focus:ring-4 focus:ring-[#d1e0ff]/60';

/** What it has to be: words, a number, a day, or one of what there is. */
export function Value({ r, f, onChange }: { r: Rule; f: ListField; onChange: (value: string[]) => void }) {
  if (noValue(r.op)) return <span className="flex-1" />;
  if (f.kind === 'date') {
    const asks = DAYS.find((d) => d[0] === r.value[0])?.[2], day = (i: number) => <input key={i} type="date" aria-label={i > 1 ? 'Until' : 'Which day'} value={r.value[i] ?? ''} onChange={(e) => { const v = [...r.value]; v[i] = e.target.value; onChange(v); }} className={IN} />;
    return <span className="flex min-w-0 flex-1 items-center gap-1.5"><Choose label="When" className="min-w-[128px] flex-1" value={r.value[0] ?? ''} hint="Select a date" options={DAYS.map(([value, label]) => ({ value, label }))} onPick={([v]) => onChange([v, ...(DAYS.find((d) => d[0] === v)?.[2] === 'days' ? ['30'] : [])])} />
      {asks === 'days' && <><input type="number" min={1} aria-label="How many days" value={r.value[1] ?? ''} onChange={(e) => onChange([r.value[0], e.target.value])} className={cx(IN, '!w-16')} /><span className="shrink-0 text-13 text-ink-gray">days{r.value[0] === 'more' || r.value[0] === 'less' ? ' ago' : ''}</span></>}
      {(asks === 'date' || asks === 'dates') && day(1)}{asks === 'dates' && day(2)}{asks === 'month' && <Choose label="Which month" className="flex-1" value={r.value[1] ?? ''} options={MONTHS} hint="Month" onPick={([v]) => onChange([r.value[0], v])} />}</span>;
  }
  if (f.kind === 'yesno') return <Choose label="Yes or no" className="flex-1" value={r.value[0] ?? ''} hint="Select" options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} onPick={onChange} />;
  if (f.options) return <Choose label={`Which ${f.name.toLowerCase()}`} many className="min-w-0 flex-1" value={r.value} hint={`Select ${f.id === 'tags' ? 'tag' : f.name.toLowerCase()}`} options={f.options().map(([value, label]) => ({ value, label }))} onPick={onChange} search="Search..." />;
  return <input type={f.kind === 'text' ? 'text' : 'number'} aria-label="Value" autoFocus={matchMedia('(pointer: fine)').matches && !r.value.length} value={r.value[0] ?? ''} onChange={(e) => onChange([e.target.value])} placeholder="Enter a value" className={cx(IN, 'flex-1')} />;
}
/** One line: Where, a field, how, and what. */
export function Line({ r, at, fields, onChange, onCopy, onDrop }: { r: Rule; at: number; fields: ListField[]; onChange: (r: Rule) => void; onCopy?: () => void; onDrop: () => void }) {
  const f = fields.find((x) => x.id === r.field) ?? fields[1], sign = 'grid h-8 w-7 shrink-0 place-items-center rounded-md text-ink-gray hover:bg-[#f2f4f7] hover:text-ink';
  return (
    <div data-rule className="flex items-start gap-2 max-[620px]:flex-wrap">
      <span className="w-11 shrink-0 pl-0.5 text-[12.5px] font-medium leading-8 text-ink-subtle">{at ? 'And' : 'Where'}</span>
      <Choose label="Field" className="w-[188px] shrink-0 max-[620px]:min-w-0 max-[620px]:flex-1" width={280} value={f.id} options={fieldOptions(fields)} search="Search fields..." onPick={([id]) => { const k = fields.find((x) => x.id === id)!.kind; onChange({ ...r, field: id, op: opsOf(k)[0][0], value: [] }); }} />
      <Choose label="Rule" className="w-[151px] shrink-0 max-[620px]:min-w-0 max-[620px]:flex-1" value={r.op} options={opsOf(f.kind).map(([value, label]) => ({ value, label }))} onPick={([op]) => onChange({ ...r, op, value: noValue(op) ? [] : r.value })} />
      <Value r={r} f={f} onChange={(value) => onChange({ ...r, value })} />
      <span className="flex shrink-0">{onCopy && <button type="button" onClick={onCopy} aria-label="Copy this condition" title="Copy" className={sign}><CopyPlus size={15} /></button>}<button type="button" onClick={onDrop} aria-label="Take this condition off" title="Delete" className={sign}><Trash2 size={15} /></button></span>
    </div>);
}

export function Filters({ start, onApply, onClose }: { start: Group[]; onApply: (g: Group[]) => void; onClose: () => void }) {
  const s = useStore(), { list, field } = listFields(s), [groups, setGroups] = useState<Group[]>(start), [at, setAt] = useState(start[0]?.id ?? ''), [first, setFirst] = useState(false);
  const set = (g: Group) => setGroups(groups.map((x) => (x.id === g.id ? g : x)).filter((x) => x.rules.length)), blank = () => rule('source', opsOf('choice')[0][0]), active = groups.reduce((n, g) => n + g.rules.filter((r) => ready(r, field(r.field))).length, 0);
  const add = (id?: string) => { const g = { id: newId('g'), rules: [id ? rule(id, opsOf(field(id)!.kind)[0][0]) : blank()] }; setGroups([...groups, g]); setAt(g.id); };
  const plus = 'flex h-8 items-center gap-1 rounded-md px-1.5 text-13 font-medium text-brand-link hover:bg-brand-soft', sign = 'grid h-7 w-7 place-items-center rounded-md text-ink-gray hover:bg-[#f2f4f7] hover:text-ink';
  return (
    <Side title="Filters" pill={active ? `${active} active` : undefined} line={groups.length > 1 ? 'Contacts that match any group' : 'Contacts that match every condition'} width={820} tour="contacts.filters" onClose={onClose}
      footer={<>{groups.length > 0 && <button type="button" onClick={() => setGroups([])} className="text-13 font-medium text-ink-gray hover:text-ink">Clear all</button>}<span className="flex-1" /><Foot onClick={onClose}>Cancel</Foot><Foot main tour="contacts.applyFilters" onClick={() => { onApply(groups.map((g) => ({ ...g, rules: g.rules.filter((r) => ready(r, field(r.field))) })).filter((g) => g.rules.length)); onClose(); }}>Apply filters</Foot></>}>
      {!groups.length ? (
        <div className="flex min-h-full flex-col items-center justify-center rounded-xl border border-dashed border-line-strong bg-[#fcfcfd] px-6 py-10 text-center">
          <span className="grid h-9 w-9 place-items-center rounded-[10px] bg-brand-soft text-brand"><Filter size={17} /></span><p className="mt-3 text-sm font-semibold text-ink">No filters applied</p><p className="mt-1 max-w-[340px] text-[12.5px] leading-[18px] text-ink-gray">Add a condition to narrow the list. Conditions in a group must all match; add more groups to match any of them.</p>
          {!first ? <button type="button" data-tour="contacts.addFilter" onClick={() => setFirst(true)} className="mt-4 flex h-8 items-center gap-1 rounded-lg bg-brand px-3.5 text-13 font-semibold text-white hover:bg-brand-link"><Plus size={15} />Add filter</button>
            : <Choose label="Field" opened onShut={() => setTimeout(() => setFirst(false))} className="mt-4 w-[280px] text-left" value="" hint="Pick a field" options={fieldOptions(list)} search="Search fields..." onPick={([id]) => { add(id); setFirst(false); }} />}
        </div>
      ) : groups.map((g, i) => (
        <div key={g.id}>
          {i > 0 && <p className="my-2.5 flex items-center gap-3 before:h-px before:flex-1 before:bg-line after:h-px after:flex-1 after:bg-line"><span className="rounded-full border border-[#fedf89] bg-[#fffaeb] px-2 text-11 font-bold leading-[18px] text-[#b54708]">OR</span></p>}
          <section onPointerDown={() => setAt(g.id)} className={cx('rounded-xl border bg-surface', at === g.id ? 'border-[#d1e0ff] shadow-[0_0_0_3px_rgba(209,224,255,.35)]' : 'border-line')}>
            <header className="flex h-10 items-center gap-2 border-b border-line pl-3 pr-2 text-[12.5px] text-ink-muted"><span className="grid h-5 w-5 place-items-center rounded-md bg-[#f2f4f7] text-11 font-semibold">{i + 1}</span>Match all of these<span className="text-xs text-ink-subtle">{g.rules.filter((r) => ready(r, field(r.field))).length} of {g.rules.length} set</span><span className="flex-1" /><button type="button" aria-label="Copy this group" title="Copy" onClick={() => setGroups([...groups, { id: newId('g'), rules: g.rules.map((r) => ({ ...r, id: newId() })) }])} className={sign}><CopyPlus size={15} /></button><button type="button" aria-label="Take this group off" title="Delete" onClick={() => setGroups(groups.filter((x) => x !== g))} className={sign}><Trash2 size={15} /></button></header>
            <div className="space-y-2 p-3">{g.rules.map((r, k) => <Line key={r.id} r={r} at={k} fields={list} onChange={(x) => set({ ...g, rules: g.rules.map((y) => (y === r ? x : y)) })} onCopy={() => set({ ...g, rules: g.rules.flatMap((y) => (y === r ? [y, { ...y, id: newId() }] : [y])) })} onDrop={() => set({ ...g, rules: g.rules.filter((y) => y !== r) })} />)}
              <button type="button" onClick={() => set({ ...g, rules: [...g.rules, blank()] })} className={plus}><Plus size={15} />Add condition</button></div>
          </section>
        </div>))}
      {groups.length > 0 && <button type="button" onClick={() => add()} className="mt-3 flex h-[30px] items-center gap-1 rounded-lg border border-dashed border-line-strong px-3 text-13 font-medium text-brand-link hover:bg-brand-soft"><Plus size={14} />Add OR group</button>}
    </Side>);
}
