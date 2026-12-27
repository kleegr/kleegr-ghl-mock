/** The strip at the left of the inbox: small signs, or unfolded with its words. On a phone the same rows drop from the name on top of the list. */
import { useState, type ReactNode } from 'react';
import { ChevronDown, ChevronLeft, ChevronRight, ChevronUp, Download, Info, LayoutList, Rows3 as List, ScanEye, MessageCirclePlus, Pencil, Plus, Search, Trash2, User, UserPlus, Users, type LucideIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Joined } from '@/components/shell/icons';
import { OldMenu, useShut } from '@/components/ui/Pop';
import { usePref } from '@/modules/settings/usePref';
import { cx } from '@/utils';
import { lookNow, setLook, type Look } from './more/inbox';

export interface WaysProps { onNew: () => void; onImport: () => void; onView: (id?: string) => void; find: string | null; onFind: (w: string | null) => void }

/** Every place one can go to: whose talks, the team's own, his own lists. */
export function Places({ onView, onGo }: { onView: (id?: string) => void; onGo?: () => void }) {
  const views = useStore((s) => s.inboxViews), look = useStore(lookNow), dropFrom = useStore((s) => s.dropFrom), [mine, setMine] = useState(true), [open, setOpen] = useState(true);
  const go = (l: Look) => { setLook(l); onGo?.(); };
  const row = (l: Look, words: string, Icon?: LucideIcon, right?: ReactNode) => (
    <div key={l} className={cx('group/row relative flex h-[33px] items-center rounded border text-sm', look === l ? 'border-[#528bff] bg-surface text-brand-link' : 'border-transparent text-ink hover:bg-white/60', Icon ? 'pl-3.5' : 'pl-1.5')}>
      <button type="button" aria-current={look === l ? 'true' : undefined} onClick={() => go(l)} className="flex h-full min-w-0 flex-1 items-center gap-2 text-left">{Icon && <Icon size={15} strokeWidth={1.8} className="shrink-0" />}<span className="min-w-0 flex-1 truncate">{words}</span></button>{right}
    </div>);
  const head = (words: string, on: boolean, flip: () => void, more?: ReactNode) => <button type="button" aria-expanded={on} onClick={flip} className="flex h-[34px] w-full items-center gap-1.5 pl-1.5 pr-2.5 text-left text-sm text-ink">{words}{more}<span className="flex-1" />{on ? <ChevronUp size={16} /> : <ChevronDown size={16} />}</button>;
  return (
    <>
      {head('My inbox', mine, () => setMine(!mine))}
      {mine && <>{row('mine', 'All', List)}{row('assigned', 'Assigned to me', UserPlus)}{row('followed', 'Followed by me', UserPlus)}</>}
      {row('team', 'Team inbox')}{row('chat', 'Internal chat')}
      <div className="my-2 h-px bg-line-strong" />
      {head('Views', open, () => setOpen(!open), <Info size={13} className="text-ink-gray" />)}
      {open && <><button type="button" onClick={() => { onView(); onGo?.(); }} className="flex h-[33px] w-full items-center gap-2 pl-3.5 text-left text-sm text-brand-link hover:underline"><Plus size={15} />Create view</button>
        {views.map((v) => row(`view:${v.id}`, v.name, LayoutList, <span className={cx('shrink-0 pr-1', look === `view:${v.id}` ? 'flex' : 'hidden group-hover/row:flex')}><button type="button" aria-label={`Change ${v.name}`} onClick={() => { onView(v.id); onGo?.(); }} className="grid h-6 w-6 place-items-center rounded text-ink-gray hover:bg-surface-behind"><Pencil size={13} /></button><button type="button" aria-label={`Delete ${v.name}`} onClick={() => dropFrom('inboxViews', v.id)} className="grid h-6 w-6 place-items-center rounded text-ink-gray hover:bg-surface-behind"><Trash2 size={13} /></button></span>))}</>}
    </>);
}

/** The name on top of the list. On a phone, where the strip isn't there, it's the way to the others. */
export function PlaceName({ title, onView }: { title: string; onView: (id?: string) => void }) {
  const [open, setOpen] = useState(false); useShut(open, () => setOpen(false));
  return (
    <span data-pop className="relative min-w-0 flex-1">
      <h2 className="hidden truncate text-base font-semibold text-ink md:block">{title}</h2>
      <button type="button" onClick={() => setOpen(!open)} aria-label="Another inbox" aria-expanded={open} className="flex max-w-full items-center gap-1 text-base font-medium text-ink md:hidden"><span className="truncate">{title}</span><ChevronDown size={16} className="shrink-0 text-ink-gray" /></button>
      {open && <OldMenu className="left-0 top-full mt-1 w-[240px] px-2 md:hidden"><Places onView={onView} onGo={() => setOpen(false)} /></OldMenu>}
    </span>);
}

export function Ways({ onNew, onImport, onView, find, onFind }: WaysProps) {
  const [open, setOpen] = usePref('inbox.open', false), look = useStore(lookNow), views = useStore((s) => s.inboxViews);
  const sign = (Icon: LucideIcon, label: string, press: () => void, on = false) => <span key={label}><button type="button" title={label} aria-label={label} aria-pressed={on} onClick={press} className={cx('grid h-9 w-9 place-items-center rounded', on ? 'border border-brand-link bg-surface text-brand-link' : 'text-ink-strong hover:bg-white/60')}><Icon size={19} strokeWidth={1.7} /></button></span>;
  const flat = 'flex h-8 w-full items-center justify-center gap-2 rounded text-sm';
  return (
    <nav aria-label="Ways to see the inbox" className="relative hidden shrink-0 bg-surface-behind md:flex">
      <div className={cx('flex min-h-0 flex-col overflow-y-auto py-4', open ? 'w-[222px] px-4' : 'w-[52px] items-center gap-1')}>{open ? <>
        <button type="button" onClick={onNew} className={cx(flat, 'shrink-0 bg-brand font-medium text-white hover:bg-brand-link')}><MessageCirclePlus size={16} strokeWidth={1.8} />New conversation</button>
        <button type="button" onClick={onImport} className={cx(flat, 'mt-3 shrink-0 border border-line bg-surface text-ink hover:bg-surface-sunken')}><Download size={16} strokeWidth={1.8} />Import</button>
        <label className="mb-1.5 mt-3 flex h-8 shrink-0 items-center gap-2 rounded border border-line bg-surface px-2.5 text-ink-strong"><Search size={16} strokeWidth={1.8} /><input value={find ?? ''} onChange={(e) => onFind(e.target.value || null)} placeholder="Search" aria-label="Search conversations" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink" /></label>
        <Places onView={onView} />
      </> : <>
        <span><button type="button" onClick={onNew} title="New conversation" aria-label="New conversation" className="grid h-9 w-9 place-items-center rounded bg-brand text-white hover:bg-brand-link"><MessageCirclePlus size={19} strokeWidth={1.8} /></button></span>
        {sign(Download, 'Import', onImport)}{sign(Search, 'Search', () => onFind(find === null ? '' : null), find !== null)}
        {sign(User, 'My inbox', () => setLook('mine'), look === 'mine' || look === 'assigned' || look === 'followed')}{sign(Users, 'Team inbox', () => setLook('team'), look === 'team')}{sign(Joined, 'Internal chat', () => setLook('chat'), look === 'chat')}
        <span className="my-1 h-px w-8 bg-line-strong" />
        {sign(ScanEye, 'Views', () => { const v = views[0]; if (v) setLook(`view:${v.id}`); else onView(); }, look.startsWith('view:'))}
      </>}</div>
      <button type="button" onClick={() => setOpen(!open)} aria-label={open ? 'Fold the list of inboxes' : 'Unfold the list of inboxes'} style={{ left: open ? 211 : 41 }} className="absolute top-[46%] z-10 grid h-[22px] w-[22px] place-items-center rounded-full border border-line bg-surface text-ink shadow-xs">{open ? <ChevronLeft size={14} /> : <ChevronRight size={14} />}</button>
    </nav>);
}
