/** The files behind the + of Ask AI: one from the computer or the camera, one that's ready, one of his Media or his Documents. And how one looks beside a question. */
import { useRef, useState } from 'react';
import { Camera, FileLock2, FileSpreadsheet, FileText, FolderOpen, ImageIcon, PenLine, Upload } from 'lucide-react';
import { useStore } from '@/store/useStore';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { fileOf, fromMedia, fromPaper, keepFile, ready, shots, takeFile, type FileKind, type Put } from './files';
import { HandNote } from './HandNote';

export const SIGN: Record<FileKind, typeof FileText> = { sheet: FileSpreadsheet, text: FileText, note: PenLine, photo: ImageIcon, closed: FileLock2 };
const ROW = 'flex w-full items-center gap-2.5 rounded-md px-2.5 py-2 text-left text-sm text-ink hover:bg-surface-sunken';
const Head = ({ children }: { children: string }) => <p className="px-2.5 pb-1 pt-2.5 text-xs font-semibold text-ink-gray">{children}</p>;
/** The two buttons that bring in one of his own. */
export function OwnFile({ onFile }: { onFile: (f: Put) => void }) {
  const pick = useRef<HTMLInputElement>(null), shot = useRef<HTMLInputElement>(null), take = (l: FileList | null) => { const f = l?.[0]; if (f) void takeFile(f).then(onFile); };
  return <><button type="button" role="menuitem" data-tour="ask.file.own" onClick={() => pick.current?.click()} className={ROW}><Upload size={16} className="text-ink-gray" />From this computer or phone</button><button type="button" role="menuitem" data-tour="ask.file.photo" onClick={() => shot.current?.click()} className={ROW}><Camera size={16} className="text-ink-gray" />Take a photo</button>
    <input ref={pick} type="file" aria-label="A file from this computer or phone" className="sr-only" tabIndex={-1} onChange={(e) => { take(e.target.files); e.target.value = ''; }} /><input ref={shot} type="file" accept="image/*" capture="environment" aria-label="A photo" className="sr-only" tabIndex={-1} onChange={(e) => { take(e.target.files); e.target.value = ''; }} /></>;
}
export function FileList_({ onFile, tall }: { onFile: (f: Put) => void; tall?: boolean }) {
  const s = useStore(), [q, setQ] = useState(''), hit = (w: string) => w.toLowerCase().includes(q.trim().toLowerCase()), groups: [string, Omit<Put, 'at'>[]][] = [['Ready to try', ready(s)], ['From your Media', s.files.filter((f) => f.kind !== 'video').map((f) => fromMedia(s, f)).sort((a, b) => +(a.kind === 'photo') - +(b.kind === 'photo'))], ['From your Documents', s.papers.filter((d) => d.status !== 'archived').map((d) => fromPaper(s, d))]], shown = groups.map(([g, l]) => [g, l.filter((f) => hit(f.name)).slice(0, q ? 20 : 8)] as const).filter(([, l]) => l.length);
  return <><div className="px-1 pt-1"><input aria-label="Search your files" placeholder="Search your files" value={q} onChange={(e) => setQ(e.target.value)} className="field h-8" /></div><div className={cx('overflow-y-auto', tall ? 'max-h-[420px]' : 'max-h-[300px]')}>{shown.map(([g, l]) => <div key={g}><Head>{g}</Head>{l.map((f) => { const I = SIGN[f.kind]; return <button key={f.id} type="button" role="menuitem" data-id={f.id} onClick={() => onFile(keepFile(f))} className={ROW}><I size={16} className="shrink-0 text-ink-gray" /><span className="min-w-0 flex-1 truncate">{f.kind === 'note' ? 'An order written by hand' : f.name}</span></button>; })}</div>)}{!shown.length && <p className="px-2.5 py-4 text-center text-13 text-ink-gray">No file with these letters</p>}</div></>;
}
export const FilesSide = ({ onFile }: { onFile: (id: ID) => void }) => <div data-tour="ask.files"><OwnFile onFile={(f) => onFile(f.id)} /><FileList_ onFile={(f) => onFile(f.id)} /></div>;

/** The file on the question: a sign and its name, the paper or the photo itself. */
export function FileFace({ id }: { id?: ID }) {
  const f = useStore((s) => fileOf(s, id)), [big, setBig] = useState(false); if (!f) return null; const I = SIGN[f.kind], src = shots.get(f.id);
  if (f.note) return <button type="button" data-tour="ask.note" aria-label={big ? 'Make the paper smaller' : 'Make the paper bigger'} onClick={() => setBig(!big)} className={cx('mb-1.5 ml-auto block overflow-hidden rounded-lg border border-line shadow-card', big ? 'w-full max-w-[460px]' : 'w-[260px]')}><HandNote note={f.note} className="block w-full" /></button>;
  return src ? <img src={src} alt={f.name} className="mb-1.5 ml-auto block max-h-56 rounded-lg border border-line" /> : <span className="mb-1.5 ml-auto flex w-fit items-center gap-2.5 rounded-lg border border-line bg-surface px-3 py-2 text-13 text-ink"><span className="grid h-8 w-8 place-items-center rounded-md bg-brand-soft text-brand"><I size={17} /></span><span><b className="block font-medium">{f.name}</b><span className="text-ink-gray">{f.kind === 'sheet' ? `${f.rows?.length ?? 0} lines` : f.kind === 'text' ? 'A text' : f.kind === 'photo' ? 'A picture' : 'Not opened'}</span></span></span>;
}
export const FilesSign = FolderOpen;
