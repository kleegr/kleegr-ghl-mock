/** The list of pipelines, and the window that makes or changes one. */
import { useState } from 'react';
import { ArrowDown, ArrowUp, CalendarDays, Copy, EllipsisVertical, GripVertical, Hash, Pencil, Plus, Search, Trash2, Type } from 'lucide-react';
import type { ID, Pipeline } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { clock, dayYear } from '@/components/talk/channels';
import { cx } from '@/utils';
import { STEP_COLORS } from '../paint';
import { BIG, Box, Window } from './Window';

export function Pipelines({ onOpen }: { onOpen: (id: ID) => void }) {
  const s = useStore();
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<Pipeline | 'new' | null>(null);
  const [menu, setMenu] = useState<ID | null>(null);
  const [gone, setGone] = useState<Pipeline | null>(null), [held, setHeld] = useState<ID | null>(null);
  /** Pulled over another one: it stands there from now on, here and in the list on the board. */
  const over = (id: ID) => { if (!held || held === id) return; useStore.setState((x) => { const l = x.pipelines.filter((p) => p.id !== held), at = x.pipelines.findIndex((p) => p.id === id); l.splice(at, 0, x.pipelines.find((p) => p.id === held)!); return { pipelines: l }; }); };
  const step = (id: ID, by: number) => useStore.setState((x) => { const l = [...x.pipelines], i = l.findIndex((p) => p.id === id); if (i < 0 || i + by < 0 || i + by >= l.length) return {}; const [p] = l.splice(i, 1); l.splice(i + by, 0, p); return { pipelines: l }; });
  const last = (p: Pipeline) => s.opportunities.filter((o) => o.pipelineId === p.id).map((o) => o.updatedAt).sort().pop() ?? new Date().toISOString();
  const rows = s.pipelines.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));
  const row = 'flex h-9 w-full items-center gap-2 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken disabled:text-ink-subtle';
  return (
    <div className="h-full overflow-y-auto bg-surface-panel p-4">
      <div className="flex flex-wrap items-start justify-between gap-3 py-1.5">
        <div><h1 className="text-lg font-semibold text-ink">Pipelines</h1><p className="mt-1 text-13 text-ink-gray">Use pipelines to track opportunities and sales progress across stages.</p></div>
        <Button data-tour="opportunities.createPipelineBtn" onClick={() => setEdit('new')}><Plus size={16} />Create pipeline</Button>
      </div>
      <div className="mt-2 bg-surface">
        <div className="flex justify-end py-1"><label className="flex h-8 w-[198px] items-center gap-1.5 rounded border border-line-strong px-2 text-ink-gray"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search pipelines" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label></div>
        <div className="border border-line">
          <table className="w-full table-fixed text-sm text-ink-strong">
            <colgroup><col className="w-10 sm:w-[68px]" /><col className="w-16 sm:w-[88px]" /><col /><col className="w-28 sm:w-[206px]" /><col className="hidden w-[350px] lg:table-column" /><col className="w-20 sm:w-[110px]" /></colgroup>
            <thead><tr className="bg-surface-sunken text-left [&>th]:h-9 [&>th]:border-b [&>th]:border-r [&>th]:border-line [&>th]:px-3 [&>th]:font-semibold"><th /><th className="!text-center">#</th><th><span className="flex items-center gap-1.5"><Type size={15} className="text-ink-gray" />Pipeline name</span></th><th><span className="flex items-center gap-1.5"><Hash size={15} className="text-ink-gray" />Total stages</span></th><th className="hidden lg:table-cell"><span className="flex items-center gap-1.5"><CalendarDays size={15} className="text-ink-gray" />Updated on</span></th><th>Actions</th></tr></thead>
            <tbody>{rows.map((p, i) => (
              <tr key={p.id} data-id={p.id} onPointerEnter={() => over(p.id)} className={cx('h-10 hover:bg-surface-sunken [&>td]:px-3', held === p.id && 'bg-brand-soft')}>
                <td className="!px-1"><span aria-label={`Move ${p.name}`} title="Pull to move" onPointerDown={(e) => { (e.target as Element).releasePointerCapture?.(e.pointerId); setHeld(p.id); window.addEventListener('pointerup', () => setHeld(null), { once: true }); }} className="mx-auto grid h-9 w-8 cursor-grab touch-none place-items-center text-ink-gray"><GripVertical size={15} /></span></td><td className="text-center text-13 text-ink-gray">{i + 1}</td>
                <td className="truncate font-medium"><button onClick={() => onOpen(p.id)} className="hover:text-brand">{p.name}</button></td><td className="text-right text-13 text-ink-gray">{p.stages.length}</td><td className="hidden text-13 lg:table-cell">{dayYear(last(p))} / <span className="text-ink-gray">{clock(last(p))}</span></td>
                <td className="relative"><button onClick={() => setMenu(menu === p.id ? null : p.id)} aria-label={`More for ${p.name}`} className="mx-auto grid h-8 w-8 place-items-center rounded hover:bg-surface-behind"><EllipsisVertical size={15} /></button>
                  {menu === p.id && <span className="animate-pop absolute right-3 top-full z-30 w-44 rounded-lg border border-line bg-surface py-1 shadow-pop" onClick={() => setMenu(null)}><button className={row} onClick={() => setEdit(p)}><Pencil size={15} />Edit</button><button className={row} onClick={() => s.addPipeline(`${p.name} (copy)`, p.stages.map((x) => x.name))}><Copy size={15} />Copy</button><button className={row} disabled={s.pipelines[0].id === p.id} onClick={() => step(p.id, -1)}><ArrowUp size={15} />Move up</button><button className={row} disabled={s.pipelines[s.pipelines.length - 1].id === p.id} onClick={() => step(p.id, 1)}><ArrowDown size={15} />Move down</button><button className={row} disabled={s.pipelines.length < 2} onClick={() => setGone(p)}><Trash2 size={15} />Delete</button></span>}
                </td>
              </tr>))}</tbody>
          </table>
          {rows.length === 0 && <p className="py-12 text-center text-sm text-ink-gray">No pipeline has that name.</p>}
        </div>
        <p className="flex flex-wrap items-center justify-end gap-3 py-2 text-xs font-medium text-ink-strong">1 - {rows.length} of {rows.length}<span className="grid h-6 min-w-6 place-items-center rounded border border-brand text-brand">1</span>Page 1 of 1</p>
      </div>
      {menu && <button aria-label="Close" tabIndex={-1} className="fixed inset-0 z-20 cursor-default" onClick={() => setMenu(null)} />}
      {edit && <PipelineWindow pipeline={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />}
      {gone && <Window title={`Delete "${gone.name}"?`} width="max-w-[440px]" onClose={() => setGone(null)} footer={<span className="ml-auto flex gap-2"><Button variant="secondary" onClick={() => setGone(null)}>Cancel</Button><Button variant="danger" onClick={() => { s.removePipeline(gone.id); s.pushToast({ title: `${gone.name} deleted`, variant: 'success' }); setGone(null); }}>Delete</Button></span>}><p className="p-4 text-sm text-ink-strong">Its {s.opportunities.filter((o) => o.pipelineId === gone.id).length} opportunities go with it.</p></Window>}
    </div>
  );
}

export function PipelineWindow({ pipeline, onClose, onMade }: { pipeline?: Pipeline; onClose: () => void; onMade?: (id: ID) => void }) {
  const s = useStore();
  const [name, setName] = useState(pipeline?.name ?? '');
  const [stages, setStages] = useState<{ id: ID; name: string; color?: string }[]>(() => pipeline ? [...pipeline.stages].sort((a, b) => a.order - b.order) : ['New lead', 'Contacted', 'Price sent', 'Won', 'Lost'].map((x, i) => ({ id: `n${i}`, name: x })));
  const [paint, setPaint] = useState<Pipeline['paint']>(pipeline?.paint), [picking, setPicking] = useState<ID | null>(null);
  const ready = !!name.trim() && stages.some((x) => x.name.trim());
  const move = (i: number, by: number) => setStages((l) => { const n = [...l]; const [x] = n.splice(i, 1); n.splice(i + by, 0, x); return n; });
  const save = () => {
    const list = stages.filter((x) => x.name.trim()).map((x) => ({ ...x, name: x.name.trim() }));
    if (pipeline) s.updatePipeline(pipeline.id, { name: name.trim(), paint, stages: list.map((x, order) => ({ ...x, order })) });
    else { const p = s.addPipeline(name.trim(), list.map((x) => x.name)); if (paint) s.updatePipeline(p.id, { paint, stages: p.stages.map((x, i) => ({ ...x, color: list[i].color })) }); onMade?.(p.id); }
    s.pushToast({ title: pipeline ? 'Pipeline saved' : `${name.trim()} is ready`, variant: 'success' });
    onClose();
  };
  const tool = 'grid h-9 w-8 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-ink disabled:opacity-30';
  return (
    <Window title={pipeline ? `Edit "${pipeline.name}"` : 'Create pipeline'} width="max-w-[720px]" tour="opportunities.createPipeline" onClose={onClose} footer={<span className="ml-auto flex gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!ready} onClick={save}>{pipeline ? 'Save' : 'Create'}</Button></span>}>
      <div className="min-h-0 overflow-y-auto p-4">
        <Box label="Pipeline name" need><input autoFocus className={BIG} value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter pipeline name" /></Box>
        <p className="mb-2 mt-5 text-sm font-medium text-ink">Stage colors</p>
        <div role="radiogroup" aria-label="Stage colors" className="grid grid-cols-3 gap-2">{([[undefined, 'Default (no color)'], ['dot', 'Colored dot'], ['tint', 'Background tint']] as const).map(([k, w]) => <button key={w} type="button" role="radio" aria-checked={paint === k} onClick={() => setPaint(k)} className={cx('flex h-11 items-center justify-center gap-2 rounded-lg border px-2 text-13 font-medium', paint === k ? 'border-brand bg-[#eff4ff] text-brand-link' : 'border-line text-ink-strong hover:bg-surface-sunken')}>{k === 'dot' && <i className="h-2.5 w-2.5 rounded-full bg-[#155eef]" />}{k === 'tint' && <i className="h-4 w-6 rounded bg-[#d1e0ff]" />}{w}</button>)}</div>
        <p className="mb-2 mt-5 text-sm font-medium text-ink">Stages ({stages.length})</p>
        <div className="rounded-lg border border-line">
          {stages.map((x, i) => (
            <div key={x.id} className="flex flex-wrap items-center gap-1 border-b border-line px-3 py-2">
              {paint && <button type="button" aria-label={`Color of ${x.name}`} aria-expanded={picking === x.id} onClick={() => setPicking(picking === x.id ? null : x.id)} className="grid h-9 w-8 place-items-center rounded hover:bg-surface-sunken"><i className="h-4 w-4 rounded-full" style={{ background: x.color ?? STEP_COLORS[i % STEP_COLORS.length][0] }} /></button>}
              <span className="w-6 text-13 text-ink-gray">{i + 1}</span>
              <input aria-label={`Stage ${i + 1}`} value={x.name} onChange={(e) => setStages(stages.map((y) => (y.id === x.id ? { ...y, name: e.target.value } : y)))} placeholder="Stage name" className="field !h-9 flex-1" />
              <button className={tool} disabled={i === 0} aria-label={`${x.name} up`} onClick={() => move(i, -1)}><ArrowUp size={15} /></button><button className={tool} disabled={i === stages.length - 1} aria-label={`${x.name} down`} onClick={() => move(i, 1)}><ArrowDown size={15} /></button><button className={tool} disabled={stages.length === 1} aria-label={`Delete ${x.name}`} onClick={() => setStages(stages.filter((y) => y.id !== x.id))}><Trash2 size={15} /></button>
              {paint && picking === x.id && <span className="flex w-full gap-1.5 py-1.5 pl-8">{STEP_COLORS.map(([hex, n]) => <button key={hex} type="button" aria-label={n} title={n} onClick={() => { setStages(stages.map((y) => (y.id === x.id ? { ...y, color: hex } : y))); setPicking(null); }} className="grid h-9 w-9 place-items-center rounded-full border border-line hover:border-ink-gray"><i className="h-6 w-6 rounded-full" style={{ background: hex }} /></button>)}</span>}
            </div>
          ))}
          <button onClick={() => setStages([...stages, { id: `st_new_${Date.now()}`, name: '' }])} className="flex h-11 w-full items-center gap-1.5 px-3 text-sm font-medium text-brand-link hover:bg-surface-sunken"><Plus size={15} />Add stage</button>
        </div>
      </div>
    </Window>
  );
}
