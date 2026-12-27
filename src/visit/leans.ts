/**
 * What he cares for, out of everything he does, also when he never says a word (Chaim, Dec 25, 5:04 PM: "read other people's minds"): the page he opens himself and stays on, what
 * he presses under the desktop, what he told. Whoever brings the next thing asks here first: the one nearest to that. Nothing is asked, nothing is counted in front of him, and
 * another business begins from zero. On window for the ideas: `klLeans.to('owe')`, `klLeans.next(['bill', 'day'])`, `klLeans.order(list, x => x.place)`.
 */
import { nav } from '@/canvas/state';
import type { Place } from './walk.hears';

/** What lies beside what: whoever cares for missed calls cares for WhatsApp too, and after the bill comes who still owes. */
const NEAR: Partial<Record<Place, Place[]>> = {
  night: ['talk', 'own', 'helper', 'tasks'], talk: ['night', 'helper', 'own', 'people'], owe: ['bill', 'week', 'price'], bill: ['owe', 'price', 'week'], price: ['own', 'bill', 'paper'], day: ['sick', 'helper', 'team', 'stand'], sick: ['day', 'helper'], stand: ['tasks', 'day', 'paper', 'own'],
  paper: ['own', 'stand', 'tasks'], tasks: ['helper', 'stand', 'forgot'], helper: ['tasks', 'talk', 'day'], people: ['talk', 'own', 'stars'], own: ['price', 'talk', 'stand'], stars: ['site', 'people', 'own'], week: ['owe', 'bill', 'stand'], site: ['stars', 'own', 'talk'], team: ['day', 'tasks'], program: ['people', 'bill'], person: ['team', 'tasks'], forgot: ['tasks', 'own'],
};
const n = new Map<Place, number>();
const PAGE: [RegExp, Place][] = [[/^\/conversations/, 'talk'], [/^\/(?:calendars|field-services\/(?:schedule|dispatch))/, 'day'], [/^\/opportunities/, 'stand'], [/^\/field-services\/jobs/, 'stand'], [/^\/payments.*estimates/, 'price'], [/^\/payments/, 'owe'], [/^\/contacts/, 'people'], [/^\/automations/, 'own'], [/^\/documents/, 'paper'], [/^\/settings\/staff/, 'team'], [/^\/settings\/integrations/, 'program'], [/^\/reputation/, 'stars'], [/^\/reporting/, 'week'], [/^\/productivity/, 'tasks'], [/^\/sites/, 'site']];
export const leans = {
  /** He cared for that: said it (3), pressed it (2), opened its page and stayed (1). What was before counts half, so that the newest leads. */
  to(k: Place, much = 2) { for (const [p, x] of n) n.set(p, x * 0.6); n.set(k, (n.get(k) ?? 0) + much); for (const [i, p] of (NEAR[k] ?? []).entries()) n.set(p, (n.get(p) ?? 0) + much * (0.5 - i * 0.1)); },
  /** The page he opened himself. */
  page(path: string): Place | undefined { return PAGE.find(([r]) => r.test(path))?.[1]; },
  of: (k: Place): number => n.get(k) ?? 0,
  /** The one of these he'd want to see next. Nobody knows yet: the first of them, their order is the best one. */
  next<T extends Place>(l: T[]): T | undefined { return [...l].sort((a, b) => leans.of(b) - leans.of(a))[0]; },
  /** The same list, what he cares for first. Equal ones stay as they are. */
  order<T>(l: T[], place: (x: T) => Place | undefined): T[] { const v = (x: T) => { const p = place(x); return p ? leans.of(p) : 0; }; return l.map((x, i) => ({ x, i })).sort((a, b) => v(b.x) - v(a.x) || a.i - b.i).map((y) => y.x); },
  get top(): Place | undefined { const [k, x] = [...n].sort((a, b) => b[1] - a[1])[0] ?? []; return x && x > 0.9 ? k : undefined; },
  forget() { n.clear(); },
};
if (typeof window !== 'undefined') Object.assign(window, { klLeans: leans });
/** He says nothing, but he opens a page in the Kleegr above with his own finger, and stays on it: that's what he cares for. Pages that come by themselves don't count. */
if (typeof document !== 'undefined') document.addEventListener?.('pointerdown', (e) => {
  if (!e.isTrusted || !(e.target as Element | null)?.closest?.('[data-shell]')) return; const was = nav.path();
  setTimeout(() => { const now = nav.path(), k = now.split('?')[0] !== was.split('?')[0] || (now !== was && /tab=/.test(now)) ? leans.page(now) : undefined; if (k) setTimeout(() => { if (nav.path() === now) leans.to(k, 1); }, 1600); }, 500);
}, { capture: true, passive: true });
