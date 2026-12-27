/** A colored label of a card. The label has the color, never the whole card. */
import { Flame } from 'lucide-react';
import type { Opportunity } from '@/types';
import { COLORS, labelTitle, labelWords, URGENT, type SmartTag } from '@/store/cardRules';
import { cx } from '@/utils';

export function Label({ tag, deal, className }: { tag: Pick<SmartTag, 'id' | 'name' | 'color'>; /** Without one it stands in a list of labels. */ deal?: Opportunity; className?: string }) {
  const [backgroundColor, color] = COLORS[tag.color];
  return <span data-label={tag.id} style={{ backgroundColor, color }} className={cx('inline-flex h-5 max-w-full items-center gap-1 rounded px-1.5 text-xs font-semibold', className)}>{tag.id === URGENT && <Flame size={12} strokeWidth={2.4} className="shrink-0" />}<span className="truncate">{(deal ? labelWords(tag.name, deal) : labelTitle(tag.name)) || 'New label'}</span></span>;
}
/** Off and on, big enough for a finger. */
export function Switch({ on, onChange, label, tour }: { on: boolean; onChange: (on: boolean) => void; label: string; tour?: string }) {
  return <button type="button" role="switch" aria-checked={on} aria-label={label} data-tour={tour} onClick={() => onChange(!on)} className="grid h-11 w-12 shrink-0 place-items-center"><span className={cx('relative block h-6 w-11 rounded-full transition-colors', on ? 'bg-brand' : 'bg-line-strong')}><span className={cx('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow-xs transition-[left]', on ? 'left-[22px]' : 'left-0.5')} /></span></button>;
}
