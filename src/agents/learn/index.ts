/**
 * THE LEARNER (demo: four agents behind one visit). It runs the whole day beside the other three:
 *   somebody leaves > what he wanted goes to our own server (record.ts) > the table comes back (table.ts) > the next one with a business like his has it from his first sentence on (`learned` on the visitor; `learnedLine` for the one who talks)
 * Nothing of it can stop a talk: no server, no store, a mistake in here: everything goes on as it was this morning.
 *   Back.find()       somebody of today comes back: his business stands there again (back.ts)
 *   Learn.nothing()   he doesn't want it kept     Learn.now()   what's learned for the one who stands here
 */
import { create } from 'zustand';
import { useAlone } from '@/frame/alone';
import { useVisit } from '../visit';
import { useVisitor, visitor, type Learned } from '../index';
import { ends, keeps, nothing, scene, starts, stopped, wantsNothing, watch } from './record';
import { leaves, start as backs } from './back';
import { again, has, learnedLine, learnedOf, put } from './table';
import type { Visit } from './types';
export type { Visit } from './types';
export { learnedLine } from './table';
export { Back } from './back';

/** For the small line on the screen (SHOW): false as soon as he said that nothing of him is kept. */
export const useKeeps = create<{ keeps: boolean }>()(() => ({ keeps: true }));
const DOOR = '/api/n-learn', WAITS = 'kl.visits';
async function ask(o: Record<string, unknown>, leaving = false): Promise<boolean> {
  const stop = new AbortController(), t = setTimeout(() => stop.abort(), 9000), body = JSON.stringify(o);
  try { const r = await fetch(DOOR, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body, keepalive: leaving && body.length < 60_000, signal: stop.signal }); if (!r.ok || !(r.headers.get('content-type') ?? '').includes('json')) return false; const j = (await r.json()) as { ok?: boolean; table?: unknown }; if (j.table && put(j.table)) gives(); return !!j.ok; } catch { return false; } finally { clearTimeout(t); }
}
/** The ones that didn't get out yet: they wait on this device and go when the server answers again. */
const waiting = (): Visit[] => { try { const l = JSON.parse(localStorage.getItem(WAITS) ?? '[]'); return Array.isArray(l) ? l : []; } catch { return []; } };
const keep = (l: Visit[]) => { while (l.length > 80 || (l.length > 1 && JSON.stringify(l).length > 1.5e6)) l.shift(); try { if (l.length) localStorage.setItem(WAITS, JSON.stringify(l)); else localStorage.removeItem(WAITS); } catch { /* full */ } };
let sends: Promise<void> | null = null;
function send(leaving = false): Promise<void> { return (sends ??= (async () => { for (const v of waiting()) { if (!(await ask({ do: 'visit', visit: v }, leaving))) break; keep(waiting().filter((x) => x.id !== v.id)); } })().finally(() => { sends = null; })); }
/** Whoever else has to do something when somebody left hangs in here (END: the email about him to our team, src/modules/after). "Don't save" and a child never come this far. */ export const gone = new Set<(v: Visit) => void>();
let better: ReturnType<typeof setTimeout> | undefined;
function over(v: Visit): void { gone.forEach((f) => { try { f(v); } catch (e) { console.warn('gone', e); } }); keep([...waiting().filter((x) => x.id !== v.id), v]); void send(v.end === 'closed'); /* a few seconds later the server has read it whole, and knows better what he meant */ clearTimeout(better); better = setTimeout(() => void ask({ do: 'learned' }), 20_000); }

/** For the one who stands here: by his business as soon as it's known, before that by everybody. */
let of = ''; const trade = () => { const s = useVisitor.getState(); return s.profile?.trade || s.notes.trade; };
function gives(): void { visitor.learned(learnedOf((of = trade()))); }
const there = () => { const m = useAlone.getState().mode; return m !== 'empty' && m !== 'plays'; };

export const Learn = {
  nothing(): void { nothing(); useKeeps.setState({ keeps: false }); }, now: (): Learned | null => useVisitor.getState().learned, line: (): string => learnedLine(useVisitor.getState().learned), table: has, wantsNothing: (w: string) => wantsNothing(w) /* asked when it's needed: these files import each other in a circle, and the page stood white with it */,
  /** For a test: that visit is over now. */ ends: () => ends('fresh'),
};
/** Runs as long as the page is there. */
export function start(): () => void {
  again(); watch.keeps = (on) => useKeeps.setState({ keeps: on }); gives(); void ask({ do: 'learned' }).then(() => send()); let was = there();
  const offs = [
    starts(there, over), backs(there), useAlone.subscribe(() => { const is = there(); if (was && !is) { ends('away'); leaves(); useKeeps.setState({ keeps: true }); } was = is; }),
    useVisitor.subscribe((s, o) => { if (trade() !== of || (!s.learned && o.learned && has())) gives(); if (o.step === 'demo' && s.held && !o.held) stopped(); }), useVisit.subscribe((s, o) => { if (s.scene !== o.scene) scene(s.scene); }), useVisitor.subscribe(() => { if (keeps() !== useKeeps.getState().keeps) useKeeps.setState({ keeps: keeps() }); }),
  ];
  const t = setInterval(() => { if (waiting().length) void send(); else if (!there()) void ask({ do: 'learned' }); }, 120_000), on = () => void send(); addEventListener('online', on);
  return () => { offs.forEach((f) => f()); clearInterval(t); clearTimeout(better); removeEventListener('online', on); };
}
if (typeof window !== 'undefined') Object.assign(window, { klLearn: Learn });
