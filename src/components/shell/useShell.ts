import { useEffect, useLayoutEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { create } from 'zustand';

export interface PathTab { id: string; label: string; count?: number; disabled?: boolean }

/** What the open page tells the top bar: its name and its parts. They stand in the path. */
export interface OpenPage {
  title: string;
  tabs: PathTab[];
  active: string | null;
  onTab: (id: string) => void;
}

/** `path` is a page's address or a group's id. */
export interface MenuChange { path: string; label?: string; hidden?: boolean }

interface ShellState {
  page: OpenPage | null;
  setPage: (page: OpenPage | null) => void;
  /** The second column that's open: a group's id, 'all' for All products, or null. */
  column: string | null;
  setColumn: (column: string | null) => void;
  /** The page is too narrow for the whole menu: it folds to the small strip by itself. */
  narrow: boolean;
  /** Narrower still (a phone): no strip, the menu comes out by the button on top. */
  tiny: boolean;
  setWidth: (width: number) => void;
  /** Opened by hand although it's narrow: lies over the page. */
  menuOver: boolean;
  setMenuOver: (open: boolean) => void;
  /** A page that takes everything, like the workflow builder: no menu, no top bar. */
  full: boolean;
  setFull: (full: boolean) => void;
  /** What was hidden or renamed with "Edit" at the menu's foot. */
  changes: MenuChange[];
  setChange: (change: MenuChange) => void;
  clearChanges: () => void;
}

export const useShell = create<ShellState>((set) => ({
  page: null,
  setPage: (page) => set({ page }),
  column: null,
  setColumn: (column) => set({ column }),
  narrow: false,
  tiny: false,
  setWidth: (width) => set((s) => {
    const narrow = width < 1100;
    const tiny = width < 700;
    return narrow === s.narrow && tiny === s.tiny ? s : { narrow, tiny, menuOver: false, column: null };
  }),
  menuOver: false,
  setMenuOver: (menuOver) => set({ menuOver }),
  full: false,
  setFull: (full) => set({ full }),
  changes: [],
  setChange: (change) => set((s) => ({
    changes: [...s.changes.filter((c) => c.path !== change.path), { ...s.changes.find((c) => c.path === change.path), ...change }],
  })),
  clearChanges: () => set({ changes: [] }),
}));

/**
 * A page says here what it's called and which parts it has. The top bar shows
 * them as the path ("CRM > Contacts > Smart Lists"), and an address with
 * `?tab=forecast` opens that part. So no page needs a header band of its own.
 */
export function usePagePath(title: string, tabs: PathTab[] = [], active: string | null = null, onTab: (id: string) => void = () => {}) {
  const setPage = useShell((s) => s.setPage);
  const latest = useRef(onTab);
  latest.current = onTab;
  const key = `${title}|${active}|${tabs.map((t) => `${t.id}:${t.label}:${t.count ?? ''}`).join(',')}`;

  useLayoutEffect(() => {
    setPage({ title, tabs, active, onTab: (id) => latest.current(id) });
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps
  useLayoutEffect(() => () => setPage(null), [setPage]);

  const [params] = useSearchParams();
  const wanted = params.get('tab');
  useEffect(() => {
    if (wanted && tabs.some((t) => t.id === wanted && !t.disabled)) latest.current(wanted);
  }, [wanted]); // eslint-disable-line react-hooks/exhaustive-deps
}
