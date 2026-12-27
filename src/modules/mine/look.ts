/**
 * HIS OWN DEMONSTRATION, EXACTLY AS HE LEFT IT (Chaim, Dec 27, 3:29 PM: "We should be able to share the demo, particular set, to his profile, to his email, after the show").
 *   pack(forget)   everything that stands in his Kleegr this second: his company, his trade, his small menu, what was built, what he moved, typed and pressed. `forget`: his own name, number and address, they never stand in it.
 *                  About him it knows his company and his trade, nothing else: not what he said, not what bothers him, no picture
 *   put(look)      puts it back on any phone or computer. The demo's clock stands where it stood then, so "today at 3" is still today at 3. Nobody talks, nothing begins by itself
 * What was only a moment (an open window, a call, the show) isn't in it.
 */
import { clockOffset, setClock } from '@/data/clock';
import { industryOf } from '@/data/industries';
import { madeOf, putMade } from '@/data/industries/made/now';
import { small, useSmall } from '@/agents/small';
import { opens } from '@/agents/builder/opens';
import { useVisitor, type Notes, type Piece } from '@/agents';
import { usePrefs } from '@/modules/productivity/look';
import { useHis } from '@/parts/his';
import { useStore } from '@/store/useStore';

type Row = Record<string, unknown>;
export interface Look { v: 2; /** When he stood there. */ at: number; data: Row; small: { lines: string[]; hides: string[]; cols: Record<string, string[]> }; pieces: Pick<Piece, 'id' | 'name' | 'way' | 'page' | 'menu' | 'did'>[]; notes: Pick<Notes, 'trade' | 'does' | 'name' | 'size'>; pack?: unknown; more: { his: Row; prefs: Row } }
/** Belongs to the page and the moment, not to his Kleegr. */
const NOT = new Set(['mode', 'searchOpen', 'dialerOpen', 'dialerPrefill', 'toasts', 'demoRevision', 'visitor', 'activeTutorialId', 'tutorialStep', 'completedTutorials', 'completionCardId', 'helpMode', 'activeHelpKey', 'clock', 'lastTick', 'held', 'onlyHeld', 'pace', 'askTalks', 'askOpen', 'gone', 'sidebarCollapsed', 'focus']);
const plain = (o: object): Row => Object.fromEntries(Object.entries(o).filter(([k, v]) => typeof v !== 'function' && !NOT.has(k)));
/** His number, his address and his whole name go out of it, however they're written: a made-up one stands there. */
export function without(t: string, forget: string[]): string {
  for (const f of forget) { const d = f.replace(/\D/g, '').slice(-10); if (f.includes('@')) t = t.split(f.trim()).join('name@example.com').split(f.trim().toLowerCase()).join('name@example.com'); else if (d.length === 10) t = t.replace(new RegExp(`(?:\\+?1[ .-]?)?\\(?${d.slice(0, 3)}\\)?[ .-]?${d.slice(3, 6)}[ .-]?${d.slice(6)}`, 'g'), '(845) 555-0100'); else if (/^\p{L}[\p{L}'’.-]+(?: \p{L}[\p{L}'’.-]*)+$/u.test(f.trim())) t = t.replace(new RegExp(f.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'giu'), 'Your name'); } return t;
}
/** What stands there right now, only taken hold of: the store never changes a thing in place, so this costs nothing, and it's packed when he's gone. */
export const holds = () => ({ at: Date.now(), s: useStore.getState(), v: useVisitor.getState(), m: useSmall.getState(), his: useHis.getState(), prefs: usePrefs.getState() });
export type Held = ReturnType<typeof holds>;
export function pack(forget: string[] = [], { at, s, v, m, his, prefs }: Held = holds()): Look | undefined {
  const trade = s.plan.kit; if (!trade || !s.account.name) return undefined; const own = /^own-/.test(trade) ? madeOf(trade)?.pack : undefined, { trade: t, name } = v.notes, called = name || s.account.name;
  const look: Look = { v: 2, at, data: plain(s), small: { lines: m.lines ?? [], hides: m.hides, cols: m.cols }, pieces: v.pieces.filter((p) => p.state === 'stands' && p.way === 'in').map(({ id, name, way, page, menu, did }) => ({ id, name, way, page, menu, did })), notes: { trade: t || trade, does: industryOf(trade)?.label ?? '', name: called, size: {} }, ...(own ? { pack: own } : {}), more: { his: plain(his), prefs: plain(prefs) } };
  /* "Rosenfeld Builders" may stay: that's his company */ return JSON.parse(without(JSON.stringify(look), forget.filter((f) => !called.toLowerCase().includes(f.trim().toLowerCase())))) as Look;
}
export const isLook = (x: unknown): x is Look => { const l = x as Look; return !!l && l.v === 2 && Number.isFinite(l.at) && !!l.data && typeof l.data === 'object' && !!(l.data.account as Row | undefined)?.name && !!l.small && Array.isArray(l.small.lines) && Array.isArray(l.pieces) && !!l.notes; };
/** true: it stands there. */
export function put(l: Look): boolean {
  if (!isLook(l)) return false; if (l.pack && !madeOf(l.notes.trade)) putMade(structuredClone(l.pack) as Parameters<typeof putMade>[0], l.notes.trade);
  useVisitor.setState({ whole: true, step: 'his', rev: 1, notes: { people: [], today: [], hurts: [], yes: [], no: [], said: [], ...l.notes }, pieces: l.pieces.map((p) => ({ ...p, say: p.name, state: 'stands' as const, do: async () => p.name })) });
  opens(useVisitor.getState().notes); setClock(l.at); const has = useStore.getState() as unknown as Row; /* a page that was made later than his: what it doesn't know any more stays out */ const data = Object.fromEntries(Object.entries(structuredClone(l.data)).filter(([k]) => k in has || k === 'viewAs')); useStore.setState({ ...data, clock: clockOffset(), lastTick: Date.now(), /* it's another business now: whoever was just writing an answer in the one before stops */ demoRevision: (has.demoRevision as number) + 1 } as object); /* a changed automation writes down its old version by itself */ useStore.setState({ prefs: data.prefs } as object);
  useHis.setState(l.more?.his ?? {}); usePrefs.setState(l.more?.prefs ?? {}); if (l.small.lines.length) { small.only(l.small.lines); small.hides(l.small.hides); for (const [k, c] of Object.entries(l.small.cols)) small.cols(k, c); if (typeof l.data.dashboardOn === 'string') useStore.setState({ dashboardOn: l.data.dashboardOn }); } return true;
}
