/**
 * One card of the dashboard: the title with "(Status change)" under it, a small
 * settings sign at the right, a line, then the field with the pipeline and the
 * picture itself.
 */
import { Safe } from '@/utils/Safe';
import { useState } from 'react';
import { Check, GripVertical, Settings2, Trash2 } from 'lucide-react';
import type { Pipeline } from '@/types';
import { cx } from '@/utils';
import { SelectField } from '@/components/ui/SelectField';
import { useStore } from '@/store/useStore';
import { BASIS_LABEL, SPAN_LABEL, WIDGET_META, placeOfDashboard, type DashWidget, type DealBasis, type WidgetSpan } from './dashboardData';
import type { MetricsCtx } from './metrics';
import { WidgetBody, isKpi } from './widgets';
import { Popover } from './Popover';
import { Who } from './cards';

/** How high the cards stand, as in Kleegr. What doesn't fit goes by the finger, inside the card. */
const HIGH: Partial<Record<DashWidget['kind'], string>> = {
  opportunityStatus: 'md:h-[416px]', opportunityValue: 'md:h-[416px]', conversionRate: 'md:h-[416px]', funnel: 'md:h-[632px]', stageDistribution: 'md:h-[632px]', tasksDue: 'h-[416px]', manualActions: 'md:h-[416px]', leadSourceReport: 'h-[416px]',
  siteCount: 'md:h-[200px]', siteChart: 'h-[632px]', googleProfile: 'md:h-[308px]', metaAds: 'md:h-[308px]', googleAds: 'md:h-[308px]', salesEfficiency: 'md:h-[308px]', recentActivity: 'h-[416px]', appointments: 'h-[416px]',
};
/** Without a sign at the right: nothing to choose there. */
const PLAIN = new Set<DashWidget['kind']>(['tasksDue', 'manualActions', 'siteCount', 'siteChart', 'googleProfile', 'metaAds', 'googleAds']);
/** Cards that follow the choice of days, without counting deals. */
const BY_DAYS = new Set<DashWidget['kind']>(['kpiNewContacts', 'kpiRevenue', 'recentActivity']);

export interface WidgetCardProps {
  widget: DashWidget;
  ctx: MetricsCtx;
  pipelines: Pipeline[];
  editing: boolean;
  onChange: (patch: Partial<DashWidget>) => void;
  onRemove: () => void;
  dragHandleProps?: React.HTMLAttributes<HTMLButtonElement>;
  dragging?: boolean;
}

export function WidgetCard({ widget, ctx, pipelines, editing, onChange, onRemove, dragHandleProps, dragging }: WidgetCardProps) {
  const usual = WIDGET_META[widget.kind], meta = { ...usual, title: widget.name ?? usual.title };
  const place = placeOfDashboard({ id: useStore((s) => s.dashboardOn) });
  const basis = widget.basis ?? 'status';
  const sub = meta.scoped ? `(${BASIS_LABEL[basis]})` : BY_DAYS.has(widget.kind) ? `(${ctx.range.label})` : null;

  return (
    <section
      aria-label={meta.title}
      data-widget={widget.kind}
      data-id={widget.kind === 'made' ? widget.id : undefined}
      data-part={`${place}/${widget.id}`}
      className={cx(HIGH[widget.kind] ?? 'h-full', 'flex flex-col rounded-lg border border-line bg-surface', dragging && 'opacity-60', editing && 'border-brand-line')}
    >
      <header className={cx('flex shrink-0 items-center justify-between gap-2 border-b border-line px-4', sub && !isKpi(widget.kind) ? 'min-h-[74px]' : 'min-h-[56px]')}>
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-ink">{meta.title}</h3>
          {sub && <p className="text-xs text-ink">{sub}</p>}
        </div>
        <div className="flex shrink-0 items-center">
          {(editing || !PLAIN.has(widget.kind)) && <CardSettings widget={widget} scoped={!!meta.scoped} editing={editing} onChange={onChange} onRemove={onRemove} />}
          {editing && (
            <button {...dragHandleProps} aria-label={`Move ${meta.title}`} title="Move" className="grid h-8 w-8 cursor-grab touch-none place-items-center rounded text-ink-gray hover:bg-surface-sunken active:cursor-grabbing"><GripVertical size={16} /></button>
          )}
        </div>
      </header>
      {meta.scoped && (
        <div className="flex shrink-0 gap-2 px-4 pt-4">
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

function CardSettings({ widget, scoped, editing, onChange, onRemove }: {
  widget: DashWidget; scoped: boolean; editing: boolean; onChange: (patch: Partial<DashWidget>) => void; onRemove: () => void;
}) {
  const [open, setOpen] = useState(false);
  const pick = (patch: Partial<DashWidget>) => { onChange(patch); setOpen(false); };
  const row = 'flex w-full items-center gap-2 px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken';
  return (
    <Popover
      open={open} setOpen={setOpen} width="w-60"
      trigger={<button onClick={() => setOpen(!open)} aria-label={`Settings of ${widget.name ?? WIDGET_META[widget.kind].title}`} title="Settings" className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><Settings2 size={16} strokeWidth={1.6} /></button>}
    >
      <div className="py-1">
        {scoped && (
          <>
            <p className="px-3 pb-1.5 pt-1.5 text-13 leading-[18px] text-ink-strong">Date property on which the Opportunities should be calculated <button type="button" onClick={() => pick({ basis: undefined })} className="font-semibold text-[#2970ff]">Reset</button></p>
            {(Object.keys(BASIS_LABEL) as DealBasis[]).map((b) => (
              <button key={b} onClick={() => pick({ basis: b })} role="menuitemradio" aria-checked={b === (widget.basis ?? 'status')} className={cx(row, b === (widget.basis ?? 'status') && 'bg-brand-soft text-brand-link')}><span className="flex-1">{BASIS_LABEL[b]}</span>{b === (widget.basis ?? 'status') && <Check size={14} className="shrink-0 text-brand" />}</button>
            ))}
          </>
        )}
        {(editing || !scoped) && <>
          {scoped && <div className="my-1 h-px bg-line" />}
          <p className="px-3 pb-1 pt-1.5 text-xs font-medium text-ink-gray">Width</p>
          {SPAN_LABEL.map(([span, label]: [WidgetSpan, string]) => (
            <button key={span} onClick={() => pick({ span })} className={row}>
              <Check size={14} className={cx('shrink-0', span === widget.span ? 'text-brand' : 'text-transparent')} />{label}
            </button>
          ))}
        </>}
        {editing && (
          <>
            <div className="my-1 h-px bg-line" />
            <button onClick={() => { onRemove(); setOpen(false); }} className={cx(row, 'text-bad')}><Trash2 size={14} />Take it off</button>
          </>
        )}
      </div>
    </Popover>
  );
}
