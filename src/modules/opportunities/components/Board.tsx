/**
 * The board: a column for each stage, 305 wide. A card is dragged with the
 * mouse, or held for a moment with a finger. A press on the name opens the
 * contact, a press on the card opens the window. What stands on it, in which
 * shape, and its colored labels are his own choice (src/store/cards.ts).
 */
import { Few } from '@/utils/Few';
import { useEffect, useMemo, useRef, useState, type MouseEvent } from 'react';
import { DndContext, DragOverlay, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ID, Opportunity, Pipeline, Stage } from '@/types';
import { useStore } from '@/store/useStore';
import type { CardLook, Sign } from '@/store/cards';
import { labelsOn, say, type Facts } from '@/store/cardRules';
import { useLit } from '@/people/lit';
import { Travel } from '@/frame/travel';
import { Avatar } from '@/components/ui/primitives';
import { Dots } from '@/modules/office/kit';
import { spoken } from '@/store/base';
import { cx, moneyCents } from '@/utils';
import { ownerOf } from '../deals';
import { colorOf, lightOf } from '../paint';
import type { Part } from './DealWindow';
import { SIGN } from './FieldSide';
import { Label } from './Label';

export interface BoardProps {
  pipeline: Pipeline; deals: Opportunity[]; look: CardLook; facts: Facts;
  /** Only some of them stand there (a filter, a word he looks for): the empty steps fold up, so all that fits is seen at once. */ narrow?: boolean;
  chosen: ID[]; onChoose: (id: ID) => void; /** All of one step. */ onAll?: (ids: ID[], on: boolean) => void;
  onOpen: (id: ID, part?: Part) => void; onContact: (contactId: ID, talk?: boolean) => void; onMove: (id: ID, stageId: ID) => void;
}

export function Board(p: BoardProps) {
  const [held, setHeld] = useState<ID | null>(null);
  const [his, setHis] = useState<Record<ID, boolean>>({}), shutNow = (id: ID) => his[id] ?? (!!p.narrow && !held && !p.deals.some((o) => o.stageId === id));
  useEffect(() => setHis({}), [p.narrow, p.pipeline.id]);
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }));
  const moving = p.deals.find((o) => o.id === held), mine = useRef(false), at = useMemo(() => p.deals.map((o) => ({ id: o.id, in: o.stageId })), [p.deals]);
  return (
    <DndContext sensors={sensors} onDragStart={({ active }) => setHeld(String(active.id))} onDragCancel={() => setHeld(null)} onDragEnd={({ active, over }) => { setHeld(null); if (over && p.deals.find((o) => o.id === active.id)?.stageId !== over.id) { mine.current = true; p.onMove(String(active.id), String(over.id)); } }}>
      <Travel tour="opportunities.board" className="flex h-full items-stretch gap-2.5 overflow-x-auto px-6 pb-2" at={at} card='[data-tour="opportunities.card"]' column='[data-tour="opportunities.stageColumn"]' mine={mine} follow>
        {[...p.pipeline.stages].sort((a, b) => a.order - b.order).map((stage) => <Column key={stage.id} {...p} stage={stage} shut={shutNow(stage.id)} onShut={() => setHis({ ...his, [stage.id]: !shutNow(stage.id) })} />)}
      </Travel>
      <DragOverlay dropAnimation={null}>{moving && <div className="w-[305px] rotate-1 rounded-lg border border-brand bg-surface shadow-pop"><Body {...p} deal={moving} /></div>}</DragOverlay>
    </DndContext>
  );
}

function Column({ stage, shut, onShut, ...p }: BoardProps & { stage: Stage; shut: boolean; onShut: () => void }) {
  const { isOver, setNodeRef } = useDroppable({ id: stage.id });
  const mine = p.deals.filter((o) => o.stageId === stage.id);
  const color = colorOf(p.pipeline, stage), tint = p.pipeline.paint === 'tint' && color ? { backgroundColor: lightOf(color), borderTopColor: color } : undefined, dot = p.pipeline.paint === 'dot' && color ? <i data-dot aria-hidden className="mr-1.5 inline-block h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} /> : null;
  const sum = moneyCents(mine.reduce((n, o) => n + o.monetaryValue, 0));
  if (shut) return <button ref={setNodeRef} data-id={stage.id} onClick={onShut} aria-label={`Open ${stage.name}`} className={cx('flex w-11 shrink-0 flex-col items-center gap-3 rounded border border-t-2 border-line border-t-[#e0e0e0] bg-surface py-3 text-ink hover:bg-surface-sunken', isOver && '!border-brand')}><ChevronRight size={16} />{color && <i aria-hidden className="h-2.5 w-2.5 rounded-full" style={{ background: color }} />}<span className="text-sm font-semibold [writing-mode:vertical-rl]">{stage.name}</span><span className="text-xs text-ink-gray">{mine.length}</span></button>;
  return (
    <section data-tour="opportunities.stageColumn" data-id={stage.id} aria-label={stage.name} className="flex w-[305px] shrink-0 flex-col">
      <header style={tint} className="mb-3 h-[58px] shrink-0 rounded-b border-x border-b border-t-2 border-line border-t-[#e0e0e0] bg-surface px-2 pt-2 shadow-xs">
        <p className="flex items-center justify-between text-sm font-bold text-ink"><span className="truncate">{dot}{stage.name}</span><button onClick={onShut} aria-label={`Fold ${stage.name}`} title="Fold" className="relative ml-auto grid h-6 w-6 shrink-0 place-items-center text-ink-strong before:absolute before:-inset-2.5"><ChevronLeft size={16} /></button>{p.chosen.length > 0 && p.onAll && <input type="checkbox" className="tick ml-1.5 shrink-0" aria-label={`Choose all in ${stage.name}`} checked={mine.length > 0 && mine.every((o) => p.chosen.includes(o.id))} onChange={(e) => p.onAll!(mine.map((o) => o.id), e.target.checked)} />}</p>
        <p className="text-xs text-ink-gray">{mine.length} <span data-word>{mine.length === 1 ? "opportunity" : "opportunities"}</span> <span data-sum className="ml-1.5 font-medium text-ink">{/\.00$/.test(sum) ? <>{sum.slice(0, -3)}<span data-cents>.00</span></> : sum}</span></p>
      </header>
      <div ref={setNodeRef} className={cx('min-h-0 flex-1 space-y-2 overflow-y-auto rounded-lg pb-2', isOver && 'bg-brand-soft ring-1 ring-inset ring-brand/40')}>
        <Few of={mine} n={14}>{(o) => <Card key={o.id} {...p} deal={o} />}</Few>
      </div>
    </section>
  );
}

/** One card alone, outside of a board: the tall screen builds with it. */
/* Nothing to drag it to, so nothing listens for a drag: it would swallow the finger's touch. */
const STILL: never[] = [];
export function DealCard(p: BoardProps & { deal: Opportunity }) { return <DndContext sensors={STILL}><Card {...p} /></DndContext>; }

function Card(p: BoardProps & { deal: Opportunity }) {
  const o = p.deal, on = p.chosen.includes(o.id);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: o.id });
  // it just came in from the phone
  const tint = p.pipeline.paint === 'tint' && o.status === 'open' ? colorOf(p.pipeline, p.pipeline.stages.find((x) => x.id === o.stageId) ?? p.pipeline.stages[0]) : undefined, lit = useLit((x) => x.card === o.id), box = useRef<HTMLDivElement | null>(null);
  useEffect(() => { if (lit) box.current?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }); }, [lit, o.stageId]);
  return (
    <div
      ref={(e) => { setNodeRef(e); box.current = e; }} {...attributes} {...listeners} data-id={o.id} data-tour="opportunities.card" aria-label={`Open ${o.name}`}
      style={tint && !on ? { backgroundColor: lightOf(tint, 0.07) } : undefined} onClick={() => p.onOpen(o.id)} onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) p.onOpen(o.id); }}
      className={cx('group relative cursor-pointer rounded-lg border shadow-[0_1px_3px_rgba(16,24,40,0.12)] outline-none focus-visible:border-brand', isDragging && 'opacity-40', lit && 'kl-come', on || lit ? 'border-brand' : 'border-line', on ? 'bg-[#eff8ff]' : o.status === 'won' ? 'bg-[#e8f5e9]' : o.status === 'lost' ? 'bg-[#fef3f2]' : 'bg-surface')}
    >
      <Body {...p} />
      <input type="checkbox" className={cx('tick absolute right-2 top-3.5', !on && !p.chosen.length && 'opacity-0 focus:opacity-100 [@media(hover:hover)]:group-hover:opacity-100')} aria-label={`Choose ${o.name}`} checked={on} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onChange={() => p.onChoose(o.id)} />
    </div>
  );
}

function Body({ deal: o, look, facts, chosen, onOpen, onContact, onChoose }: BoardProps & { deal: Opportunity }) {
  const s = useStore.getState(), contact = facts.contact(o.contactId), tags = facts.tagsOf(o), owner = ownerOf(o, facts.data.users), labels = labelsOn(o, facts), came = useLit((x) => x.card === o.id);
  const stop = (press: () => void) => (e: MouseEvent) => { e.stopPropagation(); press(); };
  const signs: Record<Sign, [title: string, n: number, press: () => void]> = {
    call: ['Call', facts.calls(o), () => contact && s.openDialer(contact.phone)], chat: ['Write', facts.unread(o), () => onContact(o.contactId, true)],
    tags: [tags.length ? `Tags: ${tags.join(', ')}` : 'Tags', tags.length, () => onOpen(o.id, 'tags')], notes: ['Notes', contact?.notes?.length ?? 0, () => onOpen(o.id, 'notes')],
    tasks: ['Tasks', facts.tasks(o).length, () => onOpen(o.id, 'tasks')], appointments: ['Appointments', facts.meets(o), () => onOpen(o.id, 'appointments')],
  };
  const lines = look.fields.map((id) => facts.field(id)).filter((f): f is NonNullable<typeof f> => !!f && !f.hidden).map((f) => ({ f, words: say(f, o), late: !!f.late?.(o) })), shown = look.shape === 'default' ? lines : lines.filter((l) => l.words);
  const what = (l: (typeof lines)[number]) => l.f.kind === 'tags' && l.words ? <span className="flex flex-wrap gap-1">{tags.map((t) => <span key={t} className="max-w-full truncate rounded-full bg-[#f2f4f7] px-2 text-xs leading-[18px] text-ink-muted">{t}</span>)}</span> : <span className={cx('block truncate', l.late && 'font-medium text-bad')} title={l.words}>{l.f.kind === 'money' && /\.\d\d$/.test(l.words) ? <>{l.words.slice(0, -3)}<span data-cents>{l.words.slice(-3)}</span></> : l.words || '-'}</span>;
  const urgent = !!o.urgent && o.status === 'open', late = !!facts.field('late')?.get(o);
  return (
    <div className="px-2 pb-1.5 pt-2">
      <div className={cx('flex h-7 items-center gap-2', chosen.length ? 'pr-6' : '[@media(hover:hover)]:group-hover:pr-6')}>
        <button data-name onClick={stop(() => onContact(o.contactId))} className="min-w-0 flex-1 truncate text-left text-sm font-medium text-ink hover:underline">{o.name}</button>
        {look.face && owner && <span data-face className="flex"><Avatar name={owner.name} size="xs" className="!bg-[#d1e0ff] ring-1 ring-[#b2ccff]" /></span>}
      </div>
      {labels.length > 0 && <div data-tour="opportunities.labels" className="mt-1.5 flex flex-wrap gap-1">{labels.map((t) => <Label key={t.id} tag={t} deal={o} />)}</div>}
      <dl className={cx('pb-2 text-xs text-ink-muted', look.shape === 'default' ? 'space-y-1.5' : 'space-y-1', labels.length ? 'pt-2' : 'pt-3', look.shape === 'default' && !labels.length && 'min-h-[50px]')}>
        {came && o.nextFollowUpAt && !look.fields.includes('next') && <div className="flex animate-in font-semibold text-brand-link"><dt className="w-[115px] shrink-0">Next step:</dt><dd className="min-w-0 truncate">{spoken(+new Date(o.nextFollowUpAt)).replace(/^./, (x) => x.toUpperCase())}</dd></div>}
        {shown.map((l) => look.shape === 'plain' ? <div key={l.f.id}><dt className="sr-only">{l.f.name}</dt><dd className="min-w-0">{what(l)}</dd></div>
          : <div key={l.f.id} className="flex"><dt className={cx('shrink-0 truncate font-medium', look.shape === 'compact' ? 'mr-1.5 max-w-[115px]' : 'w-[115px] pr-2')} title={l.f.name}>{l.f.name}:</dt><dd className="min-w-0 flex-1">{what(l)}</dd></div>)}
      </dl>
      <div data-foot className="flex items-center gap-2.5 border-t border-line pt-1.5 text-ink-muted">
        {look.signs.map((k) => { const [label, n, press] = signs[k], [Icon] = SIGN[k]; return <button key={k} title={label} aria-label={label} onPointerDown={(e) => e.stopPropagation()} onClick={stop(press)} className="relative grid h-7 w-4 place-items-center before:absolute before:-inset-x-[5px] before:inset-y-0 hover:text-brand"><Icon size={16} strokeWidth={1.7} />{n > 0 && <span className="absolute -right-2 top-0 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-brand px-0.5 text-[9px] font-semibold leading-none text-white">{n}</span>}</button>; })}
        <span data-tour="opportunities.cardMenu" className="-mr-1 ml-auto" onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()}>
          <Dots label={`More for ${o.name}`} items={[...(late ? [{ label: 'See the overdue task', run: () => onOpen(o.id, 'tasks') }] : []), ...(o.status === 'open' && (urgent || !late) ? [{ label: urgent ? 'Not urgent any more' : 'Mark as urgent', run: () => s.markUrgent([o.id], !urgent) }] : []), { label: 'Edit', run: () => onOpen(o.id) }, { label: 'Open the contact', run: () => onContact(o.contactId) }, { label: chosen.includes(o.id) ? 'Unselect' : 'Select', run: () => onChoose(o.id) }]} />
        </span>
      </div>
    </div>
  );
}
