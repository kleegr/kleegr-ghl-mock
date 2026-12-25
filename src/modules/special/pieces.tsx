/** The page only his trade has, cut into pieces (BUILD-SYSTEM.md, "Blank start and pieces"). Lane 7. */
import type { Args, Kit, Piece } from '@/canvas/types';
import { nowIndustry } from '@/store/industry';
import { NextSteps } from './Phases';
import { site } from './acts';

const uses = () => nowIndustry()?.special?.uses ?? {}, phases = () => nowIndustry()?.special?.view === 'phases';
/** The house he means, or the one of the customer we're talking about. */
const house = (a: Args, k: Kit): string => String((a.what || a.job ? site(String(a.what || a.job)) : a.who ? site(k.person(a.who).id) : undefined)?.Job ?? a.what ?? '');
export const pieces: Piece[] = [
  { name: 'house.steps', shows: 'one house and its next steps, each with who does it and on which day', needs: { 'what?': 'the house: Weiss, kitchen', 'most?': 'how many steps, 3 when nothing is said' }, at: '/special', wide: 380,
    draw: (a, k) => (phases() ? <NextSteps job={house(a, k)} most={Number(a.most) || 3} uses={uses()} /> : <p className="p-10 text-center text-base text-ink-muted">No house here.</p>),
    try: 'press a day, and the step moves with everything after it', for: ['house.*'], next: ['talk', 'paper.sign', 'deal.board'] },
];
