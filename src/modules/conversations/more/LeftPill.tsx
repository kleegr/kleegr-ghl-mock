/** The time that's left for an answer, on the row of a talk. Nothing when the last word is ours. */
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { leftOf, leftWords } from './answer';

export function LeftPill({ id, big }: { id: ID; big?: boolean }) {
  const w = useStore((s) => { if (s.prefs.find((p) => p.id === 'sla.row')?.value === false) return ''; const x = leftOf(s).get(id); return x ? `${x.left < 0 ? 'bad' : x.left < x.rule.minutes / 3 ? 'warn' : 'good'}|${leftWords(x)}` : ''; }); if (!w) return null; const [tone, words] = w.split('|');
  return <span data-tour="conversations.left" title="Time for an answer" className={cx('shrink-0 whitespace-nowrap rounded font-medium', big ? 'px-2.5 text-base leading-8' : 'px-1.5 text-xs leading-5', tone === 'bad' ? 'bg-bad-soft text-bad' : tone === 'warn' ? 'bg-warn-soft text-warn' : 'bg-good-soft text-good')}>{words}</span>;
}
