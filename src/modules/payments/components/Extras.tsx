/** What a line on a bill or an estimate can have besides its price, as in the real one: a few words and pictures. And the papers that go along. */
import { useRef, useState } from 'react';
import { Paperclip, Upload, X } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { FileLook } from '@/modules/media/Media';
import { PhotoArt } from '@/modules/sites/PhotoArt';
import { useFrame } from '@/frame/parts';
import { one } from '@/one';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { AREA } from './parts';

/** A picture out of Media Storage, or one that was put in here. */
export function Pic({ id, size, words }: { id: string; size: number; /** What it's of, for a picture that came with a request. */ words?: string }) {
  const f = useStore((s) => s.files.find((x) => x.id === id));
  return <span className="block shrink-0 overflow-hidden rounded-md border border-line" style={{ width: size, height: size }}>{id.startsWith('data:') ? <img src={id} alt="" className="h-full w-full object-cover" /> : f ? <FileLook f={f} height={size - 2} /> : <PhotoArt words={words ?? id} color="#155eef" height={size - 2} />}</span>;
}
/** Small enough to stay in the page. */
const small = (f: File) => new Promise<string>((ok, no) => { const i = new Image(), url = URL.createObjectURL(f); i.onload = () => { const k = Math.min(1, 480 / Math.max(i.width, i.height)), c = document.createElement('canvas'); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext('2d')!.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL('image/jpeg', 0.8)); }; i.onerror = no; i.src = url; });

/** Pick from what the business has already, or from this computer. On the booth's screen only the first, so nobody lands in Windows. */
export function PickFiles({ title, pictures, taken, onPick, onClose }: { title: string; pictures?: boolean; taken: string[]; onPick: (x: { id: string; name: string }) => void; onClose: () => void }) {
  const files = useStore((s) => s.files), say = useStore((s) => s.pushToast), booth = useFrame((s) => s.on) || one, input = useRef<HTMLInputElement>(null), l = files.filter((f) => !pictures || f.kind === 'picture');
  const own = async (f?: File) => { if (!f) return; if (!pictures) { onPick({ id: f.name, name: f.name }); return; } try { onPick({ id: await small(f), name: f.name }); } catch { say({ title: "That picture can't be opened", variant: 'info' }); } };
  return (
    <Modal open onClose={onClose} title={title} size="lg" footer={<>{!booth && <><input ref={input} type="file" accept={pictures ? 'image/*' : '.png,.jpg,.jpeg,.csv,.pdf'} hidden onChange={(e) => { void own(e.target.files?.[0]); e.target.value = ''; }} /><Button variant="secondary" className="mr-auto" onClick={() => input.current?.click()}><Upload size={15} />From this computer</Button></>}<Button onClick={onClose}>Done</Button></>}>
      <p className="mb-3 text-sm text-ink-muted">From your Media Storage</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4" data-tour="payments.pickFile">
        {l.map((f) => { const key = pictures ? f.id : f.name, on = taken.includes(key); return <button key={f.id} type="button" aria-pressed={on} disabled={on} onClick={() => onPick({ id: f.id, name: f.name })} className={cx('overflow-hidden rounded-lg border p-1.5 text-left', on ? 'border-brand bg-brand-soft' : 'border-line hover:border-brand')}><FileLook f={f} height={84} /><span className="mt-1.5 block truncate px-0.5 text-13 text-ink">{f.name}</span></button>; })}
      </div>
    </Modal>
  );
}

/** Under a line: the words, and the pictures below them. */
export function LineAbout({ about, photos, onAbout, onPhotos }: { about: string; photos: string[]; onAbout: (v: string) => void; onPhotos: (v: string[]) => void }) {
  const [pick, setPick] = useState(false);
  return (
    <div className="col-span-full md:pr-[212px]" data-tour="payments.lineAbout">
      <textarea aria-label="Description" rows={2} maxLength={1000} value={about} onChange={(e) => onAbout(e.target.value)} placeholder="Write something ..." className={AREA} />
      <p className="mt-0.5 text-right text-xs text-ink-gray">{about.length} / 1000</p>
      <p className="mb-1.5 text-13 font-medium text-ink-strong">Upload Images</p>
      <div className="flex flex-wrap gap-2">
        {photos.map((p, i) => <span key={p.slice(-40) + i} className="relative"><Pic id={p} size={56} /><button type="button" aria-label="Take this picture out" onClick={() => onPhotos(photos.filter((_, k) => k !== i))} className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full border border-line bg-surface text-ink-gray shadow-xs hover:text-bad"><X size={13} /></button></span>)}
        <button type="button" aria-label="Add a picture" data-tour="payments.addPhoto" onClick={() => setPick(true)} className="grid h-14 w-14 place-items-center rounded-md border border-line-strong text-brand hover:bg-brand-soft"><Upload size={20} /></button>
      </div>
      {pick && <PickFiles title="Upload Images" pictures taken={photos} onPick={(x) => onPhotos([...photos, x.id])} onClose={() => setPick(false)} />}
    </div>
  );
}

/** Up to ten papers that go along. */
export function Files({ files, onChange }: { files: string[]; onChange: (l: string[]) => void }) {
  const [pick, setPick] = useState(false);
  return (
    <div className="mb-3 space-y-2" data-tour="payments.files">
      {files.map((f) => <p key={f} className="flex h-10 items-center gap-2.5 rounded-lg border border-line px-3 text-sm text-ink"><Paperclip size={15} className="text-ink-gray" /><span className="min-w-0 flex-1 truncate">{f}</span><button type="button" aria-label={`Take out ${f}`} onClick={() => onChange(files.filter((x) => x !== f))} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-bad"><X size={15} /></button></p>)}
      <Button variant="secondary" disabled={files.length > 9} onClick={() => setPick(true)}><Upload size={15} />Add a file</Button>
      {pick && <PickFiles title="Add Attachment" taken={files} onPick={(x) => { if (!files.includes(x.name) && files.length < 10) onChange([...files, x.name]); }} onClose={() => setPick(false)} />}
    </div>
  );
}
