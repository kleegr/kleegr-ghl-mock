/** Lane 7. The one thing only his trade has: /special, first in his menu. What stands here comes out of his own lists. */
import { useEffect, useMemo } from 'react';
import { clashes, figures } from '@/data/industries';
import { useIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { follow } from './acts';
import { Figures, Warning } from './bits';
import { Made } from './Made';
import { Phases } from './Phases';
import { Shifts } from './Shifts';

export function Special() {
  const x = useIndustry(), lists = useStore((s) => s.lists), contacts = useStore((s) => s.contacts);
  useEffect(follow, []);
  const data = useMemo(() => { const s = useStore.getState(); return { bad: clashes(x, s), numbers: figures(x, s) }; }, [x, lists, contacts]);
  if (!x) return <div className="p-8 text-sm text-ink-gray">Say what your business does, and what only you have stands here.</div>;
  const v = x.special;
  return (
    <div data-tour="special" className="h-full overflow-y-auto">
      <h1 className="sr-only">{v.name}</h1>
      <div className="mx-auto max-w-[1500px] space-y-5 p-5">
        <Figures list={data.numbers} />
        {data.bad.map((c) => <Warning key={c.facts} clash={c} />)}
        {v.view === 'shifts' ? <Shifts uses={v.uses} clashes={data.bad} /> : v.view === 'phases' ? <Phases uses={v.uses} clashes={data.bad} /> : v.page ? <Made special={v} clashes={data.bad} /> : null}
      </div>
    </div>
  );
}
