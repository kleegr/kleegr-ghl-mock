/** Restore: what was deleted, when and by whom. One, some or all of them come back whole. The same page for customers and for deals. */
import { useState } from 'react';
import { ArchiveRestore, ArrowLeft } from 'lucide-react';
import type { ID } from '@/types';
import type { Gone } from '@/data/more/people';
import { useStore } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { phoneWords } from '@/components/talk/channels';
import { moneyCents } from '@/utils';
import { dayTime, Find, say, Table, type Col } from '../../office/kit';
import { bringBack, byWhom } from './trash';

export function Restore({ kind, onBack }: { kind: Gone['kind']; onBack: () => void }) {
  const s = useStore(), [q, setQ] = useState(''), [ticked, setTicked] = useState<ID[]>([]), all = s.gone.filter((g) => g.kind === kind), w = q.trim().toLowerCase(), rows = all.filter((g) => !w || `${g.name} ${g.contact?.email ?? ''} ${g.contact?.phone ?? ''}`.toLowerCase().includes(w)), on = ticked.filter((id) => rows.some((g) => g.id === id)), many = kind === 'contact' ? 'contacts' : 'opportunities';
  const back = (ids: ID[]) => { const n = bringBack(ids); setTicked([]); if (n) say(n === 1 ? `${all.find((g) => g.id === ids[0])?.name} is back` : `${n} ${many} are back`, kind === 'contact' ? 'With the whole talk.' : undefined); };
  const flip = (id: ID) => setTicked(ticked.includes(id) ? ticked.filter((x) => x !== id) : [...ticked, id]), stage = (g: Gone) => s.pipelines.flatMap((p) => p.stages).find((x) => x.id === g.deal?.stageId)?.name ?? '';
  const cols: Col<Gone>[] = [
    { head: 'Name', wide: true, cell: (g) => <span className="flex items-center gap-2.5"><input type="checkbox" className="tick" aria-label={`Choose ${g.name}`} checked={on.includes(g.id)} onClick={(e) => e.stopPropagation()} onChange={() => flip(g.id)} /><Avatar name={g.name} size="xs" /><span className="truncate font-medium text-ink">{g.name}</span></span> },
    ...(kind === 'contact' ? [{ head: 'Email', hide: 'md' as const, cell: (g: Gone) => g.contact?.email || '-' }, { head: 'Phone', cell: (g: Gone) => phoneWords(g.contact?.phone ?? '') || '-' }] : [{ head: 'Stage', cell: stage }, { head: 'Value', right: true, cell: (g: Gone) => moneyCents(g.deal?.monetaryValue ?? 0) }]),
    { head: 'Deleted on', cell: (g) => dayTime(g.at) }, { head: 'Deleted by', hide: 'md', cell: (g) => byWhom(s, g) }, { head: 'Restore', cell: (g) => <Button size="xs" variant="secondary" aria-label={`Restore ${g.name}`} onClick={(e) => { e.stopPropagation(); back([g.id]); }}>Restore</Button> },
  ];
  return (
    <div data-tour="crm.restore" className="h-full overflow-y-auto bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3"><button type="button" aria-label="Back" onClick={onBack} className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><ArrowLeft size={18} /></button><div className="mr-auto"><h1 className="text-lg font-semibold text-ink">Restore {many}</h1><p className="text-13 text-ink-gray">{all.length ? `${all.length} deleted. They come back the way they were.` : 'What gets deleted waits here.'}</p></div>
        {!!all.length && <><Find value={q} onChange={setQ} label={`Search deleted ${many}`} /><Button variant="secondary" onClick={() => setTicked(on.length === rows.length ? [] : rows.map((g) => g.id))}>{on.length === rows.length && on.length ? 'Choose none' : 'Choose all'}</Button><Button disabled={!on.length} onClick={() => back(on)}><ArchiveRestore size={16} />Restore{on.length ? ` ${on.length}` : ''}</Button></>}</div>
      <Table rows={rows} cols={cols} onRow={(g) => flip(g.id)} empty={all.length ? 'Nobody with these letters.' : `No deleted ${many}.`} />
    </div>
  );
}
