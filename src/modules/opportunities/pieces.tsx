/** The board, cut into pieces: one job, then the two steps around it, then all of it (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Piece } from '@/canvas/types';

const COLUMN = '[data-tour="opportunities.stageColumn"]', SMALL = { [COLUMN]: 'width:196px', '[data-tour="opportunities.board"]': 'padding-left:4px;padding-right:4px' };
export const pieces: Piece[] = [
  { name: 'deal.card', shows: 'one job as a card: who, what, how much', needs: { 'who?': 'the customer, or a word on the card' },
    at: '/opportunities', part: (a, k) => `[data-tour="opportunities.card"][data-id="${k.deal(a.who).id}"]`, ready: (a, k) => k.s.revealDeal(k.deal(a.who).id), look: SMALL,
    try: 'press the card, everything about the job opens', for: ['deal.add', 'deal.change', 'deal.urgent', 'deal.label', 'card.*'], next: ['talk', 'deal.board', 'paper.sign'] },
  { name: 'deal.board', shows: 'the board with all jobs, two steps of it side by side, each job a card', needs: { 'who?': 'the customer whose card should be seen' },
    at: '/opportunities', part: '[data-tour="opportunities.board"]', ready: (a, k) => k.s.revealDeal(k.deal(a.who).id), look: SMALL,
    try: 'pull a card over to the next step', for: ['deal.move', 'deal.won', 'deal.lost', 'deal.*', 'board.*'], next: ['invoice.pay', 'day', 'talk'] },
];
