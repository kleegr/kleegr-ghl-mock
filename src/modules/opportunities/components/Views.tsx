/** "Manage smart lists": his lists of deals in one place. Look for one, open it, rename it, say who sees it, copy it, delete it. */
import { useState } from 'react';
import { List, Users } from 'lucide-react';
import type { ID } from '@/types';
import { FIRST, type DealList } from '@/store/cards';
import { condWords, factsOf } from '@/store/cardRules';
import { useStore, type StoreState } from '@/store/useStore';
import { Avatar, Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { Drawer, Field, Find, INPUT, Pill, say, Table } from '../../office/kit';
import { countOf, pick, SORTS } from '../deals';

/** Who sees a list: "Only you", "Everybody", "You and Rivky". */
export const seenBy = (s: Pick<StoreState, 'users'>, l: DealList) => { if (l.id === FIRST || l.who === 'all') return 'Everybody'; const n = (l.who ?? []).map((id) => s.users.find((u) => u.id === id)?.name.split(' ')[0]).filter(Boolean); return n.length ? `You and ${n.length > 2 ? `${n.length} more` : n.join(', ')}` : 'Only you'; };

export function Views({ onOpen }: { onOpen: (id: ID, pipeline?: ID) => void }) {
  const s = useStore(), facts = factsOf(s), [q, setQ] = useState(''), [pipe, setPipe] = useState(''), [name, setName] = useState<{ id: ID; name: string } | null>(null), [share, setShare] = useState<ID | null>(null), team = s.users.filter((u) => !u.isCurrentUser && u.status !== 'disabled');
  const pool = s.opportunities.filter((o) => !pipe || o.pipelineId === pipe), rows = s.dealLists.filter((l) => l.name.toLowerCase().includes(q.trim().toLowerCase())), shared = s.dealLists.find((l) => l.id === share), who = shared?.who === 'all' ? team.map((u) => u.id) : shared?.who ?? [];
  const keep = () => { if (name?.name.trim()) { s.changeDealList(name.id, { name: name.name.trim() }); say('Renamed'); setName(null); } };
  return (
    <div data-tour="opportunities.views" className="h-full overflow-y-auto bg-surface p-5">
      <div className="mb-4 flex flex-wrap items-center gap-3"><div className="mr-auto"><h1 className="text-lg font-semibold text-ink">Manage smart lists</h1><p className="text-13 text-ink-gray">Every list keeps its filters and its order. It fills itself.</p></div>
        <select aria-label="Pipeline" value={pipe} onChange={(e) => setPipe(e.target.value)} className={cx(INPUT, '!w-auto')}><option value="">All pipelines</option>{s.pipelines.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}</select><Find value={q} onChange={setQ} label="Search views" /></div>
      <Table rows={rows} onRow={(l) => onOpen(l.id, pipe || undefined)} empty="No list with that name."
        cols={[{ head: 'Name', wide: true, cell: (l) => <span className="flex items-center gap-2.5 font-medium text-ink"><List size={16} className="text-ink-gray" />{l.name}{s.boardView[0].list === l.id && <Pill tone="blue">Open now</Pill>}</span> }, { head: 'Opportunities', right: true, cell: (l) => pick(pool, l.filters, l.sort, '', facts).length },
          { head: 'Filters', hide: 'md', cell: (l) => <span className="block max-w-[280px] truncate text-ink-muted" title={l.filters.conds.map((c) => condWords(c, facts)).join(', ')}>{countOf(l.filters) ? [...l.filters.status, ...l.filters.conds.map((c) => condWords(c, facts))].join(', ') : 'None'}</span> },
          { head: 'Order', hide: 'lg', cell: (l) => SORTS.find(([by]) => by === l.sort.by)?.[1] }, { head: 'Seen by', cell: (l) => <button type="button" disabled={l.id === FIRST} onClick={(e) => { e.stopPropagation(); setShare(l.id); }} className="flex items-center gap-1.5 text-ink-muted enabled:hover:text-brand"><Users size={15} />{seenBy(s, l)}</button> }]}
        menu={(l) => [{ label: 'Open', run: () => onOpen(l.id, pipe || undefined) }, { label: 'Rename', run: () => setName({ id: l.id, name: l.name }) }, { label: 'Copy', run: () => { s.addDealList(`${l.name} (copy)`, l.filters, l.sort); say('Copied'); } }, ...(l.id === FIRST ? [] : [{ label: 'Share', run: () => setShare(l.id) }, { label: 'Delete', bad: true, run: () => { s.removeDealList(l.id); say('The list is gone', 'The opportunities in it stay.'); } }])]} />
      {name && <Drawer open width={420} onClose={() => setName(null)} title="Rename the list" foot={<><Button variant="secondary" onClick={() => setName(null)}>Cancel</Button><Button disabled={!name.name.trim()} onClick={keep}>Save</Button></>}><Field label="Name"><input autoFocus className={INPUT} value={name.name} onChange={(e) => setName({ ...name, name: e.target.value })} onKeyDown={(e) => e.key === 'Enter' && keep()} /></Field></Drawer>}
      {shared && <Drawer open width={420} onClose={() => setShare(null)} title={`Share "${shared.name}"`} foot={<Button onClick={() => setShare(null)}>Done</Button>}><div className="space-y-1.5">
        {([['Only you', undefined], ['Everybody', 'all']] as const).map(([w, v]) => <button key={w} type="button" aria-pressed={v === 'all' ? shared.who === 'all' : !shared.who} onClick={() => s.changeDealList(shared.id, { who: v })} className={cx('flex h-11 w-full items-center rounded-lg border px-3 text-left text-sm font-medium text-ink', (v === 'all' ? shared.who === 'all' : !shared.who) ? 'border-brand bg-brand-soft/50' : 'border-line')}>{w}</button>)}
        <p className="pt-3 text-13 font-medium text-ink-gray">Or these</p>{team.map((u) => <label key={u.id} className="flex h-11 cursor-pointer items-center gap-2.5 text-sm text-ink"><input type="checkbox" className="tick" checked={who.includes(u.id)} onChange={() => { const n = who.includes(u.id) ? who.filter((x) => x !== u.id) : [...who, u.id]; s.changeDealList(shared.id, { who: n.length ? n : undefined }); }} /><Avatar name={u.name} size="xs" />{u.name}</label>)}</div></Drawer>}
    </div>
  );
}
