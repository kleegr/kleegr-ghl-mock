/** One picture for a person or a service: out of Media Storage, or his own. */
import { useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { FileLook } from '@/modules/media/Media';
import { PickFiles } from '@/modules/payments/components/Extras';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';

/** Drawn at 96 and made as small as it has to be, so what's on it stays whole. */
export function Picture({ id, size, round, className }: { id: ID; size: number; round?: boolean; className?: string }) {
  const f = useStore((s) => s.files.find((x) => x.id === id)); if (!f && !id.startsWith('data:')) return null;
  return <span aria-hidden className={cx('relative inline-block shrink-0 overflow-hidden', round ? 'rounded-full' : 'rounded-lg', className)} style={{ width: size, height: size }}>{id.startsWith('data:') ? <img src={id} alt="" className="h-full w-full object-cover" /> : <span className="absolute left-0 top-0 block origin-top-left" style={{ width: 96, height: 96, transform: `scale(${size / 96})` }}><FileLook f={f!} height={96} /></span>}</span>;
}
export function PicturePick({ value, onChange, children, tour, label }: { value?: ID; onChange: (id?: ID) => void; /** what stands there without one */ children: React.ReactNode; tour: string; label: string }) {
  const [pick, setPick] = useState(false);
  return (
    <div className="flex items-center gap-3">{children}
      <Button size="sm" variant="secondary" data-tour={tour} onClick={() => setPick(true)}><ImagePlus size={14} />{value ? `Change ${label}` : `Add ${label}`}</Button>{value && <button type="button" aria-label={`Take out the ${label}`} onClick={() => onChange(undefined)} className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken hover:text-bad"><X size={15} /></button>}
      {pick && <PickFiles title={label[0].toUpperCase() + label.slice(1)} pictures taken={value ? [value] : []} onPick={(x) => { onChange(x.id); setPick(false); }} onClose={() => setPick(false)} />}
    </div>
  );
}
