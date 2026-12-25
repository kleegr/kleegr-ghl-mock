/** What one message sets off, as a piece on the empty canvas (BUILD-SYSTEM.md, "Blank start and pieces"). The view with everything at the same time is the page /watch, at the end, in the whole Kleegr. */
import type { Args, Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { Chain } from './Chain';
import { which } from './commands';
import { useWatch, watch, watchable } from './director';

let last = '';
/** Without a word: somebody new writes. The same one again stays as it stands. */
function pick(a: Args) {
  const said = `${String(a.start ?? a.name ?? '')} ${String(a.words ?? '')}`.trim(), l = watchable(useStore.getState()), w = (said ? which(said) : undefined) ?? l.find((x) => !x.show && x.triggers?.[0]?.kind === 'message.in') ?? useStore.getState().workflows.find((x) => x.status === 'published' && !x.show && x.triggers?.[0]?.kind === 'message.in' && x.triggers[0].fresh) ?? l[0], key = `${useStore.getState().visitor}${w?.id}`;
  if (key === last && useWatch.getState().workflowId === w?.id) return; last = key; watch.pick(w?.id);
}
export const pieces: Piece[] = [
  { name: 'rule.sets', shows: 'what one message sets off by itself: the job on the board, the text back, the task, one after the other', needs: { 'start?': 'what sets it off in his words: somebody new writes, signs up, calls and nobody picks up, says yes to a price, pays, wants something else' },
    at: '/automations', wide: 350, ready: pick, draw: () => <Chain />, hide: '.near-chain .space-y-1\\.5 > [data-id]:nth-child(n+2),.near-chain .watch-says', look: { '.near-chain .text-11': 'font-size:12.5px;line-height:16px', '.near-chain .text-13': 'font-size:14px', '.near-chain .text-xs': 'font-size:12.5px', '.near-chain [class~="text-[10px]"]': 'font-size:12.5px;width:28px;height:28px' },
    try: 'press "Send it": one thing after the other happens by itself. Press a small sign below and that one comes back', for: ['watch.open', 'watch.pace', 'watch.what', 'watch.price', 'watch.*'], next: ['rule', 'talk', 'deal.board'] },
];
