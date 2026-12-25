/**
 * Whoever only touches and never says a word (CHECK.md, 111): the want, his business, and then the visit, all by the picks on the screen.
 * While the AI listens it gets the picks instead (src/canvas/Canvas.tsx, `picked`), and calls `visit` itself: then this one is off.
 */
import { canvas, LINE, useCanvas } from '@/canvas/state';
import { picked } from '@/canvas/Canvas';
import { WANTS, type Want } from '@/data/industries/troubles';
import { nowIndustry, openIndustry } from '@/store/industry';
import { saysBusiness, signs, tradeAsk, tradeFrom, tradeOf } from '@/assistant/ready';
import { visit } from './index';
import { pace } from './pace';
import { walk, type Place } from './walk';
import { wishes } from './wishes';
import { answer, comes, mind, NOT_NOW, WRONG, type Next, type Question } from './offers';

/** "What's your business?", by finger: never more than four at a time (PITCH.md, 1). A name leads to the business, or to the next four. */
export const BUSINESS = LINE;
type Way = string | Record<string, unknown>;
/** Not in the list: he writes it, or says it, and it's made for him (CHECK 351). */
export const TYPE = '@type', OTHER = 'Another one', WRITE = 'What do you do? Type it.';
export const writes = () => { if (typeof document !== 'undefined') document.querySelector<HTMLInputElement>('#kl-ai form input')?.focus(); };
export const GROUPS: Record<string, Way> = {
  Contractor: { Builder: 'construction', 'Plumbing and heating': 'home-services', Electrician: 'electricians', More: { Roofing: 'own-roofing', Painting: 'own-painting', Flooring: 'own-flooring', More: { 'I work alone': 'solo-contractor', [OTHER]: TYPE } } },
  Store: { Clothing: 'retail', Grocery: 'own-grocery', Restaurant: 'restaurant', More: { Furniture: 'own-furniture', Jewelry: 'own-jewelry', 'Online store': 'e-commerce', More: { 'Wig salon': 'salon-spa', Bakery: 'own-bakery', Hardware: 'own-hardware-store', [OTHER]: TYPE } } },
  Office: { Insurance: 'insurance', 'Real estate': 'real-estate', Accounting: 'accounting', More: { Staffing: 'staffing', Mortgage: 'mortgage', Lawyer: 'law-firm', More: { Medical: 'medical-dental', Marketing: 'marketing-agency', Coach: 'coaching', More: { Travel: 'travel-agency', [OTHER]: TYPE } } } },
  More: { 'Property management': 'property-management', 'Car repair': 'auto-repair', School: 'school', More: { Gym: 'gym', 'Event hall': 'event-venue', Trucking: 'own-trucking', More: { Nonprofit: 'nonprofit', [OTHER]: TYPE } } },
};
/** What she asks over the next four: never the same question twice (C6). Deeper down it stays the one that led there. */
const WHICH: Record<string, string> = { Contractor: 'What kind of contractor?', Store: 'What kind of store?', Office: 'What kind of office?', More: 'Which one is yours?' };
export const which = (g: unknown): string => { const has = (x: unknown): boolean => x === g || (!!x && typeof x === 'object' && Object.values(x as object).some(has)), k = g === GROUPS ? undefined : Object.keys(GROUPS).find((n) => has(GROUPS[n])); return k ? WHICH[k] : BUSINESS; };
let want: Want = 'more', chose = false, here: Record<string, unknown> | undefined, trade = '', demo: () => void = () => undefined;
const wants = () => { here = GROUPS; canvas.ask(LINE, Object.keys(GROUPS)); }, ask = (g: Record<string, unknown>) => { here = g; canvas.ask(which(g), Object.keys(g)); };
/** Whose visit he sees while she talks, as long as nobody wrote one for his own business (CHECK 205). By finger he sees his own: one offer after the other. */
export const ON = 'construction';
let turn = 0;
/** His Kleegr stands there and it's shown place by place, by finger the same as by voice. Her question is written over the answers, he presses one or the next place. */
const NEXT_ = 'Next';
async function strolls(silent = false): Promise<void> {
  const my = ++turn; walk.use({ say: () => sleep(1100), ask: (p, says) => canvas.ask(p.length ? says ?? '' : '', p.length ? [...p.slice(0, 2), NEXT_] : [], says ?? '') });
  const on = await walk.next(silent); if (my !== turn) return; if (!on) { canvas.ask('', [MORE, 'Free demo']); return; } if (!walk.at.asks) { await sleep(2200); if (my === turn) void strolls(); }
}
const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, ms));
async function begin(t: string) { here = undefined; trade = t; turn++; canvas.ask('', []); if (nowIndustry()?.key !== t) openIndustry(t); visit.end(); walk.begins({ wants: want }); await strolls(); }
/** One thing after the other, when the walk is through. */
async function goesOn(t: string) { trade = t; turn++; canvas.ask('', []); if (!visit.has(t)) { if (nowIndustry()?.key !== t) openIndustry(t); goes(); return; } if (visit.start(want, trade)) { const at = await visit.next(); if (at.place === 'before' && !at.offer && !visit.busy) goes(); /* he said no to that one before */ } }
/** What she offered or asked, and it waits for him. */
let waits: Next | Question | undefined; const MORE = 'Show me more', wantsNow = () => { waits = undefined; canvas.ask(WRONG, WANTS.map((x) => x.pick), WRONG); mind.hears(); };
/** Nothing stands open: one question about him, or one thing to offer. Two noes in a row, or he saw it all: then he says what he wants. */
function goes(x: Next | Question | undefined = mind.now(trade, want)) { waits = x; if (!x) return wantsNow(); if ('says' in x) mind.asked(x.key); const line = 'says' in x ? x.says : x.offer; canvas.ask(line, 'says' in x ? x.picks : [x.yes, NOT_NOW], line); }
async function takes(say: string, x: Next | Question): Promise<void> {
  if ('says' in x) return goes(answer(trade, x.key, say, mind.known()) ?? mind.now(trade, want)); if (say === NOT_NOW) { mind.no(trade, x.key); return goes(); }
  waits = undefined; const my = ++turn; canvas.ask(x.word, []); await comes(trade, x); if (my === turn && !waits && !('story' in x.does && visit.has(trade))) canvas.ask('', mind.known().seen!.length > 1 ? [MORE, 'Something else', 'Free demo'] : [MORE, 'Something else']); /* the free demo comes after the second thing, never right behind the first (C7) */
}

/** The empty screen again. After the end the canvas was gone, so it comes back. */
const fresh = () => { turn++; walk.end(); visit.end(); canvas.clear(); canvas.on(); wants(); };
export const touch = {
  /** On: the empty screen stands there, and every press is heard here. `signUp`: he wants the free demo. */
  on(signUp: () => void) { demo = signUp; mind.clear(); waits = undefined; canvas.on(); visit.use({ ...canvas, talks: () => useCanvas.getState().voice, ask: (line, picks) => { waits = undefined; if (picks.length) useCanvas.setState({ invite: false }); canvas.ask(line, picks, picks.length && !useCanvas.getState().voice && !visit.at().his ? visit.at().asks ?? '' : ''); }, whole: async (piece, args) => { await canvas.show(piece, args); await canvas.whole(); }, touched: canvas.touched, invite: (invite) => useCanvas.setState({ invite }) }); picked.on = (say) => void touch.press(say); wants(); },
  /** One of the features under the desktop (src/low): its page first, and the walk goes on from there. */
  feature(place: Place) { here = undefined; waits = undefined; turn++; canvas.ask('', []); visit.end(); if (!nowIndustry()) walk.begins({ guest: true, places: [place] }); else { if (!walk.at.on) walk.begins({ wants: want }); walk.wants([place]); } void strolls(); },
  /** The voice is there: from now on she goes on, and nothing goes on by itself for the finger any more. */
  joined() { turn++; },
  /** How far his finger got: the voice joins there. */
  at: () => ({ want: chose ? want : '' as const, here }),
  /** His business, when it's known already. */
  begin, /** One offer after the other, when he saw the walk (check-sell.mjs). */ offers: goesOn,
  off() { picked.on = () => undefined; walk.end(); visit.end(); },
  /** He wrote what he does, without a voice: a business nobody prepared stands there at once, out of his own words (CHECK 351). */
  business(words: string): boolean {
    // his name or his link: it goes over the door, and what he does is asked when the name doesn't say it
    const own = signs(words, here ? '' : trade); if (own && !own.does && !trade && !visit.at().trouble && !useCanvas.getState().stands.length) { here = GROUPS; canvas.ask(`${own.name}. And what do you do?`, Object.keys(GROUPS)); return true; }
    if (visit.at().trouble || useCanvas.getState().stands.length || !saysBusiness(words)) return false; /* it could be one of the ready ones, and nobody is there to ask him: then it's that one */ const key = () => tradeAsk(words)?.key ?? tradeFrom(words).key; if (here) { void begin(key()); return true; }
    // on the very first screen only what is plainly a business. Then it's his already, and the question stays
    if (trade || !(own || tradeOf(words) || /\b(i|we|my|our|i'?m)\b/i.test(words)) || WANTS.some((x) => x.pick.toLowerCase() === words.trim().toLowerCase())) return false; trade = key(); if (nowIndustry()?.key !== trade) openIndustry(trade); wants(); return true;
  },
  /** Nothing of the last one stands there any more. */
  empty() { fresh(); trade = ''; chose = false; mind.clear(); waits = undefined; },
  async press(say: string): Promise<void> {
    if (walk.at.on && say !== 'Free demo') {
      if (walk.at.asks?.picks.includes(say)) { const my = ++turn; await walk.answers(say); await sleep(900); if (my === turn) void strolls(); return; }
      if (say === NEXT_ || say === 'Go on') return strolls(); const w = wishes(say); if (w && 'places' in w && walk.wants(w.places)) return strolls(); if (say === MORE) { walk.end(); return goesOn(trade); }
      if (say === 'Something else') { turn++; walk.halt(); canvas.ask('', [...walk.names(2), 'Free demo']); return; }
    }
    if (waits && say !== 'Free demo') return takes(say, waits); if (say === MORE && trade) { const x = mind.now(trade, want); if (x) return goes(x); }
    // a word that stands there as an answer goes first: "More" under "What's your business?" is the next four, not an order (CHECK 350)
    const deeper = here?.[say]; if (deeper === TYPE) { canvas.ask(WRITE, []); writes(); return; } if (typeof deeper === 'string') return begin(deeper); if (deeper) return ask(deeper as Record<string, unknown>);
    const his = pace.hears(say); if (his && his !== 'no') { if (walk.at.on && trade && /^(more|on|faster)$/.test(his)) return strolls(); if (walk.at.on && his === 'stop') { turn++; walk.halt(); canvas.ask('', ['Go on', 'Something else', 'Free demo']); return; } const r = await pace.do(his); if (r.begins) { if (r.begins === 'business') ask(GROUPS); else wants(); } return; }      // go on, stop, or one of the offers that stand there
    const w = WANTS.find((x) => x.pick === say);
    if (w) { want = w.key; chose = true; if (trade) return begin(trade); return ask(GROUPS); }
    if (visit.at().trouble) { const r = await visit.pick(say); if (r.demo) demo(); else if (r.else) fresh(); else if (r.no) { mind.no(trade); goes(); } return; }
    if (say === 'Free demo') demo(); else fresh();
  },
};
if (typeof window !== 'undefined') Object.assign(window, { klTouch: touch });
