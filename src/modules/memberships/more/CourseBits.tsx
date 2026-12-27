/** Small parts of a course: draft or published, the sign of a lesson, and its words. */
import type { ReactNode } from 'react';
import { ChevronDown, ClipboardList, FileText, ListChecks, Video } from 'lucide-react';
import type { Lesson } from '@/data/office';
import { cx } from '@/utils';
import { Dots } from '../../office/kit';

/** Draft or published, with an arrow. */
export function State({ off, set, what, small }: { off?: boolean; set: (off: boolean) => void; what: string; small?: boolean }) {
  return <Dots label={`${off ? 'Draft' : 'Published'}: ${what}`} width={150} items={[{ label: 'Published', run: () => set(false) }, { label: 'Draft', run: () => set(true) }]}><span className={cx('flex h-6 items-center gap-1.5 whitespace-nowrap rounded-full px-2 text-13 font-medium', off ? 'bg-[#f2f4f7] text-ink-strong' : 'bg-[#ecfdf3] text-[#027a48]')}><FileText size={13} />{!small && (off ? 'Draft' : 'Published')}<ChevronDown size={13} /></span></Dots>;
}
export function Kind({ of: x, size = 17 }: { of: Lesson; size?: number }) { const Sign = x.kind === 'quiz' ? ListChecks : x.kind === 'task' ? ClipboardList : Video; return <Sign size={size} strokeWidth={1.8} className="shrink-0 text-ink-gray" />; }
/** The words of a lesson: **thick**, *slanted*, [a link](https://...), # a headline, • a list. */
export function Rich({ text, className }: { text: string; className?: string }) {
  const line = (w: string): ReactNode[] => w.split(/(\*\*[^*]+\*\*|\*[^*\s][^*]*\*|\[[^\]]+\]\([^)\s]+\))/).map((x, i) => (/^\*\*[^*]+\*\*$/.test(x) ? <b key={i} className="font-semibold">{x.slice(2, -2)}</b> : /^\*[^*]+\*$/.test(x) ? <i key={i}>{x.slice(1, -1)}</i> : /^\[[^\]]+\]\(/.test(x) ? <u key={i} className="text-brand-link">{x.slice(1, x.indexOf(']'))}</u> : x));
  return <>{text.split(/\n{2,}/).filter(Boolean).map((x, i) => (/^# /.test(x) ? <h3 key={i} className="mb-3 text-lg font-semibold text-ink">{line(x.slice(2))}</h3> : /^• /.test(x) ? <ul key={i} className="mb-4 list-disc space-y-1.5 pl-6 text-[16px] leading-7 text-ink-strong">{x.split('\n').map((y, k) => <li key={k}>{line(y.replace(/^• /, ''))}</li>)}</ul> : <p key={i} className={className}>{line(x)}</p>))}</>;
}
