import { memo } from 'react';
import { BarChart3, Check, Copy, CopyPlus, Move, MoveDown, Pause, Play, Plus, StickyNote, Trash2 } from 'lucide-react';
import type { Step, Trigger, User } from '@/types';
import { cx } from '@/utils';
import { KindIcon } from '../kinds';
import { condsLine } from '../branches';
import { H, TRIGGER_H, W, type Box } from '../layout';
import { Dots } from '../shared';
import { boxWords, plain, triggerKind, triggerLine, upper } from '../words';

export interface BoxDeeds { pick: (id: string) => void; copy: (id: string) => void; move: (id: string, by: 1 | -1) => void; remove: (id: string) => void; /** Picked up: it goes where a plus is pressed. `all`: with everything under it. */ take: (id: string, what: 'copy' | 'move', all?: boolean) => void; /** This one and everything under it. */ removeAll: (id: string) => void; pause?: (id: string) => void }
export type Glow = 'now' | 'waits' | 'done' | undefined;
const GLOW: Record<string, string> = { now: 'border-brand ring-4 ring-brand/20', waits: 'border-[#7a5af8] ring-4 ring-[#7a5af8]/20', done: 'border-[#75e0a7]' };

/** "Stats": how many came by here, and who stands here now. */
const Count = ({ all, now }: { all: number; now: number }) => <span data-tour="automations.count" className="absolute -bottom-3 left-2 flex h-6 items-center gap-1.5 rounded-full border border-brand-line bg-brand-soft px-2 text-[11px] font-semibold tabular-nums text-brand-link">{all}{now > 0 && <span className="rounded-full bg-[#7a5af8] px-1.5 leading-4 text-white">{now} waiting</span>}</span>;
export const StepBox = memo(function StepBox({ box, step, users, on, glow, deeds, away, count }: { box: Box; step: Step; users: User[]; on: boolean; glow: Glow; deeds: BoxDeeds; /** It's under the finger. */ away?: boolean; count?: { all: number; now: number } }) {
  const words = boxWords(step, { users }), title = step.name || words.title, long = step.kind === 'if' && title.length > 22, line = long ? '' : plain(words.line); // a long condition takes both lines
  return (
    <div className="absolute transition-[left,top] duration-200 [&:has([role=menu])]:z-30" style={{ left: box.x, top: box.y, width: W, height: H }}>
      <div role="button" tabIndex={0} data-id={step.id} data-tour="automations.actionNode" aria-label={`${title}: ${line}`} aria-pressed={on} onClick={() => deeds.pick(step.id)} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); deeds.pick(step.id); } if (e.target === e.currentTarget && (e.key === 'Delete' || e.key === 'Backspace')) deeds.remove(step.id); }}
        title={line || undefined} className={cx('animate-pop relative flex h-full w-full cursor-pointer items-center gap-2.5 rounded-lg border bg-surface pl-2.5 pr-1 shadow-[0_1px_3px_0_rgb(16_24_40/0.08)] outline-none transition-shadow hover:shadow-pop focus-visible:ring-2 focus-visible:ring-brand/40', glow ? GLOW[glow] : on ? 'border-brand ring-2 ring-brand/20' : 'border-line', step.off && 'border-dashed bg-surface-sunken', away && 'opacity-30')}>
        <KindIcon step={step.kind} className={step.off ? 'opacity-45 grayscale' : undefined} />
        <span className="min-w-0 flex-1"><span className={cx('text-[13px] font-medium leading-[18px] text-ink', long ? 'line-clamp-2' : 'block truncate')}>{title}</span></span>
        <Dots flat label={`More for ${title}`} items={[
          { label: 'Copy action', icon: Copy, run: () => deeds.take(step.id, 'copy') }, { label: 'Copy all actions from here', icon: CopyPlus, run: () => deeds.take(step.id, 'copy', true) },
          { label: 'Move action', icon: Move, run: () => deeds.take(step.id, 'move'), line: true }, { label: 'Move all actions from here', icon: MoveDown, run: () => deeds.take(step.id, 'move', true) },
          { label: 'Delete action', icon: Trash2, run: () => deeds.remove(step.id), line: true }, { label: 'Delete all actions from here', icon: Trash2, run: () => deeds.removeAll(step.id) },
          { label: 'Notes', icon: StickyNote, run: () => deeds.pick(step.id), line: true }, ...(deeds.pause ? [{ label: step.off ? 'Go on' : 'Pause', icon: step.off ? Play : Pause, run: () => deeds.pause!(step.id) }] : []),
        ]} />
        {step.off && <span title="Paused" className="absolute -left-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-[#667085] text-white"><Pause size={11} strokeWidth={3} /></span>}
        {step.remark && <span title={step.remark} className="absolute -bottom-2 right-3 flex max-w-[180px] items-center gap-1 rounded-full border border-[#fedf89] bg-[#fffaeb] px-2 text-[11px] leading-[18px] text-[#b54708]"><StickyNote size={11} className="shrink-0" /><span className="truncate">{step.remark}</span></span>}
        {count && <Count {...count} />}
        {glow === 'done' && <span className="animate-pop absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-[#12b76a] text-white"><Check size={13} strokeWidth={3} /></span>}
      </div>
    </div>
  );
});

export function TriggerBox({ box, trigger, on, came, glow, stats, onPick, onCopy, onRemove, onStats }: { box: Box; trigger: Trigger; on: boolean; came: number; glow: Glow; stats?: boolean; onPick: () => void; onCopy: () => void; onRemove: () => void; onStats: () => void }) {
  const kind = triggerKind(trigger), narrow = !!(trigger.only || trigger.says || trigger.closed || trigger.who), more = trigger.filters?.length ? condsLine(trigger.filters, trigger.any) : '', line = [narrow || trigger.minutes || (trigger.kind === 'clock' && trigger.label !== kind?.label) ? upper(trigger.label) || triggerLine(trigger) : '', more].filter(Boolean).join('. ') || 'No filters applied';
  return (
    <div className="absolute transition-[left,top] duration-200 [&:has([role=menu])]:z-30" style={{ left: box.x, top: box.y, width: W, height: TRIGGER_H }}>
      <div role="button" tabIndex={0} data-id={trigger.id} data-tour="automations.triggerNode" aria-label={`Starts when: ${trigger.label}`} aria-pressed={on} onClick={onPick} onKeyDown={(e) => { if (e.target === e.currentTarget && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onPick(); } }}
        className={cx('flex h-full w-full cursor-pointer flex-col rounded-lg border bg-surface shadow-[0_1px_3px_0_rgb(16_24_40/0.08)] outline-none transition-shadow hover:shadow-pop focus-visible:ring-2 focus-visible:ring-brand/40', glow ? GLOW[glow] : on ? 'border-brand ring-2 ring-brand/20' : 'border-line')}>
        <span className="flex h-[54px] shrink-0 items-center gap-2.5 border-b border-line px-2.5"><KindIcon trigger={trigger.kind} /><span className="min-w-0 flex-1"><span className="block truncate text-[13px] leading-[18px] text-ink-muted">{trigger.name || kind?.label}</span></span></span>
        <span className={cx('line-clamp-2 flex-1 px-2.5 pt-2 text-[13px] leading-[17px]', line === 'No filters applied' ? 'text-ink-gray' : 'text-ink')}>{line}</span>
        <span className="flex h-8 shrink-0 items-center justify-between px-1.5">
          <span className="flex"><button type="button" aria-label="Copy this trigger" title="Copy" onClick={(e) => { e.stopPropagation(); onCopy(); }} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-ink"><Copy size={14} /></button><button type="button" aria-label="Take this trigger out" title="Take this trigger out" onClick={(e) => { e.stopPropagation(); onRemove(); }} className="grid h-7 w-7 place-items-center rounded text-ink-gray hover:bg-surface-sunken hover:text-bad"><Trash2 size={14} /></button></span>
          <button type="button" onClick={(e) => { e.stopPropagation(); onStats(); }} title={`${came} came in`} aria-pressed={stats} className="flex h-7 items-center gap-1 rounded px-1.5 text-xs font-medium text-brand-link hover:bg-brand-soft"><BarChart3 size={13} />{stats ? `${came} came in` : 'Stats'}</button>
        </span>
      </div>
    </div>
  );
}

export function AddTrigger({ box, on, alone, onPick }: { box: Box; on: boolean; alone: boolean; onPick: () => void }) {
  return (
    <button type="button" onClick={onPick} data-tour="automations.addTrigger" aria-pressed={on} style={{ left: box.x, top: box.y, width: W, height: H }} className={cx('absolute flex items-center gap-2.5 rounded-lg border border-dashed px-2.5 text-left text-[13px] font-medium text-brand-link transition-[left,top] duration-200', on ? 'border-brand bg-[#d1e9ff]' : 'border-[#53b1fd] bg-[#eff8ff] hover:bg-[#e0f2fe]')}>
      <span className="grid h-9 w-9 place-items-center rounded-md bg-surface text-brand"><Plus size={18} /></span>{alone ? 'Choose what starts it' : 'Add new trigger'}
    </button>
  );
}
