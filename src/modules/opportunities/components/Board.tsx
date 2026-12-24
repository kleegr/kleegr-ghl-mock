/**
 * The board: a column for each stage, 305 wide. A card is dragged with the
 * mouse, or held for a moment with a finger. A press on the name opens the
 * contact, a press on the card opens the window.
 */
import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { DndContext, DragOverlay, MouseSensor, TouchSensor, useDraggable, useDroppable, useSensor, useSensors } from '@dnd-kit/core';
import { CalendarPlus, ChevronLeft, ChevronRight, FileText, MessageCircleMore, PhoneCall, SquareCheck, Tag, type LucideIcon } from 'lucide-react';
import type { ID, Opportunity, Pipeline, Stage } from '@/types';
import { useStore } from '@/store/useStore';
import { useLit } from '@/people/lit';
import { Avatar } from '@/components/ui/primitives';
import { dayYear } from '@/components/talk/channels';
import { spoken } from '@/store/base';
import { cx, fullName, moneyCents } from '@/utils';
import { ownerOf, tagsOf, type FieldKey } from '../deals';
import type { Part } from './DealWindow';

export interface BoardProps {
  pipeline: Pipeline; deals: Opportunity[]; fields: FieldKey[];
  chosen: ID[]; onChoose: (id: ID) => void;
  onOpen: (id: ID, part?: Part) => void; onContact: (contactId: ID, talk?: boolean) => void; onMove: (id: ID, stageId: ID) => void;
}

export function Board(p: BoardProps) {
  const [held, setHeld] = useState<ID | null>(null);
  const [shut, setShut] = useState<ID[]>([]);
  const sensors = useSensors(useSensor(MouseSensor, { activationConstraint: { distance: 6 } }), useSensor(TouchSensor, { activationConstraint: { delay: 200, tolerance: 8 } }));
  const moving = p.deals.find((o) => o.id === held);
  return (
    <DndContext sensors={sensors} onDragStart={({ active }) => setHeld(String(active.id))} onDragCancel={() => setHeld(null)} onDragEnd={({ active, over }) => { setHeld(null); if (over && p.deals.find((o) => o.id === active.id)?.stageId !== over.id) p.onMove(String(active.id), String(over.id)); }}>
      <div data-tour="opportunities.board" className="flex h-full items-stretch gap-2.5 overflow-x-auto px-6 pb-2">
        {[...p.pipeline.stages].sort((a, b) => a.order - b.order).map((stage) => <Column key={stage.id} {...p} stage={stage} shut={shut.includes(stage.id)} onShut={() => setShut(shut.includes(stage.id) ? shut.filter((x) => x !== stage.id) : [...shut, stage.id])} />)}
      </div>
      <DragOverlay dropAnimation={null}>{moving && <div className="w-[305px] rotate-1 rounded-lg border border-brand bg-surface shadow-pop"><Body {...p} deal={moving} /></div>}</DragOverlay>
    </DndContext>
  );
}

function Column({ stage, shut, onShut, ...p }: BoardProps & { stage: Stage; shut: boolean; onShut: () => void }) {
  const { isOver, setNodeRef } = useDroppable({ id: stage.id });
  const mine = p.deals.filter((o) => o.stageId === stage.id);
  const sum = moneyCents(mine.reduce((n, o) => n + o.monetaryValue, 0));
  if (shut) return <button ref={setNodeRef} data-id={stage.id} onClick={onShut} aria-label={`Open ${stage.name}`} className={cx('flex w-11 shrink-0 flex-col items-center gap-3 rounded border border-t-2 border-line border-t-[#e0e0e0] bg-surface py-3 text-ink hover:bg-surface-sunken', isOver && '!border-brand')}><ChevronRight size={16} /><span className="text-sm font-semibold [writing-mode:vertical-rl]">{stage.name}</span><span className="text-xs text-ink-gray">{mine.length}</span></button>;
  return (
    <section data-tour="opportunities.stageColumn" data-id={stage.id} aria-label={stage.name} className="flex w-[305px] shrink-0 flex-col">
      <header className="mb-3 h-[58px] shrink-0 rounded-b border-x border-b border-t-2 border-line border-t-[#e0e0e0] bg-surface px-2 pt-2 shadow-xs">
        <p className="flex items-center justify-between text-sm font-bold text-ink"><span className="truncate">{stage.name}</span><button onClick={onShut} aria-label={`Fold ${stage.name}`} title="Fold" className="grid h-6 w-6 place-items-center text-ink-strong"><ChevronLeft size={16} /></button></p>
        <p className="text-xs text-ink-gray">{mine.length} {mine.length === 1 ? "opportunity" : "opportunities"} <span className="ml-1.5 font-medium text-ink">{sum}</span></p>
      </header>
      <div ref={setNodeRef} className={cx('min-h-0 flex-1 space-y-2 overflow-y-auto rounded-lg pb-2', isOver && 'bg-brand-soft ring-1 ring-inset ring-brand/40')}>
        {mine.map((o) => <Card key={o.id} {...p} deal={o} />)}
      </div>
    </section>
  );
}

function Card(p: BoardProps & { deal: Opportunity }) {
  const o = p.deal, on = p.chosen.includes(o.id);
  const { attributes, listeners, setNodeRef, isDragging } = useDraggable({ id: o.id });
  // it just came in from the phone
  const lit = useLit((x) => x.card === o.id), box = useRef<HTMLDivElement | null>(null);
  useEffect(() => { if (lit) box.current?.scrollIntoView({ block: 'center', inline: 'center', behavior: 'smooth' }); }, [lit, o.stageId]);
  return (
    <div
      ref={(e) => { setNodeRef(e); box.current = e; }} {...attributes} {...listeners} data-id={o.id} data-tour="opportunities.card" aria-label={`Open ${o.name}`}
      onClick={() => p.onOpen(o.id)} onKeyDown={(e) => { if (e.key === 'Enter' && e.target === e.currentTarget) p.onOpen(o.id); }}
      className={cx('group relative cursor-pointer rounded-lg border shadow-[0_1px_3px_rgba(16,24,40,0.12)] outline-none focus-visible:border-brand', isDragging && 'opacity-40', lit && 'kl-come', on || lit ? 'border-brand' : 'border-line', o.status === 'won' ? 'bg-[#e8f5e9]' : o.status === 'lost' ? 'bg-[#fef3f2]' : 'bg-surface')}
    >
      <Body {...p} />
      <input type="checkbox" className={cx('tick absolute right-9 top-3.5', !on && 'opacity-0 group-hover:opacity-100 focus:opacity-100')} aria-label={`Choose ${o.name}`} checked={on} onPointerDown={(e) => e.stopPropagation()} onClick={(e) => e.stopPropagation()} onChange={() => p.onChoose(o.id)} />
    </div>
  );
}

function Body({ deal: o, fields, onOpen, onContact }: BoardProps & { deal: Opportunity }) {
  const users = useStore((s) => s.users);
  const contact = useStore((s) => s.contacts.find((c) => c.id === o.contactId));
  const tasks = useStore((s) => s.tasks.filter((t) => t.contactId === o.contactId && t.status !== 'completed').length);
  const owner = ownerOf(o, users), tags = tagsOf(o, contact), came = useLit((x) => x.card === o.id);
  const stop = (press: () => void) => (e: MouseEvent) => { e.stopPropagation(); press(); };
  const signs: [string, LucideIcon, number, () => void][] = [
    ['Call', PhoneCall, 0, () => contact && useStore.getState().openDialer(contact.phone)],
    ['Write', MessageCircleMore, 0, () => onContact(o.contactId, true)],
    [tags.length ? `Tags: ${tags.join(', ')}` : 'Tags', Tag, tags.length, () => onOpen(o.id, 'tags')],
    ['Notes', FileText, contact?.notes?.length ?? 0, () => onOpen(o.id, 'notes')],
    ['Tasks', SquareCheck, tasks, () => onOpen(o.id, 'tasks')],
    ['Appointments', CalendarPlus, 0, () => onOpen(o.id, 'appointments')],
  ];
  const line: Partial<Record<FieldKey, [string, string]>> = {
    value: ['Value:', moneyCents(o.monetaryValue)], contact: ['Contact:', contact ? fullName(contact) : ''], business: ['Business:', o.businessName ?? ''], source: ['Source:', o.source ?? ''],
    next: ['Next step:', o.nextFollowUpAt ? dayYear(o.nextFollowUpAt) : ''], created: ['Created on:', dayYear(o.createdAt)], tags: ['Tags:', tags.join(', ')],
  };
  return (
    <div className="px-2 pb-1.5 pt-2">
      <div className="flex h-7 items-center gap-2">
        <button onClick={stop(() => onContact(o.contactId))} className="min-w-0 flex-1 truncate text-left text-sm font-medium text-ink hover:underline">{o.name}</button>
        {fields.includes('owner') && owner && <Avatar name={owner.name} size="xs" className="!bg-[#d1e0ff] ring-1 ring-[#b2ccff]" />}
      </div>
      <dl className="min-h-[50px] space-y-1.5 pb-2 pt-3 text-xs">
        {came && o.nextFollowUpAt && !fields.includes('next') && <div className="flex animate-in font-semibold text-brand-link"><dt className="w-[115px] shrink-0">Next step:</dt><dd className="min-w-0 truncate">{spoken(+new Date(o.nextFollowUpAt)).replace(/^./, (x) => x.toUpperCase())}</dd></div>}
        {fields.map((f) => line[f]).filter((x): x is [string, string] => !!x && !!x[1]).map(([k, v]) => <div key={k} className="flex"><dt className="w-[115px] shrink-0 font-medium text-ink-muted">{k}</dt><dd className="min-w-0 truncate text-ink-muted">{v}</dd></div>)}
      </dl>
      <div className="flex items-center gap-2.5 border-t border-line pt-2 text-ink-muted">
        {signs.map(([label, Icon, n, press]) => <button key={label} title={label} aria-label={label} onPointerDown={(e) => e.stopPropagation()} onClick={stop(press)} className="relative grid h-6 w-4 place-items-center hover:text-brand"><Icon size={16} strokeWidth={1.7} />{n > 0 && <span className="absolute -right-2 -top-1 grid h-3.5 min-w-3.5 place-items-center rounded-full bg-brand px-0.5 text-[9px] font-semibold leading-none text-white">{n}</span>}</button>)}
      </div>
    </div>
  );
}
