import { useMemo } from 'react';
import type { Look } from '@/types';
import { useStore } from '@/store/useStore';
import { SETTINGS_NAV, splitPath, visibleGroups, visiblePages, type NavGroup, type NavPage } from './nav';

export { pageOf as pageByPath } from './nav';
export type MenuChange = Look['menu'][number];

export function useAccount(): { name: string; short: string } {
  const account = useStore((s) => s.account);
  const name = account.name.trim() || 'Your business';
  return { name, short: account.logoText?.trim() || name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase() };
}

/** Hide something, or give it another word. An empty word brings the usual one back. */
export function setMenuChange(change: MenuChange) {
  const { look, setLook } = useStore.getState();
  const old = look.menu.find((c) => c.path === change.path);
  setLook({ menu: [...look.menu.filter((c) => c.path !== change.path), { ...old, ...change }] });
}

/**
 * The menu as this business has it: a client can rename a thing ("Jobs", not
 * "Opportunities"), hide what isn't needed and pin what is. `path` in a change is
 * a page's address or a group's id; `look.names` changes a word everywhere.
 */
export function useMenu() {
  const look = useStore((s) => s.look);
  return useMemo(() => {
    const find = (key: string) => look.menu.find((c) => c.path === key);
    const word = (usual: string) => look.names[usual] || usual;
    const change = (p: NavPage) => find(p.path) ?? (splitPath(p.path).tab ? undefined : find(splitPath(p.path).base));
    const page = (p: NavPage): NavPage => ({ ...p, label: change(p)?.label || word(p.label), children: p.children?.map(page) });
    const group = (g: NavGroup): NavGroup => ({ ...g, label: find(g.id)?.label || word(g.label), pages: visiblePages(g).filter((p) => !change(p)?.hidden).map(page) });
    const order = (g: NavGroup, i: number) => find(g.id)?.order ?? i;
    const groups = visibleGroups().map((g, i) => ({ g, at: order(g, i) })).filter(({ g }) => !find(g.id)?.hidden).sort((a, b) => a.at - b.at).map(({ g }) => group(g));
    return { groups, settings: group(SETTINGS_NAV), name: (p: NavPage) => page(p).label, word };
  }, [look]);
}
