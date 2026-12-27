/**
 * The first sentence somebody says would find every pattern still cold: the page stood still for three quarters of a second on a fast machine, on a tablet about two seconds, right when he waits for a sign that he was heard. So everything that
 * reads a sentence reads three made-up ones first, in small steps, while nobody is there. Nothing of it is kept, shown or done. Once for each load of the page.
 */
import { wishes } from '@/visit/wishes';
import { counts } from '@/visit/counts';
import { cards } from './cards';
import { pageFor } from './soon';
import { learnsSize } from './size';
import { kindOf } from './kind';
import { one } from '@/one';
import { Server } from './server';
import { facts } from './plan';
import type { Talk } from './talk';

const SAID = ['We do windows, we make them and put them in, about thirty people', 'What bothers me is nobody knows where a job stands', 'When somebody misses a call text him right away', 'How many jobs are open this week?'];
let done = false;
export function warm(t: Talk, free: () => boolean): void {
  if (done) return; done = true; if (one) Server.ready(); /* the pass for the first question lies ready: it had cost him 2 seconds on a cold morning (Dec 27, 4:15 PM) */ const l = t.lead as { hisTrade?: (w: string) => unknown; looks?: (w: string) => unknown } | null;
  const read: ((w: string) => unknown)[] = [pageFor, (w) => l?.hisTrade?.(w), learnsSize, (w) => t.work.order(w), kindOf, counts, wishes, (w) => cards.hears(w), (w) => l?.looks?.(w), (w) => facts([{ who: 'he', text: w }])], steps = SAID.flatMap((w) => read.map((f) => () => { try { f(w); } catch { /* cold it stays */ } }));
  const next = () => { if (!steps.length) return; if (free()) steps.shift()!(); setTimeout(next, free() ? 90 : 900); }; setTimeout(next, 700);
}
