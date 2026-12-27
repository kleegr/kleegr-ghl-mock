/** Take back and do again in the builder, for one automation at a time. Notices every change in the store, by hand or by voice. */
import { useSyncExternalStore } from 'react';
import { allSteps } from '@/data/rules';
import { useStore } from '@/store/useStore';
import type { ID, Workflow } from '@/types';

type Shot = Pick<Workflow, 'name' | 'triggers' | 'steps' | 'stopOnReply' | 'hours'>;
interface Tale { past: Shot[]; ahead: Shot[]; last: number }
const tales = new Map<ID, Tale>(), hearers = new Set<() => void>(); let own = false, count = 0;
const shot = (w: Workflow): Shot => ({ name: w.name, triggers: w.triggers, steps: w.steps, stopOnReply: w.stopOnReply, hours: w.hours });
const tale = (id: ID) => { let t = tales.get(id); if (!t) tales.set(id, (t = { past: [], ahead: [], last: 0 })); return t; };
/** Typing goes into one step back, a new box is one of its own. */
const shape = (s: Shot) => [...(s.triggers ?? []).map((t) => t.id), ...allSteps(s.steps).map((x) => x.id)].join();

useStore.subscribe((s, was) => {
  if (s.visitor !== was.visitor) { tales.clear(); count++; hearers.forEach((f) => f()); }
  if (s.workflows === was.workflows || own || s.demoRevision !== was.demoRevision) return;
  for (const w of s.workflows) {
    const old = was.workflows.find((x) => x.id === w.id); if (!old || old === w) continue; const a = shot(old), b = shot(w);
    if (a.name === b.name && a.triggers === b.triggers && a.steps === b.steps && a.stopOnReply === b.stopOnReply && a.hours === b.hours) continue;
    const t = tale(w.id), now = performance.now(), typing = shape(a) === shape(b) && now - t.last < 900 && t.past.length > 0 && !t.ahead.length; t.last = now; if (!typing) t.past = [...t.past.slice(-49), a]; t.ahead = [];
  }
  count++; hearers.forEach((f) => f());
});
function step(id: ID, from: 'past' | 'ahead', to: 'past' | 'ahead') {
  const t = tale(id), w = useStore.getState().workflows.find((x) => x.id === id), s = t[from][t[from].length - 1]; if (!w || !s) return;
  t[from] = t[from].slice(0, -1); t[to] = [...t[to], shot(w)]; own = true; useStore.getState().updateWorkflow(id, s); own = false; t.last = 0; count++; hearers.forEach((f) => f());
}
export const takeBack = (id: ID) => step(id, 'past', 'ahead');
export const again = (id: ID) => step(id, 'ahead', 'past');
export function useTale(id: ID) { useSyncExternalStore((f) => { hearers.add(f); return () => hearers.delete(f); }, () => count, () => count); const t = tale(id); return { back: t.past.length, ahead: t.ahead.length }; }
