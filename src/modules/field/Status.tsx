import { Check, ChevronDown, Clock } from 'lucide-react';
import type { ID, Visit, VisitStatus } from '@/types';
import { labelsOf, wordOf } from '@/store/fieldRules';
import { cx } from '@/utils';
import { Dot, Pop } from './bits';
import { act, useField } from './useField';
import { DOT, VISIT_GROUPS, VISIT_PILL } from './words';

/** The visit's status, changed right where it stands. Six fixed states, the words are the business's own, one or several for each. */
export function Status({ visit, look = 'field', tour = 'field.status' }: { visit: Visit; /** a field in lists and at the foot of the panel, a gray pill on the card, a colored one in the job */ look?: 'field' | 'pill' | 'color'; tour?: string }) {
  const { rules } = useField(), word = wordOf(rules, visit), all = labelsOf(rules), now = visit.label ?? all.find((x) => x.of === visit.status)?.id;
  const pick = (s: VisitStatus, label: ID) => act().setVisitStatus(visit.id, s, label);
  return (
    <Pop label="Status" width={252} button={(toggle, open) => (
      <button type="button" onClick={toggle} data-tour={tour} aria-label={`Status: ${word}`} aria-expanded={open}
        className={look === 'field' ? 'inline-flex h-9 w-full min-w-[142px] items-center gap-2 rounded-md border border-line-strong bg-surface px-2.5 text-sm font-medium text-ink-strong hover:bg-surface-sunken' : cx('inline-flex h-6 items-center gap-1.5 rounded-full px-2.5 text-13 font-medium', look === 'pill' ? 'bg-[#f2f4f7] text-ink-strong' : VISIT_PILL[visit.status])}>
        {look === 'field' ? <Clock size={15} className="shrink-0 text-ink-gray" /> : <Dot color={look === 'color' ? 'currentColor' : DOT[visit.status]} className="!h-1.5 !w-1.5" />}
        <span className="min-w-0 flex-1 truncate text-left">{word}</span><ChevronDown size={look === 'field' ? 14 : 12} className="shrink-0" />
      </button>)}>
      {(close) => VISIT_GROUPS.map((g, i) => (
        <div key={g.name} className={cx('py-1', i > 0 && 'border-t border-line')}>
          <p className="px-2.5 pb-0.5 pt-1 text-xs font-medium text-ink-gray">{g.name}</p>
          {all.filter((x) => g.of.includes(x.of)).map((x) => <button key={x.id} type="button" role="menuitem" data-tour={`field.status.${x.id}`} onClick={() => { close(); pick(x.of, x.id); }} className={cx('flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-sm', x.id === now ? 'bg-brand-soft font-medium text-brand-link' : 'text-ink hover:bg-surface-sunken')}><Dot color={DOT[x.of]} /><span className="flex-1 truncate">{x.name}</span>{x.id === now && <Check size={16} />}</button>)}
        </div>
      ))}
    </Pop>
  );
}
/** What a worker presses next. */
export const NEXT: Partial<Record<VisitStatus, { to: VisitStatus; say: string }>> = { pending: { to: 'onway', say: 'On my way' }, onway: { to: 'checkedin', say: 'Check in' }, checkedin: { to: 'completed', say: 'Done' } };
