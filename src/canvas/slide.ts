/** The whole board on the canvas slides sideways (AllSteps in draw.tsx). Alone in a file, so that the commands don't bring the board along. */
import type { ID } from '@/types';

const BOARD = '.cv-all-steps [data-tour="opportunities.board"]';
export const STEP = '[data-tour="opportunities.stageColumn"]';
/** Two steps come into sight beside the one the cards go to. Comes back when they stand there. */
export async function slide(ids: ID[]): Promise<void> {
  if (typeof document === 'undefined' || !document.querySelectorAll) return; const b = [...document.querySelectorAll<HTMLElement>(BOARD)].pop(), l = b ? [...b.querySelectorAll<HTMLElement>(STEP)] : [], i = l.findIndex((e) => ids.includes(e.dataset.id ?? '')); if (!b || i < 0) return;
  // the one that holds on to the edge says nothing about where it belongs: counted by the width of a step
  const wide = l[0].offsetWidth + 8, last = Math.max(0, b.scrollWidth - b.clientWidth), goal = Math.min(last, i * wide); if (Math.abs(b.scrollLeft - goal) < 4) return; b.scrollTo({ left: goal, behavior: 'smooth' });
  for (let t = 0, was = -1; t < 900; t += 50) { await new Promise((r) => setTimeout(r, 50)); if (Math.abs(b.scrollLeft - goal) < 2) return; if (t > 200 && was === b.scrollLeft) break; was = b.scrollLeft; } b.scrollLeft = goal;
}
