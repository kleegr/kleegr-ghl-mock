import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { hisWords } from '@/store/parts';
import { standing } from './commands';
import { keep } from './seen';

/** Keeps every page the way this business wants it. Stands once in the shell; without changes it does nothing at all. */
export function PartsLayer() {
  const { pathname } = useLocation(), parts = useStore((s) => s.parts); standing(pathname);
  useLayoutEffect(() => { keep(pathname, parts, hisWords({ parts })); }, [pathname, parts]);
  return <style>{'[data-gone]{display:none!important}'}</style>;
}
