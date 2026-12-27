/**
 * ACT 3, BUILT FOR THEM (Chaim, Dec 27, 12:59 AM: "Once the agent understands the person's business and what they need, it should start demonstrating how Kleegr could work specifically for them... I want the
 * person to actually see these things being built on the screen"; 1:22 AM: "Can't be too overwhelmed... how smart he is"). First what it understood and what comes out of it (Plan.tsx), then one part
 * after the other on its real page, at full size, while the guide explains it (assistant/along.ts, up.ts). At the end all of it once more. scripts/check-build.mjs plays it in all trades.
 */
import { along, talkOf, talkOfEnd, talkOfPlan } from '@/assistant/along';
import { planFor, type Part } from '@/assistant/plan';
import type { Act, Ctx, Stop } from '@/director/types';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { Own, usePlanView } from './Plan';
import { bare, veiled } from './raise';
import { upOf, type Up } from './up';

interface Keep { parts?: Part[]; /** So many pieces of a part stand there already. */ there?: Record<string, number> }
/** The menu was folded before it began. */
let folded = false;
const keep = (c: Ctx) => c.keep as Keep, up = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);
/** The parts that can build themselves on their page. */
const partsOf = (c: Ctx): Part[] => (keep(c).parts ??= planFor(c.knows).filter((p) => upOf(p)));

/** One part on its page. */
function stopOf(p: Part, n: number): Stop {
  let how: Up | undefined;
  return {
    id: p.id, name: p.kind === 'automation' ? `"${p.name}"` : `Your ${p.name.charAt(0).toLowerCase()}${p.name.slice(1)}`, light: p.kind === 'calendar' ? 'calendar' : p.kind === 'bill' ? 'coin' : 'gear',
    page: (c) => { how = upOf(p)!; c.signal.addEventListener('abort', bare, { once: true }); return how.opens(c); },
    do: async (c) => {
      const h = how ?? upOf(p)!, k = (keep(c).there ??= {}), there = c.again ? k[p.id] ?? 0 : 0; let last: Promise<void> | undefined;
      try {
        const first = h.begins(c); first.catch(() => undefined); for (let i = 0; i < there; i++) await h.brings(c, i);
        const close = () => { last ??= h.ends(c); last.catch(() => undefined); };
        await along(c, talkOf(p, n), async (i) => { k[p.id] = i + 1; await h.brings(c, i); if (i === p.words.length - 1) close(); }, there); close(); await last; await first;
      } finally { bare(); }
    },
  };
}
export const act: Act = {
  id: 'build', title: 'Built for them', Own,
  begins: (c) => { const parts = partsOf(c); folded = useStore.getState().sidebarCollapsed; usePlanView.setState({ parts, shown: 0, name: c.knows.name || up(c.knows.does ?? '') || nowIndustry()?.label || '', said: [...new Set((c.knows.hurts ?? '').split(' / ').map((w) => up(w.trim())).filter(Boolean))].slice(0, 2) }); },
  ends: () => { bare(); usePlanView.setState({ parts: [], shown: 0 }); if (!folded && useStore.getState().sidebarCollapsed) useStore.getState().toggleSidebar(); },
  stops: (c): Stop[] => { const parts = partsOf(c); return [
    { id: 'plan', name: 'The plan', view: 'own', light: 'gear', do: async (x) => { const show = (i: number) => usePlanView.setState({ shown: i + 1 }); if (!x.again) usePlanView.setState({ shown: 0 }); try { await along(x, talkOfPlan(parts, x.knows), show, x.again ? usePlanView.getState().shown : 0); } finally { show(parts.length - 1); } } },
    ...parts.map((p, i) => stopOf(p, i)),
    { id: 'whole', name: 'All of it', view: 'own', do: async (x) => { usePlanView.setState({ shown: parts.length }); await along(x, talkOfEnd(parts, x.knows), () => undefined); } },
  ]; },
};
if (typeof window !== 'undefined') Object.assign(window, { klBuild: { bare, veiled } });
export { act as built };
