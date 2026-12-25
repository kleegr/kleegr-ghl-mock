/** The board, cut into pieces: one job, then the two steps around it, then all of it (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Args, Kit, Piece } from '@/canvas/types';
import { OneCard, TwoSteps } from '@/canvas/draw';
import { Many } from './Many';
import { boardOf, meant, stepsOf, target } from './those';

/** The one he means: `which` is what the tools say, `who` came before it. */
const one = (a: Args, k: Kit) => k.deal(a.deal ?? a.who ?? meant(k.s, a.which)[0]?.id);
/** Several at once: the step the first of them stand in, and where they go. */
function many(a: Args, k: Kit): Args | undefined {
  const l = a.which ? meant(k.s, a.which) : []; if (l.length < 2) return undefined; if (l[0].pipelineId !== boardOf(k.s).id) k.s.showAllDeals(l[0].pipelineId); const s = stepsOf(k.s.pipelines.find((p) => p.id === l[0].pipelineId)!), from = s.find((x) => l.some((o) => o.stageId === x.id)) ?? s[0]; let to; try { to = a.step ? target(k.s, String(a.step), String(a.board ?? ''), l).to(l[0]) : undefined; } catch { /* the tool itself says it */ }
  const f = to && from.id === to.id ? s.find((x) => x.id !== to!.id && l.some((o) => o.stageId === x.id)) ?? s.find((x) => x.id !== to!.id)! : from; return { from: f.id, to: (to && s.some((x) => x.id === to!.id) ? to : s.find((x) => x.id !== f.id)!).id, many: true };
}

export const pieces: Piece[] = [
  { name: 'deal.card', shows: 'one job as a card: who, what, how much', needs: { 'who?': 'the customer, or a word on the card' },
    at: '/opportunities', wide: 250, ready: (a, k) => ({ deal: one(a, k).id }) /* the card he named, not a person of that name */, draw: (a, k) => <OneCard key={one(a, k).id} id={one(a, k).id} />, hide: '[data-tour="opportunities.cardMenu"],[data-tour="opportunities.card"] .border-t,input',
    try: 'touch the card, it opens by one line', for: ['deal.add', 'deal.change', 'deal.open', 'deal.urgent', 'deal.label', 'card.*'], next: ['talk', 'deal.board', 'paper.sign'] },
  { name: 'deal.board', shows: 'the board with all jobs, two steps of it side by side, each job a card', needs: { 'who?': 'the customer whose card should be seen', 'step?': 'where it goes next' },
    at: '/opportunities', part: '.cv-two', wide: 360, ready: (a, k) => (a.many ? undefined : many(a, k) ?? { deal: one(a, k).id }), draw: (a, k) => (a.many ? <Many from={String(a.from)} to={String(a.to)} /> : <TwoSteps key={one(a, k).id} id={one(a, k).id} step={a.step ? String(a.step) : undefined} />), hide: '[data-tour="opportunities.cardMenu"],[data-tour="opportunities.card"] .border-t,input,header button,header p+p',
    try: 'pull a card over to the next step', for: ['deal.move', 'deal.won', 'deal.*', 'board.*'], next: ['invoice.pay', 'day', 'talk'] },
];
