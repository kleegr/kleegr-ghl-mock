/** The page only his trade has, cut into pieces (BUILD-SYSTEM.md, "Blank start and pieces"). Lane 7. */
import type { Args, Kit, Piece } from '@/canvas/types';
import { nowIndustry } from '@/store/industry';
import { NextSteps } from './Phases';
import { site } from './acts';

const uses = () => nowIndustry()?.special?.uses ?? {}, phases = () => nowIndustry()?.special?.view === 'phases';
const PAGE = '[data-tour="special"]';
/** The house he means, or the one of the customer we're talking about. */
const house = (a: Args, k: Kit): string => String((a.what || a.job ? site(String(a.what || a.job)) : a.who ? site(k.person(a.who).id) : undefined)?.Job ?? a.what ?? '');
export const pieces: Piece[] = [
  { name: 'house.steps', shows: 'one house and its next steps, each with who does it and on which day', needs: { 'what?': 'the house: Weiss, kitchen', 'most?': 'how many steps, 3 when nothing is said' }, at: '/special', wide: 380,
    draw: (a, k) => (phases() ? <NextSteps job={house(a, k)} most={Number(a.most) || 3} uses={uses()} /> : <p className="p-10 text-center text-base text-ink-muted">No house here.</p>),
    // in his own Kleegr at the end: his jobs as cards, each with what comes next, and nothing else of that page
    end: { hide: `${PAGE} :is([data-tour="special.numbers"],[data-tour="special.clash"],[data-tour="special.beside"],[data-part],[data-lines])`, look: { [`${PAGE} .min-w-\\[640px\\]`]: 'min-width:0', [`${PAGE} article h2`]: 'font-size:19px;line-height:26px;width:100%', [`${PAGE} article header`]: 'margin-bottom:0;row-gap:4px', [`${PAGE} article header span`]: 'font-size:16px' } },
    try: 'press a day, and the step moves with everything after it', for: ['house.*'], next: ['talk', 'paper.sign', 'deal.board'] },
];
