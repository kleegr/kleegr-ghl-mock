/** Take back and do again in the builder, for one automation at a time. Notices every change in the store, by hand or by voice. */
import { useSyncExternalStore } from 'react';
import { allSteps } from '@/data/rules';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { saveVersion, type Shot, shotOf, versionsOf } from './versions';

interface Tale { past: Shot[]; ahead: Shot[]; last: number }
const tales = new Map<ID, Tale>(), hearers = new Set<() => void>(); let own = false, count = 0;
const shot = shotOf;
const tale = (id: ID) => { let t = tales.get(id); if (!t) tales.set(id, (t = { past: [], ahead: [], last: 0 })); return t; };
/** Typing goes into one step back, a new box is one of its own. */
const shape = (s: Shot) => [...(s.triggers ?? []).map((t) => t.id), ...allSteps(s.steps).map((x) => x.id)].join();

useStore.subscribe((s, was) => {
  if (s.visitor !== was.visitor) { tales.clear(); count++; hearers.forEach((f) => f()); }
  if (s.workflows === was.workflows || own || s.demoRevision !== was.demoRevision) return;
  const turned: Parameters<typeof saveVersion>[] = [], before = new Map(was.workflows.map((x) => [x.id, x]));
  for (const w of s.workflows) {
    const old = before.get(w.id); if (!old || old === w) continue; const a = shot(old), b = shot(w);
    if (old.status !== w.status) turned.push([w.id, w.status === 'published' ? 'Published' : 'Switched to draft']);
    if ((Object.keys(b) as (keyof Shot)[]).every((k) => a[k] === b[k])) continue;
    if (old.steps?.length && +new Date(old.createdAt ?? 0) < Date.now() - 6e5 && !versionsOf(w.id).length) turned.push([w.id, 'The way it was', { shot: a, at: old.lastUpdatedAt }]);
    const t = tale(w.id), now = performance.now(), typing = shape(a) === shape(b) && now - t.last < 900 && t.past.length > 0 && !t.ahead.length; t.last = now; if (!typing) t.past = [...t.past.slice(-49), a]; t.ahead = [];
  }
  turned.forEach((x) => saveVersion(...x));
  count++; hearers.forEach((f) => f());
});
function step(id: ID, from: 'past' | 'ahead', to: 'past' | 'ahead') {
  const t = tale(id), w = useStore.getState().workflows.find((x) => x.id === id), s = t[from][t[from].length - 1]; if (!w || !s) return;
  t[from] = t[from].slice(0, -1); t[to] = [...t[to], shot(w)]; own = true; useStore.getState().updateWorkflow(id, s); own = false; t.last = 0; count++; hearers.forEach((f) => f());
}
export const takeBack = (id: ID) => step(id, 'past', 'ahead');
export const again = (id: ID) => step(id, 'ahead', 'past');
export function useTale(id: ID) { useSyncExternalStore((f) => { hearers.add(f); return () => hearers.delete(f); }, () => count, () => count); const t = tale(id); return { back: t.past.length, ahead: t.ahead.length }; }
/** How many changes there are to take back. */
export const backOf = (id: ID) => tale(id).past.length;
