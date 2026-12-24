import { useCallback } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { splitPath } from './nav';
import { useShell } from './useShell';

/** Goes to a place in the menu, also when it's another part of the page that's open already. */
export function useGo() {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  return useCallback((path: string) => {
    const { base, tab } = splitPath(path);
    const { page, setColumn, setMenuOver } = useShell.getState();
    if (base === pathname && tab) page?.onTab(tab);
    navigate(path);
    setColumn(null);
    setMenuOver(false);
  }, [navigate, pathname]);
}
