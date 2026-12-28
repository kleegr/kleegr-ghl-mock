/** The menu of the small, clean Kleegr (agents/small.ts): only what he needs, in letters one reads standing in front of it. */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { small, useSmall } from '@/agents/small';
import '@/agents/home/home.css';
import { useHue } from '@/agents/home/hues';
import { useWay } from '@/agents/home/ways';
import { useNow } from '@/look/mind';
import { useSlim } from '@/look/slim';
import { isGeneral } from '@/data/general';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import type { NavPage } from './nav';
import { useAccount, useMenu } from './useMenu';
import { useGo } from './useGo';
import { icon } from '@/parts/icons';

const bare = (p: string) => p.split(/[?#]/)[0].replace(/\/$/, '') || '/';
/** His lines, with their names and signs. */
function useRows() {
  const { all, groups, name: named } = useMenu(), lines = useSmall((s) => s.lines) ?? [], lists = useStore((s) => s.lists), pages = all.flatMap((g) => g.pages.flatMap((p) => [p, ...(p.children ?? [])]));
  const of = (path: string): NavPage | undefined => { const g = groups.find((x) => x.path === path); if (g) return { label: g.label, path, icon: g.icon }; const l = lists.find((x) => path === `/lists/${x.id}`); if (l) return { label: l.many, path, icon: icon(l.icon) }; return pages.find((p) => p.path === path) ?? pages.find((p) => bare(p.path) === bare(path)); };
  return lines.flatMap((path) => { const p = of(path); return p ? [{ path, label: path === '/' ? 'Dashboard' : named(p), Icon: p.icon ?? LayoutGrid }] : []; });
}
/** Four kinds of it, each business has its own (agents/home/ways.ts): words on a soft ground, in his color, signs with small words, or a row over the page. */
export function SmallMenu() {
  const { name, short } = useAccount(), rows = useRows(), fresh = useSmall((s) => s.fresh), go = useGo(), { pathname } = useLocation(), here = bare(pathname), { menu } = useWay(), own = useSmall((s) => s.own), does = useNow((s) => s.him.does), /* he said what he does and not yet how it's called: then that stands there, and not "Your Company" */ calls = own && does && isGeneral(name) && does.length < 26 ? does : name, hand = useSlim((s) => s.on), nav = useRef<HTMLElement>(null); useHue(own);
  /* in the hand it's one row: the line he's on is in sight */ useEffect(() => { const n = nav.current, e = n?.querySelector<HTMLElement>('[aria-current]'); if (hand && n && e) n.scrollTo?.({ left: e.offsetLeft - n.offsetLeft - (n.clientWidth - e.offsetWidth) / 2, behavior: 'smooth' }); }, [here, hand, rows.length]);
  const row = 'flex min-h-11 w-full items-center gap-2.5 rounded-lg px-2.5 py-1.5 text-left text-[16px] leading-5 tracking-[-.02em] text-ink-strong';
  return (
    <aside aria-label="Sidebar" data-tour="sidebar.nav" data-menu={hand ? 'top' : own ? menu : 'side'} data-own={own || undefined} className="relative flex h-full w-[188px] shrink-0 flex-col bg-sidebar px-2 pb-3">
      <span className="hm-who mb-1 flex min-h-14 shrink-0 items-center gap-2.5 px-2 pt-2">{own && <i className="hm-mark not-italic" aria-hidden>{(calls === name ? short : calls.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase()).slice(0, 2)}</i>}<b className="hm-name min-w-0 text-[17px] font-semibold leading-5 text-ink-strong">{own ? calls : 'Kleegr'}</b></span>
      <nav ref={nav} aria-label="Main navigation" className="min-h-0 flex-1 space-y-1 overflow-y-auto">{rows.map((x) => <button key={x.path} onClick={() => go(x.path)} data-fresh={fresh === x.path || undefined} aria-current={bare(x.path) === here ? 'page' : undefined} className={cx(row, 'q-comes', bare(x.path) === here && 'bg-surface font-semibold text-ink shadow-xs')}><x.Icon size={19} strokeWidth={1.7} className="shrink-0" /><span>{x.label}</span></button>)}</nav>
      {<button onClick={() => small.whole(true)} className={cx(row, 'hm-all text-ink-gray')}><LayoutGrid size={19} strokeWidth={1.7} className="shrink-0" />All of Kleegr</button>}
    </aside>);
}
/** The same on a phone, at the foot, where the thumb is: his own Kleegr at home (modules/mine). */
export function SmallFoot() {
  const rows = useRows(), go = useGo(), { pathname } = useLocation(), here = bare(pathname); useHue(); const one = 'flex h-14 min-w-[72px] flex-1 flex-col items-center justify-center gap-1 px-1 text-[11px] leading-none tracking-[-.01em]';
  return (
    <nav aria-label="Main navigation" data-tour="mine.menu" className="no-bar flex shrink-0 overflow-x-auto border-t border-line bg-surface pb-[env(safe-area-inset-bottom)]">
      {rows.map((x) => <button key={x.path} onClick={() => go(x.path)} aria-current={bare(x.path) === here ? 'page' : undefined} className={cx(one, bare(x.path) === here ? 'font-semibold text-brand' : 'text-ink-gray')}><x.Icon size={21} strokeWidth={1.7} /><span className="max-w-[84px] truncate">{x.label}</span></button>)}
      <button onClick={() => small.whole(true)} className={cx(one, 'text-ink-gray')}><LayoutGrid size={21} strokeWidth={1.7} /><span className="whitespace-nowrap">All of Kleegr</span></button>
    </nav>);
}
/** He looked at all of it: back to his own few. */
export function BackToMine() { const on = useSmall((s) => !!s.lines && s.whole); return on ? <button onClick={() => small.whole(false)} className="mb-1 flex h-9 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-[#6d3df5] text-[14px] font-semibold text-white">Back to mine</button> : null; }
