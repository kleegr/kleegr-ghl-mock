import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useStore } from '@/store/useStore';
import { pageWords } from '@/store/parts';
import { moneyCovered } from '@/store/settings';
import { standing } from './commands';
import { keep } from './seen';

/** Keeps every page the way this business wants it. Stands once in the shell; without changes it does nothing at all. */
export function PartsLayer() {
  const { pathname } = useLocation(), parts = useStore((s) => s.parts), cover = useStore(moneyCovered); standing(pathname);
  useLayoutEffect(() => { keep(pathname, parts, pageWords({ parts }), cover); }, [pathname, parts, cover]);
  return <style>{'[data-gone]{display:none!important}html[data-covered] [data-cents]{display:none}'}</style>;
}
