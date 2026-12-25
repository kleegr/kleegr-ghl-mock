import { useDraggable } from '@dnd-kit/core';
import { Check, CircleSlash, MapPin, Truck, Wrench } from 'lucide-react';
import type { Visit } from '@/types';
import { cx } from '@/utils';
import type { FieldData } from '../useField';
import { between, clock, hours, nameOf } from '../words';
import { movable, over } from '../visit';
import type { What } from './drag';

const pale = (hex: string) => `${hex}2e`;
/** One visit on the board, in its worker's color. A finger presses it, or holds and pulls it. */
export function Block({ v, d, color, style, on, tall, short, bare, onPress }: { v: Visit; d: FieldData; color: string; style: React.CSSProperties; on: boolean; /** in the week it stands upright */ tall?: boolean; /** on the empty screen: the family name and when it starts, nothing gets cut off */ short?: boolean; /** too narrow for words: they stand beside it */ bare?: boolean; onPress: () => void }) {
  const can = movable(v), what: What = { kind: 'visit', id: v.id, minutes: between(v.start, v.end) }, { setNodeRef, listeners, attributes, isDragging } = useDraggable({ id: v.id, data: what, disabled: !can });
  const done = over(v), Icon = v.status === 'completed' ? Check : v.status === 'noshow' ? CircleSlash : v.status === 'onway' ? Truck : v.status === 'checkedin' ? MapPin : Wrench, word = d.rules.words[v.status];
  return (
    <div ref={setNodeRef} {...attributes} {...listeners} role="button" tabIndex={0} aria-label={`${nameOf(d.customer(v.jobId))}, ${v.title}, ${hours(v.start, v.end)}, ${word}`} data-id={v.id} data-block={v.id} data-tour="field.visit" title={`${nameOf(d.customer(v.jobId))}\n${v.title}\n${hours(v.start, v.end)}, ${word}`}
      onClick={(e) => { e.stopPropagation(); onPress(); }} onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onPress(); } }}
      className={cx('absolute flex select-none flex-col overflow-hidden rounded px-2 py-1 text-xs leading-4 outline-none focus-visible:ring-2 focus-visible:ring-brand', can ? 'cursor-grab touch-manipulation active:cursor-grabbing' : 'cursor-pointer', done ? 'text-ink' : 'text-white', on && 'ring-2 ring-[#2970ff] ring-offset-1', isDragging && 'opacity-30')}
      style={{ ...style, background: done ? pale(color) : color, WebkitTouchCallout: 'none' }}>
      {!bare && <><span className="flex items-center gap-1"><span className="min-w-0 flex-1 truncate font-semibold">{short ? d.customer(v.jobId)?.lastName || nameOf(d.customer(v.jobId)) : nameOf(d.customer(v.jobId))}</span><Icon size={13} className="shrink-0" style={done ? { color } : undefined} />{!tall && <span className="sr-only">{word}</span>}</span>
      <span className={cx('truncate', done && 'text-ink-muted')}>{short ? clock(v.start) : hours(v.start, v.end)}</span></>}
      {tall && <span className={cx('truncate', done ? 'text-ink-muted' : 'text-white/90')}>{v.title}</span>}
      {tall && v.status !== 'pending' && <span className="mt-auto truncate font-semibold">{word}</span>}
    </div>
  );
}
/** Where it would land. */
export const Shadow = ({ style, words }: { style: React.CSSProperties; words: string }) => <div className="pointer-events-none absolute z-10 overflow-hidden rounded border-2 border-dashed border-brand bg-brand/10 px-1.5 py-0.5 text-xs font-semibold text-brand-link" style={style}>{words}</div>;
export const STRIPES = 'repeating-linear-gradient(135deg,#f2f4f7 0 6px,#e4e7ec 6px 12px)';
export const CLOSED = 'repeating-linear-gradient(135deg,transparent 0 7px,#f2f4f7 7px 14px)';
