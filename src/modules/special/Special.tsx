/** Lane 7. The one thing only his trade has: /special, first in his menu. What stands here comes out of his own lists. */
import { useEffect, useMemo, useRef } from 'react';
import { clashes, figures } from '@/data/industries';
import { rowsOf } from '@/data/industries/kit';
import { usePagePath } from '@/components/shell/useShell';
import { useIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { Asks } from '@/people/Yes';
import { follow } from './acts';
import { Figures, Warning } from './bits';
import { Made } from './Made';
import { Phases } from './Phases';
import { Shifts } from './Shifts';
import { begin } from './begin';
import { shownStyle, useShown } from './shown';

export function Special() {
  const x = useIndustry(), lists = useStore((s) => s.lists), contacts = useStore((s) => s.contacts), estimates = useStore((s) => s.estimates), invoices = useStore((s) => s.invoices);
  const box = useRef<HTMLDivElement>(null), lit = useShown((s) => s.ids); useEffect(follow, []); usePagePath(x?.special.name ?? 'Your business');
  const data = useMemo(() => { const s = useStore.getState(); return { bad: clashes(x, s), numbers: figures(x, s) }; }, [x, lists, contacts, estimates, invoices]);
  if (!x) return <div className="p-8 text-sm text-ink-gray">Say what your business does, and what only you have stands here.</div>;
  const v = x.special, below = v.below?.(rowsOf(useStore.getState()));
  return (
    <div key={x.key} ref={box} data-tour="special" onClickCapture={(e) => { useShown.getState().rest(); const b = (e.target as HTMLElement).closest?.('button'), at = b?.closest<HTMLElement>('[data-talk]')?.dataset.talk, box = at && !b?.closest('aside') ? b?.closest<HTMLElement>('[data-part]')?.dataset.part : undefined; if (b && b.dataset.press !== 'Take' && (at || b.dataset.press)) begin(at, false, box); }} className="h-full overflow-y-auto">
      {lit.length > 0 && <style>{shownStyle(lit)}</style>}
      <h1 className="sr-only">{v.name}</h1>
      <div className="mx-auto max-w-[1500px] space-y-5 p-5">
        <Figures list={data.numbers} />
        {data.bad.map((c) => <Warning key={c.facts} clash={c} />)}
        <Asks />
        {v.view === 'shifts' ? <Shifts uses={v.uses} clashes={data.bad} below={below} /> : v.view === 'phases' ? <Phases uses={v.uses} clashes={data.bad} below={below} /> : v.page ? <Made key={x.key} special={v} clashes={data.bad} /> : null}
      </div>
    </div>
  );
}
