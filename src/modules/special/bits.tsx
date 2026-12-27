import type { ReactNode } from 'react';
import { CircleAlert } from 'lucide-react';
import { useGo } from '@/components/shell/useGo';
import { avatarColor } from '@/components/ui/primitives';
import type { Clash, Figure } from '@/data/industries';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { PaperCame } from '@/people/Paper';
import { useShown } from './shown';

/** "special" is this page, "/lists/Cards" his list with that name, everything else an address. */
export function useOpen() {
  const go = useGo(), lists = useStore((s) => s.lists);
  return (to: string) => { const [page, head] = to.split('#'); if (page === 'special') { go('/special'); if (head) setTimeout(() => showPart(head), 120); return; } const many = to.match(/^\/lists\/(.+)$/)?.[1], l = many && lists.find((x) => x.many === many); go(l ? `/lists/${l.id}` : to); };
}
/** Brings that part of the page up and marks it for a moment. */
function showPart(head: string) { const el = [...document.querySelectorAll<HTMLElement>('[data-part]')].find((x) => x.dataset.part?.startsWith(head)); if (!el) return; el.scrollIntoView({ block: 'center', behavior: 'smooth' }); el.classList.add('ring-2', 'ring-brand'); setTimeout(() => el.classList.remove('ring-2', 'ring-brand'), 2400); }
export function Figures({ list }: { list: Figure[] }) {
  const open = useOpen();
  return (
    <div data-tour="special.numbers" className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-5">
      {list.map((f) => (
        <button key={f.label} type="button" onClick={() => { open(f.opens); if (f.shows?.length) setTimeout(() => { useShown.getState().show(f.shows!); if (!f.opens.includes('#')) document.querySelector(`[data-tour="special"] [data-id="${CSS.escape(f.shows![0])}"]`)?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }, 60); }} className="min-w-0 rounded-xl border border-line bg-surface px-4 py-3 text-left shadow-xs hover:border-brand-line">
          <span className="block truncate text-13 text-ink-gray">{f.label}</span>
          <span className={cx('mt-1 block text-2xl font-semibold tabular-nums', f.good ? 'text-good' : 'text-ink')}>{f.value}</span>
          <span className="block truncate text-xs text-ink-subtle">{f.under}</span>
        </button>))}
    </div>
  );
}
export function Warning({ clash, action }: { clash: Clash; action?: ReactNode }) {
  return (
    <div data-tour="special.clash" role="status" className="flex flex-wrap items-center gap-3 rounded-xl border border-bad/30 bg-bad-soft px-4 py-3 text-sm text-ink">
      <CircleAlert className="h-5 w-5 shrink-0 text-bad" /><span className="min-w-0 flex-1 basis-60">{clash.facts}</span>{action}
      <PaperCame rows={clash.records.filter((r) => r.kind === 'row').map((r) => r.id)} />
    </div>
  );
}
/** A person as a round spot: there, asked, or an empty place. */
export function Spot({ name, state, bad, size = 40, onPress, id }: { name?: string; state: 'yes' | 'asked' | 'no' | 'open'; bad?: boolean; size?: number; onPress?: () => void; id?: string }) {
  const short = name?.split(' ').slice(0, 2).map((w) => w[0]).join('') ?? '+';
  return (
    <button type="button" data-id={id} onClick={onPress} aria-label={name ? `${name}, ${state === 'yes' ? 'is on' : state === 'asked' ? 'was asked' : 'can\'t'}` : 'Open place'} className="group flex w-12 flex-col xl:w-[58px] items-center gap-1">
      <span style={{ width: size, height: size, ...(state === 'yes' ? { background: avatarColor(name) } : {}) }} className={cx('relative flex items-center justify-center rounded-full text-13 font-semibold transition-transform group-hover:scale-105', state === 'yes' ? 'text-white' : state === 'asked' ? 'border-2 border-dashed border-warn bg-warn-soft text-warn' : state === 'no' ? 'bg-surface-panel text-ink-subtle line-through' : 'border-2 border-dashed border-line-strong bg-surface text-ink-subtle')}>
        {short}{bad && <span className="absolute -right-0.5 -top-0.5 h-3.5 w-3.5 rounded-full border-2 border-white bg-bad" />}
      </span>
      <span className={cx('w-full truncate text-center text-11', bad ? 'font-medium text-bad' : 'text-ink-muted')}>{name?.split(' ')[0] ?? 'Open'}</span>
    </button>
  );
}
export const press = 'inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-line-strong bg-surface px-3 text-sm font-semibold text-ink-strong shadow-xs hover:bg-surface-sunken disabled:opacity-50';
export const pressMain = 'inline-flex h-9 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-brand px-3 text-sm font-semibold text-brand-fg shadow-xs hover:opacity-95 disabled:bg-brand-off';
/** One short line at the edge that says what just happened. */
export const useSay = () => { const push = useStore((s) => s.pushToast); return (title: string) => push({ title, variant: 'success' }); };
