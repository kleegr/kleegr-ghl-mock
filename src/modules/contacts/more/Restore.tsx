/** Restore: who or what was deleted, with the day and by whom. The ticked ones or a single one come back whole. The same page for contacts and for opportunities. */
import { useState } from 'react';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import type { Gone } from '@/data/more/people';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { moneyCents } from '@/utils';
import { bringBack, byWhom } from './trash';

const PAGE = 20, two = (n: number) => String(n).padStart(2, '0');
const when = (iso: string) => { const d = new Date(iso), h = d.getHours(); return `${two(d.getDate())} ${d.toLocaleDateString('en-US', { month: 'short' })} ${d.getFullYear()} / ${two(h % 12 || 12)}:${two(d.getMinutes())} ${h < 12 ? 'AM' : 'PM'}`; };
export function Restore({ kind, onBack }: { kind: Gone['kind']; onBack: () => void }) {
  const s = useStore(), all = s.gone.filter((g) => g.kind === kind), [ticked, setTicked] = useState<ID[]>([]), [page, setPage] = useState(0), some = ticked.filter((id) => all.some((g) => g.id === id)), list = all.slice(page * PAGE, page * PAGE + PAGE), more = all.length > (page + 1) * PAGE, person = kind === 'contact', one = person ? 'Contact' : 'Opportunity', many = person ? 'contacts' : 'opportunities';
  const back = (ids: ID[]) => { const n = bringBack(ids); setTicked([]); setPage(0); if (n) s.pushToast({ title: n === 1 ? `${one} restored` : `${n} ${many} restored`, variant: 'success' }); }, stage = (g: Gone) => s.pipelines.flatMap((p) => p.stages).find((x) => x.id === g.deal?.stageId)?.name ?? '';
  const step = 'h-7 rounded border border-line-strong bg-surface px-3 text-13 font-medium text-ink-strong disabled:border-line disabled:text-ink-subtle';
  return (
    <div data-tour="crm.restore" className="h-full overflow-y-auto bg-surface p-4 sm:p-5">
      <div className="flex items-start gap-2"><button type="button" onClick={onBack} aria-label={`Back to all ${many}`} className="-ml-1 grid h-8 w-8 shrink-0 place-items-center rounded text-ink-strong hover:bg-[#f2f4f7]"><ArrowLeft size={18} /></button><div><h1 className="text-xl font-bold leading-7 text-ink">Restore {many}</h1><p className="text-xs text-[#607179]">Restore {many} that have been deleted</p></div></div>
      <div className="mt-4 rounded-lg border border-line p-4">
        <div className="mb-3 flex justify-end"><button type="button" data-tour="crm.restoreMany" disabled={!some.length} onClick={() => back(some)} className="flex h-7 items-center gap-1.5 rounded bg-brand px-2.5 text-13 font-semibold text-white hover:bg-brand-link disabled:bg-brand-off"><RefreshCw size={13} />Restore</button></div>
        <div className="overflow-x-auto rounded border border-line-strong"><table className="w-full min-w-[680px] text-left text-sm text-ink">
          <thead><tr className="bg-surface-sunken [&>th]:h-9 [&>th]:border-b [&>th]:border-r [&>th]:border-line-strong [&>th]:px-3 [&>th]:font-semibold last:[&>th]:border-r-0"><th className="w-10"><input type="checkbox" className="tick block" aria-label="Choose all" checked={list.length > 0 && list.every((g) => some.includes(g.id))} onChange={(e) => setTicked(e.target.checked ? list.map((g) => g.id) : [])} /></th>{['Name', ...(person ? ['Email', 'Phone'] : ['Stage', 'Value']), 'Deleted on', 'Deleted by', 'Actions'].map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{list.map((g) => (
            <tr key={g.id} data-id={g.id} className="hover:bg-surface-sunken [&>td]:h-9 [&>td]:border-r [&>td]:border-t [&>td]:border-line-strong [&>td]:px-3 last:[&>td]:border-r-0">
              <td><input type="checkbox" className="tick block" aria-label={`Choose ${g.name}`} checked={some.includes(g.id)} onChange={() => setTicked(some.includes(g.id) ? some.filter((x) => x !== g.id) : [...some, g.id])} /></td>
              <td><span className="flex items-center gap-2 font-medium">{person && <Avatar name={g.name} size="xs" />}<span className="max-w-[240px] truncate">{g.name}</span></span></td>
              {person ? <><td className="max-w-[220px] truncate font-medium text-ink-muted">{g.contact?.email}</td><td className="whitespace-nowrap font-medium text-ink-muted">{g.contact?.phone ? `+1${g.contact.phone.replace(/\D/g, '').slice(-10)}` : ''}</td></> : <><td className="text-ink-muted">{stage(g)}</td><td className="whitespace-nowrap text-ink-muted">{moneyCents(g.deal?.monetaryValue ?? 0)}</td></>}
              <td className="whitespace-nowrap text-ink-muted">{when(g.at)}</td><td className="whitespace-nowrap text-ink-muted">{byWhom(s, g)}</td>
              <td className="w-20"><button type="button" onClick={() => back([g.id])} aria-label={`Restore ${g.name}`} title="Restore" className="mx-auto grid h-7 w-7 place-items-center rounded text-ink-strong hover:bg-brand-soft hover:text-brand"><RefreshCw size={14} /></button></td>
            </tr>))}</tbody></table>
          {!list.length && <p className="py-14 text-center text-sm text-ink-gray">Nothing was deleted. {person ? 'Whoever is deleted stands' : 'Deleted opportunities stand'} here and can be brought back.</p>}</div>
        <div className="mt-3 flex justify-end gap-2"><button type="button" className={step} disabled={!page} onClick={() => setPage(page - 1)}>Previous</button><button type="button" className={step} disabled={!more} onClick={() => setPage(page + 1)}>Next</button></div>
      </div>
    </div>);
}
