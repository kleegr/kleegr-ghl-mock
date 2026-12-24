/** The list of pipelines, and the window that makes or changes one. */
import { useState } from 'react';
import { ArrowDown, ArrowUp, CalendarDays, Copy, Hash, PencilLine, Plus, Search, Trash2, Type } from 'lucide-react';
import type { ID, Pipeline } from '@/types';
import { useStore } from '@/store/useStore';
import { Button } from '@/components/ui/primitives';
import { clock, dayYear } from '@/components/talk/channels';
import { BIG, Box, Window } from './Window';

export function Pipelines({ onOpen }: { onOpen: (id: ID) => void }) {
  const s = useStore();
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<Pipeline | 'new' | null>(null);
  const [gone, setGone] = useState<ID | null>(null);
  const last = (p: Pipeline) => s.opportunities.filter((o) => o.pipelineId === p.id).map((o) => o.updatedAt).sort().pop();
  const rows = s.pipelines.filter((p) => p.name.toLowerCase().includes(q.trim().toLowerCase()));
  const tool = 'grid h-8 w-8 place-items-center rounded text-ink-gray hover:bg-surface-behind hover:text-ink disabled:opacity-40';
  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div><h1 className="text-lg font-semibold text-ink">Pipelines</h1><p className="mt-0.5 text-sm text-ink-gray">Move opportunities step by step and see where each one stands.</p></div>
        <Button data-tour="opportunities.createPipelineBtn" onClick={() => setEdit('new')}><Plus size={16} />Create pipeline</Button>
      </div>
      <div className="mt-5 overflow-x-auto rounded-lg border border-line">
        <label className="m-3 flex h-8 w-64 items-center gap-2 rounded border border-line-strong px-2.5 text-ink-gray"><Search size={15} /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label="Search pipelines" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none placeholder:text-ink-gray" /></label>
        <table className="w-full min-w-[640px] text-sm text-ink-strong">
          <thead><tr className="border-y border-line bg-surface-sunken text-left text-13 text-ink-gray">{([['Pipeline name', Type], ['Stages', Hash], ['Updated on', CalendarDays]] as const).map(([h, Icon]) => <th key={h} className="h-10 px-4 font-medium"><span className="flex items-center gap-1.5"><Icon size={14} />{h}</span></th>)}<th className="w-36 px-4 text-right font-medium">Actions</th></tr></thead>
          <tbody>{rows.map((p) => { const at = last(p); return (
            <tr key={p.id} data-id={p.id} className="border-b border-line last:border-0 hover:bg-surface-sunken">
              <td className="h-12 px-4"><button onClick={() => onOpen(p.id)} className="font-medium text-ink hover:text-brand">{p.name}</button></td><td className="px-4">{p.stages.length}</td><td className="px-4 text-ink-gray">{at ? `${dayYear(at)}, ${clock(at)}` : '--'}</td>
              <td className="px-4"><span className="flex justify-end">
                {gone === p.id ? <><Button size="xs" variant="danger" onClick={() => { s.removePipeline(p.id); setGone(null); s.pushToast({ title: `${p.name} deleted`, variant: 'success' }); }}>Delete it</Button><Button size="xs" variant="ghost" onClick={() => setGone(null)}>Keep</Button></>
                  : <><button className={tool} aria-label={`Edit ${p.name}`} title="Edit" onClick={() => setEdit(p)}><PencilLine size={16} /></button><button className={tool} aria-label={`Copy ${p.name}`} title="Copy" onClick={() => s.addPipeline(`${p.name} (copy)`, p.stages.map((x) => x.name))}><Copy size={16} /></button><button className={tool} disabled={s.pipelines.length < 2} aria-label={`Delete ${p.name}`} title="Delete" onClick={() => setGone(p.id)}><Trash2 size={16} /></button></>}
              </span></td>
            </tr>); })}</tbody>
        </table>
        {rows.length === 0 && <p className="py-12 text-center text-sm text-ink-gray">No pipeline has that name.</p>}
      </div>
      {edit && <PipelineWindow pipeline={edit === 'new' ? undefined : edit} onClose={() => setEdit(null)} />}
    </div>
  );
}

export function PipelineWindow({ pipeline, onClose, onMade }: { pipeline?: Pipeline; onClose: () => void; onMade?: (id: ID) => void }) {
  const s = useStore();
  const [name, setName] = useState(pipeline?.name ?? '');
  const [stages, setStages] = useState<{ id: ID; name: string }[]>(() => pipeline ? [...pipeline.stages].sort((a, b) => a.order - b.order) : ['New lead', 'Contacted', 'Price sent', 'Won', 'Lost'].map((x, i) => ({ id: `n${i}`, name: x })));
  const ready = !!name.trim() && stages.some((x) => x.name.trim());
  const move = (i: number, by: number) => setStages((l) => { const n = [...l]; const [x] = n.splice(i, 1); n.splice(i + by, 0, x); return n; });
  const save = () => {
    const list = stages.filter((x) => x.name.trim()).map((x) => ({ ...x, name: x.name.trim() }));
    if (pipeline) s.updatePipeline(pipeline.id, { name: name.trim(), stages: list.map((x, order) => ({ ...x, order })) });
    else onMade?.(s.addPipeline(name.trim(), list.map((x) => x.name)).id);
    s.pushToast({ title: pipeline ? 'Pipeline saved' : `${name.trim()} is ready`, variant: 'success' });
    onClose();
  };
  const tool = 'grid h-9 w-8 shrink-0 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-ink disabled:opacity-30';
  return (
    <Window title={pipeline ? `Edit "${pipeline.name}"` : 'Create pipeline'} width="max-w-[720px]" tour="opportunities.createPipeline" onClose={onClose} footer={<span className="ml-auto flex gap-2"><Button variant="secondary" onClick={onClose}>Cancel</Button><Button disabled={!ready} onClick={save}>{pipeline ? 'Save' : 'Create'}</Button></span>}>
      <div className="min-h-0 overflow-y-auto p-4">
        <Box label="Pipeline name" need><input autoFocus className={BIG} value={name} onChange={(e) => setName(e.target.value)} placeholder="Enter pipeline name" /></Box>
        <p className="mb-2 mt-5 text-sm font-medium text-ink">Stages ({stages.length})</p>
        <div className="rounded-lg border border-line">
          {stages.map((x, i) => (
            <div key={x.id} className="flex items-center gap-1 border-b border-line px-3 py-2">
              <span className="w-6 text-13 text-ink-gray">{i + 1}</span>
              <input aria-label={`Stage ${i + 1}`} value={x.name} onChange={(e) => setStages(stages.map((y) => (y.id === x.id ? { ...y, name: e.target.value } : y)))} placeholder="Stage name" className="field !h-9 flex-1" />
              <button className={tool} disabled={i === 0} aria-label={`${x.name} up`} onClick={() => move(i, -1)}><ArrowUp size={15} /></button><button className={tool} disabled={i === stages.length - 1} aria-label={`${x.name} down`} onClick={() => move(i, 1)}><ArrowDown size={15} /></button><button className={tool} disabled={stages.length === 1} aria-label={`Delete ${x.name}`} onClick={() => setStages(stages.filter((y) => y.id !== x.id))}><Trash2 size={15} /></button>
            </div>
          ))}
          <button onClick={() => setStages([...stages, { id: `st_new_${Date.now()}`, name: '' }])} className="flex h-11 w-full items-center gap-1.5 px-3 text-sm font-medium text-brand-link hover:bg-surface-sunken"><Plus size={15} />Add stage</button>
        </div>
      </div>
    </Window>
  );
}
