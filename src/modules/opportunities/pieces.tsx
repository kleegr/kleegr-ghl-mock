/** The board, cut into pieces: one job, then the two steps around it, then all of it (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Args, Kit, Piece } from '@/canvas/types';
import { stepMeant } from '@/tools/step';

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
/** The whole board at once, on a tall screen in two rows: every step, every card small. All in one step: that one gets the room, and the empty heads stand below it. */
const LIST = `${COLUMN} > div`, ALL = {
  '[data-tour="opportunities.board"]': 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:6px;padding:2px 4px 4px;overflow:hidden', '[data-cents]': 'display:none', [`${COLUMN} header p + p > span`]: 'margin-left:4px',
  [COLUMN]: 'width:auto;min-width:0;min-height:0', [`${COLUMN} header`]: 'height:auto;min-height:46px;margin-bottom:5px;padding:4px 6px', [`${COLUMN} header p`]: 'font-size:16px;line-height:19px', [`${COLUMN} header p > span:first-child`]: 'white-space:normal', [`${COLUMN} header p + p`]: 'font-size:15px;line-height:19px',
  [`${CARD} > div`]: 'padding:5px 7px', [`${CARD} [data-name]`]: 'font-size:16px;line-height:19px;white-space:normal;overflow:visible', [`${CARD} div:has(> [data-name])`]: 'height:auto', [`${CARD} dl`]: 'font-size:15px;line-height:19px;min-height:0;padding:1px 0 0', [`${CARD} input`]: 'opacity:1;width:20px;height:20px;top:auto;bottom:5px;right:6px',
  '[data-tour="opportunities.board"][data-one]': 'grid-auto-rows:auto;align-content:start', [`${COLUMN}[data-all]`]: 'order:-1;grid-column:1 / -1;height:470px', [`${COLUMN}[data-all] > div`]: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;align-content:start;margin:0', [`${COLUMN}[data-all] > div > *`]: 'margin:0',
  '[data-row="tools"]': 'min-height:44px;padding:2px 6px;font-size:16px', '[data-row="tools"] button': 'font-size:16px;height:38px', '[data-choose-all="first"]': 'display:flex',
};
/** A step where the lost ones go stays away as long as nobody stands there or goes there. */
const lost = (a: Args, k: Kit) => { const p = k.s.pipelines.find((x) => x.id === (k.s.boardView[0].pipeline || k.s.pipelines[0]?.id)) ?? k.s.pipelines[0], l = [...(p?.stages ?? [])].sort((x, y) => x.order - y.order), z = l[l.length - 1]; if (!z || l.length < 6 || !/lost|else|\bno\b|cancel|stayed|didn.t|doesn.t|not this|fell/i.test(z.name)) return ''; const to = stepMeant(l, String(a.step ?? '')); return to?.id === z.id || k.s.dealLists.some((x) => x.id === k.s.boardView[0].list && (!x.filters.status.length || x.filters.status.includes('lost'))) ? '' : `,${COLUMN}[data-id="${z.id}"]`; };
export const pieces: Piece[] = [
  { name: 'deal.all', label: 'The whole board', shows: 'the whole board: every step with all its cards, small, and how much stands in each', needs: { 'step?': 'where they go' },
    at: '/opportunities', part: '[data-tour="opportunities.page"]', look: ALL, wide: 500, high: 610, hide: (a, k) => `${REST},${COLUMN} header button,[data-row="top"],[data-row="lists"],[data-row="tools"] > .ml-auto,[data-tour="opportunities.filters"],[data-tour="opportunities.sort"],[data-act]:not([data-act="stage"],[data-act="owner"])${lost(a, k)}`,
    try: 'press "Choose all" and then "Change stage", and all of them go there; or pull one over', for: ['deal.move many', 'deal.won many', 'deal.lost many', 'deal.urgent many', 'deal.change many', 'deal.give', 'deal.sort', 'deal.show', 'deal.label', 'deal.list', 'board.*'], next: ['deal.card', 'invoice.pay', 'numbers'] },
  { name: 'deal.card', shows: 'one job as a card: who, how much, how many days it stands there', needs: { 'who?': 'the customer, or a word on the card' },
    at: '/opportunities', part: (a, k) => `${CARD}[data-id="${k.deal(a.who).id}"]`, ready: (a, k) => k.s.revealDeal(k.deal(a.who).id), look: ONE, hide: REST, opens: true, high: 720,
    try: 'touch the card, it opens and more of the job stands there', for: ['deal.add', 'deal.change', 'deal.urgent', 'deal.label', 'card.*'], next: ['talk', 'paper.sign', 'deal.board'] },
  { name: 'deal.board', shows: 'the board, two steps of it side by side, each job a card', needs: { 'who?': 'the customer whose card should be seen', 'step?': 'where it goes next' },
    at: '/opportunities', part: '[data-tour="opportunities.board"]', ready: (a, k) => { k.s.revealDeal(k.deal(a.who).id); return a.from ? undefined : steps(a, k); }, look: TWO, hide: (a) => `${REST},${COLUMN} header button,${two(a)}`,
    end: { hide: '[data-tour="opportunities.page"] > div:has(+ div)', look: { [COLUMN]: 'width:214px', [`${COLUMN} header`]: 'height:40px', [`${CARD} [data-name]`]: 'font-size:16px;line-height:20px;white-space:normal;overflow:visible', [`${CARD} div:has(> [data-name])`]: 'height:auto' } },
    try: 'pull a card over to the next step', for: ['deal.move', 'deal.won', 'deal.*'], next: ['invoice.pay', 'day', 'talk'] },
];
