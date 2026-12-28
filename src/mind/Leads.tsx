/** What stands under and beside Kleegr while the mind leads, in place of versions/index.tsx: one page, and nothing that begins by itself. */
import { useEffect } from 'react';
import { near } from '@/canvas/near';
import { layout } from '@/frame/parts';
import { guides, light } from '@/light';
import { useBall } from '@/low/shared';
import { start as after } from '@/modules/after';
import { Safe } from '@/utils/Safe';
import { usePage } from '@/versions/page';
import { desk, opening } from '@/versions/quiet/room';
import { Page } from './Page';

export function Leads() {
  const p = usePage(); useBall(null);
  useEffect(() => { opening.on = false; document.documentElement.classList.add('v1'); guides(undefined); near.way = light.way; near.may = () => false /* only the tools put the light somewhere */; layout(desk); const off = after(); return () => { off(); document.documentElement.classList.remove('v1'); layout(undefined); }; }, []);
  return <Safe name="mind" small><Page p={p} /></Safe>;
}
