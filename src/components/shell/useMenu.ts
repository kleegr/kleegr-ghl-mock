import { useEffect, useMemo } from 'react';
import { comesIn, homeOf, linesOf, useHis } from '@/parts/his';
import { useStore } from '@/store/useStore';
import { arrange } from '@/parts/use';
import { tellPart } from '@/parts/registry';
import { icon } from '@/parts/icons';
import { waits } from '@/parts/uses';
import { hiddenFor } from '@/store/settings';
import { pageWords, type MadePart, type PartChange } from '@/store/parts';
import { REAL } from '@/data/real';
import { isMade } from '@/store/base';
import type { OwnList } from '@/types';
import { hisOwn, useCanvas } from '@/canvas/state';
import { NAV, SETTINGS_NAV, findPlace, pageOf, visibleGroups, visiblePages, type NavGroup, type NavPage } from './nav';

export function useAccount(): { name: string; short: string } {
  const account = useStore((s) => s.account);
  const name = account.name.trim() || 'Your business';
  return { name, short: account.logoText?.trim() || name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() };
}

/* Every line of the menu can go out, come back, move and get another name: by "Edit" at the
   foot and by the assistant. What was changed stands in the store (`parts`), so it belongs to
   this business, can be taken back, and the next visitor starts with the usual menu.
   A group: "menu/marketing". A page in it: "menu.commerce//payments?tab=coupons". */
const IN = { where: 'in the menu' } as const;
NAV.forEach((g) => {
  if (!g.path && visiblePages(g).length === 0) return;
  tellPart({ id: `menu/${g.id}`, name: g.label, kind: 'menu entry', where: IN.where, fixed: g.id === 'dashboard' });
  visiblePages(g).forEach((p) => {
    tellPart({ id: `menu.${g.id}/${p.path}`, name: p.label, kind: 'page', where: `in the menu, under ${g.label}` });
    p.children?.forEach((c) => { if (c.path !== p.path) tellPart({ id: `menu.${g.id}/${c.path}`, name: c.label, kind: 'page', where: `in the menu, under ${g.label}, ${p.label}` }); });
  });
});
visiblePages(SETTINGS_NAV).forEach((p) => tellPart({ id: `menu.settings/${p.path}`, name: p.label, kind: 'page', where: 'in Settings' }));

const own = (lists: OwnList[], made: MadePart[]): NavPage[] => [
  ...lists.filter((l) => !REAL || isMade(l.id)).map((l) => ({ label: l.many, path: `/lists/${l.id}`, icon: icon(l.icon) })),
  ...made.filter((m) => m.place === 'menu').map((m) => ({ label: m.name, path: `/own/${m.id}`, icon: icon(m.icon) })),
];

const groupsOf = (p: NavPage) => NAV.filter((g) => g.pages.some((x) => x.path === p.path)).map((g) => g.id);
export function menuOf(parts: PartChange[], lists: OwnList[], made: MadePart[], pins: { id: string }[], /** what the person it's looked at as may not open */ closed: string[] = [], /** also what waits under All products */ whole = false) {
  if (whole) parts = parts.filter((c) => !waits(c));
  const may = (p: { path: string }) => !closed.includes(p.path);
  const named = <T extends { label: string }>(x: T, label: string): T => ({ ...x, label }), words = pageWords({ parts }), his = <T extends { label: string }>(x: T): T => (words[x.label] ? named(x, words[x.label]) : x);
  const inside = (g: NavGroup, pages: NavPage[]): NavPage[] => arrange(`menu.${g.id}`, pages.map(his), parts, (p) => p.path, named)
    .map((p) => (p.children ? { ...p, children: arrange(`menu.${g.id}`, p.children.map(his), parts.filter((c) => c.id !== `menu.${g.id}/${p.path}`), (c) => c.path, named) } : p));
  const group = (g: NavGroup): NavGroup => {
    const pages = visiblePages(g).filter(may); if (g.id === 'crm') { const at = pages.findIndex((p) => p.path === '/calendars'); pages.splice(at + 1, 0, ...own(lists, made)); }      // the account's own lists stand after Calendars, as in the real one
    const sign = parts.find((c) => c.icon && c.id === `menu/${g.id}`)?.icon; return { ...g, ...(sign ? { icon: icon(sign) } : {}), pages: inside(g, pages) };
  };
  const groups = arrange('menu', visibleGroups().filter((g) => !closed.includes(g.id)).map(his), parts, (g) => g.id, named).map(group).filter((g) => g.path || g.pages.length > 0), settings = closed.includes('settings') ? { ...his(SETTINGS_NAV), pages: [] } : group(his(SETTINGS_NAV));
  const crm = own(lists, made), out = (path: string) => parts.some((c) => c.out && c.id.endsWith(`/${path}`) && c.id.startsWith('menu.'));
  const line = (path: string): NavPage | undefined => { const g = groups.find((y) => y.path === path) ?? (path.includes('?') ? undefined : groups.find((y) => y.pages.some((p) => p.path.split('?')[0] === path))); return g && (g.path ? { label: g.label, path: g.path, icon: g.icon } : g.pages.find((p) => p.path.split('?')[0] === path)); };
  const pinned = pins.map((x) => groups.flatMap((g) => g.pages).find((p) => p.path === x.id) ?? line(x.id) ?? crm.find((p) => p.path === x.id) ?? pageOf(x.id)).filter((p): p is NavPage => !!p && !out(p.path) && may(p) && !groupsOf(p).some((g) => closed.includes(g))).map(his);
  return { groups, settings, pinned };
}

const NONE = { in: [], out: [] };
export function useMenu(): { groups: NavGroup[]; settings: NavGroup; pinned: NavPage[]; all: NavGroup[]; name: (page: NavPage) => string; word: (usual: string) => string } {
  const parts = useStore((s) => s.parts), lists = useStore((s) => s.lists), made = useStore((s) => s.made), pins = useStore((s) => s.pins), closed = useStore((s) => hiddenFor(s).join('|')), whole = useStore((s) => s.menuWhole), mine = useCanvas(hisOwn), comes = useCanvas((s) => s.whole === 'comes'), own = useHis();
  return useMemo(() => {
    lists.forEach((l) => tellPart({ id: `menu.crm//lists/${l.id}`, name: l.many, kind: 'list', where: 'in the menu, under CRM' }));
    const shut = closed ? closed.split('|') : [], m = menuOf(parts, lists, made, pins, shut, whole), rest = menuOf(parts, lists, made, pins, shut, true).groups, all = rest.flatMap((g) => g.pages);
    // it was built in front of him: only his own pieces stand in the menu, his own lists and what he put in himself; the rest sleeps under More
    const his = mine && !whole && !REAL ? (comes ? linesOf(mine, NONE, [], rest) : linesOf(mine, own, lists, rest)) : undefined;
    return { ...m, ...(his ? { groups: [], pinned: his, settings: { ...m.settings, pages: [] } } : {}), all: rest, name: (p: NavPage) => all.find((x) => x.path === p.path)?.label ?? p.label, word: (usual: string) => pageWords({ parts })[usual] ?? usual };
  }, [parts, lists, made, pins, closed, whole, mine, comes, own]);
}

/** He opens a page that waited under All products, or the assistant does: from then on it stands in his menu. */
export function useComesIn(pathname: string, tab: string | null) {
  const mine = useCanvas(hisOwn), on = useCanvas((s) => s.on), here = pathname.replace(/\/$/, '') || '/';
  useEffect(() => { if (mine && !on && !mine.includes(here) && findPlace(pathname, tab)) useCanvas.setState({ mine: [...mine, here] }); }, [mine, on, here]); // eslint-disable-line react-hooks/exhaustive-deps
  // he took it out before, and now he opens it: it's his again
  useEffect(() => { if (!mine || on) return; const h = homeOf(tab ? `${pathname}?tab=${tab}` : pathname); if (useHis.getState().out.includes(h)) comesIn(h); }, [here, tab]); // eslint-disable-line react-hooks/exhaustive-deps
  const parts = useStore((s) => s.parts), whole = useStore((s) => s.menuWhole), putBack = useStore((s) => s.putBack);
  useEffect(() => {
    if (whole) return; const at = findPlace(pathname, tab); if (!at) return;
    const id = at.page ? `menu.${at.group.id}/${at.page.path}` : `menu/${at.group.id}`; if (!parts.some((c) => c.id === id && waits(c))) return;
    const t = setTimeout(() => putBack(id), 260); return () => clearTimeout(t);      // a page passes its first tab on the way to the one he wants
  }, [pathname, tab, parts, whole, putBack]);
}

export { pageOf as pageByPath } from './nav';
