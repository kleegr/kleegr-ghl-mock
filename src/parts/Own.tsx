/**
 * Where the visitor's own pieces stand on a record. One line on a page is enough:
 *   <Own on="jobs" id={job.id} />
 * It draws his own fields, his buttons, notes and the lines of every list of his that
 * belong to this record (the rides of an order, the permits of a job). Nothing made, nothing drawn.
 */
import { useMemo, useState, type ReactNode } from 'react';
import { ChevronDown, ChevronUp, Plus, type LucideIcon } from 'lucide-react';
import { isMade } from '@/store/base';
import { useStore, type StoreState } from '@/store/useStore';
import type { MadePart } from '@/store/parts';
import { useGo } from '@/components/shell/useGo';
import { cx } from '@/utils';
import { Block, Cell, Input, MadeButton, useOpen } from './blocks';
import { icon } from './icons';
import { pointer, pointing, source, titleField, type Source } from './source';

const isOut = (s: { parts: { id: string; out?: boolean }[] }, id: string) => s.parts.some((c) => c.id === `own/${id}` && c.out);
/** The lists of his that point at this kind of record. */
export const listsOn = (s: StoreState, on: string) => s.lists.filter((l) => pointing(s, l, on).length > 0);

function Fields({ parts, id, side }: { parts: MadePart[]; id: string; side?: boolean }) {
  const values = useStore((s) => s.ownValues), set = useStore((s) => s.setOwnValue);
  return <div className={cx('grid gap-3', !side && 'sm:grid-cols-2')}>{parts.map((m) => <div key={m.id} data-id={m.id} data-part={`own/${m.id}`}><Input f={{ id: m.id, name: m.name, type: m.field?.type ?? 'text', options: m.field?.options }} value={values.find((v) => v.partId === m.id && v.recordId === id)?.value ?? ''} onChange={(v) => set(m.id, id, v)} /></div>)}</div>;
}
/** A box on a record: a card on a wide page, a fold in the narrow column beside it. */
function Box({ side, name, part, id, sign: Sign, count, onAdd, children }: { side?: boolean; name: string; part: string; id: string; sign?: LucideIcon; count?: number; onAdd?: () => void; children: ReactNode }) {
  const [open, setOpen] = useState(true), add = onAdd && <button onClick={onAdd} aria-label={`Add to ${name}`} className="flex items-center gap-1 text-13 font-medium text-brand-link hover:underline"><Plus size={14} />Add</button>;
  if (side) return (
    <section data-part={part} data-id={id} aria-label={name} className="mt-3 overflow-hidden rounded border border-line bg-surface">
      <header className="flex h-11 items-center gap-2 bg-[#f2f4f7] px-4"><button onClick={() => setOpen(!open)} aria-expanded={open} className="min-w-0 flex-1 truncate text-left text-sm font-medium text-ink">{name}{!!count && ` (${count})`}</button>{add}<button onClick={() => setOpen(!open)} aria-label={open ? 'Fold' : 'Unfold'} className="text-ink">{open ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button></header>
      {open && children}
    </section>
  );
  return (
    <section data-part={part} data-id={id} aria-label={name} className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
      <header className="flex h-12 items-center gap-2 border-b border-line px-4">{Sign && <Sign size={16} strokeWidth={1.6} className="text-ink-gray" />}<h3 className="min-w-0 flex-1 truncate text-[15px] font-semibold text-ink">{name}{count !== undefined && <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-medium text-brand-link">{count}</span>}</h3>{add}</header>
      {children}
    </section>
  );
}
/** The lines of one of his lists that belong here. */
export function Belongs({ src, on, id, side }: { src: Source; on: string; id: string; side?: boolean }) {
  const s = useStore(), link = pointing(s, src, on), rows = linesOn(s, src, on, id), go = useGo(), open = useOpen(src), first = titleField(src);
  const fields = [...(first ? [first] : []), ...src.fields.filter((f) => f !== first && f.type !== 'picture' && f.type !== 'signature')].filter((f) => !link.includes(f)).slice(0, side ? 4 : 5);
  return (
    <Box side={side} name={src.many} part={`menu.crm//lists/${src.id}`} id={src.id} sign={icon(src.icon)} count={rows.length} onAdd={() => { const r = s.addRow(src.id, { [link[0].id]: pointer(s, link[0], on, id) }); go(`${src.path}?row=${r.id}`); }}>
      {rows.length === 0 ? <p className="px-4 py-3.5 text-sm text-ink-gray">None yet</p> : rows.slice(0, 8).map((r) => (
        <div key={r.id} data-id={r.id} role="button" tabIndex={0} onClick={() => open(r.id)} onKeyDown={(e) => e.key === 'Enter' && open(r.id)} className={cx('grid w-full cursor-pointer grid-cols-2 gap-x-4 gap-y-2 border-b border-line px-4 py-3 text-left text-sm last:border-0 hover:bg-surface-sunken', !side && 'sm:grid-cols-3')}>
          {fields.map((f, i) => <span key={f.id} className="min-w-0"><span className="block text-xs text-ink-gray">{f.name}</span><span className={cx('flex min-h-[20px] items-center truncate', i === 0 ? 'font-medium text-ink' : 'text-ink-strong')}><Cell src={src} f={f} r={r} plain /></span></span>)}
        </div>
      ))}
    </Box>
  );
}
const linesOn = (s: StoreState, src: Source, on: string, id: string) => { const link = pointing(s, src, on); return src.rows.filter((r) => link.some((f) => r.get(f.id) === pointer(s, f, on, id))); };
export function useOwn(on: string) {
  const s = useStore(), { made, parts, lists } = s;
  return useMemo(() => { const mine = made.filter((m) => m.place === `on:${on}` && !isOut({ parts }, m.id)); return { fields: mine.filter((m) => m.kind === 'field'), buttons: mine.filter((m) => m.kind === 'button'), blocks: mine.filter((m) => m.kind !== 'field' && m.kind !== 'button'), lists: listsOn(s, on).filter((l) => !parts.some((c) => c.out && c.id === `menu.crm//lists/${l.id}`)) }; }, [made, lists, parts, on]); // eslint-disable-line react-hooks/exhaustive-deps
}
export function Own({ on, id, className, buttons = true, side, mine, fields = true }: { on: string; id: string; className?: string; /** false when the window draws the fields itself, with its own Save */ fields?: boolean; /** without the lists his trade came with */ mine?: boolean; /** false when the page puts the buttons somewhere else (OwnButtons) */ buttons?: boolean; /** stands in the narrow column beside a record */ side?: boolean }) {
  const all0 = useOwn(on), all = fields ? all0 : { ...all0, fields: [] }, own = mine ? { ...all, lists: all.lists.filter((l) => isMade(l.id)) } : all, s = useStore(), go = useGo(); if (!own.fields.length && !(buttons && own.buttons.length) && !own.blocks.length && !own.lists.length) return null;
  const src = own.lists.map((l) => source(s, l.id)!), many = src.length > 3, full = many ? src.filter((x) => linesOn(s, x, on, id).length) : src, none = many ? src.filter((x) => !full.includes(x)) : [];      // with many lists, the ones without a line here are only named
  return (
    <div className={cx(!side && 'space-y-3', className)}>
      {buttons && own.buttons.length > 0 && <div className={side ? 'mt-3' : ''}><OwnButtons on={on} id={id} /></div>}
      {own.fields.length > 0 && (side ? <Box side name="My fields" part={`own/fields-${on}`} id="fields"><div className="px-4 py-4"><Fields parts={own.fields} id={id} side /></div></Box> : <Fields parts={own.fields} id={id} />)}
      {full.map((x) => <Belongs key={x.id} src={x} on={on} id={id} side={side} />)}
      {own.blocks.map((m) => <Box key={m.id} side={side} name={m.name} part={`own/${m.id}`} id={m.id}><Block part={m} record={{ source: on, id }} /></Box>)}
      {none.length > 0 && <p className={cx('flex flex-wrap items-center gap-x-3 gap-y-1 text-13 text-ink-gray', side && 'mt-3 px-1')}>Add to{none.map((x) => <button key={x.id} onClick={() => { const f = pointing(s, x, on)[0], r = s.addRow(x.id, { [f.id]: pointer(s, f, on, id) }); go(`${x.path}?row=${r.id}`); }} className="font-medium text-brand-link hover:underline">{x.many}</button>)}</p>}
    </div>
  );
}
/** On the page only his trade has: the pieces he made himself, on whatever line is open there. What his trade has anyway stands there already. */
export function Mine({ id, className }: { id?: string; className?: string }) {
  const list = useStore((s) => s.lists.find((l) => l.rows.some((r) => r.id === id))), update = useStore((s) => s.updateRow), row = list?.rows.find((r) => r.id === id); if (!list || !row) return null;
  const his = isMade(list.id) ? [] : list.fields.filter((f) => isMade(f.id) && f.type !== 'sum');
  return <>{his.length > 0 && <div className={cx('grid gap-3', className)} data-part={`own/fields-${list.id}`}>{his.map((f) => <div key={f.id} data-id={f.id}><Input f={f} value={row.values[f.id] ?? ''} onChange={(v) => update(list.id, row.id, { [f.id]: v })} /></div>)}</div>}<Own on={list.id} id={row.id} mine className={className} /></>;
}
export function OwnButtons({ on, id }: { on: string; id: string }) {
  const own = useOwn(on); return own.buttons.length ? <div className="flex flex-wrap gap-2">{own.buttons.map((m) => <MadeButton key={m.id} part={m} record={{ source: on, id }} />)}</div> : null;
}
/** On top of a page: "above the calendar, who has no ride yet". */
export function OwnTop({ path }: { path: string }) {
  const { made, parts } = useStore(), l = made.filter((m) => m.place === `top:${path}` && !isOut({ parts }, m.id)); if (!l.length) return null;
  return (
    <div className="flex flex-wrap items-start gap-3 border-b border-line bg-surface p-4">
      {l.map((m) => (m.kind === 'button' ? <MadeButton key={m.id} part={m} /> : <section key={m.id} data-id={m.id} data-part={`own/${m.id}`} aria-label={m.name} className={cx('max-h-[260px] overflow-auto rounded-lg border border-line bg-surface shadow-card', m.kind === 'count' ? 'w-[260px]' : 'min-w-[320px] flex-1')}><h3 className="border-b border-line px-4 py-2.5 text-sm font-semibold text-ink">{m.name}</h3><Block part={m} /></section>))}
    </div>
  );
}
