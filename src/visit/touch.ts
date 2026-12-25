/**
 * Whoever only touches and never says a word (CHECK.md, 111): the want, his business, and then the visit, all by the picks on the screen.
 * While the AI listens it gets the picks instead (src/canvas/Canvas.tsx, `picked`), and calls `visit` itself: then this one is off.
 */
import { canvas, LINE, useCanvas } from '@/canvas/state';
import { picked } from '@/canvas/Canvas';
import { WANTS, type Want } from '@/data/industries/troubles';
import { visit } from './index';
import { pace } from './pace';

/** "What's your business?", by finger: never more than four at a time (PITCH.md, 1). A name leads to the business, or to the next four. */
export const BUSINESS = 'What\'s your business?';
type Way = string | Record<string, unknown>;
export const GROUPS: Record<string, Way> = {
  Contractor: 'construction',
  Store: { Store: 'retail', Restaurant: 'restaurant', 'Car repair': 'auto-repair', More: { 'Wig salon': 'salon-spa', 'Online store': 'e-commerce' } },
  Office: { Insurance: 'insurance', 'Real estate': 'real-estate', Accounting: 'accounting', More: { Staffing: 'staffing', Mortgage: 'mortgage', Lawyer: 'law-firm', Medical: 'medical-dental' } },
  More: { 'Plumbing and heating': 'home-services', Electrician: 'electricians', 'Property management': 'property-management', 'One man': 'solo-contractor' },
};
let want: Want = 'more', here: Record<string, unknown> | undefined, trade = '', demo: () => void = () => undefined;
const wants = () => { here = undefined; canvas.ask(LINE, WANTS.map((x) => x.pick)); }, ask = (g: Record<string, unknown>) => { here = g; canvas.ask(BUSINESS, Object.keys(g)); };
/** Whose visit he sees as long as nobody wrote one for his own business, and what stands there first (CHECK 205). */
export const ON = 'construction', ONE = 'I\'ll show you on a contractor. Yours works the same way.';
let turn = 0;
async function begin(t: string) { here = undefined; trade = t; const my = ++turn; canvas.ask('', []); if (!visit.has(t)) { trade = ON; canvas.ask(ONE, []); await new Promise((r) => setTimeout(r, 2600)); if (my !== turn) return; canvas.ask('', []); } if (visit.start(want, trade)) await visit.next(); }

/** The empty screen again. After the end the canvas was gone, so it comes back. */
const fresh = () => { turn++; visit.end(); canvas.clear(); canvas.on(); wants(); };
export const touch = {
  /** On: the empty screen stands there, and every press is heard here. `signUp`: he wants the free demo. */
  on(signUp: () => void) { demo = signUp; canvas.on(); visit.use({ ...canvas, ask: (line, picks) => { if (picks.length) useCanvas.setState({ invite: false }); canvas.ask(line, picks, picks.length && !useCanvas.getState().voice && !visit.at().his ? visit.at().asks ?? '' : ''); }, whole: async (piece, args) => { await canvas.show(piece, args); await canvas.whole(); }, touched: canvas.touched, invite: (invite) => useCanvas.setState({ invite }) }); picked.on = (say) => void touch.press(say); wants(); },
  /** How far his finger got: the voice joins there. */
  at: () => ({ want, here }),
  off() { picked.on = () => undefined; visit.end(); },
  /** Nothing of the last one stands there any more. */
  empty() { fresh(); trade = ''; },
  async press(say: string): Promise<void> {
    const his = pace.hears(say); if (his && his !== 'no') { const r = await pace.do(his); if (r.begins) { if (r.begins === 'business') ask(GROUPS); else wants(); } return; }      // go on, stop, or one of the offers that stand there
    const w = WANTS.find((x) => x.pick === say), next = here?.[say];
    if (typeof next === 'string') return begin(next); if (next) return ask(next as Record<string, unknown>);
    if (w) { want = w.key; if (trade) return begin(trade); return ask(GROUPS); }
    if (visit.at().trouble) { const r = await visit.pick(say); if (r.demo) demo(); else if (r.else) fresh(); return; }
    if (say === 'Free demo') demo(); else touch.empty();
  },
};
if (typeof window !== 'undefined') Object.assign(window, { klTouch: touch });
