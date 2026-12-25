/** Boxes that were picked up with "Copy action" or "Move action": they go where a plus is pressed. */
import { allSteps, mapSteps } from '@/data/rules';
import type { Where } from '@/store/automations';
import { newId } from '@/store/base';
import type { ID, Step } from '@/types';

export interface Held { what: 'copy' | 'move'; ids: ID[]; title: string }
const fresh = (l: Step[]): Step[] => l.map((x) => ({ ...x, id: newId('st'), ...(x.yes ? { yes: fresh(x.yes) } : {}), ...(x.no ? { no: fresh(x.no) } : {}) }));
/** The plus lies inside of what's being moved, or right behind it: nothing would change. */
export const nowhere = (steps: Step[], h: Held, at: Where): boolean => { if (h.what === 'copy') return false; const own = new Set(allSteps(allSteps(steps).filter((x) => h.ids.includes(x.id))).map((x) => x.id)); return own.has(at.after ?? '') || own.has(at.inside ?? ''); };
/** All the steps with these put in there. */
export function putThere(steps: Step[], h: Held, at: Where): Step[] {
  if (nowhere(steps, h, at)) return steps;
  const taken = h.ids.map((id) => allSteps(steps).find((x) => x.id === id)).filter((x): x is Step => !!x), add = h.what === 'copy' ? fresh(taken) : taken, l = h.what === 'copy' ? steps : mapSteps(steps, (x) => (h.ids.includes(x.id) ? null : x)), b = at.branch ?? 'yes';
  if (at.inside) return mapSteps(l, (x) => (x.id === at.inside ? { ...x, [b]: at.first ? [...add, ...(x[b] ?? [])] : [...(x[b] ?? []), ...add] } : x));
  if (at.first) return [...add, ...l];
  if (at.after && allSteps(l).some((x) => x.id === at.after)) return mapSteps(l, (x) => (x.id === at.after ? [x, ...add] : x));
  return [...l, ...add];
}
