/** What stands on a card: the picked fields in their order, the rest to add, the shape of the card, and the small signs at its foot. */
import { useState } from 'react';
import { CalendarPlus, FileText, MessageCircleMore, PhoneCall, Plus, Search, SquareCheck, Tag, X, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { MOST, SIGNS, type CardLook, type CardShape, type Sign } from '@/store/cards';
import { factsOf } from '@/store/cardRules';
import { Button } from '@/components/ui/primitives';
import { Drawer } from '@/components/ui/Drawer';
import { useGo } from '@/components/shell/useGo';
import { cx } from '@/utils';
import { Label, Switch } from './Label';
import { Sorted } from './Sorted';

export const SIGN: Record<Sign, [LucideIcon, string]> = { call: [PhoneCall, 'Call'], chat: [MessageCircleMore, 'Conversation'], tags: [Tag, 'Tags'], notes: [FileText, 'Notes'], tasks: [SquareCheck, 'Tasks'], appointments: [CalendarPlus, 'Appointments'] };
const SHAPES: [CardShape, string, string][] = [['default', 'Default', 'Names and values'], ['compact', 'Compact', 'Only what is filled in'], ['plain', 'Unlabeled', 'Values without names']];

export function FieldSide({ onTags, onClose }: { onTags: () => void; onClose: () => void }) {
  const s = useStore(), go = useGo(), facts = factsOf(s), [l, setL] = useState<CardLook>(s.cardLook[0]), [q, setQ] = useState('');
  const picked = l.fields.map((id) => facts.field(id)).filter((f): f is NonNullable<typeof f> => !!f), full = picked.length >= MOST, w = q.trim().toLowerCase();
  const rest = facts.fields.filter((f) => !f.hidden && !l.fields.includes(f.id) && `${f.name} ${f.group}`.toLowerCase().includes(w)), groups = [...new Set(rest.map((f) => f.group))];
  const set = (fields: string[]) => setL({ ...l, fields }), keep = () => { if (l !== s.cardLook[0]) s.setCard({ fields: picked.map((f) => f.id), shape: l.shape, signs: l.signs, face: l.face }); };
  const head = 'mb-2 mt-6 flex items-baseline justify-between text-sm font-semibold text-ink';
  return (
    <Drawer open onClose={onClose} title="Manage fields" footer={<><button onClick={() => go('/settings/custom-fields')} className="mr-auto h-10 text-sm font-medium text-brand-link">Add custom field</button><Button variant="secondary" onClick={onClose}>Cancel</Button><Button data-tour="opportunities.applyFields" onClick={() => { keep(); onClose(); }}>Apply</Button></>}>
      <div data-tour="opportunities.fieldPanel">
        <p className={cx(head, '!mt-0')}>Card layout</p>
        <div role="radiogroup" aria-label="Card layout" className="grid grid-cols-3 gap-2">{SHAPES.map(([k, name, line]) => <button key={k} type="button" role="radio" aria-checked={l.shape === k} aria-label={name} onClick={() => setL({ ...l, shape: k })} className={cx('rounded-lg border p-2.5 text-left', l.shape === k ? 'border-brand bg-[#eff4ff]' : 'border-line hover:bg-surface-sunken')}><span className={cx('block text-13 font-semibold', l.shape === k ? 'text-brand-link' : 'text-ink')}>{name}</span><span className="mt-0.5 block text-xs text-ink-gray">{line}</span></button>)}</div>
        <p className={head}>On the card<span className="text-13 font-normal text-ink-gray">{picked.length} of {MOST}</span></p>
        {picked.length > 0 ? <Sorted items={picked} name={(f) => f.name} tour="opportunities.pickedFields" onMove={(id, to) => { const n = picked.map((f) => f.id).filter((x) => x !== id); n.splice(to, 0, id); set(n); }}>{(f) => <><span className="min-w-0 flex-1 truncate text-sm text-ink-strong">{f.name}</span><button type="button" aria-label={`Take ${f.name} off`} onClick={() => set(picked.map((x) => x.id).filter((x) => x !== f.id))} className="grid h-11 w-10 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-ink"><X size={16} /></button></>}</Sorted> : <p className="rounded-lg border border-line px-3 py-4 text-sm text-ink-gray">Only the name stands on the card.</p>}
        <p className={head}>Add fields</p>
        <label className="field flex !h-10 items-center gap-2 text-ink-gray"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search fields" aria-label="Search fields" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" />{q && <button type="button" aria-label="Clear" onClick={() => setQ('')}><X size={15} /></button>}</label>
        {full && <p className="mt-2 text-13 font-medium text-warn">{MOST} is the most a card holds. Take one off first.</p>}
        {groups.map((g) => <div key={g} className="mt-3"><p className="text-13 font-medium text-ink-gray">{g}</p><div className="mt-1">{rest.filter((f) => f.group === g).map((f) => <button key={f.id} type="button" data-id={f.id} disabled={full} onClick={() => set([...picked.map((x) => x.id), f.id])} className="flex h-11 w-full items-center gap-2.5 border-b border-line text-left text-sm text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle"><Plus size={16} className="shrink-0 text-brand-link" /><span className="min-w-0 flex-1 truncate">{f.name}</span></button>)}</div></div>)}
        {!groups.length && <p className="mt-3 text-sm text-ink-gray">No field has that name.</p>}
        <p className={head}>Quick actions<span className="text-13 font-normal text-ink-gray">at the foot of the card</span></p>
        <div className="flex flex-wrap gap-2">{SIGNS.map((k) => { const [Icon, name] = SIGN[k], on = l.signs.includes(k); return <button key={k} type="button" aria-pressed={on} onClick={() => setL({ ...l, signs: SIGNS.filter((x) => (x === k ? !on : l.signs.includes(x))) })} className={cx('flex h-10 items-center gap-1.5 rounded-full border px-3 text-13 font-medium', on ? 'border-[#b2ccff] bg-[#eff4ff] text-brand-link' : 'border-line-strong text-ink-gray hover:bg-surface-sunken')}><Icon size={15} />{name}</button>; })}</div>
        <div className="mt-3 flex items-center justify-between text-sm text-ink-strong">Owner's initials at the top<Switch on={l.face} label="Owner's initials at the top" onChange={(face) => setL({ ...l, face })} /></div>
        <p className={head}>Smart tags</p>
        <div className="flex flex-wrap items-center gap-1.5">{s.smartTags.filter((t) => t.on).map((t) => <Label key={t.id} tag={t} />)}<button type="button" data-tour="opportunities.toTags" onClick={() => { keep(); onTags(); }} className="ml-1 h-9 text-sm font-medium text-brand-link">Change</button></div>
      </div>
    </Drawer>
  );
}
