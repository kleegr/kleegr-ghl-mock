import { useContext, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation, useSearchParams } from 'react-router-dom';
import { create } from 'zustand';
import { useStore } from '@/store/useStore';
import { Home, OPEN } from '@/canvas/home';

/** `aside`: opens by its address, but doesn't stand in the list on top. */
export interface PathTab { id: string; label: string; count?: number; disabled?: boolean; aside?: boolean }

/** What the open page tells the top bar: its name and its parts. They stand in the path. */
export interface OpenPage {
  title: string;
  tabs: PathTab[];
  active: string | null;
  onTab: (id: string) => void;
}

interface ShellState {
  page: OpenPage | null;
  setPage: (page: OpenPage | null) => void;
  /** The second column that's open: a group's id, 'all' for All products, or null. */
  column: string | null;
  setColumn: (column: string | null) => void;
  /** The page is too narrow for the whole menu: it folds to the small strip by itself. */
  narrow: boolean;
  /** The menu has its place, but a page's own side panels don't all: as wide as Kleegr is on the show's glass. */
  slim: boolean;
  /** Narrower still (a phone): no strip, the menu comes out by the button on top. */
  tiny: boolean;
  setWidth: (width: number) => void;
  /** Opened by hand although it's narrow: lies over the page. */
  menuOver: boolean;
  setMenuOver: (open: boolean) => void;
  /** The way to change a page by hand is open (src/parts/Changer.tsx). */
  changing: boolean;
  setChanging: (on: boolean) => void;
  /** Something in the menu changes by itself right now (the assistant did it): the menu comes out, one sees it happen, and it folds again. */
  stir: number;
  /** Say it just before the menu changes. `group`: only pages inside that one. */
  stirMenu: (group?: string) => void;
  /** A page that takes everything, like the workflow builder: no menu, no top bar. */
  full: boolean;
  setFull: (full: boolean) => void;
  /** A page with a head of its own in place of the top bar, like one job. The menu stays. */
  own: boolean;
  setOwn: (own: boolean) => void;
  /** The pages opened last, the newest first: "Recently visited" under All products. */
  seen: { path: string; label: string }[];
  see: (path: string, label: string) => void;
}

export const useShell = create<ShellState>((set) => ({
  page: null,
  setPage: (page) => set({ page }),
  column: null,
  setColumn: (column) => set({ column }),
  narrow: false,
  slim: false,
  tiny: false,
  setWidth: (width) => set((s) => {
    const narrow = width < 1100;
    const tiny = width < 768, slim = width < 1240;
    return narrow === s.narrow && tiny === s.tiny ? (slim === s.slim ? s : { slim }) : { narrow, tiny, slim, menuOver: false, column: null };
  }),
  menuOver: false,
  setMenuOver: (menuOver) => set({ menuOver }),
  changing: false,
  setChanging: (changing) => set({ changing, column: null, menuOver: false }),
  stir: 0,
  stirMenu: (group) => set((s) => ({ stir: s.stir + 1, column: group ?? null })),
  full: false,
  setFull: (full) => set({ full }),
  own: false,
  setOwn: (own) => set({ own }),
  seen: [],
  see: (path, label) => set((s) => (s.seen[0]?.path === path ? s : { seen: [{ path, label }, ...s.seen.filter((x) => x.path !== path)].slice(0, 12) })),
}));
/** The next visitor finds nothing open. */
useStore.subscribe((s, was) => { if (s.visitor !== was.visitor) useShell.setState({ column: null, menuOver: false, changing: false, stir: 0, seen: [] }); });

const none = () => undefined;
/**
 * A page says here what it's called and which parts it has. The top bar shows
 * them as the path ("CRM > Contacts > Smart Lists"), and an address with
 * `?tab=forecast` opens that part. So no page needs a header band of its own.
 */
/** Which part of a page stands open: the one in the address from the first moment on, so nobody sees another one flash by. */
export function useTab(tabs: readonly { id: string }[], first: string) { const [q] = useSearchParams(), w = q.get('tab'); return useState(() => (w && tabs.some((t) => t.id === w) ? w : first)); }

export function usePagePath(title: string, tabs: PathTab[] = [], active: string | null = null, onTab: (id: string) => void = () => {}) {
  // cut out on the empty canvas it isn't the open page: the top bar isn't there, or belongs to another one
  const tell = useShell((s) => s.setPage), cut = useContext(Home), setPage = cut && !cut.hasAttribute(OPEN) ? none : tell;
  const latest = useRef(onTab);
  latest.current = onTab;
  const key = `${title}|${active}|${tabs.map((t) => `${t.id}:${t.label}:${t.count ?? ''}`).join(',')}`;

  useLayoutEffect(() => {
    setPage({ title, tabs, active, onTab: (id) => latest.current(id) });
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => () => setPage(null), [setPage]);

  const [params] = useSearchParams(), { key: visit } = useLocation(); // the same address pressed once more leads there too
  const wanted = params.get('tab');
  useEffect(() => {
    if (wanted && tabs.some((t) => t.id === wanted && !t.disabled)) latest.current(wanted);
  }, [wanted, visit]); // eslint-disable-line react-hooks/exhaustive-deps
}
