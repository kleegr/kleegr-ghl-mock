/** One answer of Ask AI: the plain sentence first, then the parts, a table that opens each record, and what to ask next. */
import { useState, type ReactNode } from 'react';
import { ArrowUpRight, Check, Copy, RotateCcw } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import type { Answer } from '@/types';
import { cx } from '@/utils';
import { Pill, stands, useOpen } from './parts';

export function AskAnswer({ answer, last, onAsk, onAgain, foot }: { answer: Answer; last?: boolean; onAsk: (q: string) => void; onAgain?: () => void; /** The thumbs. */ foot?: ReactNode }) {
  const open = useOpen(), [all, setAll] = useState(false), [copied, setCopied] = useState(false), t = answer.table, rows = t ? (all ? t.rows : t.rows.slice(0, 6)) : [], right = new Set(t?.right ?? []), can = (path?: string) => !!path && (stands(path) || path.startsWith('/field-services'));
  const text = [answer.say, ...(answer.lines ?? []), ...(t ? [t.head.join('\t'), ...t.rows.map((r) => r.cells.join('\t'))] : [])].join('\n'), copy = () => { void navigator.clipboard?.writeText(text).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); }, () => undefined); };
  return (
    <div className="space-y-3" data-tour="ask.answer">
      <p className="text-[15px] font-medium leading-6 text-ink">{answer.say}</p>
      {answer.lines && <ul className="list-disc space-y-1 pl-5 text-sm leading-[22px] text-ink">{answer.lines.map((l) => <li key={l}>{l}</li>)}</ul>}
      {t && t.rows.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-line">
          <div className="overflow-x-auto"><table className="w-full text-sm">
            <thead><tr>{t.head.map((h, i) => <th key={i} className={cx('h-9 whitespace-nowrap border-b border-line bg-surface-sunken px-3 text-13 font-semibold text-ink-muted', right.has(i) ? 'text-right' : 'text-left')}>{h}</th>)}</tr></thead>
            <tbody>{rows.map((r) => { const go = can(r.go?.path) ? r.go : undefined; return <tr key={r.id} data-id={r.id} onClick={go ? () => open(go) : undefined} className={cx('border-b border-line last:border-0', go && 'cursor-pointer hover:bg-surface-sunken')}>{r.cells.map((c, i) => <td key={i} className={cx('px-3 py-2 align-top', right.has(i) ? 'whitespace-nowrap text-right tabular-nums' : '', i === 0 && go ? 'font-medium text-brand-link' : 'text-ink')}>{c}</td>)}</tr>; })}</tbody>
          </table></div>
          {t.rows.length > 6 && <button type="button" onClick={() => setAll(!all)} className="block w-full border-t border-line bg-surface py-2 text-center text-13 font-medium text-brand-link hover:bg-surface-sunken">{all ? 'Show fewer' : `Show all ${t.rows.length}`}</button>}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-1.5">
        {answer.open && can(answer.open.path) && <Button size="sm" variant="secondary" className="mr-1.5 rounded-lg" onClick={() => open(answer.open!)} data-tour="ask.open">{answer.open.label}<ArrowUpRight size={14} /></Button>}
        <button type="button" onClick={copy} aria-label={copied ? 'Copied' : 'Copy the answer'} title="Copy" className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-ink">{copied ? <Check size={15} className="text-good" /> : <Copy size={15} />}</button>
        {onAgain && <button type="button" onClick={onAgain} aria-label="Ask it again" title="Ask it again" className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-ink"><RotateCcw size={15} /></button>}{foot}
      </div>
      {last && answer.next.length > 0 && <div>{!answer.topic && <p className="mb-2 text-sm text-ink-muted">Three things I can:</p>}<div className="flex flex-wrap gap-2" data-tour="ask.next">{answer.next.map((q) => <Pill key={q} onClick={() => onAsk(q)}>{q}</Pill>)}</div></div>}
    </div>
  );
}
