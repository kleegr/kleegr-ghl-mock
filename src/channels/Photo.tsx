/** A photo somebody sent is a photo: a real one by its name (photos.ts), one from Media Storage, otherwise drawn from its name, and on the one page rather none than a drawn one. Pressed it stands big, like in WhatsApp. Everything else that hangs on a message stays a paper. */
import { useState } from 'react';
import { X } from 'lucide-react';
import { out } from '@/canvas/home';
import { Shot } from '@/modules/build/Shot';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { one } from '@/one';
import { photoOf } from './photos';

const wordsOf = (name: string) => name.replace(/\.\w+$/, '').replace(/[-_]+/g, ' ');

export function Photo({ name, width = 262, height = 190, className }: { name: string; width?: number; height?: number; className?: string }) {
  const [big, setBig] = useState(false), look = useStore((s) => s.files.find((f) => f.name === name && f.kind === 'picture')?.look), color = useStore((s) => s.account.color) ?? '#155eef', src = look ?? wordsOf(name), real = photoOf(name); if (!real && !look && one) return null;
  return <>
    <button type="button" data-photo aria-label={`Photo: ${wordsOf(name)}`} onClick={() => setBig(true)} className={cx('block max-w-full overflow-hidden rounded-[6px] bg-white', className)} style={{ width }}>{real ? <img src={real} alt="" className="block w-full object-cover" style={{ height }} /> : <Shot src={src} color={color} height={height} />}</button>
    {big && out(<div data-photo-big role="dialog" aria-modal="true" aria-label="Photo" onClick={() => setBig(false)} className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-8"><div className="w-full max-w-[760px] overflow-hidden rounded-lg bg-white" onClick={(e) => e.stopPropagation()}>{real ? <img src={real} alt="" className="block max-h-[70vh] w-full object-contain" /> : <Shot src={src} color={color} height={500} />}</div><button type="button" aria-label="Close the photo" onClick={() => setBig(false)} className="absolute right-5 top-5 grid h-11 w-11 place-items-center rounded-full bg-black/40 text-white hover:bg-black/60"><X size={24} /></button></div>)}
  </>;
}
