/** The pictures a customer sent with what he asks for: up to ten. A press adds one, the X takes one out, a press on one shows it big. */
import { useState } from 'react';
import { ImagePlus, Plus, X } from 'lucide-react';
import { MOST_PHOTOS, nextShot, SHOTS } from '@/data/more/field';
import { COLORS } from '@/data/people';
import { useStore } from '@/store/useStore';
import { FileLook } from '@/modules/media/Media';
import { PickFiles } from '@/modules/payments/components/Extras';
import { PhotoArt } from '@/modules/sites/PhotoArt';
import { cx } from '@/utils';

const nr = (p: string) => Math.max(0, SHOTS.includes(p) ? SHOTS.indexOf(p) : Number(p.match(/\d+/)?.[0] ?? 0));
/** One of them: his own, one out of Media Storage, or a quiet drawing in the place of a photo with what's to be seen on it. */
export function Shot({ photo, about, height, bare }: { photo: string; /** what the request is for */ about: string; height: number; /** without the words on it */ bare?: boolean }) {
  const f = useStore((s) => s.files.find((x) => x.id === photo));
  if (photo.startsWith('data:')) return <img src={photo} alt={about} className="w-full object-cover" style={{ height }} />; if (f) return <FileLook f={f} height={height} />;
  return <span className={cx('relative block', nr(photo) % 2 === 1 && '[&_svg:first-child]:-scale-x-100')}><PhotoArt words={about} color={COLORS[(nr(photo) * 3 + about.length) % COLORS.length]} height={height} />{!bare && <span data-shot className="absolute inset-x-0 bottom-0 truncate bg-ink/55 px-2 py-0.5 text-left text-xs text-white">{photo}</span>}</span>;
}
/** `onChange` missing = they're only looked at. */
export function Photos({ list, about, onChange, tour }: { list: string[]; about: string; onChange?: (l: string[]) => void; tour: string }) {
  const [big, setBig] = useState<number | null>(null), [pick, setPick] = useState(false), full = list.length >= MOST_PHOTOS;
  return (
    <div data-tour={tour}>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
        {list.map((p, i) => <span key={p.slice(-40) + i} className="relative block"><button type="button" aria-label={p.startsWith('data:') ? `Picture ${i + 1}` : p} data-tour={`${tour}.one`} onClick={() => setBig(i)} className="block w-full overflow-hidden rounded-lg border border-line"><Shot photo={p} about={about} height={76} /></button>{onChange && <button type="button" aria-label={`Take out picture ${i + 1}`} data-tour={`${tour}.out`} onClick={() => onChange(list.filter((_, k) => k !== i))} className="absolute -right-1.5 -top-1.5 grid h-6 w-6 place-items-center rounded-full border border-line bg-surface text-ink-gray shadow-xs hover:text-bad"><X size={13} /></button>}</span>)}
        {onChange && !full && <button type="button" data-tour={`${tour}.add`} onClick={() => onChange([...list, nextShot(list)])} className="grid h-[78px] place-items-center rounded-lg border border-dashed border-line-strong text-13 font-medium text-brand-link hover:bg-brand-soft"><span className="flex flex-col items-center gap-0.5"><ImagePlus size={20} />Add photo</span></button>}
      </div>
      {onChange ? <p className="mt-1.5 flex items-center gap-3 text-xs text-ink-gray">{list.length} of {MOST_PHOTOS}{!full && <button type="button" data-tour={`${tour}.pick`} onClick={() => setPick(true)} className="inline-flex items-center gap-1 font-medium text-brand-link"><Plus size={12} />From Media Storage</button>}</p> : !list.length && <p className="text-sm text-ink-gray">No pictures.</p>}
      {pick && onChange && <PickFiles title="Add photos" pictures taken={list} onPick={(x) => { if (list.length < MOST_PHOTOS) onChange([...list, x.id]); }} onClose={() => setPick(false)} />}
      {big !== null && list[big] && <button type="button" aria-label="Close the picture" data-tour={`${tour}.big`} onClick={() => setBig(null)} className="mt-2 block w-full overflow-hidden rounded-lg border border-line"><Shot photo={list[big]} about={about} height={240} /></button>}
    </div>
  );
}
