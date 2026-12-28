/** What stands under and beside Kleegr while the mind leads, in place of versions/index.tsx: one page, and nothing that begins by itself. */
import { useEffect } from 'react';
import { near } from '@/canvas/near';
import { layout } from '@/frame/parts';
import { guides } from '@/light';
import { useBall } from '@/low/shared';
import { start as after } from '@/modules/after';
import { start as learner } from '@/agents/learn';
import { leads as profile } from '@/agents/profile/leads';
import { Safe } from '@/utils/Safe';
import { usePage } from '@/versions/page';
import { desk } from '@/look/room';
import { opening } from '@/versions/quiet/room';
import { Page } from './Page';

export function Leads() {
  const p = usePage(); useBall(null);
  useEffect(() => { opening.on = false; document.documentElement.classList.add('v1'); guides(undefined); near.way = 130; near.may = () => false /* only the tools bring a thing into sight, and no light lies over it (look.css) */; layout(desk); const learns = learner() /* writes the visit down, and tells `after` that he's gone */, off = after(), knows = profile(); return () => { off(); learns(); knows(); document.documentElement.classList.remove('v1'); layout(undefined); }; }, []);
  return <Safe name="mind" small><Page p={p} /></Safe>;
}
