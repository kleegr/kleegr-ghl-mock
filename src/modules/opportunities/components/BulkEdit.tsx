/** "Bulk edit": pick a field, say what stands in it, and it holds for everybody who is ticked. */
import { useEffect, useState } from 'react';
import { AlignLeft, Calendar, Check, ChevronDown, ChevronsUpDown, CircleDollarSign, Plus, Search, Trash2, Type, UsersRound, type LucideIcon } from 'lucide-react';
import type { ID, Opportunity } from '@/types';
import { num } from '@/assistant/num';
import { at } from '@/data/hours';
import { closeOn } from '@/store/closes';
import { useStore } from '@/store/useStore';
import { logBulk } from '@/components/BulkLog';
import { Choose, Foot, Side, Unsaved } from '@/components/ui/Pop';
import { cx } from '@/utils';
import { STATUSES } from '../deals';

const LOST = ['Price', 'Went with somebody else', 'No answer', 'Not now', 'Not the right fit'];
type Edit = { id: string; value: string[] };
interface F { id: string; name: string; group: string; icon: LucideIcon; options?: [string, string][]; many?: boolean; kind?: 'money' | 'date' }

export function BulkEdit({ ids, pipelineId, onClose, onDone }: { ids: ID[]; pipelineId: ID; onClose: () => void; onDone: () => void }) {
  const s = useStore(), [l, setL] = useState<Edit[]>([]), [picking, setPicking] = useState(true), [q, setQ] = useState(''), [shut, setShut] = useState<string[]>([]), [ask, setAsk] = useState(false), get = (id: string) => l.find((x) => x.id === id)?.value[0] ?? '';
  const board = s.pipelines.find((p) => p.id === (get('pipeline') || pipelineId)) ?? s.pipelines[0], own = (s.made ?? []).filter((m) => m.kind === 'field' && m.place === 'on:deals'), A = 'Opportunity details';
  const fields: F[] = [
    { id: 'pipeline', name: 'Pipeline', group: A, icon: ChevronsUpDown, options: s.pipelines.map((p) => [p.id, p.name]) }, { id: 'stage', name: 'Stage', group: A, icon: ChevronsUpDown, options: [...board.stages].sort((a, b) => a.order - b.order).map((x) => [x.id, x.name]) }, { id: 'status', name: 'Status', group: A, icon: ChevronsUpDown, options: STATUSES.map((x) => [x.value, x.label]) },
    { id: 'value', name: 'Value', group: A, icon: CircleDollarSign, kind: 'money' }, { id: 'owner', name: 'Owner', group: A, icon: ChevronsUpDown, options: s.users.map((u) => [u.id, u.name]) }, { id: 'followers', name: 'Followers', group: A, icon: UsersRound, many: true, options: s.users.map((u) => [u.id, u.name]) },
    { id: 'source', name: 'Source', group: A, icon: Type }, { id: 'close', name: 'Expected close date', group: A, icon: Calendar, kind: 'date' }, { id: 'lost', name: 'Lost reason', group: A, icon: ChevronsUpDown, options: LOST.map((x) => [x, x]) },
    ...own.map((m): F => ({ id: m.id, name: m.name, group: 'Custom fields', icon: m.field?.options ? ChevronsUpDown : m.field?.type === 'date' ? Calendar : AlignLeft, kind: m.field?.type === 'date' ? 'date' : m.field?.type === 'money' ? 'money' : undefined, options: m.field?.type === 'yesno' ? [['yes', 'Yes'], ['no', 'No']] : m.field?.options?.map((x): [string, string] => [x, x]) })),
  ];
  // the stage comes along with the pipeline, the reason with "Lost"
  const has = (id: string) => l.some((x) => x.id === id), off = (id: string) => has(id) || (id === 'lost' && get('status') !== 'lost'), add = (id: string) => { setL([...l, ...(id === 'pipeline' && !has('stage') ? [{ id, value: [pipelineId] }, { id: 'stage', value: [] }] : [{ id, value: [] }])]); setPicking(false); setQ(''); };
  const put = (id: string, value: string[]) => setL((was) => was.map((x) => (x.id === id ? { id, value } : x.id === 'stage' && id === 'pipeline' ? { id: 'stage', value: [] } : x)).filter((x) => x.id !== 'lost' || id !== 'status' || value[0] === 'lost').concat(id === 'status' && value[0] === 'lost' && !was.some((x) => x.id === 'lost') ? [{ id: 'lost', value: [] }] : []));
  const full = l.length > 0 && l.every((x) => x.value.some((v) => v.trim()) || x.id === 'lost'), leave = () => (l.length ? setAsk(true) : onClose()), w = q.trim().toLowerCase(), groups = [...new Set(fields.map((f) => f.group))].map((g) => ({ g, l: fields.filter((f) => f.group === g && f.name.toLowerCase().includes(w)) })).filter((x) => x.l.length);
  useEffect(() => { if (!ask) return; const key = (e: KeyboardEvent) => { if (e.key === 'Escape') { e.stopPropagation(); setAsk(false); } }; window.addEventListener('keydown', key, true); return () => window.removeEventListener('keydown', key, true); }, [ask]);
  const save = () => {
    if (!full) return; const st = useStore.getState(), stage = get('stage'), status = get('status') as Opportunity['status'] | '';
    for (const id of ids) {
      const o = st.opportunities.find((x) => x.id === id); if (!o) continue; const v = get('value'), noon = get('close') ? new Date(at(+new Date(`${get('close')}T12:00`), 720)).toISOString() : '';
      const patch: Partial<Opportunity> = { ...(v ? { monetaryValue: num(v) ?? 0 } : {}), ...(get('owner') ? { ownerId: get('owner') } : {}), ...(has('followers') ? { followers: l.find((x) => x.id === 'followers')!.value } : {}), ...(get('source') ? { source: get('source').trim() } : {}), ...(noon ? closeOn(o, noon) : {}), ...(get('lost') ? { customFields: { ...o.customFields, 'Lost reason': get('lost') } } : {}) };
      if (Object.keys(patch).length) st.updateOpportunity(id, patch); if (stage && stage !== o.stageId) st.moveOpportunity(id, stage); if (status) st.updateOpportunity(id, { status });
      for (const m of own) if (get(m.id)) st.setOwnValue(m.id, id, m.field?.type === 'yesno' ? get(m.id) === 'yes' : m.field?.type === 'money' || m.field?.type === 'number' ? num(get(m.id)) ?? 0 : get(m.id));
    }
    logBulk('opportunities', 'Bulk edit', ids.length, l.map((x) => fields.find((f) => f.id === x.id)?.name).join(', ')); st.pushToast({ title: `${ids.length} ${ids.length === 1 ? 'opportunity' : 'opportunities'} updated`, variant: 'success' }); onDone();
  };
  const BOX = '[&>button]:!min-h-[40px] [&>button]:!border-line-strong [&>button]:!text-sm', IN = 'h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm text-ink outline-none placeholder:text-ink-gray focus:border-[#84adff] focus:ring-4 focus:ring-[#d1e0ff]';
  return <>
    <Side title="Bulk edit" pill={`${ids.length} selected`} line={picking ? 'Select a field to edit' : 'Applies to all selected opportunities'} width={400} tour="opportunities.bulkEdit" onClose={leave}
      footer={picking && !l.length ? undefined : <><button type="button" data-tour="opportunities.bulkField" onClick={() => setPicking(!picking)} className="flex h-8 items-center gap-1 rounded-md px-1 text-13 font-semibold text-brand-link hover:bg-brand-soft"><Plus size={15} />Add field</button><span className="flex-1" /><Foot onClick={leave}>Cancel</Foot><Foot main off={!full} tour="opportunities.bulkSave" onClick={save}>Save</Foot></>}>
      {picking ? <>
        <label className="flex h-9 items-center gap-2 rounded-lg border border-line-strong px-3 text-ink-gray focus-within:border-[#84adff]"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search fields" aria-label="Search fields" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
        {groups.map(({ g, l: some }) => { const on = !shut.includes(g) || !!w; return <div key={g} className="mt-2"><button type="button" aria-expanded={on} onClick={() => setShut(on ? [...shut, g] : shut.filter((x) => x !== g))} className="flex h-8 w-full items-center gap-2 text-left text-sm text-ink-strong"><ChevronDown size={14} className={cx('text-ink-gray transition-transform', !on && '-rotate-90')} />{g}<span className="ml-auto pr-1 text-13 text-ink-gray">{some.length}</span></button>
          {on && some.map((f) => { const dim = off(f.id); return <button key={f.id} type="button" data-id={f.id} disabled={dim} onClick={() => add(f.id)} className="flex h-[37px] w-full items-center gap-2 rounded-md pl-[18px] pr-1 text-left text-sm text-ink-strong hover:bg-[#f9fafb] disabled:text-ink-subtle"><f.icon size={14} className={dim ? 'text-ink-subtle' : 'text-ink-gray'} /><span className="flex-1 truncate">{f.name}</span>{has(f.id) && <Check size={14} />}</button>; })}</div>; })}
        {!groups.length && <p className="py-8 text-center text-sm text-ink-gray">No field has that name</p>}
      </> : <>
        <p className="flex items-center gap-2 text-13 font-medium text-ink-strong">Fields to update<span className="rounded-full bg-[#f2f4f7] px-1.5 text-11 leading-[18px] text-ink-muted">{l.length}</span></p>
        {l.map((x) => { const f = fields.find((y) => y.id === x.id); if (!f) return null; return (
          <div key={x.id} data-id={x.id} className="mt-3"><p className="mb-1.5 text-sm text-ink-strong">{f.name}{x.id !== 'lost' && <span className="text-bad"> *</span>}</p><div className="flex items-start gap-3"><span className="relative block min-w-0 flex-1">
            {f.options ? <Choose label={f.name} many={f.many} className={BOX} value={x.value} hint={`Select ${f.name}`} options={f.options.map(([value, label]) => ({ value, label }))} onPick={(v) => put(x.id, v)} />
              : <>{f.kind === 'money' && <span className="pointer-events-none absolute left-3 top-2.5 text-sm text-ink-gray">$</span>}<input type={f.kind === 'date' ? 'date' : 'text'} inputMode={f.kind === 'money' ? 'decimal' : undefined} aria-label={f.name} value={x.value[0] ?? ''} placeholder={`Enter ${f.name.toLowerCase()}`} onChange={(e) => put(x.id, [e.target.value])} className={cx(IN, f.kind === 'money' && '!pl-7')} /></>}
          </span><button type="button" aria-label={`Take ${f.name} out`} onClick={() => { const n = l.filter((y) => y.id !== x.id); setL(n); if (!n.length) setPicking(true); }} className="grid h-10 w-6 shrink-0 place-items-center text-ink-gray hover:text-bad"><Trash2 size={16} /></button></div></div>); })}
      </>}
    </Side>
    {ask && <Unsaved onKeep={() => setAsk(false)} onDrop={onClose} />}
  </>;
}
