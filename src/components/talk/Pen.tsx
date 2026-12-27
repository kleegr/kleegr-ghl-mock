/** "Write with AI" under the message box: writes the answer to what he wrote, or says what stands in the box another way. What it did can be taken back. */
import { ArrowDownWideNarrow, Heart, Languages, PenLine, RotateCcw, SpellCheck, Undo2, X, type LucideIcon } from 'lucide-react';
import type { Contact } from '@/types';
import { Stars } from '@/components/shell/TopBar';
import { cx } from '@/utils';
import { askedWords, HOWS, type How } from './write';

const ICON: Record<How, LucideIcon> = { shorter: ArrowDownWideNarrow, friendlier: Heart, spelling: SpellCheck, spanish: Languages };
export function PenBox({ contact, text, onPick }: { contact: Contact; text: string; onPick: (how: How | 'answer') => void }) {
  const said = askedWords(contact.id), row = 'flex min-h-[42px] w-full items-center gap-2.5 rounded px-2.5 text-left text-sm font-medium text-ink hover:bg-surface-sunken disabled:text-ink-subtle disabled:hover:bg-transparent';
  return (
    <div data-pop data-tour="conversations.pen" role="menu" aria-label="Write with AI" className="animate-pop absolute bottom-full left-0 z-30 mb-1 w-[300px] rounded border border-line bg-surface p-1.5 shadow-pop">
      <button type="button" role="menuitem" onClick={() => onPick('answer')} className={cx(row, 'py-2 !text-[#5925dc]')}><PenLine size={17} className="shrink-0" /><span className="min-w-0 flex-1">{said ? 'Write the answer' : 'Write the message'}<span className="block truncate text-13 font-normal text-ink-gray">{said ? `To "${said}"` : `The first one to ${contact.firstName || contact.lastName}`}</span></span></button>
      <p className="mt-1 border-t border-line px-2.5 pb-1 pt-2 text-xs font-medium text-ink-gray">{text.trim() ? 'What stands in the box' : 'Write something first, then:'}</p>
      {HOWS.map(([id, words]) => { const Icon = ICON[id]; return <button key={id} type="button" role="menuitem" disabled={!text.trim()} onClick={() => onPick(id)} className={row}><Icon size={16} className={cx('shrink-0', text.trim() && 'text-ink-strong')} />{words}</button>; })}
    </div>);
}
/** Under the words it wrote. */
export function PenLineBar({ busy, note, more, onMore, onBack, onClose }: { busy?: boolean; note?: string; /** Another answer can be written. */ more?: boolean; onMore: () => void; onBack: () => void; onClose: () => void }) {
  const small = 'flex h-8 shrink-0 items-center gap-1.5 rounded px-2 text-13 font-semibold hover:bg-white/70';
  return (
    <p data-tour="conversations.penLine" aria-live="polite" className="mx-3 mb-2 flex flex-wrap items-center gap-x-1 gap-y-0.5 rounded-lg bg-ai-soft px-2.5 py-1 text-13 text-[#5925dc]">
      <Stars size={14} /><span className="min-w-0 flex-1 basis-[130px] py-1">{busy ? 'Writing...' : note ?? 'Written by AI. Read it before you send it.'}</span>
      {!busy && <>{more && <button type="button" onClick={onMore} className={small}><RotateCcw size={13} />Another one</button>}<button type="button" onClick={onBack} className={small}><Undo2 size={14} />Take it back</button><button type="button" onClick={onClose} aria-label="Close this line" className={cx(small, '!px-1.5')}><X size={14} /></button></>}
    </p>);
}
