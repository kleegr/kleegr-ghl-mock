/** What the open opportunities are likely to bring: by stage, with a chance for each. */
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { SelectField } from '@/components/ui/SelectField';
import { moneyCents } from '@/utils';

export function Forecast({ pipelineId, onPipeline }: { pipelineId: ID; onPipeline: (id: ID) => void }) {
  const { pipelines, opportunities } = useStore();
  const p = pipelines.find((x) => x.id === pipelineId) ?? pipelines[0];
  const mine = opportunities.filter((o) => o.pipelineId === p.id);
  const open = mine.filter((o) => o.status === 'open'), won = mine.filter((o) => o.status === 'won');
  const sum = (l: typeof mine) => l.reduce((n, o) => n + o.monetaryValue, 0);
  const stages = [...p.stages].sort((a, b) => a.order - b.order).map((st, i, all) => { const l = open.filter((o) => o.stageId === st.id); return { ...st, count: l.length, value: sum(l), chance: Math.round(((i + 1) / (all.length + 1)) * 100) }; }).filter((x) => x.count);
  const likely = stages.reduce((n, x) => n + (x.value * x.chance) / 100, 0), most = Math.max(1, ...stages.map((x) => x.value));
  return (
    <div className="h-full overflow-y-auto p-6">
      <div className="flex flex-wrap items-center justify-between gap-3"><div><h1 className="text-lg font-semibold text-ink">Forecast</h1><p className="mt-0.5 text-sm text-ink-gray">What stands open, times how likely each stage is to end in a yes.</p></div><SelectField label="Pipeline" className="w-60" value={p.id} options={pipelines.map((x) => ({ value: x.id, label: x.name }))} onChange={onPipeline} /></div>
      <div className="mt-5 grid gap-4 sm:grid-cols-3">{([['Likely to come in', likely, `${open.length} open opportunities`], ['Everything open', sum(open), 'before the chance is counted'], ['Won', sum(won), `${won.length} opportunities`]] as const).map(([h, n, line]) => <div key={h} className="rounded-lg border border-line p-5"><p className="text-sm font-medium text-ink-gray">{h}</p><p className="mt-1 text-2xl font-semibold text-ink">{moneyCents(n)}</p><p className="mt-1 text-13 text-ink-gray">{line}</p></div>)}</div>
      <div className="mt-4 overflow-x-auto rounded-lg border border-line">
        <table className="w-full min-w-[640px] text-sm text-ink-strong"><thead><tr className="bg-surface-sunken text-left text-13 text-ink-gray">{['Stage', 'Opportunities', 'Value', 'Chance', 'Likely'].map((h) => <th key={h} className="h-10 px-4 font-medium">{h}</th>)}</tr></thead>
          <tbody>{stages.map((x) => <tr key={x.id} className="border-t border-line"><td className="h-12 px-4 font-medium text-ink">{x.name}</td><td className="px-4">{x.count}</td><td className="px-4"><span className="flex items-center gap-3"><span className="w-24">{moneyCents(x.value)}</span><span className="h-2 min-w-1 rounded-full bg-brand" style={{ width: `${(x.value / most) * 160}px` }} /></span></td><td className="px-4">{x.chance}%</td><td className="px-4 font-medium text-ink">{moneyCents((x.value * x.chance) / 100)}</td></tr>)}</tbody></table>
        {stages.length === 0 && <p className="py-12 text-center text-sm text-ink-gray">Nothing is open in this pipeline.</p>}
      </div>
    </div>
  );
}
