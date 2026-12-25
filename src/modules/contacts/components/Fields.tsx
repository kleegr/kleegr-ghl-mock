/** "Manage fields": what stands in the table and in which order, and everything else there is to put in. */
import { useState } from 'react';
import { ChevronDown, ChevronRight, Eye, EyeOff, Lock, Plus, Search, SquarePen, Variable } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { Foot, Side, useShut } from '@/components/ui/Pop';
import { Sorted } from '@/modules/opportunities/components/Sorted';
import { cx } from '@/utils';
import { DYNAMIC, listFields, useList, type ListField } from '../list';

export function Fields({ start, onApply, onClose, dynamic }: { start: string[]; onApply: (columns: string[]) => void; onClose: () => void; /** Opens on the columns that work something out. */ dynamic?: boolean }) {
  const s = useStore(), added = useList((l) => l.dynamic), addDynamic = useList((l) => l.addDynamic), go = useGo(), { list, field } = listFields(s);
  const [ids, setIds] = useState(start), [q, setQ] = useState(''), [open, setOpen] = useState<string[]>([]), [menu, setMenu] = useState<'new' | 'dynamic' | null>(dynamic ? 'dynamic' : null); useShut(!!menu, () => setMenu(null));
  const shown = ids.map(field).filter((f): f is ListField => !!f), w = q.trim().toLowerCase(), rest = list.filter((f) => f.id !== 'name' && !ids.includes(f.id) && f.name.toLowerCase().includes(w)), groups = ['Associations', ...new Set(rest.map((f) => f.group))].filter((g, i, l) => l.indexOf(g) === i && rest.some((f) => f.group === g)), changed = ids.join() !== start.join();
  const put = (id: string) => setIds([...ids, id]), take = (id: string) => setIds(ids.filter((x) => x !== id)), eye = 'grid h-8 w-8 shrink-0 place-items-center rounded-md hover:bg-[#f2f4f7]', head = 'flex items-center gap-2 text-[12.5px] font-semibold text-ink', pill = 'rounded-full bg-[#f2f4f7] px-1.5 text-11 font-medium leading-[18px] text-ink-muted';
  const words = (f: ListField) => <><f.icon size={14} className="shrink-0 text-ink-gray" /><span className="min-w-0 truncate text-13 text-ink">{f.name}</span><span className="min-w-0 flex-1 truncate text-xs text-ink-subtle">{f.group}</span></>;
  return (
    <Side title="Manage fields" pill={`${ids.length + 1} shown`} line="Drag to reorder. Apply updates the list." width={440} tour="contacts.fields" onClose={onClose}
      footer={<><span data-pop className="relative"><button type="button" onClick={() => setMenu(menu ? null : 'new')} className="flex h-8 items-center gap-1 rounded-md px-1.5 text-13 font-semibold text-brand-link hover:bg-brand-soft"><Plus size={15} />New<ChevronDown size={14} className={cx('transition-transform', menu && 'rotate-180')} /></button>
          {menu && <span className="animate-pop absolute bottom-full left-0 z-20 mb-2 block w-[290px] rounded-xl border border-line bg-surface p-1 shadow-pop">{menu === 'new' ? <>
            {([[SquarePen, 'Custom field', 'Store new data on every record', () => { onClose(); go('/settings/fields'); }], [Variable, 'Dynamic column', 'Work out a value from other fields', () => setMenu('dynamic')]] as const).map(([Icon, name, line, run]) => <button key={name} type="button" onClick={run} className="flex w-full items-start gap-2.5 rounded-lg p-2.5 text-left hover:bg-[#f2f4f7]"><Icon size={16} className="mt-0.5 text-brand" /><span><span className="block text-13 font-semibold text-ink">{name}</span><span className="block text-xs text-ink-gray">{line}</span></span></button>)}</>
            : DYNAMIC.filter((d) => !ids.includes(d.id)).map((d) => <button key={d.id} type="button" onClick={() => { if (!added.includes(d.id)) addDynamic(d.id); put(d.id); setMenu(null); }} className="block w-full rounded-lg px-2.5 py-2 text-left hover:bg-[#f2f4f7]"><span className="block text-13 font-semibold text-ink">{d.name}</span><span className="block text-xs text-ink-gray">{d.about}</span></button>)}</span>}</span>
        <span className="flex-1" /><Foot onClick={onClose}>Cancel</Foot><Foot main off={!changed} tour="contacts.applyFields" onClick={() => { onApply(ids); onClose(); }}>Apply</Foot></>}>
      <label className="flex h-9 items-center gap-2 rounded-lg border border-line px-3 text-ink-subtle focus-within:border-[#84adff]"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search field" aria-label="Search field" className="min-w-0 flex-1 bg-transparent text-13 text-ink outline-none placeholder:text-ink-gray" /></label>
      <p className={cx(head, 'mb-1 mt-4')}>Fields in table<span className={pill}>{ids.length + 1}</span><button type="button" disabled={!ids.length} onClick={() => setIds([])} className="ml-auto text-[12.5px] font-medium text-ink-gray hover:text-ink disabled:text-ink-subtle">Hide all</button></p>
      <div className="flex h-[35px] items-center gap-2 pr-1"><Lock size={12} className="mx-1.5 shrink-0 text-ink-subtle" />{words(list[0])}</div>
      <Sorted bare high={35} items={shown.filter((f) => f.name.toLowerCase().includes(w))} name={(f) => f.name} tour="contacts.shownFields" onMove={(id, to) => { const l = ids.filter((x) => x !== id); l.splice(to, 0, id); setIds(l); }}>{(f) => <span className="flex min-w-0 flex-1 items-center gap-2">{words(f)}<button type="button" aria-label={`Hide ${f.name}`} title="Hide" onClick={() => take(f.id)} className={cx(eye, 'text-ink-gray')}><Eye size={14} /></button></span>}</Sorted>
      <div className="-mx-5 my-3 h-px bg-line" />
      <p className={cx(head, 'mb-1')}>Hidden fields<span className={pill}>{rest.length}</span></p>
      {groups.map((g) => { const on = !!w || open.includes(g), l = rest.filter((f) => f.group === g); return <div key={g}><button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== g) : [...open, g])} className="flex h-[34px] w-full items-center gap-2 rounded-md pr-2 text-left text-13 text-ink hover:bg-surface-sunken"><ChevronRight size={14} className={cx('text-ink-subtle transition-transform', on && 'rotate-90')} />{g}<span className="ml-auto text-xs text-ink-subtle">{l.length}</span></button>
        {on && l.map((f) => <div key={f.id} data-id={f.id} className="flex h-[35px] items-center gap-2 pl-6 pr-1"><f.icon size={14} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 truncate text-13 text-ink">{f.name}</span><button type="button" aria-label={`Show ${f.name}`} title="Show" onClick={() => put(f.id)} className={cx(eye, 'text-ink-subtle hover:text-ink')}><EyeOff size={14} /></button></div>)}</div>; })}
      {!groups.length && <p className="py-4 text-center text-13 text-ink-gray">{w ? 'No other field has that name' : 'Every field is in the table'}</p>}
    </Side>);
}
