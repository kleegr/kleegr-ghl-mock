/** The board, cut into pieces: one job, then the two steps around it, then all of it (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Args, Kit, Piece } from '@/canvas/types';

const COLUMN = '[data-tour="opportunities.stageColumn"]', CARD = '[data-tour="opportunities.card"]', PAD = { '[data-tour="opportunities.board"]': 'padding-left:4px;padding-right:4px', [`${CARD} input,[data-cents]`]: 'display:none' };
/** Who, how much, how many days. The rest of the card comes when he touches it. */
const REST = `${CARD} dl > div:not(:first-child),${CARD} dt,${CARD} [data-foot],${CARD} [data-face],${CARD} [data-tour="opportunities.labels"] > :not(:first-child)`;
const ONE = { ...PAD, [COLUMN]: 'width:392px', [CARD]: 'padding:22px 20px', [`${CARD} [data-name]`]: 'font-size:29px;line-height:38px;white-space:normal;overflow:visible', [`${CARD} div:has(> [data-name])`]: 'height:auto', [`${CARD} dl`]: 'font-size:21px;line-height:32px;min-height:0', [`${CARD} dt`]: 'width:196px', [`${CARD} [data-foot]`]: 'zoom:1.4', [`${CARD} [data-tour="opportunities.labels"]`]: 'margin:10px 0;height:auto', [`${CARD} [data-tour="opportunities.labels"] > *`]: 'font-size:19px;line-height:32px;height:auto;padding:0 12px;border-radius:8px' }, TWO = { ...PAD, [COLUMN]: 'width:196px', [`${COLUMN} header`]: 'height:44px', [`${COLUMN} header p`]: 'font-size:17px', [`${CARD} dl`]: 'font-size:17px;line-height:22px;min-height:0', [`${CARD} [data-name]`]: 'font-size:16px;line-height:21px;white-space:normal;overflow:visible', [`${CARD} div:has(> [data-name])`]: 'height:auto', [`${CARD} [data-tour="opportunities.labels"] > *`]: 'font-size:15px;line-height:22px;height:auto' };
/** From which step to which: where the card stands when it comes, and where a yes takes it (or the step he said). Kept, so both columns stay when it has walked. */
function steps(a: Args, k: Kit): Args {
  const o = k.deal(a.who), l = [...(k.s.pipelines.find((p) => p.id === o.pipelineId)?.stages ?? [])].sort((x, y) => x.order - y.order), i = l.findIndex((x) => x.id === o.stageId), named = (n?: string) => (n ? l.find((x) => x.name.toLowerCase() === n.toLowerCase()) : undefined);
  const to = named(String(a.step ?? '')) ?? named(k.s.plan.board.yes) ?? l[i + 1]; const from = l[i], other = to && to.id !== from?.id ? to : l[i + 1] ?? l[i - 1]; return { deal: o.id, from: from?.id, to: other?.id };
}
/** Only these two steps, and at most two other jobs in each. */
const two = (a: Args) => `${COLUMN} header p + p,${COLUMN}:not([data-id="${a.from}"],[data-id="${a.to}"]),[data-tour="opportunities.board"] > button,${COLUMN} ${CARD}:nth-child(n+3):not([data-id="${a.deal}"]),${COLUMN}[data-id="${a.from}"] ${CARD}:nth-child(n+2):not([data-id="${a.deal}"])`;
export const pieces: Piece[] = [
  { name: 'deal.card', shows: 'one job as a card: who, how much, how many days it stands there', needs: { 'who?': 'the customer, or a word on the card' },
    at: '/opportunities', part: (a, k) => `${CARD}[data-id="${k.deal(a.who).id}"]`, ready: (a, k) => k.s.revealDeal(k.deal(a.who).id), look: ONE, hide: REST, opens: true, high: 720,
    try: 'touch the card, it opens and more of the job stands there', for: ['deal.add', 'deal.change', 'deal.urgent', 'deal.label', 'card.*'], next: ['talk', 'paper.sign', 'deal.board'] },
  { name: 'deal.board', shows: 'the board, two steps of it side by side, each job a card', needs: { 'who?': 'the customer whose card should be seen', 'step?': 'where it goes next' },
    at: '/opportunities', part: '[data-tour="opportunities.board"]', ready: (a, k) => { k.s.revealDeal(k.deal(a.who).id); return a.from ? undefined : steps(a, k); }, look: TWO, hide: (a) => `${REST},${COLUMN} header button,${two(a)}`,
    end: { hide: '[data-tour="opportunities.page"] > div:has(+ div)', look: { [COLUMN]: 'width:214px', [`${COLUMN} header`]: 'height:40px', [`${CARD} [data-name]`]: 'font-size:16px;line-height:20px;white-space:normal;overflow:visible', [`${CARD} div:has(> [data-name])`]: 'height:auto' } },
    try: 'pull a card over to the next step', for: ['deal.move', 'deal.won', 'deal.*', 'board.*'], next: ['invoice.pay', 'day', 'talk'] },
];
