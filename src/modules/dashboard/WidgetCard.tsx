/**
 * One card of the dashboard: the title with "(Status change)" under it, a small
 * settings sign at the right, a line, then the field with the pipeline and the
 * picture itself.
 */
import { Safe } from '@/utils/Safe';
import { useState } from 'react';
import { Check, Copy, EllipsisVertical, GripVertical, Pencil, Settings2, Trash2 } from 'lucide-react';
import type { Pipeline } from '@/types';
import { cx } from '@/utils';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import { BASIS_LABEL, SPAN_LABEL, WIDGET_META, placeOfDashboard, type DashWidget, type DealBasis, type WidgetSpan } from './dashboardData';
import type { MetricsCtx } from './metrics';
import { WidgetBody, isKpi } from './widgets';
import { Popover } from './Popover';
import { Button } from '@/components/ui/primitives';
import { Win } from '@/components/ui/Pop';
import { anyMetric, titleOf } from './custom';
import { Who } from './cards';
import { useGo } from '@/components/shell/useGo';
import { behind, pressed } from './behind';

/** How high the cards stand, as in Kleegr. What doesn't fit goes by the finger, inside the card. */
const HIGH: Partial<Record<DashWidget['kind'], string>> = {
  opportunityStatus: 'md:h-[416px]', opportunityValue: 'md:h-[416px]', conversionRate: 'md:h-[416px]', funnel: 'md:h-[632px]', stageDistribution: 'md:h-[632px]', tasksDue: 'h-[416px]', manualActions: 'md:h-[416px]', leadSourceReport: 'h-[416px]',
  siteCount: 'md:h-[200px]', siteChart: 'h-[632px]', googleProfile: 'md:h-[308px]', metaAds: 'md:h-[308px]', googleAds: 'md:h-[308px]', salesEfficiency: 'md:h-[308px]', recentActivity: 'h-[416px]', appointments: 'h-[416px]',
};
/** Without a head: a title, a text, a page, a picture. */
const ELEMENTS = new Set<DashWidget['kind']>(['title', 'text', 'embed', 'image']);
/** Cards that follow the choice of days, without counting deals. */
const BY_DAYS = new Set<DashWidget['kind']>(['kpiNewContacts', 'kpiRevenue', 'recentActivity']);

export interface WidgetCardProps {
  widget: DashWidget;
  ctx: MetricsCtx;
  pipelines: Pipeline[];
  editing: boolean;
  onChange: (patch: Partial<DashWidget>) => void;
  onRemove: () => void;
  onCopy?: () => void;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
  dragging?: boolean;
}

export function WidgetCard({ widget, ctx, pipelines, editing, onChange, onRemove, onCopy, dragHandleProps, dragging }: WidgetCardProps) {
  const lists = useStore((x) => x.lists), prefs = useStore((x) => x.prefs), s = { lists, prefs }, usual = WIDGET_META[widget.kind], meta = { ...usual, title: titleOf(widget, s) }, drawn = widget.kind === 'metric' ? anyMetric(widget.metric, s)?.draw : undefined, bare = ELEMENTS.has(widget.kind);
  const place = placeOfDashboard({ id: useStore((x) => x.dashboardOn) }), high = widget.high ? { height: widget.high } : undefined;
  const basis = widget.basis ?? 'status', go = useGo();
  const sub = meta.scoped ? `(${BASIS_LABEL[basis]})` : BY_DAYS.has(widget.kind) ? `(${ctx.range.label})` : null;

  const handle = editing && <button {...dragHandleProps} aria-label={`Move ${meta.title}`} title="Move" className="-ml-3 grid h-8 w-4 shrink-0 cursor-grab touch-none place-items-center text-ink-subtle hover:text-ink-gray active:cursor-grabbing"><GripVertical size={15} /></button>, dots = editing && <Dots widget={widget} title={meta.title} onChange={onChange} onCopy={onCopy} onRemove={onRemove} />;
  if (bare) return (
    <section aria-label={meta.title} data-widget={widget.kind} data-part={`${place}/${widget.id}`} style={high} className={cx('relative flex flex-col rounded-lg', !high && (widget.kind === 'title' ? 'h-[56px]' : 'h-[200px]'), widget.kind !== 'title' && 'overflow-hidden border border-line bg-surface', dragging && 'opacity-60', editing && 'border border-dashed !border-line-strong bg-surface')}>
      <div className="min-h-0 flex-1 overflow-y-auto"><WidgetBody widget={widget} ctx={ctx} onChange={onChange} editing={editing} /></div>{editing && <span className="absolute right-1 top-1 flex rounded bg-surface pl-3">{handle}{dots}</span>}
    </section>);
  return (
    <section
      aria-label={meta.title}
      data-widget={widget.kind}
      data-id={widget.kind === 'made' ? widget.id : undefined}
      data-part={`${place}/${widget.id}`}
      onClick={editing ? undefined : (e) => { const to = behind(widget, useStore.getState()); if (to && !pressed(e.target, e.currentTarget)) go(to); }}
      style={high}
      className={cx(high ? '' : drawn ? (drawn === 'number' ? 'h-[200px]' : 'h-[416px]') : HIGH[widget.kind] ?? 'h-full', 'flex flex-col rounded-lg border border-line bg-surface', !editing && 'cursor-pointer', dragging && 'opacity-60')}
    >
      <header style={{ background: 'var(--khead, transparent)' }} className={cx('rounded-t-lg flex shrink-0 items-center justify-between gap-2 border-b border-line px-4', sub && !isKpi(widget.kind) ? 'min-h-[74px]' : 'min-h-[56px]')}>
        {handle}<div className="min-w-0 flex-1">
          <h3 className="truncate text-base font-semibold text-ink">{meta.title}</h3>
          {sub && <p className="text-xs text-ink">{sub}</p>}
        </div>
        <div className="flex shrink-0 items-center">
          {meta.scoped && <CardSettings widget={widget} title={meta.title} onChange={onChange} />}
          {dots}
        </div>
      </header>
      {meta.scoped && (
        <div data-choose className="flex shrink-0 gap-2 px-4 pt-4">
          <SelectField
            label={`Pipeline of ${meta.title}`} value={widget.pipelineId ?? ctx.primaryPipelineId} className="w-[220px] max-w-full"
            options={[...(meta.allowAllPipelines ? [{ value: 'all', label: 'All pipelines' }] : []), ...pipelines.map((p) => ({ value: p.id, label: p.name }))]}
            onChange={(pipelineId) => onChange({ pipelineId })}
          />
          {widget.kind === 'salesEfficiency' && <Who widget={widget} ctx={ctx} onChange={onChange} className="w-[160px] max-w-full" />}
        </div>
      )}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-y-auto"><Safe small name="card" at={widget.id}><WidgetBody widget={widget} ctx={ctx} onChange={onChange} /></Safe></div>
    </section>
  );
}

/** The dots while it's changed: Edit, Duplicate, Delete. */
function Dots({ widget, title, onChange, onCopy, onRemove }: { widget: DashWidget; title: string; onChange: (patch: Partial<DashWidget>) => void; onCopy?: () => void; onRemove: () => void }) {
  const [open, setOpen] = useState(false), [edit, setEdit] = useState<string | null>(null), row = 'flex h-9 w-full items-center gap-2.5 px-3 text-left text-sm text-ink-strong hover:bg-surface-sunken', act = (f?: () => void) => () => { setOpen(false); f?.(); }, save = () => { const n = edit?.trim(); onChange({ name: n && n !== title ? n : widget.name }); setEdit(null); };
  return (
    <>
      <Popover open={open} setOpen={setOpen} width="w-44" trigger={<button type="button" onClick={() => setOpen(!open)} aria-label={`More for ${title}`} aria-expanded={open} className="grid h-8 w-7 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><EllipsisVertical size={16} /></button>}>
        <div className="py-1"><button type="button" onClick={act(() => setEdit(title))} className={row}><Pencil size={15} />Edit</button><button type="button" onClick={act(onCopy)} className={row}><Copy size={15} />Duplicate</button><div className="my-1 h-px bg-line" /><button type="button" onClick={act(onRemove)} className={cx(row, '!text-[#d92d20]')}><Trash2 size={15} />Delete</button></div>
      </Popover>
      {edit !== null && <Win title="Edit widget" width={440} onClose={() => setEdit(null)} footer={<><Button variant="secondary" onClick={() => setEdit(null)}>Cancel</Button><Button onClick={save}>Save</Button></>}>
        <label className="block text-sm font-medium text-ink-strong">Title<input autoFocus value={edit} onChange={(e) => setEdit(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') save(); }} className="field mt-1.5 h-10 w-full" /></label>
        <p className="mb-1.5 mt-4 text-sm font-medium text-ink-strong">Width</p><div className="flex flex-wrap gap-1.5">{SPAN_LABEL.map(([span, l]: [WidgetSpan, string]) => <button key={span} type="button" aria-pressed={span === widget.span} onClick={() => onChange({ span })} className={cx('h-9 rounded-lg border px-3 text-sm', span === widget.span ? 'border-brand bg-brand-soft font-medium text-brand-link' : 'border-line-strong text-ink-strong')}>{l}</button>)}</div>
      </Win>}
    </>);
}

function CardSettings({ widget, title, onChange }: { widget: DashWidget; title: string; onChange: (patch: Partial<DashWidget>) => void }) {
  const [open, setOpen] = useState(false), pick = (patch: Partial<DashWidget>) => { onChange(patch); setOpen(false); }, now = widget.basis ?? 'status';
  return (
    <Popover
      open={open} setOpen={setOpen} width="w-60"
      trigger={<button onClick={() => setOpen(!open)} aria-label={`Settings of ${title}`} title="Settings" className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><Settings2 size={16} strokeWidth={1.6} /></button>}
    >
      <div className="py-1">
        <p className="px-3 pb-1.5 pt-1.5 text-13 leading-[18px] text-ink-strong">Date property on which the Opportunities should be calculated <button type="button" onClick={() => pick({ basis: undefined })} className="font-semibold text-[#2970ff]">Reset</button></p>
        {(Object.keys(BASIS_LABEL) as DealBasis[]).map((b) => <button key={b} onClick={() => pick({ basis: b })} role="menuitemradio" aria-checked={b === now} className={cx('flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken', b === now && 'bg-brand-soft text-brand-link')}><span className="flex-1">{BASIS_LABEL[b]}</span>{b === now && <Check size={14} className="shrink-0 text-brand" />}</button>)}
      </div>
    </Popover>
  );
}
