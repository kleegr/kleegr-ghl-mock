/** One rule: the field, what has to be true of it, and the amount, the day or the one it asks for. In the filters and in a smart tag. */
import { X } from 'lucide-react';
import { asks, opWords, optionsOf, OPS, type CardField, type Cond, type Facts, type Op } from '@/store/cardRules';
import { SelectField } from '@/components/ui/SelectField';

/** A field picked anew starts with the word people mean most. */
export const startOf = (f: CardField): Cond => ({ field: f.id, op: OPS[f.kind][0], value: f.kind === 'yesno' ? ['yes'] : f.options && asks(f, OPS[f.kind][0]) === 'pick' ? [f.options()[0]?.[0] ?? ''] : [''] });

export function CondRow({ cond, facts, onChange, onGone }: { cond: Cond; facts: Facts; onChange: (c: Cond) => void; onGone?: () => void }) {
  const f = facts.field(cond.field); if (!f) return null; const what = asks(f, cond.op), v = cond.value[0] ?? '', groups = [...new Set(facts.fields.map((x) => x.group))];
  const pickField = (id: string) => { const g = facts.field(id); if (g) onChange(startOf(g)); };
  const pickOp = (op: Op) => { const now = asks(f, op); onChange({ ...cond, op, value: now === what ? cond.value : now === 'pick' ? [optionsOf(f)[0]?.[0] ?? ''] : [''] }); };
  return (
    <div data-tour="opportunities.rule" className="rounded-lg border border-line bg-surface p-2.5">
      <div className="flex items-center gap-1.5">
        <span className="relative min-w-0 flex-1">
          <select aria-label="Field" value={cond.field} onChange={(e) => pickField(e.target.value)} className="field !h-10 cursor-pointer truncate font-medium">{groups.map((g) => <optgroup key={g} label={g}>{facts.fields.filter((x) => x.group === g).map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</optgroup>)}</select>
        </span>
        {onGone && <button type="button" onClick={onGone} aria-label={`Take out: ${f.name}`} className="grid h-10 w-10 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-ink"><X size={17} /></button>}
      </div>
      <div className="mt-2 flex gap-2">
        {OPS[f.kind].length > 1 && <SelectField tall label="Rule" className={what === 'nothing' ? 'w-full' : 'w-[46%] shrink-0'} value={cond.op} options={OPS[f.kind].map((op) => ({ value: op, label: opWords(f.kind, op) }))} onChange={pickOp} />}
        {what === 'number' && <span className="relative min-w-0 flex-1">{f.kind === 'money' && <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-sm text-ink-gray">$</span>}<input inputMode="decimal" aria-label="Amount" value={v} onChange={(e) => onChange({ ...cond, value: [e.target.value.replace(/[^0-9.]/g, '')] })} placeholder={f.kind === 'money' ? '5,000' : '7'} className={`field !h-10 ${f.kind === 'money' ? '!pl-6' : ''}`} />{(f.kind === 'days' || f.kind === 'date') && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-13 text-ink-gray">days</span>}</span>}
        {what === 'day' && <input type="date" aria-label="Day" value={v} onChange={(e) => onChange({ ...cond, value: [e.target.value] })} className="field !h-10 min-w-0 flex-1" />}
        {what === 'pick' && <SelectField tall label="Which one" className="min-w-0 flex-1" value={v} options={optionsOf(f).map(([value, label]) => ({ value, label }))} onChange={(x) => onChange({ ...cond, value: [x] })} />}
        {what === 'words' && <input aria-label="Words" value={v} onChange={(e) => onChange({ ...cond, value: [e.target.value] })} placeholder="Words" className="field !h-10 min-w-0 flex-1" />}
      </div>
    </div>
  );
}
