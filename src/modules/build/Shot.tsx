/** A picture in something he builds, and the window where he picks one: his files, what he made in Creator Studio, a new one from this device, or one drawn from a few words. */
import { useState } from 'react';
import { ImagePlus, Sparkles } from 'lucide-react';
import { one } from '@/one';
import { useStore } from '@/store/useStore';
import { nowIso } from '@/store/base';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { Drawer, Field, INPUT, say } from '../office/kit';
import { Film } from '@/channels/film';
import { filmOf, isFilm } from '@/channels/art';
import { PhotoArt } from '../sites/PhotoArt';
import { listOf } from '../studio/make';

export const isReal = (src?: string) => !!src && /^(data:|blob:|https?:)/.test(src);
export function Shot({ src, color, height, alt, fit }: { src?: string; color: string; height?: number; alt?: string; fit?: boolean }) {
  if (isFilm(src)) return <div className="overflow-hidden" style={{ height: height || 220 }}><Film src={src!} /></div>;
  if (src?.startsWith('blob:')) return <video src={src} muted playsInline preload="metadata" className="block w-full object-cover" style={{ height: height || undefined }} />;
  if (isReal(src)) return <img src={src} alt={alt ?? ''} className={cx('block w-full', !fit && 'object-cover')} style={{ height: height || undefined }} />;
  return <PhotoArt words={src || 'picture'} color={color} height={height || 200} />;
}
/** His own picture, made smaller on the way in, so that it can stay. */
export const smaller = (file: Blob, most = 1000) => new Promise<string>((done) => { const img = new Image(), url = URL.createObjectURL(file); img.onload = () => { const k = Math.min(1, most / Math.max(img.width, img.height)), c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d')?.drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); done(c.toDataURL('image/jpeg', 0.8)); }; img.src = url; });

export function PicturePick({ onClose, take, video }: { onClose: () => void; take: (src: string, name: string) => void; video?: boolean }) {
  const files = useStore((s) => s.files), color = useStore((s) => s.account.color), trade = useStore((s) => s.account.trade), goods = useStore((s) => s.products), [from, setFrom] = useState<'files' | 'made' | 'ai'>('files'), [words, setWords] = useState(''), made = listOf(useStore.getState()), l = files.filter((f) => f.kind === (video ? 'video' : 'picture')), done = (src: string, name: string) => { take(src, name); onClose(); };
  const card = 'overflow-hidden rounded-lg border border-line text-left hover:border-brand';
  return (
    <Drawer open width={640} onClose={onClose} title={video ? 'Pick a video' : 'Pick a picture'} tour="build.pictures">
      <div className="mb-4 flex flex-wrap items-center gap-1.5">{([['files', 'Media Storage'], ['made', 'Creator Studio'], ['ai', 'Create with AI']] as const).map(([k, v]) => <button key={k} type="button" aria-pressed={from === k} onClick={() => setFrom(k)} className={cx('h-9 rounded-md px-3 text-sm font-medium', from === k ? 'bg-brand-soft text-brand-link' : 'text-ink-muted hover:bg-surface-sunken')}>{v}</button>)}<span className="flex-1" />{!one && <label className="inline-flex h-9 cursor-pointer items-center gap-2 rounded-md border border-line-strong px-3 text-sm font-semibold text-ink-strong hover:bg-surface-sunken"><ImagePlus size={15} />Upload<input type="file" accept={video ? 'video/*' : 'image/*'} className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (!f) return; const keep = (src: string) => { useStore.getState().addTo('files', { name: f.name, folder: 'Pictures', kind: video ? 'video' : 'picture', kb: Math.max(1, Math.round(f.size / 1024)), at: nowIso(), look: video ? src : f.name }); done(src, f.name); say('Uploaded', 'It stands in Media Storage too.'); }; if (video) keep(URL.createObjectURL(f)); /* it really plays */ else void smaller(f).then(keep); }} /></label>}</div>
      {from === 'files' && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{[...l.map((f) => { const x = f.look ?? f.name; return [video && !isReal(x) && !x.startsWith('design:') ? filmOf(x) : x, f.name]; }), ...(video ? goods.filter((p) => p.price > 0).slice(0, 6).map((p) => [filmOf(p.name), `${p.name}.mp4`]) : goods.slice(0, 6).map((p) => [p.name, p.name]))].map(([src, name], i) => <button key={src + i} type="button" data-tour="build.picture" onClick={() => done(src, name)} className={card}>{isFilm(src) ? <span className="relative block h-[150px]"><Film src={src} still /><span className="absolute bottom-1.5 right-1.5 rounded bg-black/60 px-1.5 text-xs font-medium text-white">0:10</span></span> : <Shot src={src} color={color} height={110} />}<span className="block truncate px-2.5 py-2 text-13 font-medium text-ink">{name}</span></button>)}{video && !l.length && !goods.length && <p className="col-span-3 py-10 text-center text-sm text-ink-gray">No video yet. Press Upload.</p>}</div>}
      {from === 'made' && <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{made.map((d) => <button key={d.id} type="button" onClick={() => done(`design:${d.id}`, d.name)} className={card}><Shot src={`design:${d.id}`} color={color} height={130} /><span className="block truncate px-2.5 py-2 text-13 font-medium text-ink">{d.name}</span></button>)}{!made.length && <p className="col-span-3 py-10 text-center text-sm text-ink-gray">Nothing made in Creator Studio yet.</p>}</div>}
      {from === 'ai' && <div className="space-y-4"><Field label="What should it show?"><span className="flex gap-2"><input autoFocus className={INPUT} value={words} onChange={(e) => setWords(e.target.value)} placeholder={goods[1]?.name ?? trade} /><Button className="!border-[#6938ef] !bg-[#6938ef]" disabled={!words.trim()} onClick={() => done(video ? filmOf(words) : words.trim(), words.trim())}><Sparkles size={15} />Create</Button></span></Field>{!!words.trim() && (video ? <div className="mx-auto h-[380px] w-[214px] overflow-hidden rounded-xl"><Film key={words} src={filmOf(words)} /></div> : <Shot src={words} color={color} height={220} />)}</div>}
    </Drawer>
  );
}
