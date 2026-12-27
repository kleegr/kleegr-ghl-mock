/** What the act that plays draws itself, in all versions alike, unless a version has its own for it (`own`). Over the whole glass, under the guide. */
import { useLayoutEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { director } from '@/director/director';
import { Safe } from '@/utils/Safe';
import type { Page } from './page';
import type { Version } from './types';
export function Own({ v, p }: { v: Version; p: Page }) {
  const its = p.act ? v.own?.[p.act] : undefined, O = its === undefined ? (p.act ? director.act(p.act)?.Own : undefined) : its, [k, set] = useState(1); useLayoutEffect(() => { const f = () => set(parseFloat(document.documentElement.style.getPropertyValue('--fr-k')) || 1); f(); const t = setTimeout(f, 300); addEventListener('resize', f); return () => { clearTimeout(t); removeEventListener('resize', f); }; }, []); if (!O || !p.act) return null;
  return createPortal(<Safe name="act" small><div className="l6-own" data-act={p.act} style={{ zoom: 'var(--fr-k)', left: 'var(--fr-x,0px)', height: innerHeight / k }}><O stop={p.stop} done={p.done} held={p.state === 'held'} view={p.view} /></div></Safe>, document.documentElement);
}
