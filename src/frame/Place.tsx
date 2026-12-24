import type { CSSProperties, ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { cx } from '@/utils';
import { useFrame } from './parts';
import './frame.css';

/** A piece of the screen outside of the page: nothing in the page can cover it, and it covers nothing of the page. `part` is a name out of LAYOUT, or "low" for the whole bottom part. */
export function Place({ part, className, style, children }: { part: string; className?: string; style?: CSSProperties; children: ReactNode }) {
  const on = useFrame((s) => s.on); if (!on) return null;
  return createPortal(<section data-part={part} className={cx('fr-place', className)} style={{ top: `var(--fr-${part}-y)`, height: `var(--fr-${part}-h)`, ...style }}>{children}</section>, document.documentElement);
}
