/** Media Storage: logos, pictures of the work, papers. What's put in here shows up at the customer and in his portal. */
import { useState } from 'react';
import { FileSpreadsheet, FileText, Film, Folder, ImageIcon, LayoutGrid, List, Upload } from 'lucide-react';
import type { ID } from '@/types';
import type { MediaFile } from '@/data/office';
import { useStore } from '@/store/useStore';
import { usePagePath } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { copy, day, Dots, Drawer, Field, Find, INPUT, Page, say, Table } from '../office/kit';
import { PhotoArt } from '../sites/PhotoArt';
import { own, putFiles } from './own';
import { UploadWindow } from './Upload';

const ICON = { picture: ImageIcon, pdf: FileText, sheet: FileSpreadsheet, video: Film }, size = (kb: number) => (kb > 999 ? `${(kb / 1000).toFixed(1)} MB` : `${kb} KB`);
export function FileLook({ f, height }: { f: MediaFile; height: number }) {
  const a = useStore((s) => s.account), I = ICON[f.kind], src = own.get(f.id); if (src && f.kind === 'video') return <video src={src} muted className="w-full bg-black object-contain" style={{ height }} />; if (src) return <img src={src} alt={f.name} className="w-full object-cover" style={{ height }} />;
  if (/^logo/i.test(f.name)) return <div className="grid w-full place-items-center" style={{ height, background: /white/i.test(f.name) ? a.color : '#fff' }}><span className="grid h-14 w-14 place-items-center rounded-xl text-lg font-bold" style={/white/i.test(f.name) ? { background: '#fff', color: a.color } : { background: a.color, color: '#fff' }}>{a.logoText}</span></div>;
  return f.kind === 'picture' ? <PhotoArt words={f.look ?? f.name} color={a.color} height={height} /> : <div className="grid w-full place-items-center bg-surface-sunken text-ink-gray" style={{ height }}><I size={34} strokeWidth={1.400} /></div>;
}
export function Media() {
  const l = useStore((s) => s.files), contacts = useStore((s) => s.contacts), a = useStore((s) => s.account), { addTo, changeIn, dropFrom } = useStore.getState(), go = useGo(), [folder, setFolder] = useState(''), [find, setFind] = useState(''), [view, setView] = useState<'grid' | 'list'>('grid'), [open, setOpen] = useState<ID | null>(null), [over, setOver] = useState(false), [up, setUp] = useState(false);
  usePagePath('Media Storage'); const folders = [...new Set(l.map((f) => f.folder))], shown = l.filter((f) => (!folder || f.folder === folder) && f.name.toLowerCase().includes(find.toLowerCase())), x = l.find((f) => f.id === open), who = contacts.find((c) => c.id === x?.contactId);
  const added = (n: number) => { if (n) say(`${n} file${n === 1 ? '' : 's'} added`); }, put = (files: FileList | null) => added(putFiles([...(files ?? [])], folder).length);
  return (
    <Page tour="media.page" title="Media Storage" right={<><Find value={find} onChange={setFind} label="Search files" /><span className="flex rounded-md border border-line-strong p-0.5">{([['grid', LayoutGrid, 'Pictures'], ['list', List, 'List']] as const).map(([k, I, label]) => <button key={k} type="button" aria-label={label} aria-pressed={view === k} onClick={() => setView(k)} className={cx('grid h-8 w-8 place-items-center rounded', view === k ? 'bg-brand-soft text-brand-link' : 'text-ink-gray')}><I size={16} /></button>)}</span><Button data-tour="media.uploadButton" onClick={() => setUp(true)}><Upload size={15} />Upload</Button></>}>
      <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); put(e.dataTransfer.files); }} className={cx('mx-auto min-h-[400px] max-w-[1240px] rounded-lg', over && 'outline-dashed outline-2 outline-brand')}>
        <div data-tour="media.filters" className="mb-4 flex flex-wrap gap-2">{['', ...folders].map((f) => <button key={f} type="button" aria-pressed={folder === f} onClick={() => setFolder(f)} className={cx('flex h-9 items-center gap-2 rounded-md border px-3 text-sm font-medium', folder === f ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong')}><Folder size={15} />{f || 'All'}<span className="text-xs text-ink-gray">{f ? l.filter((y) => y.folder === f).length : l.length}</span></button>)}</div>
        <div data-tour="media.grid">{view === 'grid' ? <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">{shown.map((f) => <article key={f.id} data-tour="media.item" data-id={f.id} role="button" tabIndex={0} onClick={() => setOpen(f.id)} className="cursor-pointer overflow-hidden rounded-lg border border-line bg-surface shadow-card hover:border-brand"><FileLook f={f} height={118} /><div className="flex items-center gap-1 p-2.5"><span className="min-w-0 flex-1"><span className="block truncate text-13 font-medium text-ink">{f.name}</span><span className="text-xs text-ink-gray">{size(f.kb)}, {day(f.at)}</span></span><span onClick={(e) => e.stopPropagation()}><Dots items={[{ label: 'Open', run: () => setOpen(f.id) }, { label: 'Copy the link', run: () => copy(`${a.website}/files/${encodeURIComponent(f.name)}`, 'Link copied') }, { label: 'Delete', bad: true, run: () => dropFrom('files', f.id) }]} /></span></div></article>)}</div>
          : <Table rows={shown} step={15} onRow={(f) => setOpen(f.id)} cols={[{ head: 'Name', wide: true, cell: (f) => { const I = ICON[f.kind]; return <span className="flex items-center gap-2.5 font-medium"><I size={17} className="text-ink-gray" />{f.name}</span>; } }, { head: 'Folder', cell: (f) => f.folder }, { head: 'Size', right: true, cell: (f) => size(f.kb) }, { head: 'Added', cell: (f) => <span className="text-ink-muted">{day(f.at)}</span> }]} />}</div>
        {!shown.length && <p className="rounded-lg border border-dashed border-line-strong py-16 text-center text-sm text-ink-gray">Nothing here. Press Upload, or drop a file in.</p>}
        {up && <UploadWindow folder={folder} onDone={(n) => { setUp(false); added(n.length); }} onClose={() => setUp(false)} />}
        {x && <Drawer open onClose={() => setOpen(null)} title={x.name} foot={<><Button variant="ghost" className="!text-bad" onClick={() => { dropFrom('files', x.id); setOpen(null); }}>Delete</Button><Button onClick={() => copy(`${a.website}/files/${encodeURIComponent(x.name)}`, 'Link copied')}>Copy the link</Button></>}><div className="space-y-4"><div className="overflow-hidden rounded-lg border border-line"><FileLook f={x} height={260} /></div><Field label="Name"><input className={INPUT} value={x.name} onChange={(e) => changeIn('files', x.id, { name: e.target.value })} /></Field><Field label="Folder"><input className={INPUT} value={x.folder} onChange={(e) => changeIn('files', x.id, { folder: e.target.value })} /></Field><Field label="Belongs to" hint="Then it stands in his portal, too."><select className={INPUT} value={x.contactId ?? ''} onChange={(e) => changeIn('files', x.id, { contactId: e.target.value || undefined })}><option value="">Nobody</option>{contacts.map((c) => <option key={c.id} value={c.id}>{fullName(c)}</option>)}</select></Field>{who && <Button variant="secondary" size="sm" onClick={() => go('/contacts', ['contact', who.id])}>Open {fullName(who)}</Button>}</div></Drawer>}
      </div>
    </Page>
  );
}
