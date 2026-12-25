/** The board, cut into pieces: one job, then the two steps around it, then all of it (BUILD-SYSTEM.md, "Blank start and pieces"). */
import type { Piece } from '@/canvas/types';
import { AllSteps, OneCard, TwoSteps } from '@/canvas/draw';

export const pieces: Piece[] = [
  { name: 'deal.card', shows: 'one job as a card: who, what, how much', needs: { 'who?': 'the customer, or a word on the card' },
    at: '/opportunities', wide: 250, ready: (a, k) => void k.deal(a.who) /* the card he named, not a person of that name */, draw: (a, k) => <OneCard key={k.deal(a.who).id} id={k.deal(a.who).id} />, hide: '[data-tour="opportunities.cardMenu"],[data-tour="opportunities.card"] .border-t,input',
    try: 'touch the card, it opens by one line', for: ['deal.add', 'deal.change', 'deal.urgent', 'deal.label', 'card.*'], next: ['talk', 'deal.board', 'paper.sign'] },
  { name: 'deal.board', shows: 'the board with all jobs, two steps of it side by side, each job a card', needs: { 'who?': 'the customer whose card should be seen', 'step?': 'where it goes next' },
    at: '/opportunities', part: '.cv-two', wide: 360, ready: (a, k) => void k.deal(a.who), draw: (a, k) => <TwoSteps key={k.deal(a.who).id} id={k.deal(a.who).id} step={a.step ? String(a.step) : undefined} />, hide: '[data-tour="opportunities.cardMenu"],[data-tour="opportunities.card"] .border-t,input,header button,header p+p',
    try: 'pull a card over to the next step', for: ['deal.move', 'deal.won', 'deal.lost', 'deal.*', 'board.*'], next: ['invoice.pay', 'day', 'talk'] },
  { name: 'deal.all', shows: 'the whole board at once, every step with all its jobs and how many there are', needs: { 'which?': 'which board, when he has more than one' },
    at: '/opportunities', part: '.cv-all-steps', wide: 430, draw: (a, k) => <AllSteps id={k.s.pipelines.find((p) => p.name.toLowerCase() === String(a.which ?? '').toLowerCase())?.id} />, hide: '[data-tour="opportunities.cardMenu"],[data-tour="opportunities.card"] .border-t,input,header button',
    try: 'pull any job to another step', next: ['deal.board', 'day'] },
];
