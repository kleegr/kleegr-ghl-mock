/** "Customize card": how a card looks, the fields on it in their order, and the small signs at its foot. The card on top shows it while he picks. */
import { useState } from 'react';
import { CalendarPlus, ChevronRight, FileText, MessageCircleMore, PhoneCall, Search, SquareCheck, Tag, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { MOST, SIGNS, type CardLook, type CardShape, type Sign } from '@/store/cards';
import { factsOf, say } from '@/store/cardRules';
import { OldFoot, OldSide } from '@/components/ui/Pop';
import { cx } from '@/utils';
import { Sorted } from './Sorted';

export const SIGN: Record<Sign, [LucideIcon, string]> = { call: [PhoneCall, 'Call'], chat: [MessageCircleMore, 'Conversation'], tags: [Tag, 'Tags'], notes: [FileText, 'Notes'], tasks: [SquareCheck, 'Tasks'], appointments: [CalendarPlus, 'Appointments'] };
const SHAPES: [CardShape, string][] = [['default', 'Default'], ['compact', 'Compact'], ['plain', 'Unlabeled']], COUNT: Partial<Record<Sign, number>> = { chat: 1, tags: 2, notes: 1, tasks: 1 };

export function FieldSide({ onClose }: { onClose: () => void }) {
  const s = useStore(), facts = factsOf(s), [l, setL] = useState<CardLook>(s.cardLook[0]), [q, setQ] = useState(''), [part, setPart] = useState<'fields' | 'signs'>('fields'), [open, setOpen] = useState<string[]>([]);
  const picked = l.fields.map((id) => facts.field(id)).filter((f): f is NonNullable<typeof f> => !!f), full = picked.length >= MOST, w = q.trim().toLowerCase(), set = (fields: string[]) => setL({ ...l, fields });
  const rest = facts.fields.filter((f) => !f.hidden && !l.fields.includes(f.id) && f.name.toLowerCase().includes(w)), groups = [...new Set(rest.map((f) => f.group))], changed = JSON.stringify(l) !== JSON.stringify(s.cardLook[0]);
  // the card that has the most of these filled in
  const deal = [...s.opportunities].filter((o) => o.status === 'open').slice(0, 40).map((o) => ({ o, n: picked.filter((f) => say(f, o)).length })).sort((a, b) => b.n - a.n)[0]?.o, tick = (on: boolean) => <input type="checkbox" readOnly tabIndex={-1} className="tick pointer-events-none" checked={on} />;
  return (
    <OldSide flush title="Customize card" width={400} tour="opportunities.fieldPanel" onClose={onClose} footer={<><OldFoot onClick={onClose}>Cancel</OldFoot><OldFoot main off={!changed} tour="opportunities.applyFields" onClick={() => { s.setCard({ fields: picked.map((f) => f.id), shape: l.shape, signs: l.signs, face: l.face }); onClose(); }}>Apply</OldFoot></>}>
      <div className="bg-[#f2f4f7] px-6 pb-6 pt-4">
        <p className="text-sm font-medium text-ink-muted">Card preview</p>
        <div data-tour="opportunities.cardPreview" className="mx-auto mt-4 max-w-[304px] rounded-lg border border-line bg-surface px-2 pb-2 pt-2 shadow-card">
          <p className="flex h-7 items-center gap-2 text-sm font-medium text-ink"><span className="flex-1">Opportunity name</span>{l.face && <span className="grid h-6 w-6 place-items-center rounded-full bg-[#d1e0ff] text-[10px] text-brand-link ring-1 ring-[#b2ccff]">JD</span>}<i aria-hidden className="tick block" /></p>
          <span className="mt-1 inline-block rounded-full border border-line-strong px-2 text-xs leading-[18px] text-ink">Stale</span>
          <dl className={cx('pb-3 pt-2 text-xs text-ink-muted', l.shape === 'default' ? 'space-y-3' : 'space-y-1.5')}>{picked.map((f) => <div key={f.id} className="flex">{l.shape !== 'plain' && <dt className={cx('shrink-0 truncate font-medium', l.shape === 'compact' ? 'mr-1.5' : 'w-[112px] pr-2')}>{f.name}:</dt>}<dd className="min-w-0 flex-1 truncate">{(deal && say(f, deal)) || '-'}</dd></div>)}</dl>
          {l.signs.length > 0 && <p className="flex items-center gap-2.5 border-t border-line pt-2 text-ink-muted">{l.signs.map((k) => { const [Icon] = SIGN[k]; return k === 'appointments' ? <span key={k} className="flex h-[22px] items-center gap-1 rounded-full border border-brand px-2 text-[10.5px] font-medium text-brand"><Icon size={11} />Sep 5th, 3:00 pm</span> : <span key={k} className="relative grid h-6 w-4 place-items-center"><Icon size={15} strokeWidth={1.7} />{COUNT[k] && <i className="absolute -right-1.5 -top-0.5 grid h-3 min-w-3 place-items-center rounded-full bg-brand px-0.5 text-[8px] font-semibold not-italic leading-none text-white">{COUNT[k]}</i>}</span>; })}</p>}
        </div>
      </div>
      <div className="px-6 pb-4 pt-6">
        <p className="text-sm font-medium text-ink-muted">Card layout</p>
        <div role="radiogroup" aria-label="Card layout" className="mt-2 flex gap-6">{SHAPES.map(([k, name]) => <button key={k} type="button" role="radio" aria-checked={l.shape === k} aria-label={name} onClick={() => setL({ ...l, shape: k })} className="flex h-8 items-center gap-1.5 text-sm text-ink-strong"><i aria-hidden className={cx('h-4 w-4 rounded-full border', l.shape === k ? 'border-[5px] border-brand' : 'border-line-strong')} />{name}</button>)}</div>
        <div role="tablist" className="mt-2 flex border-b border-line">{([['fields', `Fields (${picked.length} out of ${MOST})`], ['signs', 'Quick actions']] as const).map(([k, name]) => <button key={k} type="button" role="tab" aria-selected={part === k} onClick={() => setPart(k)} className={cx('-mb-px h-9 border-b-2 px-2 text-sm font-medium', part === k ? 'border-brand text-brand' : 'border-transparent text-ink-gray hover:text-ink')}>{name}</button>)}</div>
        {part === 'signs' ? <div className="pt-3">
          {SIGNS.map((k) => { const [Icon, name] = SIGN[k], on = l.signs.includes(k); return <button key={k} type="button" role="checkbox" aria-checked={on} aria-label={name} onClick={() => setL({ ...l, signs: SIGNS.filter((x) => (x === k ? !on : l.signs.includes(x))) })} className="flex h-9 w-full items-center gap-2.5 text-left text-sm text-ink-strong">{tick(on)}<Icon size={15} className="text-ink-gray" />{name}</button>; })}
          <button type="button" role="checkbox" aria-checked={l.face} aria-label="Owner's initials" onClick={() => setL({ ...l, face: !l.face })} className="flex h-9 w-full items-center gap-2.5 text-left text-sm text-ink-strong">{tick(l.face)}<span aria-hidden className="grid h-4 w-4 place-items-center rounded-full bg-[#d1e0ff] text-[7px] text-brand-link">JD</span>Owner's initials</button>
        </div> : <>
          <label className="mt-5 flex h-10 items-center gap-2 rounded-lg border border-line-strong px-3 text-ink-gray focus-within:border-[#84adff]"><Search size={16} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search fields" aria-label="Search fields" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
          <div className="mt-3"><Sorted bare high={35} items={picked.filter((f) => f.name.toLowerCase().includes(w))} name={(f) => f.name} tour="opportunities.pickedFields" onMove={(id, to) => { const n = picked.map((f) => f.id).filter((x) => x !== id); n.splice(to, 0, id); set(n); }}>{(f) => <button type="button" aria-label={`Take ${f.name} off`} onClick={() => set(picked.map((x) => x.id).filter((x) => x !== f.id))} className="flex h-[35px] min-w-0 flex-1 items-center gap-2 text-left text-sm text-ink-strong">{tick(true)}<span className="truncate">{f.name}</span></button>}</Sorted></div>
          {full && <p className="mt-2 text-13 font-medium text-warn">{MOST} is the most a card holds. Take one off first.</p>}
          <p className="mb-3 mt-4 pl-3 text-15 text-ink-strong">Add fields</p>
          {groups.map((g) => { const on = !!w || open.includes(g); return <div key={g} className="border-t border-line last:border-b"><button type="button" aria-expanded={on} onClick={() => setOpen(on ? open.filter((x) => x !== g) : [...open, g])} className="flex h-[52px] w-full items-center gap-2 pl-4 text-left text-sm text-ink-strong"><ChevronRight size={15} className={cx('text-ink-gray transition-transform', on && 'rotate-90')} />{g} details</button>
            {on && <div className="pb-2">{rest.filter((f) => f.group === g).map((f) => <button key={f.id} type="button" data-id={f.id} disabled={full} onClick={() => set([...picked.map((x) => x.id), f.id])} className="flex h-9 w-full items-center gap-2 pl-10 text-left text-sm text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle">{tick(false)}<span className="truncate">{f.name}</span></button>)}</div>}</div>; })}
          {!groups.length && <p className="text-sm text-ink-gray">No other field has that name.</p>}</>}
      </div>
    </OldSide>);
}
