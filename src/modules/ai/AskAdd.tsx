/** Beside the words of a question: the + that adds a customer or a page to it, and the microphone. */
import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, Mic, Plus, UserRound, X } from 'lucide-react';
import type { ID } from '@/types';
import { useMenu } from '@/components/shell/useMenu';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { Pop } from '@/modules/field/bits';
import type { Added } from './askNow';
import { PAGES } from './askPages';
import { nameOf } from './askRead';
import { MoreAdds } from './more/AskMore';
import { Chip } from './parts';
import { canListen, listen } from './listen';
import { FileFace, FilesSide, FilesSign } from './files/FilePick';

/** The pages of his own menu that have something to count, each once. */
function usePages() { const { groups } = useMenu(), l = groups.flatMap((g) => (g.path ? [{ path: g.path, label: g.label }] : g.pages.map((p) => ({ path: p.path, label: p.label })))); return l.filter((p, i) => PAGES[p.path] && l.findIndex((x) => x.label === p.label) === i); }

export function AddMenu({ onAdd }: { onAdd: (x: Added) => void }) {
  const contacts = useStore((s) => s.contacts), pages = usePages(), [side, setSide] = useState<'who' | 'page' | 'file' | null>(null), [q, setQ] = useState(''), hit = (w: string) => w.toLowerCase().includes(q.trim().toLowerCase()), row = 'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-ink hover:bg-surface-sunken';
  const l: { id: string; name: string; line?: string; add: Added }[] = side === 'who' ? contacts.map((c) => ({ id: c.id, name: `${c.firstName} ${c.lastName}`.trim(), line: c.town, add: { who: c.id } })) : pages.map((p) => ({ id: p.path, name: p.label, add: { page: p.path } })), found = l.filter((x) => hit(x.name));
  return (
    <Pop label="Add to the question" width={272} button={(toggle, open) => <button type="button" aria-label="Add a file, a customer or a page" title="Add a file, a customer or a page" aria-haspopup="menu" aria-expanded={open} data-tour="ask.add" onClick={() => { setSide(null); setQ(''); toggle(); }} className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-ink-strong hover:bg-surface-sunken"><Plus size={17} /></button>}>
      {(close) => !side ? <>{([['file', FilesSign, 'Add files or photos'], ['who', UserRound, 'Add a customer'], ['page', FileText, 'Add a page']] as const).map(([id, Icon, label]) => <button key={id} type="button" role="menuitem" data-tour={`ask.add.${id}`} onClick={() => setSide(id)} className={row}><Icon size={16} className="text-ink-gray" /><span className="flex-1">{label}</span><ChevronRight size={15} className="text-ink-gray" /></button>)}<MoreAdds onDone={close} /></> : side === 'file' ? <><button type="button" onClick={() => setSide(null)} className="flex h-9 w-full items-center gap-1.5 rounded-md px-1.5 text-sm font-semibold text-ink hover:bg-surface-sunken"><ChevronLeft size={16} />Add files or photos</button><FilesSide onFile={(file) => { onAdd({ file }); close(); }} /></> : <>
        <div className="flex items-center gap-1 p-1"><button type="button" aria-label="Back" onClick={() => { setSide(null); setQ(''); }} className="grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><ChevronLeft size={16} /></button><input autoFocus aria-label={side === 'who' ? 'Search customers' : 'Search pages'} placeholder={side === 'who' ? 'Search customers' : 'Search pages'} value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && found[0]) { onAdd(found[0].add); close(); } }} className="field h-8" /></div>
        <div className="max-h-[232px] overflow-y-auto">{found.map((x) => <button key={x.id} type="button" role="menuitem" data-id={x.id} onClick={() => { onAdd(x.add); close(); }} className={row}><span className="min-w-0 flex-1 truncate">{x.name}</span>{x.line && <span className="truncate text-xs text-ink-gray">{x.line}</span>}</button>)}{!found.length && <p className="px-2.5 py-4 text-center text-13 text-ink-gray">Nothing with these letters</p>}</div></>}
    </Pop>
  );
}
/** What was added, each with an x. */
export function AddedChips({ add, onChange }: { add: Added; onChange: (x: Added) => void }) {
  const s = useStore(), pages = usePages(), page = pages.find((p) => p.path === add.page); if (!add.who && !add.page && !add.file) return null;
  return <div className="flex flex-wrap gap-1.5 px-3 pt-3" data-tour="ask.added">{add.file && <span className="relative w-fit max-w-full pr-7"><FileFace id={add.file} /><button type="button" aria-label="Take the file out" onClick={() => onChange({ ...add, file: undefined })} className="absolute right-0 top-0 grid h-6 w-6 place-items-center rounded-full bg-surface text-ink-gray shadow-xs hover:text-ink"><X size={13} /></button></span>}{add.who && <Chip label={`Take ${nameOf(s, add.who)} out`} onRemove={() => onChange({ ...add, who: undefined })}><span className="flex items-center gap-1.5"><UserRound size={13} />{nameOf(s, add.who as ID)}</span></Chip>}{page && <Chip label={`Take ${page.label} out`} onRemove={() => onChange({ ...add, page: undefined })}><span className="flex items-center gap-1.5"><FileText size={13} />{page.label}</span></Chip>}</div>;
}
/** Talks the words into the box. It isn't there when the browser can't listen. */
export function MicButton({ words, onWords, onWhy }: { words: string; onWords: (w: string) => void; onWhy: (why: string) => void }) {
  const [on, setOn] = useState(false), stop = useRef<(() => void) | null>(null); useEffect(() => () => stop.current?.(), []); if (!canListen()) return null;
  const go = () => { if (on) { stop.current?.(); return; } const before = words.trim(); onWhy(''); setOn(true); stop.current = listen((w) => onWords(before ? `${before} ${w}` : w.replace(/^[a-z]/, (x) => x.toUpperCase())), (why) => { stop.current = null; setOn(false); if (why) onWhy(why); }); };
  return <button type="button" aria-label={on ? 'Stop listening' : 'Say it'} title={on ? 'Stop listening' : 'Say it'} aria-pressed={on} data-tour="ask.mic" onClick={go} className={cx('grid h-8 w-8 shrink-0 place-items-center rounded-full', on ? 'animate-pulse bg-bad-soft text-bad' : 'text-ink-strong hover:bg-surface-sunken')}><Mic size={17} /></button>;
}
