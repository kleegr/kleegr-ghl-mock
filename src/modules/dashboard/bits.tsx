import { Search } from 'lucide-react';
import { money } from '@/utils';

/** The real "nothing here": a round blue sign and two quiet words. */
export function Nothing({ words = 'No data found' }: { words?: string }) {
  return (
    <div className="grid min-h-[200px] flex-1 place-items-center p-6 text-center">
      <div><span className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-[#e0eaff] text-[#444ce7]"><Search size={20} /></span><p className="mt-3 text-sm font-medium text-ink-gray">{words}</p></div>
    </div>
  );
}

export function Tip({ active, payload, label, dollars }: { active?: boolean; payload?: { value: number; name?: string }[]; label?: string; dollars?: boolean }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-lg border border-line bg-surface px-3 py-2 text-xs text-ink-strong shadow-pop">
      {label && <p className="mb-0.5 font-semibold text-ink">{label}</p>}
      {payload.map((p, i) => <p key={i}>{dollars ? money(p.value) : p.value.toLocaleString('en-US')} {p.name}</p>)}
    </div>
  );
}
