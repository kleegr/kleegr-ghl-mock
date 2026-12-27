/** Lane 7. The five numbers an owner of this trade asks for in the morning, on top of the first screen. */
import { useMemo } from 'react';
import { clashes, figures } from '@/data/industries';
import { useIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { Figures, Warning } from './bits';

export function TradeNumbers() {
  const x = useIndustry(), lists = useStore((s) => s.lists), contacts = useStore((s) => s.contacts), estimates = useStore((s) => s.estimates), invoices = useStore((s) => s.invoices), now = useMemo(() => { const s = useStore.getState(); return { list: figures(x, s), bad: clashes(x, s) }; }, [x, lists, contacts, estimates, invoices]); // eslint-disable-line react-hooks/exhaustive-deps
  return x ? <div className="space-y-3">{<Figures list={now.list} />}{now.bad.map((c) => <Warning key={c.facts} clash={c} />)}</div> : null;
}
