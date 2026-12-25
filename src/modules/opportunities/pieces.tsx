/** The board, cut into pieces: one job, then the two steps around it, then all of it (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Args, Kit, Piece } from '@/canvas/types';
import { AllSteps, OneCard, TwoSteps } from '@/canvas/draw';
import { Many } from './Many';
import { boardOf, meant, stepsOf, target } from './those';
import { stepMeant } from '@/tools/step';

/** The one he means: `which` is what the tools say, `who` came before it. */
const one = (a: Args, k: Kit) => k.deal(a.deal ?? a.who ?? meant(k.s, a.which)[0]?.id);
/** Several at once: the step the first of them stand in, and where they go. */
function many(a: Args, k: Kit): Args | undefined {
  const l = a.which ? meant(k.s, a.which) : []; if (l.length < 2) return undefined; if (l[0].pipelineId !== boardOf(k.s).id) k.s.showAllDeals(l[0].pipelineId); const s = stepsOf(k.s.pipelines.find((p) => p.id === l[0].pipelineId)!), from = s.find((x) => l.some((o) => o.stageId === x.id)) ?? s[0]; let to; try { to = a.step ? target(k.s, String(a.step), String(a.board ?? ''), l).to(l[0]) : undefined; } catch { /* the tool itself says it */ }
  const f = to && from.id === to.id ? s.find((x) => x.id !== to!.id && l.some((o) => o.stageId === x.id)) ?? s.find((x) => x.id !== to!.id)! : from; return { from: f.id, to: (to && s.some((x) => x.id === to!.id) ? to : s.find((x) => x.id !== f.id)!).id, many: true, ...(new Set(l.map((o) => o.stageId)).size > 1 ? { all: l[0].pipelineId } : {}) /* out of several steps: then the whole board, and they fly from everywhere */ };
}
const COLUMN = '[data-tour="opportunities.stageColumn"]', CARD = '[data-tour="opportunities.card"]';
/** Who, how much. The rest of the card comes when he touches it. */
const REST = `${CARD} dl > div:not(:first-child),${CARD} dt,${CARD} [data-foot],${CARD} [data-face],${CARD} [data-tour="opportunities.labels"] > :not(:first-child)`;
/** The whole board at once, on a tall screen in two rows: every step, every card small. All in one step: that one gets the room, and the empty heads stand below it. */
const LIST = `${COLUMN} > div`, ALL = {
  '[data-tour="opportunities.board"]': 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));grid-auto-rows:minmax(0,1fr);gap:6px;padding:2px 4px 4px;overflow:hidden', '[data-cents]': 'display:none', [`${COLUMN} header p + p > span`]: 'margin-left:4px',
  [COLUMN]: 'width:auto;min-width:0;min-height:0', [`${COLUMN} header`]: 'height:auto;min-height:46px;margin-bottom:5px;padding:4px 6px', [`${COLUMN} header p`]: 'font-size:16px;line-height:19px', [`${COLUMN} header p > span:first-child`]: 'white-space:normal', [`${COLUMN} header p + p`]: 'font-size:15px;line-height:19px',
  [`${CARD} > div`]: 'padding:5px 7px', [`${CARD} [data-name]`]: 'font-size:16px;line-height:19px;white-space:normal;overflow:visible', [`${CARD} div:has(> [data-name])`]: 'height:auto', [`${CARD} dl`]: 'font-size:15px;line-height:19px;min-height:0;padding:1px 0 0', [`${CARD} input`]: 'opacity:1;width:20px;height:20px;top:auto;bottom:5px;right:6px',
  '[data-tour="opportunities.board"][data-one]': 'grid-auto-rows:auto;align-content:start', [`${COLUMN}[data-all]`]: 'order:-1;grid-column:1 / -1;height:470px', [`${COLUMN}[data-all] > div`]: 'display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;align-content:start;margin:0', [`${COLUMN}[data-all] > div > *`]: 'margin:0',
  '[data-row="tools"]': 'min-height:44px;padding:2px 6px;font-size:16px', '[data-row="tools"] button': 'font-size:16px;height:38px', '[data-choose-all]': 'display:flex', '[data-tour="opportunities.shownNow"]': 'display:flex', '[data-act="stage"],[data-act="owner"]': 'display:inline-flex', '[data-tour="opportunities.picked"]': 'height:38px;font-size:16px',
};
/** A step where the lost ones go stays away as long as nobody stands there or goes there. */
const lost = (a: Args, k: Kit) => { const p = k.s.pipelines.find((x) => x.id === (k.s.boardView[0].pipeline || k.s.pipelines[0]?.id)) ?? k.s.pipelines[0], l = [...(p?.stages ?? [])].sort((x, y) => x.order - y.order), z = l[l.length - 1]; if (!z || l.length < 6 || !/lost|else|\bno\b|cancel|stayed|didn.t|doesn.t|not this|fell/i.test(z.name)) return ''; const to = stepMeant(l, String(a.step ?? '')); return to?.id === z.id || k.s.dealLists.some((x) => x.id === k.s.boardView[0].list && (!x.filters.status.length || x.filters.status.includes('lost'))) ? '' : `,${COLUMN}[data-id="${z.id}"]`; };
export const pieces: Piece[] = [
  { name: 'deal.all', label: 'The whole board', shows: 'the whole board: every step with all its cards, small, and how much stands in each', needs: { 'step?': 'where they go' },
    at: '/opportunities', part: '[data-tour="opportunities.page"]', look: ALL, wide: 500, high: 610, hide: (a, k) => `${REST},${COLUMN} header button,[data-row="top"],[data-row="lists"],[data-row="tools"] > .ml-auto,[data-tour="opportunities.filters"],[data-tour="opportunities.sort"],[data-act]:not([data-act="stage"],[data-act="owner"])${lost(a, k)}`,
    try: 'press "Choose all" and then "Change stage", and all of them go there; or pull one over', for: ['deal.urgent many', 'deal.change many', 'deal.give many', 'deal.fill'], next: ['deal.card', 'invoice.pay', 'numbers'] },
  { name: 'deal.card', shows: 'one job as a card: who, what, how much', needs: { 'who?': 'the customer, or a word on the card' },
    at: '/opportunities', wide: 250, ready: (a, k) => ({ deal: one(a, k).id }) /* the card he named, not a person of that name */, draw: (a, k) => <OneCard key={one(a, k).id} id={one(a, k).id} />, hide: '[data-tour="opportunities.cardMenu"],[data-tour="opportunities.card"] .border-t,input',
    try: 'touch the card, it opens by one line', for: ['deal.add', 'deal.change', 'deal.open', 'deal.urgent', 'deal.label', 'card.*'], next: ['talk', 'deal.board', 'paper.sign'] },
  { name: 'deal.board', shows: 'the board with all jobs, two steps of it side by side, each job a card', needs: { 'who?': 'the customer whose card should be seen', 'step?': 'where it goes next' },
    at: '/opportunities', zoom: (a) => (a.to ? `[data-tour="opportunities.stageColumn"][data-id="${a.to}"]` : undefined), part: (a) => (a.all ? '.cv-all-steps' : '.cv-two'), wide: (a) => (a.all ? 430 : 360), ready: (a, k) => (a.many ? undefined : many(a, k) ?? { deal: one(a, k).id }), draw: (a, k) => (a.all ? <AllSteps id={String(a.all)} to={a.to ? String(a.to) : undefined} /> : a.many ? <Many from={String(a.from)} to={String(a.to)} /> : <TwoSteps key={one(a, k).id} id={one(a, k).id} step={a.step ? String(a.step) : undefined} />), hide: (a) => `[data-tour="opportunities.cardMenu"],[data-tour="opportunities.card"] .border-t,input,header button${a.all ? '' : ',header p+p'}`,
    try: 'pull a card over to the next step', for: ['deal.move', 'deal.won', 'deal.*', 'board.*'], next: ['invoice.pay', 'day', 'talk'] },
  { name: 'deal.all', shows: 'the whole board at once, every step with all its jobs and how many there are', needs: { 'which?': 'which board, when he has more than one' },
    at: '/opportunities', part: '.cv-all-steps', wide: 430, draw: (a, k) => <AllSteps id={k.s.pipelines.find((p) => p.name.toLowerCase() === String(a.which ?? '').toLowerCase())?.id ?? boardOf(k.s).id} />, hide: '[data-tour="opportunities.cardMenu"],[data-tour="opportunities.card"] .border-t,input,header button',
    try: 'slide it sideways, and pull any job to another step', next: ['deal.board', 'day'] },
];
