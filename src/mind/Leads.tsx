/** What stands under and beside Kleegr while the mind leads, in place of versions/index.tsx: one page, and nothing that begins by itself. */
import { useEffect } from 'react';
import { near } from '@/canvas/near';
import { layout } from '@/frame/parts';
import { guides, light } from '@/light';
import { useBall } from '@/low/shared';
import { start as after } from '@/modules/after';
import { start as learner } from '@/agents/learn';
import { leads as profile } from '@/agents/profile/leads';
import { Safe } from '@/utils/Safe';
import { usePage } from '@/versions/page';
import { plays } from '@/look/idle';
import { desk } from '@/look/room';
import { opening } from '@/versions/quiet/room';
import { useMind } from './mind';
import { Page } from './Page';

export function Leads() {
  const p = usePage(); useBall(null);
  useEffect(() => { opening.on = false; document.documentElement.classList.add('v1'); guides(undefined); near.way = light.way; near.may = () => false /* only the tools put the light somewhere */; near.stays = () => useMind.getState().state === 'talks' /* and it stays there as long as it's talked about */; layout(desk); const learns = learner() /* writes the visit down, and tells `after` that he's gone */, off = after(), knows = profile(), rests = plays() /* nobody is there: Kleegr goes by as one business after the other */; return () => { off(); learns(); knows(); rests(); document.documentElement.classList.remove('v1'); layout(undefined); }; }, []);
  return <Safe name="mind" small><Page p={p} /></Safe>;
}
