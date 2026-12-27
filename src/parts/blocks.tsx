/**
 * The building blocks: list, board, counter, chart, week of dates, checklist, form, sum,
 * button and note. Each shows records that stand in the store and works by hand: a tick, a
 * card pulled to the next column, a new line, a filled-in form all change the same store.
 */
import { Safe } from '@/utils/Safe';
import { useMemo, useState, type ReactNode } from 'react';
import { DndContext, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { ArrowRight, Check, Plus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { MadePart } from '@/store/parts';
import type { ListField } from '@/types';
import { Avatar, Button } from '@/components/ui/primitives';
import { useGo } from '@/components/shell/useGo';
import { addDays, dayKey, startOfDay } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { CHART } from '@/modules/dashboard/charts';
import { choose } from './fit';
import { icon } from './icons';
import { choices, nameOf, pointer, pointing, show, source, titleField, titleOf, type Rec, type Source, type Value } from './source';
import { dayField, groupField, sumField } from './make';
import { run } from './press';

const GRAY = 'text-ink-gray';
/** Quiet colors for the choices of a field, always the same one for the same place in the row. */
const TONE = ['bg-brand-soft text-brand-link', 'bg-warn-soft text-warn', 'bg-good-soft text-good', 'bg-ai-soft text-ai', 'bg-surface-behind text-ink-strong', 'bg-bad-soft text-bad'];
export const toneOf = (src: Source, f: ListField, v: Value) => {
  const w = String(v).toLowerCase(); if (/expired|\blate\b|overdue|lost|cancel|missing|refused|no show|urgent/.test(w)) return TONE[5]; if (w === 'later') return TONE[4]; if (/didn't|not covered|stopped/.test(w)) return TONE[5]; if (/approved|done|paid|good|passed|issued|closed|complete|won|signed|accepted|showed|delivered|ready/.test(w)) return TONE[2];
  if (/draft|archiv|low/.test(w)) return TONE[4]; if (/wait|applied|pending|watch|hold|progress|in work|sent/.test(w)) return TONE[1]; return TONE[Math.max(0, choices(src, f).indexOf(String(v))) % 5];
};
export const Pill = ({ tone, children }: { tone: string; children: ReactNode }) => <span className={cx('inline-flex h-[22px] max-w-full items-center truncate rounded-full px-2 text-xs font-medium', tone)}>{children}</span>;
const late = (f: ListField, v: Value) => f.type === 'date' && !!v && +new Date(String(v)) < startOfDay(Date.now()) && /\b(ends?|expires?|expiry|until|due|runs? out|valid|deadline|renew|has to|last day|warranty)\b/i.test(f.name);

/** The store, its list and the lines that fit. */
export function useSource(id: string | undefined, only?: MadePart['only']) {
  const s = useStore();
  return useMemo(() => { const src = id ? source(s, id) : undefined; return src ? { s, src, rows: choose(s, src, only) } : null; }, [s, id, only]);
}
/** One value in a table. */
export function Cell({ src, f, r, plain }: { src: Source; f: ListField; r: Rec; plain?: boolean }) {
  const s = useStore(), v = r.get(f.id), t = show(s, f, v);
  if (f.type === 'yesno') { const on = t === 'Yes'; return src.set ? <button role="checkbox" aria-checked={on} aria-label={f.name} onClick={(e) => { e.stopPropagation(); src.set!(r.id, f.id, !on); }} className={cx('grid h-5 w-5 place-items-center rounded border', on ? 'border-brand bg-brand text-white' : 'border-line-strong bg-surface text-transparent')}><Check size={13} strokeWidth={3} /></button> : <>{t}</>; }
  if (!t) return <span className="text-ink-subtle">{f.type === 'picture' || f.type === 'signature' ? 'None yet' : ''}</span>;
  if (f.type === 'choice') return <Pill tone={toneOf(src, f, v)}>{t}</Pill>;
  if (f.type === 'customer' && !plain) return <span className="flex min-w-0 items-center gap-2"><Avatar name={t} size="xs" /><span className="truncate text-brand">{t}</span></span>;
  if (f.type === 'date') return <span className={cx(late(f, v) && 'font-medium text-bad')}>{t}</span>;
  if (f.type === 'money' && /\.\d\d$/.test(t)) return <span className="truncate">{t.slice(0, -3)}<span data-cents>{t.slice(-3)}</span></span>;
  return <span className="truncate">{t}</span>;
}
export const useOpen = (src: Source | undefined) => { const go = useGo(); return (id: string) => { if (src) go(src.own ? `${src.path}?row=${id}` : src.path, src.focus ? [src.focus, id] : undefined); }; };
const right = (f: ListField) => f.type === 'money' || f.type === 'number' || f.type === 'sum';
const Nothing = ({ words = 'Nothing here right now' }: { words?: string }) => <p className={cx('grid min-h-[96px] flex-1 place-items-center p-4 text-sm', GRAY)}>{words}</p>;

/* ── the blocks ──────────────────────────────────────────────────── */
interface P { part: Pick<MadePart, 'by' | 'sum' | 'day' | 'show' | 'only' | 'from' | 'name'>; src: Source; rows: Rec[]; small?: boolean }

function Lines({ part, src, rows, small, sum }: P & { sum?: boolean }) {
  const s = useStore(), open = useOpen(src), wide = small ? 4 : 9;
  const fields = (part.show?.length ? part.show.map((id) => src.fields.find((f) => f.id === id)).filter((f): f is ListField => !!f) : pickFields(src, part, wide)), shown = small ? rows.slice(0, 7) : rows;
  if (!rows.length) return <Nothing />;
  const total = (f: ListField) => rows.reduce((n, r) => n + (Number(r.get(f.id)) || 0), 0), cell = 'h-11 px-3 first:pl-4 last:pr-4';
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm text-ink-strong">
        <thead><tr className="bg-surface-sunken">{fields.map((f) => <th key={f.id} className={cx('h-10 whitespace-nowrap border-b border-line px-3 text-left text-xs font-medium first:pl-4 last:pr-4', GRAY, right(f) && 'text-right')}>{f.name}</th>)}</tr></thead>
        <tbody>
          {shown.map((r) => (
            <tr key={r.id} data-id={r.id} onClick={() => open(r.id)} className="cursor-pointer border-b border-line last:border-0 hover:bg-surface-sunken">
              {fields.map((f, i) => <td key={f.id} className={cx(cell, i === 0 && 'font-medium text-ink', right(f) && 'text-right tabular-nums')}><Cell src={src} f={f} r={r} /></td>)}
            </tr>
          ))}
        </tbody>
        {sum && <tfoot><tr className="border-t border-line bg-surface-sunken font-semibold text-ink">{fields.map((f, i) => <td key={f.id} className={cx(cell, right(f) && 'text-right tabular-nums')}>{right(f) ? show(s, f, total(f)) : i === 0 ? `${rows.length} together` : ''}</td>)}</tr></tfoot>}
      </table>
      {small && rows.length > shown.length && <button onClick={() => open(rows[shown.length].id)} className="flex w-full items-center gap-1 border-t border-line px-4 py-2.5 text-sm font-medium text-brand-link hover:bg-surface-sunken">{rows.length - shown.length} more<ArrowRight size={14} /></button>}
    </div>
  );
}
/** The columns that tell the most: its name, what it was picked by, then the rest. */
function pickFields(src: Source, part: P['part'], n: number): ListField[] {
  const must = [titleField(src)?.id, ...(part.only ?? []).map((o) => o.field), part.sum, part.by, part.day].filter((x): x is string => !!x), all = src.fields.filter((f) => !f.tick && (f.type !== 'signature' && f.type !== 'picture' || n > 6)), first = all.filter((f) => must.includes(f.id)), rest = all.filter((f) => !must.includes(f.id));
  const keep = new Set([...first, ...rest].slice(0, n).map((f) => f.id)); return all.filter((f) => keep.has(f.id));
}

function Board({ part, src, rows }: P) {
  const by = src.fields.find((f) => f.id === part.by) ?? groupField(src), sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 8 } }));
  if (!by) return <Nothing words="Put a field with choices in, then this is a board" />; const cols = by.type === 'yesno' ? ['No', 'Yes'] : choices(src, by), s = useStore.getState(), at = (r: Rec) => show(s, by, r.get(by.id)), names = by.type === 'customer' || by.type === 'link' ? [...new Set(rows.map(at))] : cols;
  return (
    <DndContext sensors={sensors} onDragEnd={(e) => { if (e.over && src.set) src.set(String(e.active.id), by.id, by.type === 'yesno' ? e.over.id === 'Yes' : String(e.over.id)); }}>
      <div data-own="board" className="flex gap-3 overflow-x-auto p-4">
        {names.map((c) => <Column key={c} name={c || 'None'} tone={toneOf(src, by, c)} n={rows.filter((r) => at(r) === c).length}>{rows.filter((r) => at(r) === c).map((r) => <Card key={r.id} src={src} r={r} by={by.id} />)}</Column>)}
      </div>
    </DndContext>
  );
}
function Column({ name, tone, n, children }: { name: string; tone: string; n: number; children: ReactNode }) {
  const { setNodeRef, isOver } = useDroppable({ id: name });
  return <div ref={setNodeRef} data-own="column" className={cx('flex min-h-[160px] w-[230px] shrink-0 flex-col gap-2 rounded-lg p-2', isOver ? 'bg-brand-soft' : 'bg-surface-sunken')}><div className="flex h-7 items-center justify-between px-1"><Pill tone={tone}>{name}</Pill><span className={cx('text-xs', GRAY)}>{n}</span></div>{children}</div>;
}
function Card({ src, r, by }: { src: Source; r: Rec; by: string }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: r.id, disabled: !src.set }), s = useStore(), open = useOpen(src), first = titleField(src), more = src.fields.filter((f) => f.id !== first?.id && f.id !== by && !f.tick).slice(0, 3);
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} data-id={r.id} onClick={() => open(r.id)} style={transform ? { transform: `translate(${transform.x}px,${transform.y}px)` } : undefined} className={cx('cursor-pointer touch-none rounded-lg border border-line bg-surface p-3 text-left shadow-card', isDragging && 'relative z-10 shadow-pop')}>
      <p className="truncate text-sm font-medium text-ink">{titleOf(s, src, r)}</p>
      {more.map((f) => { const t = show(s, f, r.get(f.id)); return t ? <p key={f.id} className={cx('mt-1 flex justify-between gap-2 text-xs', GRAY)}><span>{f.name}</span><span className={cx('truncate text-ink-strong', late(f, r.get(f.id)) && 'font-medium text-bad')}>{t}</span></p> : null; })}
    </div>
  );
}

function Count({ part, src, rows }: P) {
  const s = useStore(), open = useOpen(src), sum = src.fields.find((f) => f.id === part.sum), by = src.fields.find((f) => f.id === part.only?.[0].field), day = by?.type === 'yesno' ? dayField(src) : undefined, since = !!day && rows.length > 0 && rows.every((r) => +new Date(String(r.get(day.id))) <= Date.now()), tells = since ? day : by?.type === 'yesno' ? src.fields.find((f) => f.type === 'choice') ?? day : by; // "No" behind every line says nothing: since when it's out does
  return (
    <div className="px-4 pb-4 pt-4">
      <p className="text-3xl font-medium text-ink-strong">{sum ? show(s, sum, rows.reduce((n, r) => n + (Number(r.get(sum.id)) || 0), 0)) : rows.length}</p>
      <p className={cx('mt-1.5 text-sm', GRAY)}>{sum ? `${sum.name}, ${rows.length} ${src.many.toLowerCase()}` : part.only?.length ? `of ${src.rows.length} ${src.many.toLowerCase()}` : src.many.toLowerCase()}</p>
      {part.only && rows.length > 0 && <ul className="mt-3 space-y-1.5 border-t border-line pt-3">{rows.slice(0, 3).map((r) => <li key={r.id} data-id={r.id}><button onClick={() => open(r.id)} className="flex w-full justify-between gap-2 text-left text-13 text-ink-strong hover:text-brand"><span className="truncate">{titleOf(s, src, r)}</span><span className={cx('shrink-0', GRAY)}>{tells && `${since ? 'since ' : ''}${show(s, tells, r.get(tells.id))}`}</span></button></li>)}</ul>}
    </div>
  );
}

function Chart({ part, src, rows }: P) {
  const s = useStore(), by = src.fields.find((f) => f.id === part.by) ?? groupField(src) ?? dayField(src), sum = src.fields.find((f) => f.id === part.sum); if (!by || !rows.length) return <Nothing />;
  const at = (r: Rec) => (by.type === 'date' ? new Date(String(r.get(by.id))).toLocaleDateString('en-US', { month: 'short', year: '2-digit' }) : show(s, by, r.get(by.id)) || 'None'), m = new Map<string, number>(); (by.type === 'date' ? [...rows].filter((r) => r.get(by.id)).sort((a, b) => +new Date(String(a.get(by.id))) - +new Date(String(b.get(by.id)))) : rows).forEach((r) => m.set(at(r), (m.get(at(r)) ?? 0) + (sum ? Number(r.get(sum.id)) || 0 : 1)));
  const l = [...m.entries()], top = Math.max(...l.map(([, n]) => n), 1);
  return <ul data-own="bars" className="space-y-3 p-4">{(by.type === 'date' ? l.slice(-8) : l.sort((a, b) => b[1] - a[1]).slice(0, 8)).map(([w, n], i) => <li key={w} className="grid grid-cols-[minmax(80px,30%)_minmax(0,1fr)_auto] items-center gap-3 text-13"><span className="truncate text-ink-strong">{w}</span><span className="h-5 rounded-r-full bg-surface-sunken"><span className="block h-full rounded-r-full transition-[width] duration-500" style={{ width: `${Math.max(0, n / top) * 100}%`, background: CHART[i % CHART.length] }} /></span><span className={cx('tabular-nums', n < 0 ? 'font-semibold text-bad' : 'text-ink')}>{sum ? show(s, sum, n) : n}</span></li>)}</ul>;
}

function Days({ part, src, rows, small }: P) {
  const s = useStore(), open = useOpen(src), f = src.fields.find((x) => x.id === part.day) ?? dayField(src); if (!f) return <Nothing words="Put a date in, then this is a calendar" />;
  const today = startOfDay(Date.now()), first = addDays(today, -new Date(today).getDay()), weeks = small ? 2 : 5, on = new Map<string, Rec[]>(); rows.forEach((r) => { const v = r.get(f.id); if (v) { const k = dayKey(String(v)); on.set(k, [...(on.get(k) ?? []), r]); } });
  return (
    <div className="p-4">
      <div className={cx('grid grid-cols-7 pb-1.5 text-xs font-medium', GRAY)}>{['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => <span key={d} className="px-1.5">{d}</span>)}</div>
      <div className="grid grid-cols-7 overflow-hidden rounded-lg border-l border-t border-line">
        {Array.from({ length: weeks * 7 }, (_, i) => { const d = addDays(first, i), l = on.get(dayKey(d)) ?? []; return (
          <div key={i} className={cx('min-w-0 border-b border-r border-line p-1.5', small ? 'min-h-[64px]' : 'min-h-[92px]', d < today && 'bg-surface-sunken')}>
            <span className={cx('text-xs', d === today ? 'inline-grid h-5 min-w-5 place-items-center rounded-full bg-brand px-1 font-semibold text-white' : GRAY)}>{new Date(d).getDate()}</span>
            {l.slice(0, small ? 1 : 3).map((r) => <button key={r.id} data-id={r.id} onClick={() => open(r.id)} title={titleOf(s, src, r)} className="mt-1 block w-full truncate rounded bg-brand-soft px-1.5 py-0.5 text-left text-xs font-medium text-brand-link hover:bg-brand-line">{titleOf(s, src, r)}</button>)}
            {l.length > (small ? 1 : 3) && <span className={cx('block px-1.5 text-xs', GRAY)}>{l.length - (small ? 1 : 3)} more</span>}
          </div>); })}
      </div>
    </div>
  );
}

function Checks({ src, rows }: P) {
  const s = useStore(), f = src.fields.find((x) => x.type === 'yesno'); if (!f) return <Nothing words="Put a yes or no in, then this is a checklist" />; const done = rows.filter((r) => show(s, f, r.get(f.id)) === 'Yes').length, second = src.fields.find((x) => x.type === 'customer' || x.type === 'link' || x.type === 'date'), /* what it's about, and in his own word how it stands */ about = f.tick ? src.fields.filter((x) => x.type === 'text')[1] : undefined, word = f.tick ? src.fields.find((x) => x.type === 'choice') : undefined;
  return (
    <div className="p-4">
      <div className="mb-3 flex items-center gap-3 text-13"><span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-behind"><span className="block h-full rounded-full bg-brand transition-[width]" style={{ width: `${rows.length ? (done / rows.length) * 100 : 0}%` }} /></span><span className="text-ink-strong">{done} of {rows.length}</span></div>
      <ul data-own="ticks">{rows.map((r) => { const on = show(s, f, r.get(f.id)) === 'Yes'; return <li key={r.id} data-id={r.id} className="flex min-h-[40px] items-center gap-3 border-b border-line last:border-0"><Cell src={src} f={f} r={r} /><span className={cx('min-w-0 flex-1 truncate text-sm', on ? 'text-ink-subtle line-through' : 'text-ink')}>{titleOf(s, src, r)}{about && <span className={cx('font-normal', GRAY)}>, {show(s, about, r.get(about.id))}</span>}</span>{word ? <Pill tone={toneOf(src, word, r.get(word.id))}>{show(s, word, r.get(word.id))}</Pill> : second && <span className={cx('text-xs', GRAY)}>{show(s, second, r.get(second.id))}</span>}</li>; })}</ul>
    </div>
  );
}

const INPUT = 'field mt-1';
/** The right kind of box for a field. */
export function Input({ f, value, onChange, label = true }: { f: ListField; value: Value; onChange: (v: Value) => void; label?: boolean }) {
  const s = useStore(), box = (() => {
    switch (f.type) {
      case 'choice': return <select value={String(value)} onChange={(e) => onChange(e.target.value)} className={INPUT}><option value="" />{(f.options ?? []).map((o) => <option key={o}>{o}</option>)}</select>;
      case 'customer': return <select value={String(value)} onChange={(e) => onChange(e.target.value)} className={INPUT}><option value="" />{[...s.contacts].sort((a, b) => fullName(a).localeCompare(fullName(b))).map((c) => <option key={c.id} value={c.id}>{fullName(c)}</option>)}</select>;
      case 'link': { const l = source(s, f.of ?? ''); return <select value={String(value)} onChange={(e) => onChange(e.target.value)} className={INPUT}><option value="" />{l?.rows.slice(0, 200).map((r) => <option key={r.id} value={r.id}>{nameOf(s, l.id, r.id)}</option>)}</select>; }
      case 'yesno': return <span className="mt-1 flex h-8 items-center"><input type="checkbox" className="tick" checked={value === true} onChange={(e) => onChange(e.target.checked)} /></span>;
      case 'date': return <input type="date" value={value ? dayKey(String(value)) : ''} onChange={(e) => onChange(e.target.value ? new Date(`${e.target.value}T12:00`).toISOString() : '')} className={INPUT} />;
      case 'money': case 'number': return <input inputMode="decimal" value={String(value)} onChange={(e) => onChange(e.target.value === '' ? '' : Number.isFinite(Number(e.target.value)) && !/\.$/.test(e.target.value) ? Number(e.target.value) : e.target.value)} className={INPUT} />;
      case 'sum': return <span className={cx('mt-1 flex h-8 items-center text-sm', GRAY)}>{value === '' ? 'Counts itself' : show(s, f, value)}</span>;
      case 'picture': case 'signature': return <span className={cx('mt-1 grid h-16 place-items-center rounded border border-dashed border-line-strong text-xs', GRAY)}>{f.type === 'picture' ? 'Add a photo' : 'Sign here'}</span>;
      default: return <input value={String(value)} onChange={(e) => onChange(e.target.value)} className={INPUT} />;
    }
  })();
  return <label className="block text-sm font-medium text-ink-strong">{label && f.name}{f.must && <span className="text-bad"> *</span>}{box}</label>;
}
export function FormBlock({ src, onDone, words = 'Save' }: { src: Source; onDone?: (id: string) => void; words?: string }) {
  const { addRow, pushToast } = useStore.getState(), [v, setV] = useState<Record<string, Value>>({}), fields = src.fields.filter((f) => f.type !== 'sum'), ready = fields.some((f) => v[f.id] !== undefined && v[f.id] !== '');
  if (!src.own) return <Nothing words="A form fills one of your own lists" />;
  return (
    <form className="p-4" onSubmit={(e) => { e.preventDefault(); if (!ready) return; const r = addRow(src.id, v); setV({}); pushToast({ title: `${src.one} saved`, variant: 'success' }); onDone?.(r.id); }}>
      <div className="grid gap-3 sm:grid-cols-2">{fields.map((f) => <Input key={f.id} f={f} value={v[f.id] ?? ''} onChange={(x) => setV((w) => ({ ...w, [f.id]: x }))} />)}</div>
      <Button type="submit" className="mt-4" disabled={!ready}>{words}</Button>
    </form>
  );
}

/** Whatever the made part is, drawn into the place it stands in. */
export function Block({ part, small = true, record }: { part: MadePart; small?: boolean; record?: { source: string; id: string } }) {
  const only = part.only, at = useSource(part.from, only), now = useStore(), rows = at && record ? at.rows.filter((r) => pointing(now, at.src, record.source).some((f) => r.get(f.id) === pointer(now, f, record.source, record.id))) : at?.rows ?? [];
  if (part.kind === 'button') return <div className="p-4"><MadeButton part={part} record={record} /></div>;
  if (part.kind === 'note') return <p className="whitespace-pre-wrap p-4 text-sm leading-6 text-ink-strong">{part.text}</p>;
  if (!at) return <Nothing words="Its list is gone" />; const p: P = { part, src: at.src, rows, small };
  switch (part.kind) {
    case 'board': return <Board {...p} />;
    case 'count': return <Count {...p} />;
    case 'chart': return <Chart {...p} />;
    case 'days': return <Days {...p} />;
    case 'check': return <Checks {...p} />;
    case 'form': return <FormBlock src={at.src} />;
    case 'table': return <Lines {...p} part={{ ...part, sum: part.sum ?? sumField(at.src)?.id }} sum />;
    default: return <Lines {...p} />;
  }
}
export function MadeButton({ part, record, className }: { part: MadePart; record?: { source: string; id: string }; className?: string }) {
  const go = useGo(), Icon = icon(part.icon);
  return <Button variant="secondary" data-id={part.id} data-part={part.place === 'dashboard' ? undefined : `own/${part.id}`} className={className} onClick={() => run(part, record, go)}>{part.does?.do === 'row' ? <Plus size={15} /> : <Icon size={15} />}{part.name}</Button>;
}
/** On the dashboard. */
export function MadeBody({ id }: { id: string }) {
  const part = useStore((s) => s.made.find((m) => m.id === id)); return part ? <div className="flex min-h-0 flex-1 flex-col"><Safe small name="own part" at={id}><Block part={part} small={!(part.kind === 'days' && part.span === 24)} /></Safe></div> : null;
}

