/**
 * Whoever only touches and never says a word (CHECK.md, 111): the want, his business, and then the visit, all by the picks on the screen.
 * While the AI listens it gets the picks instead (src/canvas/Canvas.tsx, `picked`), and calls `visit` itself: then this one is off.
 */
import { canvas, LINE, useCanvas } from '@/canvas/state';
import { picked } from '@/canvas/Canvas';
import { WANTS, type Want } from '@/data/industries/troubles';
import { openIndustry } from '@/store/industry';
import { visit } from './index';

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
async function begin(t: string) { here = undefined; trade = t; canvas.ask('', []); if (visit.start(want, t)) { await visit.next(); return; } openIndustry(t); await canvas.show('deal.card'); canvas.ask('', ['Something else', 'Free demo']); }

/** The empty screen again. After the end the canvas was gone, so it comes back. */
const fresh = () => { visit.end(); canvas.clear(); canvas.on(); wants(); };
export const touch = {
  /** On: the empty screen stands there, and every press is heard here. `signUp`: he wants the free demo. */
  on(signUp: () => void) { demo = signUp; canvas.on(); visit.use({ ...canvas, ask: (line, picks) => { if (picks.length) useCanvas.setState({ invite: false }); canvas.ask(line, picks, picks.length && !useCanvas.getState().voice && !visit.at().his ? visit.at().asks ?? '' : ''); }, whole: async (piece, args) => { await canvas.show(piece, args); await canvas.whole(); }, touched: canvas.touched, invite: (invite) => useCanvas.setState({ invite }) }); picked.on = (say) => void touch.press(say); wants(); },
  off() { picked.on = () => undefined; visit.end(); },
  /** Nothing of the last one stands there any more. */
  empty() { fresh(); trade = ''; },
  async press(say: string): Promise<void> {
    const w = WANTS.find((x) => x.pick === say), next = here?.[say];
    if (typeof next === 'string') return begin(next); if (next) return ask(next as Record<string, unknown>);
    if (w) { want = w.key; if (trade) return begin(trade); return ask(GROUPS); }
    if (visit.at().trouble) { const r = await visit.pick(say); if (r.demo) demo(); else if (r.else) fresh(); return; }
    if (say === 'Free demo') demo(); else touch.empty();
  },
};
if (typeof window !== 'undefined') Object.assign(window, { klTouch: touch });
