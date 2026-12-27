/** The page only his trade has, cut into pieces (BUILD-SYSTEM.md, "Blank start and pieces"). Lane 7. */
import type { Args, Kit, Piece } from '@/canvas/types';
import { nowIndustry } from '@/store/industry';
import { NextSteps } from './Phases';
import { site } from './acts';
import { aCard } from './commands';
import { OneLines, OneThing } from './Made';
import { pageNow } from './doing';

const uses = () => nowIndustry()?.special?.uses ?? {}, phases = () => nowIndustry()?.special?.view === 'phases';
const PAGE = '[data-tour="special"]';
const BIG = (at: string) => ({ [`${at} li .text-sm`]: 'font-size:18px;line-height:24px', [`${at} li .text-xs`]: 'font-size:14px;line-height:19px', [`${at} h4`]: 'font-size:15px;line-height:21px' });
/** The house he means, or the one of the customer we're talking about. */
const house = (a: Args, k: Kit): string => String((a.what || a.job ? site(String(a.what || a.job)) : a.who ? site(k.person(a.who).id) : undefined)?.Job ?? a.what ?? '');
const heads = (a: Args): string[] => (Array.isArray(a.what) ? a.what.map(String) : String(a.what || pageNow()?.below?.map((p) => p.head).join('|') || '').split('|')).map((x) => x.trim()).filter(Boolean);
export const pieces: Piece[] = [
  { name: 'house.steps', shows: 'one house and its next steps, each with who does it and on which day', needs: { 'what?': 'the house: Weiss, kitchen', 'most?': 'how many steps, 3 when nothing is said' }, at: '/special', wide: 380,
    draw: (a, k) => (phases() ? <NextSteps job={house(a, k)} most={Number(a.most) || 3} uses={uses()} /> : <p className="p-10 text-center text-base text-ink-muted">No house here.</p>),
    // in his own Kleegr at the end: his jobs as cards, each with what comes next, and nothing else of that page
    end: { hide: `${PAGE} :is([data-tour="special.numbers"],[data-tour="special.clash"],[data-tour="special.beside"],[data-part],[data-lines])`, look: { [`${PAGE} .min-w-\\[640px\\]`]: 'min-width:0', [`${PAGE} article h2`]: 'font-size:19px;line-height:26px;width:100%', [`${PAGE} article header`]: 'margin-bottom:0;row-gap:4px', [`${PAGE} article header span`]: 'font-size:16px' } },
    try: 'press a day, and the step moves with everything after it', for: ['house.*'], next: ['talk', 'paper.sign', 'deal.board'] },
  { name: 'thing', shows: 'one thing of the page only his trade has, with what stands about it and its buttons', needs: { 'what?': 'its name, or the customer: "Goldberger, kitchen"', 'only?': 'which lines of it', 'press?': 'which buttons' }, at: '/special', wide: 390,
    ready: (a, k) => { if (!pageNow()) return undefined; try { const { x } = aCard({ what: String(a.what || a.who || '') }); k.s.setFocus('row', x.id); return { id: x.id }; } catch { return undefined; } },
    draw: (a) => (a.id ? <OneThing id={String(a.id)} only={a.only as string[] | undefined} press={a.press as string[] | undefined} /> : <p className="p-10 text-center text-base text-ink-muted">Nothing here.</p>),
    look: { '[data-thing] aside': 'border:0;border-radius:0;box-shadow:none;padding-bottom:14px', '[data-thing] h3': 'font-size:22px;line-height:28px', '[data-thing] header p': 'font-size:15px;line-height:21px', '[data-thing] dt': 'font-size:14px;line-height:19px', '[data-thing] dd': 'font-size:19px;line-height:25px', '[data-thing] [data-press]': 'height:52px;font-size:17px;padding:0 22px', ...BIG('[data-thing]') }, hide: '[data-thing] header button',
    // in his own Kleegr at the end: his list, one line each
    end: { hide: `${PAGE} :is([data-tour="special.numbers"],[data-tour="special.clash"],[data-tour="special.beside"],[data-part])` },
    try: 'press a button on it, it really happens', for: ['special.do', 'special.look', 'special.put'], next: ['talk', 'paper.sign', 'deal.board'] },
  { name: 'thing.lines', shows: 'what stands in one line on the page only his trade has: a building with its rent and its repairs, and one button', needs: { 'what?': 'how the lines begin: "Linden Court", one or several' }, at: '/special', wide: 390,
    draw: (a) => <OneLines heads={heads(a)} />, look: { ...BIG('[data-lines-only]'), '[data-lines-only] [data-press]': 'height:48px;width:100%;justify-content:center;font-size:17px;border-color:transparent;background:rgb(var(--brand));color:rgb(var(--brand-fg))' },
    // in his own Kleegr at the end: one line for every building, and nothing else of that page
    end: { hide: (a) => heads(a).length ? `${PAGE} :is([data-tour="special.numbers"],[data-tour="special.clash"],[data-tour="special.beside"],[data-made-grid],[data-part]${heads(a).map((h) => `:not([data-part^="${h}"])`).join('')})` : `${PAGE} :is([data-tour="special.numbers"],[data-tour="special.clash"],[data-tour="special.beside"],[data-part])`, look: BIG(`${PAGE} [data-part]`) },
    try: 'press the button, and the owner has the numbers', next: ['talk'] },
];
