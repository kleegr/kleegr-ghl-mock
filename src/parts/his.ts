/**
 * His Kleegr, and nothing else: the pages of the pieces that were built in front of him, his own lists, and what he put in
 * himself. The menu at the end holds only these; the rest sleeps under "More" until he asks for it.
 */
import { useMemo } from 'react';
import { create } from 'zustand';
import { useStore, type StoreState } from '@/store/useStore';
import { isMade } from '@/store/base';
import { useCanvas } from '@/canvas/state';
import { findPlace, type NavGroup, type NavPage } from '@/components/shell/nav';
import { menuOf, useMenu } from '@/components/shell/useMenu';
import { partById, type PartInfo } from './registry';

/** What he put into his menu himself, or took out of it, by address. */
export const useHis = create<{ in: string[]; out: string[] }>()(() => ({ in: [], out: [] }));
const bare = (p: string) => p.split(/[?#]/)[0].replace(/\/$/, '') || '/';
const both = (l: string[], x: string, on: boolean) => (on ? (l.includes(x) ? l : [...l, x]) : l.filter((y) => y !== x));
export const comesIn = (path: string) => useHis.setState((s) => ({ in: both(s.in, path, true), out: both(s.out, path, false) }));
const goesOut = (path: string) => useHis.setState((s) => ({ in: both(s.in, path, false), out: both(s.out, path, true) }));

/** An address inside a page ("/lists/list_1?row=3", "/contacts/c_12") belongs to that page's line in the menu. */
export function homeOf(path: string, groups?: NavGroup[]): string { const [b, q = ''] = path.split('?'), tab = new URLSearchParams(q).get('tab'), at = findPlace(b, tab, groups); return at?.page?.path ?? (at?.group.path && at.group.path !== '/' ? at.group.path : bare(b)); }

/** What the assistant or his finger takes out of the menu or brings back counts here too. */
let was = useStore.getState();
useStore.subscribe((s) => {
  if (s === was) return; const old = was; was = s; if (s.visitor !== old.visitor) { useHis.setState({ in: [], out: [] }); return; } if (s.parts === old.parts) return;
  const page = (id: string) => (id.startsWith('menu.') ? id.slice(id.indexOf('/') + 1) : undefined), out = (l: StoreState['parts']) => new Set(l.filter((c) => c.out).map((c) => c.id)), a = out(old.parts), b = out(s.parts);
  if (Math.abs(a.size - b.size) > 12) return;      // the whole menu changed, or another business came
  a.forEach((id) => { const p = page(id); if (p && !b.has(id)) comesIn(p); }); b.forEach((id) => { const p = page(id); if (p && !a.has(id)) goesOut(p); });
});

interface Now { lines: NavPage[]; more: NavPage[]; ids: (p: NavPage) => string[] }
/** What stands in his menu now, and what he could have besides: what fits his business first. */
const pagesOf = (all: NavGroup[]): NavPage[] => all.flatMap((g) => (g.path ? [{ label: g.label, path: g.path, icon: g.icon }] : g.pages.flatMap((p) => [p, ...(p.children ?? [])])));
export function linesOf(stands: string[], his: { in: string[]; out: string[] }, lists: StoreState['lists'], all: NavGroup[]): NavPage[] {
  const pages = pagesOf(all), one = (path: string) => pages.find((p) => p.path === path) ?? pages.find((p) => bare(p.path) === bare(path));
  const want = [...stands.map((p) => homeOf(p, all)), ...lists.filter((l) => isMade(l.id)).map((l) => `/lists/${l.id}`), ...his.in].filter((p) => p !== '/' && !p.startsWith('/settings')), seen = new Set<string>();
  return want.flatMap((p): NavPage[] => { const x = one(p); if (!x || seen.has(x.label) || his.out.includes(x.path)) return []; seen.add(x.label); return [x]; });
}
function count(stands: string[], his: { in: string[]; out: string[] }, lists: StoreState['lists'], groups: NavGroup[], all: NavGroup[]): Now {
  const pages = pagesOf(all), one = (path: string) => pages.find((p) => p.path === path) ?? pages.find((p) => bare(p.path) === bare(path)), lines = linesOf(stands, his, lists, all), seen = new Set(lines.map((p) => p.label));
  const usual = groups.flatMap((g) => (g.path ? (g.path === '/' ? [] : [{ label: g.label, path: g.path, icon: g.icon }]) : g.pages)), late = (p: NavPage) => Number(!FIRST.includes(p.path) && !/^\/(special|lists|field-services\/schedule$)/.test(p.path)), rest = [...usual.sort((a, b) => late(a) - late(b)), ...FIRST.flatMap((p) => one(p) ?? []), ...pages];
  const more: NavPage[] = []; for (const p of rest) if (p.path !== '/' && p.path !== '/launchpad' && !seen.has(p.label) && !more.some((x) => x.label === p.label)) more.push(p);
  return { lines, more, ids: (p) => all.filter((g) => g.path === p.path || g.pages.some((x) => x.path === p.path || x.children?.some((c) => c.path === p.path))).flatMap((g) => [`menu/${g.id}`, `menu.${g.id}/${p.path}`]) };
}
/** What everybody opens first, before anything else that stands in the menu. */
const FIRST = ['/contacts', '/conversations', '/calendars', '/opportunities', '/payments?tab=invoices', '/reputation', '/reporting', '/automations?tab=workflows', '/ai-agents'];
const standing = (s: ReturnType<typeof useCanvas.getState>) => s.mine ?? s.stands.flatMap((x) => (x.path ? [x.path] : []));
export interface His { lines: NavPage[]; more: NavPage[]; put: (p: NavPage) => void; take: (p: NavPage) => void }
export function useHisMenu(): His {
  const stands = useCanvas((s) => standing(s).join('|')), his = useHis(), lists = useStore((s) => s.lists), { groups, all } = useMenu();
  return useMemo(() => {
    const { lines, more, ids } = count(stands.split('|').filter(Boolean), his, lists, groups, all), info = (id: string, p: NavPage): PartInfo => partById(id) ?? { id, name: p.label, kind: 'page', where: 'in the menu' };
    return { lines, more, put: (p) => { useStore.getState().putBack(ids(p)); comesIn(p.path); }, take: (p) => { const id = ids(p).find((x) => x.startsWith('menu.') && x.endsWith(`/${p.path}`)); goesOut(p.path); if (id && !p.path.startsWith('/lists/')) useStore.getState().takeOut(info(id, p)); } };
  }, [stands, his, lists, groups, all]);
}
/** The same for the assistant's words: while Kleegr is being built in front of him, that's his menu, and not the usual one. */
export function hisMenuNow(s: StoreState): Now | undefined { const c = useCanvas.getState(); return (c.on || c.mine) && !s.menuWhole ? count(standing(c), useHis.getState(), s.lists, menuOf(s.parts, s.lists, s.made, s.pins).groups, menuOf(s.parts, s.lists, s.made, s.pins, [], true).groups) : undefined; }
/** "I only need the calendar and the texts." */
export const onlyThese = (paths: string[]) => { const s = useStore.getState(), all = menuOf(s.parts, s.lists, s.made, s.pins, [], true).groups, his = hisMenuNow(s); useHis.setState({ in: paths.map((p) => homeOf(p, all)), out: (his?.lines ?? []).map((p) => p.path).filter((p) => !paths.some((x) => homeOf(x, all) === p)) }); };
/** The menu is shown before anything was built: it begins with the three pages his business opens first. */
export const beginsWith = () => { const s = useStore.getState(), now = hisMenuNow(s); if (now && !now.lines.length) now.more.slice(0, 3).forEach((p) => comesIn(p.path)); };
