import { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { useShell, type MenuChange } from './useShell';
import { NAV, SETTINGS_NAV, splitPath, visibleGroups, visiblePages, type NavGroup, type NavPage } from './nav';

/** What the store may say about this business (lane 2 keeps it; the menu works without it too). */
interface AccountLike { name?: string; logoText?: string; logo?: string }

export function useAccount(): { name: string; short: string; logo?: string } {
  const account = useStore((s) => (s as unknown as { account?: AccountLike }).account);
  const name = account?.name?.trim() || 'Kleegr Demo Account';
  const short = account?.logoText?.trim() || name.split(/\s+/).slice(0, 2).map((w) => w[0]).join('').toUpperCase();
  return { name, short, logo: account?.logo };
}

/**
 * The menu as this business has it: a client can rename a thing ("Jobs", not
 * "Opportunities") and hide what isn't needed. `path` in a change is a page's
 * address or a group's id.
 */
export function useMenu(): { groups: NavGroup[]; settings: NavGroup; name: (page: NavPage) => string } {
  const kept = useStore((s) => (s as unknown as { look?: { menu?: MenuChange[] } }).look?.menu);
  const edited = useShell((s) => s.changes);
  return useMemo(() => {
    const find = (key: string): MenuChange | undefined => {
      const a = kept?.find((c) => c.path === key), b = edited.find((c) => c.path === key);
      return a || b ? { path: key, ...a, ...b } : undefined;
    };
    const page = (p: NavPage): NavPage => {
      const change = find(p.path) ?? find(splitPath(p.path).base);
      const own = change && (change.path === p.path || !splitPath(p.path).tab) ? change : undefined;
      return { ...p, label: own?.label || p.label, children: p.children?.map(page) };
    };
    const hidden = (p: NavPage) => !!(find(p.path)?.hidden);
    const group = (g: NavGroup): NavGroup => ({
      ...g,
      label: find(g.id)?.label || g.label,
      pages: visiblePages(g).filter((p) => !hidden(p)).map(page),
    });
    const groups = visibleGroups().filter((g) => !find(g.id)?.hidden).map(group);
    return { groups, settings: group(SETTINGS_NAV), name: (p) => page(p).label };
  }, [kept, edited]);
}

export { pageOf as pageByPath } from './nav';
