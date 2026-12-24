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
import { TradeNumbers } from '@/modules/special/Numbers';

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

  if (widget.kind === 'trade' && !editing) return <section aria-label={meta.title} data-widget="trade" data-part={`${place}/${widget.id}`}><TradeNumbers /></section>;
  return (
    <section
      aria-label={meta.title}
      data-widget={widget.kind}
      data-id={widget.kind === 'made' ? widget.id : undefined}
      data-part={`${place}/${widget.id}`}
      className={cx('flex h-full flex-col rounded-lg border border-line bg-surface shadow-card', dragging && 'opacity-60', editing && 'border-brand-line')}
    >
      <header className={cx('flex shrink-0 items-center justify-between gap-2 border-b border-line px-4', isKpi(widget.kind) ? 'min-h-[60px]' : 'min-h-[74px]')}>
        <div className="min-w-0">
          <h3 className="truncate text-base font-semibold text-ink">{meta.title}</h3>
          {sub && <p className="text-xs text-ink-strong">{sub}</p>}
        </div>
        <div className="flex shrink-0 items-center">
          <CardSettings widget={widget} scoped={!!meta.scoped} editing={editing} onChange={onChange} onRemove={onRemove} />
          {editing && (
            <button {...dragHandleProps} aria-label={`Move ${meta.title}`} title="Move" className="grid h-8 w-8 cursor-grab touch-none place-items-center rounded text-ink-gray hover:bg-surface-sunken active:cursor-grabbing"><GripVertical size={16} /></button>
          )}
        </div>
      </header>
      {meta.scoped && (
        <div className="px-4 pt-4">
          <SelectField
            label={`Pipeline of ${meta.title}`} value={widget.pipelineId ?? ctx.primaryPipelineId} className="w-[220px] max-w-full"
            options={[...(meta.allowAllPipelines ? [{ value: 'all', label: 'All pipelines' }] : []), ...pipelines.map((p) => ({ value: p.id, label: p.name }))]}
            onChange={(pipelineId) => onChange({ pipelineId })}
          />
        </div>
      )}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col"><Safe small name="card" at={widget.id}><WidgetBody widget={widget} ctx={ctx} /></Safe></div>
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
      open={open} setOpen={setOpen} width="w-56"
      trigger={<button onClick={() => setOpen(!open)} aria-label={`Settings of ${widget.name ?? WIDGET_META[widget.kind].title}`} title="Settings" className="grid h-8 w-8 place-items-center rounded text-ink-strong hover:bg-surface-sunken"><Settings2 size={16} strokeWidth={1.6} /></button>}
    >
      <div className="py-1">
        {scoped && (
          <>
            <p className="px-3 pb-1 pt-1.5 text-xs font-medium text-ink-gray">Count deals by</p>
            {(Object.keys(BASIS_LABEL) as DealBasis[]).map((b) => (
              <button key={b} onClick={() => pick({ basis: b })} className={row}>
                <Check size={14} className={cx('shrink-0', b === (widget.basis ?? 'status') ? 'text-brand' : 'text-transparent')} />{BASIS_LABEL[b]}
              </button>
            ))}
            <div className="my-1 h-px bg-line" />
          </>
        )}
        <p className="px-3 pb-1 pt-1.5 text-xs font-medium text-ink-gray">Width</p>
        {SPAN_LABEL.map(([span, label]: [WidgetSpan, string]) => (
          <button key={span} onClick={() => pick({ span })} className={row}>
            <Check size={14} className={cx('shrink-0', span === widget.span ? 'text-brand' : 'text-transparent')} />{label}
          </button>
        ))}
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
