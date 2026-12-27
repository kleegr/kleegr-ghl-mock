/** The window behind every "Upload": a file from this computer, or at the show one of a few that are ready, so nobody lands in Windows. */
import { useRef, useState } from 'react';
import { ImageIcon, Upload } from 'lucide-react';
import type { MediaFile } from '@/data/office';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/primitives';
import { PhotoArt } from '@/modules/sites/PhotoArt';
import { nowIso } from '@/store/base';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { FileLook } from './Media';
import { putFiles } from './own';

/** Four pictures of his own trade, the way they come off a phone. */
const ready = (): { name: string; look: string; kb: number }[] => { const s = useStore.getState(); return s.products.filter((p) => p.name.length < 34).slice(0, 4).map((p, i) => ({ name: `${p.name.replace(/[^\w ]/g, '')}.jpg`, look: p.name, kb: 820 + i * 260 })); };
export function UploadWindow({ title = 'Upload', pictures, folder, media, onDone, onClose }: { title?: string; /** Only pictures. */ pictures?: boolean; folder?: string; /** Also what lies in Media Storage already. */ media?: boolean; /** What came in, and the files themselves when they're from this computer. */ onDone: (l: MediaFile[], raw: File[]) => void; onClose: () => void }) {
  const a = useStore((s) => s.account), files = useStore((s) => s.files), say = useStore((s) => s.pushToast), input = useRef<HTMLInputElement>(null), [over, setOver] = useState(false), [asked, setAsked] = useState(false), [l] = useState(ready), there = media ? files.filter((f) => f.kind === 'picture' && !/^logo/i.test(f.name)).slice(0, 8) : [];
  const take = (list: FileList | File[] | null) => { const raw = [...(list ?? [])] as File[], good = pictures ? raw.filter((f) => f.type.startsWith('image/') || /\.(png|jpe?g|webp|gif)$/i.test(f.name)) : raw; if (!raw.length) return; if (!good.length) { say({ title: 'That one is no picture', description: 'Try a photo.', variant: 'info' }); return; } onDone(putFiles(good, folder), good); };
  return (
    <Modal open onClose={onClose} title={title} footer={<Button variant="secondary" size="lg" onClick={onClose}>Cancel</Button>}>
      <div className="space-y-5" data-tour="media.upload">
        <div onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={(e) => { e.preventDefault(); setOver(false); take(e.dataTransfer.files); }} className={cx('rounded-xl border-2 border-dashed px-5 py-7 text-center', over ? 'border-brand bg-brand-soft' : 'border-line-strong bg-surface-sunken')}><Upload size={26} className="mx-auto text-ink-gray" /><p className="mt-2 text-sm font-medium text-ink">Drop your files in here</p><Button variant="secondary" className="mt-3" onClick={() => { setAsked(true); input.current?.click(); }}>Choose from this computer</Button>{asked && <p role="status" className="mt-2 text-13 text-ink-gray">Pick {pictures ? 'a picture' : 'your files'} in the window of your computer.</p>}<input ref={input} type="file" multiple={!pictures} accept={pictures ? 'image/*' : undefined} hidden aria-label="Files from this computer" onChange={(e) => { take(e.target.files); e.target.value = ''; }} /></div>
        <div><p className="mb-2 text-sm font-medium text-ink">Or take one that's ready</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{l.map((x) => <button key={x.name} type="button" aria-label={`Take ${x.name}`} onClick={() => onDone([useStore.getState().addTo('files', { name: x.name, folder: folder || 'Pictures', kind: 'picture', kb: x.kb, at: nowIso(), look: x.look })], [])} className="overflow-hidden rounded-lg border border-line text-left hover:border-brand"><PhotoArt words={x.look} color={a.color} height={76} /><span className="block truncate px-2 py-1.5 text-xs text-ink">{x.name}</span></button>)}{!l.length && <p className="col-span-full flex items-center gap-2 text-sm text-ink-gray"><ImageIcon size={16} />Nothing ready here.</p>}</div></div>
        {there.length > 0 && <div><p className="mb-2 text-sm font-medium text-ink">From your Media Storage</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{there.map((f) => <button key={f.id} type="button" data-id={f.id} onClick={() => onDone([f], [])} className="overflow-hidden rounded-lg border border-line text-left hover:border-brand"><FileLook f={f} height={76} /><span className="block truncate px-2 py-1.5 text-xs text-ink">{f.name}</span></button>)}</div></div>}
      </div>
    </Modal>
  );
}
