/**
 * "Edit" at the menu's foot, the way the real one does it: the page goes dark, and the menu itself
 * is what he changes. Dots to pull a line, an eye to hide it, three dots for the rest, and the pages
 * of a group beside it. Whatever waits under All products stands here in gray, one press away.
 */
import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from '@dnd-kit/core';
import { SortableContext, arrayMove, useSortable, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { ArrowDown, ArrowUp, Check, ChevronRight, Eye, EyeOff, GripVertical, Image as Picture, LayoutGrid, ListChecks, MoreHorizontal, MoreVertical, MousePointerClick, PencilLine, Pin, Plus, RotateCcw, Shapes, SquarePen, Trash2, X, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { arrange } from '@/parts/use';
import { ICON_NAMES, icon as sign } from '@/parts/icons';
import { partById, type PartInfo } from '@/parts/registry';
import { New } from '@/parts/New';
import { waits } from '@/parts/uses';
import { cx } from '@/utils';
import { visibleGroups, visiblePages, type NavGroup, type NavPage } from './nav';
import { useGo } from './useGo';
import { useShell } from './useShell';

const TINY = 'grid h-7 w-6 shrink-0 place-items-center rounded text-ink-gray hover:bg-line hover:text-ink';
const POP = 'absolute z-50 w-[190px] rounded-lg border border-line bg-surface p-1 shadow-pop';
const ITEM = 'flex h-8 w-full items-center gap-2.5 rounded px-2 text-left text-13 font-medium text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle disabled:hover:bg-transparent';

export function EditMenu({ onClose, pinned }: { onClose: () => void; pinned: ReactNode }) {
  const { parts, pins, lists, made, takeOut, putBack, renamePart, signPart, orderParts, pin, showWhole, usualMenu } = useStore(), whole = useStore((s) => s.menuWhole);
  const setChanging = useShell((s) => s.setChanging), go = useGo();
  const [was] = useState(() => { const s = useStore.getState(); return { parts: s.parts, pins: s.pins, made: s.made, menuWhole: s.menuWhole, lists: s.lists }; });
  const open = useShell((s) => s.column), setOpen = useShell((s) => s.setColumn), [more, setMore] = useState<string | null>(null), [naming, setNaming] = useState<string | null>(null), [signing, setSigning] = useState<string | null>(null), [gray, setGray] = useState(true), [foot, setFoot] = useState(false);
  const change = (id: string) => parts.find((c) => c.id === id), word = (id: string, usual: string) => change(id)?.name ?? parts.find((c) => c.id === `word/${usual}`)?.name ?? usual;
  const isOut = (id: string) => { const c = change(id); return !!c?.out && !(whole && waits(c)); };

  const groups = arrange('menu', visibleGroups(), parts.filter((c) => c.order), (g) => g.id, (g) => g);
  const pagesOf = (g: NavGroup): NavPage[] => arrange(`menu.${g.id}`, [...visiblePages(g), ...(g.id === 'crm' ? [...lists.map((l) => ({ label: l.many, path: `/lists/${l.id}`, icon: sign(l.icon) })), ...made.filter((m) => m.place === 'menu').map((m) => ({ label: m.name, path: `/own/${m.id}`, icon: sign(m.icon) }))] : [])], parts.filter((c) => c.order), (p) => p.path, (p) => p);
  const groupId = (g: NavGroup) => `menu/${g.id}`, pageId = (g: NavGroup, p: NavPage) => `menu.${g.id}/${p.path}`;
  /** Hidden: put out itself, or nothing of it stands in the menu. */
  const hidden = (g: NavGroup) => isOut(groupId(g)) || (!g.path && pagesOf(g).every((p) => isOut(pageId(g, p))));
  const info = (id: string, name: string): PartInfo => partById(id) ?? { id, name, kind: 'page', where: 'in the menu' };
  const show = (g: NavGroup) => { const l = pagesOf(g).map((p) => pageId(g, p)); putBack([groupId(g), ...(l.every((id) => isOut(id)) ? l : [])]); };
  const flip = (g: NavGroup) => (hidden(g) ? show(g) : takeOut(info(groupId(g), g.label)));
  const move = (i: number, by: number) => orderParts('menu', arrayMove(groups.map((g) => g.id), i, i + by));
  const same = (i: number, j: number) => !!groups[j] && !!groups[i].own === !!groups[j].own && groups[j].id !== 'dashboard' && groups[i].id !== 'dashboard';
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));
  const dropped = ({ active, over }: DragEndEvent) => { if (!over || active.id === over.id) return; const a = groups.findIndex((g) => g.id === active.id), b = groups.findIndex((g) => g.id === over.id); if (same(a, b)) orderParts('menu', arrayMove(groups.map((g) => g.id), a, b)); };
  useEffect(() => { const k = (e: KeyboardEvent) => { if (e.key !== 'Escape') return; if (more || signing || foot) { setMore(null); setSigning(null); setFoot(false); } else if (open) setOpen(null); else onClose(); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [more, signing, foot, open, onClose]);
  const shut = () => { setMore(null); setSigning(null); setFoot(false); };
  const own = parts.some((c) => c.id.startsWith('menu') && !c.trade) || useStore.getState().brought.some((c) => c.id.startsWith('menu') && !parts.some((x) => x.id === c.id));
  const waiting = useMemo(() => visibleGroups().map((g) => ({ g, pages: g.path ? [] : visiblePages(g).filter((p) => !p.alias && isOut(pageId(g, p))) })).filter((x) => x.pages.length > 0 || (!!x.g.path && isOut(groupId(x.g)))), [parts, whole]); // eslint-disable-line react-hooks/exhaustive-deps

  const name = (id: string, usual: string, out: boolean) => (naming === id
    ? <input autoFocus aria-label={`Name of ${usual}`} defaultValue={word(id, usual)} onFocus={(e) => e.target.select()} onKeyDown={(e) => { if (e.key === 'Enter') (e.target as HTMLInputElement).blur(); if (e.key === 'Escape') { e.stopPropagation(); setNaming(null); } }} onBlur={(e) => { renamePart(info(id, usual), e.target.value); setNaming(null); }} className="h-7 min-w-0 flex-1 rounded border border-brand bg-surface px-1.5 text-sm text-ink outline-none" />
    : <span className={cx('min-w-0 flex-1 truncate text-sm', out ? 'text-ink-subtle' : 'text-ink-strong')}>{word(id, usual)}</span>);
  const eye = (label: string, out: boolean, press: () => void, always = false) => <button aria-label={out ? `Show ${label}` : `Hide ${label}`} aria-pressed={!out} title={out ? 'Show in the menu' : 'Hide'} onClick={press} className={cx(TINY, !out && !always && 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100')}>{out ? <EyeOff size={14} className="text-ink-subtle" /> : <Eye size={14} />}</button>;
  const line = (Icon: LucideIcon, label: string, press: () => void, o: { off?: boolean; bad?: boolean; stay?: boolean } = {}) => <button key={label} disabled={o.off} onClick={() => { if (!o.stay) shut(); press(); }} className={cx(ITEM, o.bad && 'text-bad')}><Icon size={14} strokeWidth={1.8} className="shrink-0" />{label}</button>;

  const row = (g: NavGroup) => {
    const i = groups.indexOf(g), id = groupId(g), out = hidden(g), fixed = !!partById(id)?.fixed; if (out && !gray) return null; const own = change(id)?.icon, Icon = own ? sign(own) : g.icon;
    return (
      <Pull key={g.id} id={g.id} still={fixed} name={word(id, g.label)}>
        <Icon size={16} strokeWidth={1.6} className={cx('ml-1 mr-2 shrink-0', out ? 'text-ink-subtle' : 'text-ink-strong')} />
        {name(id, g.label, out)}
        {!fixed && eye(word(id, g.label), out, () => flip(g))}
        <button aria-label={`More for ${word(id, g.label)}`} aria-expanded={more === id} onClick={() => { const m = more === id; shut(); if (!m) setMore(id); }} className={cx(TINY, more === id && 'bg-line')}><MoreVertical size={14} /></button>
        {g.path ? <span className="w-6 shrink-0" /> : <button aria-label={`Pages of ${word(id, g.label)}`} aria-expanded={open === g.id} onClick={() => { shut(); setOpen(open === g.id ? null : g.id); }} className={cx(TINY, open === g.id && 'bg-line')}><ChevronRight size={14} /></button>}
        {more === id && (
          <div role="menu" className={cx(POP, 'right-6', i > 5 ? 'bottom-8' : 'top-8')}>
            <p className="px-2 pb-1 pt-1.5 text-[10px] font-semibold uppercase tracking-[0.06em] text-ink-gray">{word(id, g.label)}</p>
            {line(PencilLine, 'Rename', () => setNaming(id))}{line(Picture, 'Change icon', () => setSigning(id))}
            {line(ArrowUp, 'Move up', () => move(i, -1), { off: !same(i, i - 1) })}{line(ArrowDown, 'Move down', () => move(i, 1), { off: !same(i, i + 1) })}
            {!fixed && line(out ? Eye : EyeOff, out ? 'Show' : 'Hide', () => flip(g))}{!g.path && line(Plus, 'Add a product', () => setOpen(g.id))}
            {!fixed && !out && line(Trash2, 'Remove category', () => takeOut(info(id, g.label)), { bad: true })}
          </div>
        )}
        {signing === id && (
          <div role="menu" className={cx(POP, 'right-6 w-[224px]', i > 5 ? 'bottom-8' : 'top-8')}>
            <div className="grid max-h-[200px] grid-cols-6 gap-1 overflow-y-auto p-1">{ICON_NAMES.map((n) => { const S = sign(n); return <button key={n} aria-label={n} aria-pressed={own === n} onClick={() => { shut(); signPart(info(id, g.label), n); }} className={cx('grid h-8 w-8 place-items-center rounded hover:bg-surface-sunken', own === n && 'bg-brand-soft text-brand')}><S size={16} strokeWidth={1.6} /></button>; })}</div>
            {own && line(RotateCcw, 'The usual one', () => signPart(info(id, g.label)))}
          </div>
        )}
      </Pull>
    );
  };
  const half = (l: NavGroup[]) => <SortableContext items={l.map((g) => g.id)} strategy={verticalListSortingStrategy}><div className="space-y-px">{l.map(row)}</div></SortableContext>;
  const group = groups.find((g) => g.id === open);

  return (
    <>
      <nav aria-label="Edit the menu" className="no-bar min-h-0 flex-1 overflow-y-auto px-2.5 pb-3 pt-3.5">
        {pinned}
        <div className="my-1.5 h-px bg-line" />
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={shut} onDragEnd={dropped}>
          {half(groups.filter((g) => !g.own))}
          <div className="my-2 h-px bg-line" />
          {half(groups.filter((g) => g.own))}
        </DndContext>
        <button onClick={() => { shut(); setOpen(open === 'add' ? null : 'add'); }} aria-expanded={open === 'add'} className="mt-2 flex h-9 w-full items-center gap-2 rounded-lg border border-line bg-surface-sunken px-2.5 text-[13px] font-semibold text-ink-gray hover:bg-surface"><Plus size={15} />Add a category or product</button>
      </nav>
      <div className="relative m-2 shrink-0 rounded-xl border border-line bg-surface p-2.5 shadow-pop">
        <div className="flex items-start gap-1.5">
          <SquarePen size={13} strokeWidth={1.8} className="mt-0.5 shrink-0 text-ink-strong" />
          <div className="min-w-0 flex-1"><p className="text-xs font-semibold leading-4 text-ink">Editing</p><p className="truncate text-11 text-ink-gray">{whole ? 'All of Kleegr' : own ? 'Your layout' : 'Default layout'}</p></div>
          <button aria-label={gray ? "Don't show what's hidden" : "Show what's hidden"} aria-pressed={gray} title={gray ? "Don't show what's hidden" : "Show what's hidden"} onClick={() => setGray(!gray)} className={TINY}>{gray ? <Eye size={15} /> : <EyeOff size={15} />}</button>
          <button aria-label="More" aria-expanded={foot} onClick={() => { const f = foot; shut(); if (!f) setFoot(true); }} className={cx(TINY, foot && 'bg-line')}><MoreHorizontal size={15} /></button>
        </div>
        {foot && (
          <div role="menu" className={cx(POP, 'bottom-16 right-2 w-[228px]')}>
            {line(whole ? ListChecks : LayoutGrid, whole ? 'Only what I use' : 'Show all of Kleegr', () => showWhole(!whole))}
            {line(RotateCcw, 'Back to the default layout', usualMenu)}
            {line(MousePointerClick, 'Change the page itself', () => { onClose(); setChanging(true); })}
          </div>
        )}
        <div className="mt-2 flex justify-end gap-1.5">
          <button onClick={() => { useStore.setState(was); onClose(); }} className="h-7 rounded-md border border-line-strong bg-surface px-2.5 text-xs font-semibold text-ink-strong hover:bg-surface-sunken">Discard</button>
          <button onClick={onClose} className="flex h-7 items-center gap-1.5 rounded-md bg-[#344054] px-3 text-xs font-semibold text-white hover:bg-[#1d2939]"><Check size={13} />Done</button>
        </div>
      </div>

      {(group || open === 'add') && (
        <div role="dialog" aria-label={group ? word(groupId(group), group.label) : 'Add a category or product'} className="animate-column absolute left-full top-0 z-40 flex h-full w-[264px] flex-col border-x border-line bg-sidebar shadow-column">
          <div className="flex h-12 shrink-0 items-center justify-between pl-4 pr-3"><span className="text-[15px] font-semibold text-ink">{group ? word(groupId(group), group.label) : 'Add to the menu'}</span><button onClick={() => setOpen(null)} aria-label="Close" className="grid h-7 w-7 place-items-center rounded-md text-ink-gray hover:bg-line"><X size={16} /></button></div>
          {group ? (
            <div className="no-bar min-h-0 flex-1 space-y-px overflow-y-auto px-2 pb-4">
              {pagesOf(group).map((p) => {
                const id = pageId(group, p), out = isOut(id) || isOut(groupId(group)), Icon = p.icon ?? LayoutGrid, on = pins.some((x) => x.id === p.path);
                return (
                  <div key={id} className="group relative flex h-[34px] items-center rounded-[7px] border border-transparent pl-2 pr-1 hover:border-line hover:bg-surface">
                    <Icon size={16} strokeWidth={1.6} className={cx('mr-2 shrink-0', out ? 'text-ink-subtle' : 'text-ink-gray')} />{name(id, p.label, out)}
                    <button aria-label={on ? `Take ${p.label} off the top` : `Pin ${p.label} on top`} aria-pressed={on} title={on ? 'Unpin' : 'Pin on top'} onClick={() => pin(p.path, !on)} className={cx(TINY, !on && 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100')}><Pin size={13} className={cx(on && 'fill-current')} /></button>
                    <button aria-label={`Rename ${p.label}`} title="Rename" onClick={() => setNaming(id)} className={cx(TINY, 'opacity-0 group-hover:opacity-100 focus-visible:opacity-100')}><PencilLine size={13} /></button>
                    {eye(p.label, out, () => (out ? putBack([id, groupId(group)]) : takeOut(info(id, p.label))), true)}
                  </div>
                );
              })}
            </div>
          ) : <Add waiting={waiting} onShow={(ids) => putBack(ids)} onMade={(path) => { onClose(); if (path) go(path); }} word={word} />}
        </div>
      )}
    </>
  );
}

/** What Kleegr has and his menu doesn't, one press each. And on top something that doesn't exist yet. */
function Add({ waiting, onShow, onMade, word }: { waiting: { g: NavGroup; pages: NavPage[] }[]; onShow: (ids: string[]) => void; onMade: (path?: string) => void; word: (id: string, usual: string) => string }) {
  const [making, setMaking] = useState(false);
  if (making) return <div className="no-bar min-h-0 flex-1 overflow-y-auto px-4 pb-4"><New onDone={(path) => (path ? onMade(path) : setMaking(false))} /></div>;
  return (
    <div className="no-bar min-h-0 flex-1 overflow-y-auto px-2 pb-4">
      <button onClick={() => setMaking(true)} className="mb-2 flex w-full items-center gap-2.5 rounded-lg border border-line bg-surface px-2.5 py-2 text-left hover:bg-surface-sunken"><Shapes size={17} strokeWidth={1.6} className="shrink-0 text-brand" /><span><span className="block text-sm font-medium text-ink">Something of your own</span><span className="block text-xs text-ink-gray">A list, a board, a checklist, a button</span></span></button>
      {waiting.map(({ g, pages }) => (
        <div key={g.id} className="mb-1.5">
          {!g.path && <p className="px-2 pb-0.5 pt-1.5 text-[11px] font-semibold uppercase tracking-[0.06em] text-ink-gray">{word(`menu/${g.id}`, g.label)}</p>}
          {(g.path ? [{ label: g.label, path: '', icon: g.icon } as NavPage] : pages).map((p) => { const Icon = p.icon ?? LayoutGrid; return (
            <button key={p.path || g.id} aria-label={`Add ${p.label}`} onClick={() => onShow(p.path ? [`menu.${g.id}/${p.path}`, `menu/${g.id}`] : [`menu/${g.id}`])} className="group flex h-[34px] w-full items-center gap-2 rounded-[7px] border border-transparent px-2 text-left text-sm text-ink-strong hover:border-line hover:bg-surface"><Icon size={16} strokeWidth={1.6} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 truncate">{word(p.path ? `menu.${g.id}/${p.path}` : `menu/${g.id}`, p.label)}</span><Plus size={14} className="shrink-0 text-ink-gray" /></button>); })}
        </div>
      ))}
      {!waiting.length && <p className="px-3 py-6 text-center text-13 text-ink-gray">Everything Kleegr has is in the menu.</p>}
    </div>
  );
}

/** One line that can be pulled by its dots. */
function Pull({ id, still, name, children }: { id: string; still: boolean; name: string; children: ReactNode }) {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } = useSortable({ id, disabled: still });
  return (
    <div ref={setNodeRef} style={{ transform: transform ? `translate3d(0,${Math.round(transform.y)}px,0)` : undefined, transition }} className={cx('group relative flex h-[34px] items-center rounded-[7px] border border-transparent pr-0.5 hover:border-line hover:bg-surface', isDragging && 'z-10 border-line bg-surface shadow-pop')}>
      {still ? <span className="w-4 shrink-0" /> : <button aria-label={`Move ${name}`} {...attributes} {...listeners} className="grid h-7 w-4 shrink-0 cursor-grab touch-none place-items-center text-ink-subtle hover:text-ink-gray"><GripVertical size={13} /></button>}
      {children}
    </div>
  );
}
