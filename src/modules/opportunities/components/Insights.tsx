/** "Dashboard insights" out of the dots of the board: what the numbers say, where they stand still, who closes, where they come from. A press on a line shows those cards. */
import { useMemo } from 'react';
import { Sparkles } from 'lucide-react';
import type { Pipeline } from '@/types';
import { round } from '@/store/cardRules';
import { useStore } from '@/store/useStore';
import { Drawer } from '@/components/ui/Drawer';
import { usePref } from '@/modules/settings/usePref';
import { cx } from '@/utils';
import { Bars, Since } from '../../marketing/more/bits';
import { insightsOf, type Insight } from '../insights';

export function Insights({ pipeline, onShow, onClose }: { pipeline: Pipeline; onShow: (x: Insight) => void; onClose: () => void }) {
  const s = useStore(), [back, setBack] = usePref('board.insights.days', '90'), x = useMemo(() => insightsOf(s, pipeline, Number(back)), [s, pipeline, back]), most = Math.max(1, ...x.steps.map((q) => q.days)), box = 'mt-5 rounded-lg border border-line';
  return (
    <Drawer open onClose={onClose} title="Dashboard insights">
      <div data-tour="opportunities.insights">
        <div className="flex items-center justify-between gap-3"><p className="truncate text-sm font-medium text-ink">{pipeline.name}</p><Since value={back} set={setBack} /></div>
        <div className="mt-4 grid grid-cols-2 gap-2.5">{x.numbers.map(([n, v, l]) => <div key={n} className="rounded-lg border border-line p-3"><p className="text-13 text-ink-gray">{n}</p><p className="mt-0.5 text-xl font-semibold text-ink">{v}</p><p className="text-13 text-ink-gray">{l}</p></div>)}</div>
        <section className={cx(box, 'border-ai-line bg-ai-soft/40')}><h3 className="flex items-center gap-2 px-4 pt-3 text-sm font-semibold text-ink"><Sparkles size={15} className="text-ai" />What the numbers say</h3>{x.said.map((q) => <button key={q.id} data-id={`insight_${q.id}`} type="button" onClick={() => onShow(q)} className="flex w-full items-start gap-3 border-b border-line px-4 py-3 text-left last:border-0 hover:bg-surface/60"><i className={cx('mt-1.5 h-2 w-2 shrink-0 rounded-full', q.tone === 'good' ? 'bg-[#12b76a]' : q.tone === 'bad' ? 'bg-[#f04438]' : 'bg-[#98a2b3]')} /><span><b className="block text-sm font-medium text-ink">{q.head}</b><span className="text-13 text-ink-muted">{q.line}</span></span></button>)}{!x.said.length && <p className="px-4 py-6 text-sm text-ink-gray">Not enough on this board yet.</p>}</section>
        <section className={box}><h3 className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">How long they stand in each step</h3><div className="space-y-2.5 p-4">{x.steps.map((q) => <p key={q.id} className="flex items-center gap-3 text-13"><span className="w-28 truncate text-ink-muted" title={q.name}>{q.name}</span><span className="h-2.5 flex-1 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full rounded-full bg-brand" style={{ width: `${(q.days / most) * 100}%` }} /></span><b className="w-24 text-right font-medium text-ink">{Math.round(q.days)} days, {q.n}</b></p>)}</div></section>
        <section className={box}><h3 className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">Who closes</h3>{x.people.slice(0, 6).map((q) => <p key={q.id} className="flex items-center justify-between border-b border-line px-4 py-2.5 text-sm last:border-0"><span className="text-ink">{q.name}</span><span className="text-ink-muted">{q.open} open, {q.won} won, <b className="font-medium text-ink">{round(q.sum)}</b></span></p>)}</section>
        <section className={box}><h3 className="border-b border-line px-4 py-3 text-sm font-semibold text-ink">Where the yeses come from</h3><Bars rows={x.from} /></section>
      </div>
    </Drawer>
  );
}
