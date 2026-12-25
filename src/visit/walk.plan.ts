/**
 * His system being built, piece by piece, while he talks (Chaim, Dec 25, 2:26 PM: "a dashboard that we are going to build out and develop the system for. When we are developing
 * the system we should see some progress ... I'm getting now the business information, the processes, operations"). Five pieces, in the order the talk goes (walk.ts). A piece
 * fills only when the thing really stands in the Kleegr above: out of what an order brought back (`made`), never by a clock. He can jump, skip, or say it all in one sentence,
 * then several fill at once. The talk's own orders and the ones he gives count the same. BOTTOM draws it (src/low), in here is only what it knows.
 */
import { create } from 'zustand';
import type { Args } from '@/assistant/types';
import type { Made } from '@/canvas/built';
import { short } from '@/low/words';

export type PartKey = 'business' | 'team' | 'come' | 'runs' | 'paid';
export interface Part {
  key: PartKey; /** "Your team", in his trade's words: "Your loan officers". */ label: string;
  /** open = not yet, now = it's being talked about and worked on, done = it stands. */ state: 'open' | 'now' | 'done';
  /** What's in it, the newest last, three at most: "6 loan officers", "A calendar for each one". Empty as long as it's open. */ lines: string[];
  /** His own answer in two or three words, for the drop under the desktop (low/words.ts). */ short?: string;
  /** Pressed: that page stands there. */ path?: string;
}
interface Plan { /** His business is known: the pieces stand there. */ on: boolean; parts: Part[]; /** All five stand: "Your Kleegr is ready." */ ready: boolean; /** Which one is being talked about, also when it stands already. */ at?: PartKey }

/** How his new ones are called, and the last piece where it isn't about bills. */
const COME: Record<string, string> = { mortgage: 'borrowers', insurance: 'customers', accounting: 'clients', 'medical-dental': 'patients', 'real-estate': 'buyers', 'law-firm': 'clients', restaurant: 'parties', coaching: 'clients', 'event-venue': 'events', gym: 'members', 'marketing-agency': 'clients', nonprofit: 'donors', school: 'families', 'travel-agency': 'trips', staffing: 'orders', retail: 'customers', 'e-commerce': 'orders', 'salon-spa': 'customers', 'auto-repair': 'cars', 'property-management': 'tenants' };
const TEAM: Record<string, string> = { mortgage: 'Your loan officers', insurance: 'Your agents', 'real-estate': 'Your agents', 'law-firm': 'Your lawyers', 'medical-dental': 'Your doctors', 'auto-repair': 'Your mechanics', coaching: 'Your coaches', gym: 'Your coaches', 'travel-agency': 'Your agents' };
const BUSINESS: Record<string, string> = { mortgage: 'Your office', insurance: 'Your agency', accounting: 'Your office', 'medical-dental': 'Your practice', 'real-estate': 'Your office', retail: 'Your store', 'e-commerce': 'Your store', 'salon-spa': 'Your salon', 'auto-repair': 'Your shop', 'law-firm': 'Your firm', restaurant: 'Your restaurant', 'event-venue': 'Your hall', gym: 'Your gym', 'marketing-agency': 'Your agency', nonprofit: 'Your organization', school: 'Your school', 'travel-agency': 'Your agency', staffing: 'Your agency', 'property-management': 'Your buildings' };
/** What the last piece is about in his trade, and the place of the walk that fills it. */
const PAID: Record<string, [string, 'bill' | 'paper']> = { mortgage: ['Papers signed', 'paper'], insurance: ['Papers signed', 'paper'], 'real-estate': ['Papers signed', 'paper'], 'property-management': ['The rent', 'bill'], nonprofit: ['Donations', 'bill'], school: ['Tuition', 'bill'] };
export const last = (trade: string): [string, 'bill' | 'paper'] => PAID[trade] ?? ['Getting paid', 'bill'];

const cap = (t: string) => t && t[0].toUpperCase() + t.slice(1);
const none = (): Plan => ({ on: false, parts: [], ready: false, at: undefined });
export const usePlan = create<Plan>()(none);
const set = (key: PartKey, f: (p: Part) => Part) => usePlan.setState((s) => { const parts = s.parts.map((p) => (p.key === key ? f(p) : p)); return { parts, ready: s.on && parts.every((p) => p.state === 'done') }; });

/** Which piece an order belongs to, the talk's own ones and his, and a line for the ones that bring none of their own. */
const OF: [RegExp, PartKey, ((did: string) => string)?][] = [
  [/^(?:team|staff|crew\.(?:add|new)|lead\.to)\b/, 'team'], [/^(?:lead\.from|form\.fill|contact\.(?:add|bring)|deal\.(?:add|fill|new))\b/, 'come'], [/^phone\.answer\b/, 'come', (d) => (/booked/i.test(d) ? 'The AI picks up and books' : 'The AI picks up')], [/^message\.send\b/, 'come', () => 'Every text gets an answer'],
  [/^automation\.try\b/, 'runs', (d) => d.match(/^tried "(.+?)"/)?.[1] ?? ''], [/^automation\.(?:make|new|switch)\b/, 'runs', (d) => d.match(/"(.+?)"/)?.[1] ?? ''], [/^invoice\.send\b/, 'paid', () => 'The bill goes out by itself'], [/^job\.invoice\b/, 'paid', () => 'Done, and the bill is out'], [/^invoice\.paid\b/, 'paid', () => 'Paid on the phone'], [/^invoice\.remind\b/, 'paid', () => 'Late ones get a reminder'],
  [/^paper\.sign\b/, 'paid', (d) => (/\bsigned\b/i.test(d) ? 'Signed on the phone' : '')], [/^program\.connect\b/, 'business'],
];
let filled: { key: PartKey; of: unknown; lines: string[]; short: string }[] = [], trade = '';
export const plan = {
  /** His business stands: the five pieces come, the first one is filled. */
  begins(key: string, name: string, lines: string[]) { trade = key; filled = []; const paper = last(key)[1] === 'paper'; usePlan.setState({ on: true, ready: false, parts: ([['business', BUSINESS[key] ?? 'Your business', '/'], ['team', TEAM[key] ?? 'Your team', '/settings/staff'], ['come', `How ${COME[key] ?? 'jobs'} come in`, '/opportunities'], ['runs', 'Runs by itself', '/automations?tab=workflows'], ['paid', last(key)[0], paper ? '/documents' : '/payments?tab=invoices']] as [PartKey, string, string][]).map(([k, label, path]) => ({ key: k, label, path, state: k === 'business' ? 'done' : 'open', lines: k === 'business' ? [name, ...lines].filter(Boolean).map(cap).slice(0, 3) : [] })) }); },
  /** It's being talked about now. The one before it goes back to open when nothing came of it. */
  at(key?: PartKey) { usePlan.setState((s) => ({ at: key, parts: s.parts.map((p) => (p.state === 'done' ? p : { ...p, state: p.key === key ? 'now' : 'open' })) })); },
  /** An order has really been carried out. `made`: what came of it, in its own words. `of`: what it changed, so that taking it back takes it out of here too. */
  ran(command: string, did: string, made: Made[] | undefined, of: unknown, args: Args = {}) {
    if (!usePlan.getState().on) return; const x = OF.find(([r]) => r.test(command)); if (!x) return; if (/^paper/.test(command) !== (last(trade)[1] === 'paper') && x[1] === 'paid') return;      // a bill isn't what counts in an office that lives from papers
    const lines = (made?.length ? made.map((m) => m.say) : [x[2]?.(did) ?? '']).map((l) => cap(l.trim().replace(/\.$/, ''))).filter(Boolean).slice(0, 3); if (!lines.length) return; filled.push({ key: x[1], of, lines, short: short(command, x[1], args, did) }); plan.fills(x[1], lines); plan.words(x[1]);
  },
  /** The first thing he answered stays, what comes later is behind the press. */
  words(key: PartKey) { const w = filled.find((y) => y.key === key && y.short)?.short; set(key, (p) => ({ ...p, short: w })); },
  /** Something of it stands above. */
  fills(key: PartKey, lines: string[]) { set(key, (p) => ({ ...p, state: 'done', lines: [...p.lines.filter((l) => !lines.includes(l)), ...lines].slice(-3) })); },
  /** Taken back: it isn't there any more, so it isn't in here either. */
  back(of: unknown) { for (const x of filled.filter((y) => y.of === of)) { filled = filled.filter((y) => y !== x); const l = filled.filter((y) => y.key === x.key).flatMap((y) => y.lines); set(x.key, (p) => (p.key === 'business' ? { ...p, lines: p.lines.filter((y) => !x.lines.includes(y)) } : { ...p, lines: [...new Set(l)].slice(-3), state: l.length ? 'done' : 'open' })); if (x.key !== 'business') plan.words(x.key); } },
  /** He said his name: it stands over the door, and here. */
  named(name: string) { set('business', (p) => ({ ...p, lines: [name, ...p.lines.slice(1)] })); },
  /** Is that one there already? */
  has: (key: PartKey) => usePlan.getState().parts.some((p) => p.key === key && p.state === 'done'),
  ends() { filled = []; usePlan.setState(none()); },
};
if (typeof window !== 'undefined') Object.assign(window, { klPlan: plan, klParts: () => usePlan.getState() });
