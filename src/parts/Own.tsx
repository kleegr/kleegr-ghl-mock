/**
 * Where the visitor's own pieces stand on a record. One line on a page is enough:
 *   <Own on="jobs" id={job.id} />
 * It draws his own fields, his buttons, notes and the lines of every list of his that
 * belong to this record (the rides of an order, the permits of a job). Nothing made, nothing drawn.
 */
import { useMemo } from 'react';
import { Plus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { MadePart } from '@/store/parts';
import type { ListField } from '@/types';
import { useGo } from '@/components/shell/useGo';
import { cx } from '@/utils';
import { Block, Cell, Input, MadeButton, useOpen } from './blocks';
import { icon } from './icons';
import { source, titleField, type Source } from './source';

const isOut = (s: { parts: { id: string; out?: boolean }[] }, id: string) => s.parts.some((c) => c.id === `own/${id}` && c.out);
/** The lists of his that point at this kind of record. */
export const listsOn = (lists: { id: string; fields: ListField[] }[], on: string) => lists.filter((l) => l.id !== on && l.fields.some((f) => (on === 'customers' ? f.type === 'customer' : f.type === 'link' && f.of === on)));

function Fields({ parts, id }: { parts: MadePart[]; id: string }) {
  const values = useStore((s) => s.ownValues), set = useStore((s) => s.setOwnValue);
  return <div className="grid gap-3 sm:grid-cols-2">{parts.map((m) => <div key={m.id} data-id={m.id} data-part={`own/${m.id}`}><Input f={{ id: m.id, name: m.name, type: m.field?.type ?? 'text', options: m.field?.options }} value={values.find((v) => v.partId === m.id && v.recordId === id)?.value ?? ''} onChange={(v) => set(m.id, id, v)} /></div>)}</div>;
}
/** The lines of one of his lists that belong here. */
export function Belongs({ src, on, id, className }: { src: Source; on: string; id: string; className?: string }) {
  const link = src.fields.filter((f) => (on === 'customers' ? f.type === 'customer' : f.type === 'link' && f.of === on)), rows = src.rows.filter((r) => link.some((f) => r.get(f.id) === id)), addRow = useStore((s) => s.addRow), go = useGo(), open = useOpen(src), Icon = icon(src.icon);
  const first = titleField(src), fields = [...(first ? [first] : []), ...src.fields.filter((f) => f !== first && !link.includes(f) && f.type !== 'picture' && f.type !== 'signature')].slice(0, 5);
  return (
    <section data-part={`menu.crm//lists/${src.id}`} data-id={src.id} aria-label={src.many} className={cx('overflow-hidden rounded-lg border border-line bg-surface shadow-card', className)}>
      <header className="flex h-12 items-center gap-2 border-b border-line px-4"><Icon size={16} strokeWidth={1.6} className="text-ink-gray" /><h3 className="text-[15px] font-semibold text-ink">{src.many}</h3><span className="rounded-full bg-brand-soft px-2 text-xs font-medium text-brand-link">{rows.length}</span>
        <button onClick={() => { const r = addRow(src.id, { [link[0].id]: id }); go(`${src.path}?row=${r.id}`); }} className="ml-auto flex items-center gap-1 text-13 font-medium text-brand-link hover:underline"><Plus size={14} />Add</button></header>
      {rows.length === 0 ? <p className="px-4 py-3.5 text-sm text-ink-gray">None yet</p> : rows.slice(0, 8).map((r) => (
        <div key={r.id} data-id={r.id} role="button" tabIndex={0} onClick={() => open(r.id)} onKeyDown={(e) => e.key === 'Enter' && open(r.id)} className="grid w-full cursor-pointer grid-cols-2 gap-x-4 gap-y-2 border-b border-line px-4 py-3 text-left text-sm last:border-0 hover:bg-surface-sunken sm:grid-cols-3">
          {fields.map((f, i) => <span key={f.id} className="min-w-0"><span className="block text-xs text-ink-gray">{f.name}</span><span className={cx('flex min-h-[20px] items-center truncate', i === 0 ? 'font-medium text-ink' : 'text-ink-strong')}><Cell src={src} f={f} r={r} plain /></span></span>)}
        </div>
      ))}
    </section>
  );
}
export function useOwn(on: string) {
  const { made, lists, parts } = useStore();
  return useMemo(() => { const mine = made.filter((m) => m.place === `on:${on}` && !isOut({ parts }, m.id)); return { fields: mine.filter((m) => m.kind === 'field'), buttons: mine.filter((m) => m.kind === 'button'), blocks: mine.filter((m) => m.kind !== 'field' && m.kind !== 'button'), lists: listsOn(lists, on).filter((l) => !parts.some((c) => c.out && c.id === `menu.crm//lists/${l.id}`)) }; }, [made, lists, parts, on]);
}
export function Own({ on, id, className, buttons = true }: { on: string; id: string; className?: string; /** false when the page puts the buttons somewhere else (OwnButtons) */ buttons?: boolean }) {
  const own = useOwn(on), s = useStore(); if (!own.fields.length && !(buttons && own.buttons.length) && !own.blocks.length && !own.lists.length) return null;
  return (
    <div className={cx('space-y-3', className)}>
      {buttons && own.buttons.length > 0 && <OwnButtons on={on} id={id} />}
      {own.fields.length > 0 && <Fields parts={own.fields} id={id} />}
      {own.lists.map((l) => { const src = source(s, l.id); return src && <Belongs key={l.id} src={src} on={on} id={id} />; })}
      {own.blocks.map((m) => <section key={m.id} data-id={m.id} data-part={`own/${m.id}`} aria-label={m.name} className="overflow-hidden rounded-lg border border-line bg-surface shadow-card"><h3 className="flex h-12 items-center border-b border-line px-4 text-[15px] font-semibold text-ink">{m.name}</h3><Block part={m} record={{ source: on, id }} /></section>)}
    </div>
  );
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
