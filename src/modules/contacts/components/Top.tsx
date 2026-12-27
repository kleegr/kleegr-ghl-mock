/** The first line of the list: a tab for each smart list, "+" for a new one, and the buttons at the right. */
import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Copy, CornerDownLeft, Download, EllipsisVertical, FilePlus2, List, Palette, Pin, PinOff, Plus, RotateCcw, Settings, Settings2, SlidersHorizontal, Table2, Trash2, Upload, UserPlus, Variable } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { Choose, Hint, OldMenu, OldRow, Pop, PopLine, PopRow, spot, useShut } from '@/components/ui/Pop';
import { Stars } from '@/components/shell/TopBar';
import { useGo } from '@/components/shell/useGo';
import { cx } from '@/utils';
import { useContactsModule } from '../context';
import { onList, useList, type Height } from '../list';

const HEIGHTS: [Height, string][] = [['Compact', 'gap-[3px]'], ['Comfortable', 'gap-[6px]'], ['Spacious', 'gap-[9px]']];
const card = (on: boolean) => cx('rounded-lg text-left', on ? 'bg-[#f5f8ff] text-brand-link shadow-[inset_0_0_0_2px_rgb(var(--brand))]' : 'text-ink-strong shadow-[inset_0_0_0_1px_rgb(var(--line))] hover:bg-surface-sunken');
/** Row height and row style, as small drawings. Stands in "Preference" and in the settings of the lists. */
export function Rows({ height, striped, onHeight, onStyle }: { height: Height; striped: boolean; onHeight: (h: Height) => void; onStyle: (v: boolean) => void }) {
  return <>
    <p className="px-2.5 pb-1.5 pt-2.5 text-xs font-medium text-ink-muted">Row height</p>
    <div className="grid grid-cols-3 gap-2 px-2.5">{HEIGHTS.map(([h, gap]) => <button key={h} type="button" aria-pressed={height === h} onClick={() => onHeight(h)} className={cx(card(height === h), 'p-1.5')}><span aria-hidden className={cx('flex h-10 flex-col justify-center rounded border px-2', gap, height === h ? 'border-[#d1e0ff] bg-surface' : 'border-line bg-[#fcfcfd]')}>{['w-3/4', 'w-full', 'w-full'].map((w, i) => <i key={i} className={cx('h-1 rounded', w, height === h ? 'bg-[#b2ccff]' : 'bg-line-strong/70')} />)}</span><span className="mt-1.5 block px-0.5 text-xs font-medium">{h}</span></button>)}</div>
    <div className="mt-2.5 h-px bg-line" /><p className="px-2.5 pb-1.5 pt-2.5 text-xs font-medium text-ink-muted">Row style</p>
    <div className="grid grid-cols-2 gap-2 px-2.5">{[false, true].map((v) => <button key={String(v)} type="button" aria-pressed={striped === v} onClick={() => onStyle(v)} className={cx(card(striped === v), 'p-1.5')}><span aria-hidden className="block h-10 overflow-hidden rounded border border-line bg-surface">{[0, 1, 2, 3].map((i) => <i key={i} className={cx('block h-2.5 border-b border-line last:border-0', (v ? i % 2 === 0 : i === 0) && (striped === v ? 'bg-[#eff4ff]' : 'bg-[#eaecf0]'))} />)}</span><span className="mt-1.5 block px-0.5 text-xs font-medium">{v ? 'Striped' : 'Basic'}</span></button>)}</div>
  </>;
}
/** "New smart list": its name, and whether it starts empty or with what stands there now. */
function NewList({ copy, onClose, className, style }: { copy: boolean; onClose: () => void; className?: string; style?: React.CSSProperties }) {
  const { make, lists, at } = useList(), now = lists.find((l) => l.id === at)!.name, [name, setName] = useState('New smart list'), [same, setSame] = useState(copy), box = useRef<HTMLInputElement>(null);
  useEffect(() => { box.current?.focus(); box.current?.select(); }, []);
  const press = () => { make(name, same); useStore.getState().pushToast({ title: `\u201c${name.trim() || 'New smart list'}\u201d is a smart list now`, variant: 'success' }); onClose(); };
  return (
    <Pop label="New smart list" className={cx('w-[320px]', className)} style={style}>
      <p className="px-2.5 pb-1.5 pt-3 text-13 font-semibold text-ink">New smart list</p>
      <label className="flex items-center gap-3 px-2.5 pb-2.5 text-13 font-medium text-ink-strong">Name<input ref={box} value={name} onChange={(e) => setName(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') press(); }} className="h-8 min-w-0 flex-1 rounded-lg border border-line px-2 text-13 font-normal text-ink outline-none focus:border-[#84adff] focus:ring-4 focus:ring-[#d1e0ff]" /></label>
      <div className="h-px bg-line" /><p className="px-2.5 pb-1.5 pt-2.5 text-xs font-medium text-ink-muted">Start from</p>
      <div className="grid grid-cols-2 gap-2 px-2.5 pb-2.5">{([[false, 'Blank', 'Same as \u201cAll\u201d, no filters'], [true, 'Copy current', `Keeps the filters and sort from \u201c${now}\u201d`]] as const).map(([v, title, line]) => <button key={title} type="button" aria-pressed={same === v} onClick={() => setSame(v)} className={cx(card(same === v), 'min-h-[113px] p-2')}><span aria-hidden className="flex h-10 flex-col justify-center gap-[5px] rounded border border-line bg-surface px-2">{v ? <><span className="flex gap-1"><i className="h-1 w-8 rounded bg-line-strong" /><i className="h-1 w-5 rounded bg-line-strong" /></span><i className="h-1 w-24 rounded bg-line" /><i className="h-1 w-16 rounded bg-line" /></> : <><i className={cx('h-1 rounded', same === v ? 'bg-[#b2ccff]' : 'bg-line-strong')} /><i className="h-px bg-line-strong" /><i className="h-px bg-line-strong" /></>}</span><span className="mt-2 block text-xs font-medium">{title}</span><span className="mt-0.5 block text-xs text-ink-gray">{line}</span></button>)}</div>
      <div className="flex justify-end gap-1.5 border-t border-line p-2.5"><button type="button" onClick={onClose} className="h-[30px] rounded-[7px] border border-line-strong bg-surface px-3 text-[12.5px] font-semibold text-ink-strong hover:bg-surface-sunken">Cancel</button><button type="button" data-tour="contacts.createList" onClick={press} className="flex h-[30px] items-center gap-1.5 rounded-[7px] bg-brand px-3 text-[12.5px] font-semibold text-white hover:bg-brand-link">Create smart list<span aria-hidden className="grid h-4 w-5 place-items-center rounded bg-white/20"><CornerDownLeft size={10} /></span></button></div>
    </Pop>);
}

export function Top({ copying, onCopied, onAdd, onExport, onColors, onDynamic, onTwins }: { /** "Save as new" was pressed further down. */ copying: boolean; onCopied: () => void; onAdd: () => void; onExport: () => void; onColors: () => void; onDynamic: () => void; onTwins: () => void }) {
  const store = useStore(), { lists, at, open, change, remove, height, striped, first, prefer } = useList(), { setView } = useContactsModule(), go = useGo(), [menu, setMenu] = useState<'tab' | 'new' | 'look' | 'more' | null>(null), [x, setX] = useState(0), root = useRef<HTMLDivElement>(null), tabs = useRef<HTMLDivElement>(null);
  useShut(!!menu, () => setMenu(null)); useEffect(() => { if (copying) setMenu('new'); }, [copying]);
  useEffect(() => { tabs.current?.querySelector('[aria-current]')?.scrollIntoView?.({ block: 'nearest', inline: 'nearest' }); }, [at]);
  const shut = () => { setMenu(null); onCopied(); }, drop = (k: 'tab' | 'new', el: Element) => { const s = spot(el, root.current!); setX(Math.max(4, Math.min(s.x, s.wide - (k === 'new' ? 328 : 256)))); setMenu(menu === k ? null : k); }, flip = (k: 'look' | 'more') => () => setMenu(menu === k ? null : k), now = lists.find((l) => l.id === at)!, box = 'relative grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-[#f2f4f7] group/hint';
  return (
    <div ref={root} data-tour="contacts.smartLists" className="relative flex h-[46px] shrink-0 items-stretch justify-between border-b border-line pl-1 pr-3">
      <div ref={tabs} className="no-bar flex min-w-0 items-stretch overflow-x-auto">
        {lists.filter((l) => l.pinned).map((l) => { const on = l.id === at; return (
          <span key={l.id} data-id={l.id} className={cx('flex shrink-0 items-center border-b-2', on ? 'border-brand' : 'border-transparent')}>
            <button type="button" onClick={() => open(l.id)} aria-current={on ? 'true' : undefined} className={cx('flex h-full items-center gap-1.5 whitespace-nowrap pl-3 text-sm font-medium', on ? 'pr-1.5 text-[#2563eb]' : 'pr-3 text-ink-gray hover:text-ink')}><Table2 size={15} />{l.name}<span className={cx('rounded-full px-2 text-xs font-semibold leading-[18px]', on ? 'bg-brand-soft' : 'bg-[#f2f4f7]')}>{onList(l, store).length}</span></button>
            {on && <span data-pop className="flex items-center"><button type="button" onClick={() => (l.id === 'all' ? useStore.getState().pushToast({ title: 'All contacts always stands on top', description: 'Your own lists you can pin beside it.', variant: 'default' }) : change(l.id, { pinned: false }))} aria-label={l.id === 'all' ? 'Always on top' : `Take ${l.name} off the top`} title={l.id === 'all' ? 'Pinned' : 'Unpin'} className="grid h-7 w-5 place-items-center text-[#2563eb]"><Pin size={14} /></button><button type="button" onClick={(e) => drop('tab', e.currentTarget.closest('[data-id]')!)} aria-label={`View options of ${l.name}`} aria-expanded={menu === 'tab'} title="View options" className="mr-1 grid h-7 w-6 place-items-center rounded text-[#2563eb] hover:bg-brand-soft"><ChevronDown size={15} /></button></span>}
          </span>); })}
        <span data-pop className="flex shrink-0 items-center"><button type="button" data-tour="contacts.newList" onClick={(e) => drop('new', e.currentTarget)} aria-label="New smart list" title="New smart list" className={cx('grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-[#f2f4f7]', menu === 'new' && 'bg-[#f2f4f7]')}><Plus size={16} /></button></span>
      </div>
      {menu === 'tab' && <Pop label="View options" className="top-[42px] w-[248px] py-1" style={{ left: x }}>
        <PopRow icon={FilePlus2} onClick={() => setMenu('new')}>Save as new smart list</PopRow><PopRow icon={Upload} onClick={() => { setMenu(null); onExport(); }}>Export</PopRow><PopLine />
        <PopRow icon={Variable} onClick={() => { setMenu(null); onDynamic(); }}>Dynamic columns</PopRow><PopRow icon={Palette} onClick={() => { setMenu(null); onColors(); }}>Conditional colors</PopRow>
        {now.id !== 'all' && <><PopLine /><PopRow icon={PinOff} onClick={() => { setMenu(null); change(at, { pinned: false }); }}>Unpin</PopRow><PopRow icon={Trash2} bad onClick={() => { setMenu(null); remove(at); }}>Delete</PopRow></>}</Pop>}
      {menu === 'new' && <NewList copy={copying} onClose={shut} className="top-[42px]" style={{ left: x }} />}
      <div className="flex shrink-0 items-center gap-2 pl-2">
        <button type="button" onClick={onAdd} data-tour="contacts.addButton" aria-label="Add contact" title="Add contact" className="grid h-8 w-9 place-items-center rounded border border-line-strong bg-surface text-ink-strong shadow-xs hover:bg-surface-sunken"><UserPlus size={16} /></button>
        <Button size="sm" variant="secondary" data-later="" className="hidden sm:inline-flex" onClick={() => go('/marketing/email?tab=emails')}><Stars size={15} />AI campaign</Button>
        <Button size="sm" onClick={() => setView('imports')}><Download size={15} />Import</Button>
        <span data-pop data-later="" className="relative hidden sm:block"><button type="button" onClick={flip('look')} aria-label="Preference" aria-expanded={menu === 'look'} className={cx(box, menu === 'look' && 'bg-[#f2f4f7]')}><Settings2 size={16} />{menu !== 'look' && <Hint>Preference</Hint>}</button>
          {menu === 'look' && <Pop label="Preference" className="right-0 top-full mt-1 w-[320px] pb-2.5"><div className="flex items-center justify-between gap-2 border-b border-line p-2.5 text-13 font-medium text-ink-strong">Default smart list<Choose label="Default smart list" className="w-[168px] font-normal" value={first} options={lists.map((l) => ({ value: l.id, label: l.name }))} onPick={([v]) => prefer({ first: v })} /></div><Rows height={height} striped={striped} onHeight={(h) => prefer({ height: h })} onStyle={(v) => prefer({ striped: v })} /></Pop>}</span>
        <span data-pop data-later="" className="relative"><button type="button" onClick={flip('more')} aria-label="More" aria-expanded={menu === 'more'} className={cx(box, 'w-7')}><EllipsisVertical size={17} /></button>
          {menu === 'more' && <OldMenu className="right-0 top-full mt-1 w-[186px]"><OldRow icon={Upload} onClick={() => { setMenu(null); onExport(); }}>Export</OldRow><OldRow icon={RotateCcw} onClick={() => setView('restore')}>Restore</OldRow><OldRow icon={List} onClick={() => setView('smart-lists')}>Manage smart lists</OldRow><OldRow icon={Copy} onClick={() => { setMenu(null); onTwins(); }}>Manage duplicates</OldRow><OldRow icon={SlidersHorizontal} onClick={() => setView('list-settings')}>Smart lists settings</OldRow><OldRow icon={Settings} onClick={() => setView('look')}>Contact settings</OldRow></OldMenu>}</span>
      </div>
    </div>);
}
