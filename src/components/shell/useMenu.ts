import { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { arrange } from '@/parts/use';
import { tellPart } from '@/parts/registry';
import { icon } from '@/parts/icons';
import { hiddenFor } from '@/store/settings';
import { hisWords, type MadePart, type PartChange } from '@/store/parts';
import type { OwnList } from '@/types';
import { NAV, SETTINGS_NAV, pageOf, visibleGroups, visiblePages, type NavGroup, type NavPage } from './nav';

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
  ...lists.map((l) => ({ label: l.many, path: `/lists/${l.id}`, icon: icon(l.icon) })),
  ...made.filter((m) => m.place === 'menu').map((m) => ({ label: m.name, path: `/own/${m.id}`, icon: icon(m.icon) })),
];

const groupsOf = (p: NavPage) => NAV.filter((g) => g.pages.some((x) => x.path === p.path)).map((g) => g.id);
export function menuOf(parts: PartChange[], lists: OwnList[], made: MadePart[], pins: { id: string }[], /** what the person it's looked at as may not open */ closed: string[] = []) {
  const may = (p: { path: string }) => !closed.includes(p.path);
  const named = <T extends { label: string }>(x: T, label: string): T => ({ ...x, label }), words = hisWords({ parts }), his = <T extends { label: string }>(x: T): T => (words[x.label] ? named(x, words[x.label]) : x);
  const inside = (g: NavGroup, pages: NavPage[]): NavPage[] => arrange(`menu.${g.id}`, pages.map(his), parts, (p) => p.path, named)
    .map((p) => (p.children ? { ...p, children: arrange(`menu.${g.id}`, p.children.map(his), parts.filter((c) => c.id !== `menu.${g.id}/${p.path}`), (c) => c.path, named) } : p));
  const group = (g: NavGroup): NavGroup => {
    const pages = visiblePages(g).filter(may); if (g.id === 'crm') { const at = pages.findIndex((p) => p.path === '/calendars'); pages.splice(at + 1, 0, ...own(lists, made)); }      // the account's own lists stand after Calendars, as in the real one
    return { ...g, pages: inside(g, pages) };
  };
  const groups = arrange('menu', visibleGroups().filter((g) => !closed.includes(g.id)).map(his), parts, (g) => g.id, named).map(group).filter((g) => g.path || g.pages.length > 0), settings = closed.includes('settings') ? { ...his(SETTINGS_NAV), pages: [] } : group(his(SETTINGS_NAV));
  const crm = own(lists, made), out = (path: string) => parts.some((c) => c.out && c.id.endsWith(`/${path}`) && c.id.startsWith('menu.'));
  const pinned = pins.map((x) => groups.flatMap((g) => g.pages).find((p) => p.path === x.id) ?? crm.find((p) => p.path === x.id) ?? pageOf(x.id)).filter((p): p is NavPage => !!p && !out(p.path) && may(p) && !groupsOf(p).some((g) => closed.includes(g))).map(his);
  return { groups, settings, pinned };
}

export function useMenu(): { groups: NavGroup[]; settings: NavGroup; pinned: NavPage[]; name: (page: NavPage) => string; word: (usual: string) => string } {
  const parts = useStore((s) => s.parts), lists = useStore((s) => s.lists), made = useStore((s) => s.made), pins = useStore((s) => s.pins), closed = useStore((s) => hiddenFor(s).join('|'));
  return useMemo(() => {
    lists.forEach((l) => tellPart({ id: `menu.crm//lists/${l.id}`, name: l.many, kind: 'list', where: 'in the menu, under CRM' }));
    const m = menuOf(parts, lists, made, pins, closed ? closed.split('|') : []), all = m.groups.flatMap((g) => g.pages);
    return { ...m, name: (p: NavPage) => all.find((x) => x.path === p.path)?.label ?? p.label, word: (usual: string) => hisWords({ parts })[usual] ?? usual };
  }, [parts, lists, made, pins, closed]);
}

export { pageOf as pageByPath } from './nav';
