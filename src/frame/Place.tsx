import { useLayoutEffect, type CSSProperties, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '@/utils';
import { useFrame } from './parts';
import './frame.css';

/** A piece of the screen outside of the page: nothing in the page can cover it, and it covers nothing of the page. `part` is a name out of LAYOUT, or "low" for the whole bottom part. */
export function Place({ part, className, style, children }: { part: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  const on = useFrame((s) => s.on), holds = on ? /\b(?:fr-keys|kl-says)\b/.exec(className ?? '')?.[0] : undefined;
  // the keys, or what he says on a call, stand over the talk: the html says so. (With :has() a slow screen looks for them again with every change of the page.)
  useLayoutEffect(() => { if (!holds) return; const l = document.documentElement.classList; l.add(`up-${holds}`); return () => l.remove(`up-${holds}`); }, [holds]);
  if (!on) return null;
  return createPortal(<section data-part={part} className={cx('fr-place', className)} style={{ top: `var(--fr-${part}-y)`, height: `var(--fr-${part}-h)`, ...style }}>{children}</section>, document.documentElement);
}
