import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { splitPath } from './nav';
import { useShell } from './useShell';

/**
 * Goes to a place in the menu, also when it's another part of the page that's open
 * already. `focus` opens one record there: `go('/contacts', ['contact', id])`.
 */
export function useGo() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return useCallback((path: string, focus?: [kind: string, id: string]) => {
    if (focus) (useStore.getState() as unknown as { setFocus?: (kind: string, id?: string) => void }).setFocus?.(...focus);
    const { base, tab } = splitPath(path);
    const { page, setColumn, setMenuOver } = useShell.getState();
    if (base === pathname && tab) page?.onTab(tab);
    navigate(path);
    setColumn(null);
    setMenuOver(false);
  }, [navigate, pathname]);
}
