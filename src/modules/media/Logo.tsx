/** A logo or an icon: a picture out of Media, one that's put in, or one made out of the letters of his name. The value is kept as one word: a file's id, a picture ("data:"), or "letters:AB|round|#155eef". */
import { useState } from 'react';
import { Images, Type, Upload } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { usePref } from '@/modules/settings/usePref';
import { onColor } from '@/modules/payments/lib/words';
import { PickFiles } from '@/modules/payments/components/Extras';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { FileLook } from './Media';
import { UploadWindow } from './Upload';

const SHAPES = ['round', 'square', 'line', 'wide'] as const;
/** Drawn out of his letters, so it's sharp at every size. */
export function Letters({ spec, size, wide }: { spec: string; size: number; wide?: boolean }) {
  const [text = '', shape = 'square', color = '#155eef'] = spec.replace(/^letters:/, '').split('|'), open = shape === 'line', big = shape === 'wide' || wide;
  return <span role="img" aria-label={text} className={cx('inline-grid shrink-0 place-items-center overflow-hidden whitespace-nowrap font-bold leading-none', shape === 'round' ? 'rounded-full' : 'rounded-[24%]')} style={{ height: size, width: big ? undefined : size, minWidth: size, padding: big ? `0 ${size * 0.24}px` : 0, fontSize: size * (big ? 0.42 : text.length > 2 ? 0.32 : 0.42), background: open ? '#fff' : color, color: open ? color : onColor(color), border: open ? `${Math.max(2, size * 0.06)}px solid ${color}` : undefined }}>{text}</span>;
}
export function LogoArt({ v, size, className }: { v: string; size: number; className?: string }) {
  const f = useStore((s) => s.files.find((x) => x.id === v));
  if (v.startsWith('letters:')) return <Letters spec={v} size={size} />;
  return <span data-logo className={cx('inline-block shrink-0 overflow-hidden rounded-lg bg-white', className)} style={{ height: size, width: size }}>{/^(data|blob):/.test(v) ? <img src={v} alt="" className="h-full w-full object-contain" /> : f ? <FileLook f={f} height={size} /> : null}</span>;
}
/** The mark that stands in a head: what he picked, or his letters as always. */
export function Head({ v, size, plain }: { v: string; size: number; plain?: string }) {
  const a = useStore((s) => s.account); return v ? <LogoArt v={v} size={size} /> : <span className={cx('grid shrink-0 place-items-center rounded-lg font-bold', plain ?? 'bg-white/20')} style={{ height: size, width: size, fontSize: size * 0.36 }}>{a.logoText}</span>;
}
/** One line in a settings page: how it looks now, and the ways to change it. */
export function LogoLine({ id, title, line, onSet }: { id: string; title: string; line: string; onSet?: (v: string) => void }) {
  const a = useStore((s) => s.account), say = useStore((s) => s.pushToast), [v, setV] = usePref<string>(id, ''), [win, setWin] = useState<'' | 'media' | 'up' | 'letters'>(''), put = (x: string) => { setV(x); onSet?.(x); setWin(''); say({ title: x ? `${title} is in` : `${title} is out`, variant: x ? 'success' : 'info' }); };
  const [text, setText] = useState(a.logoText), [shape, setShape] = useState<string>('square'), [color, setColor] = useState(a.color), icon = /icon/.test(id), kinds = SHAPES.filter((k) => !icon || k !== 'wide'), spec = (k: string) => `letters:${(k === 'wide' ? a.name : text).slice(0, k === 'wide' ? 26 : 3)}|${k}|${color}`;
  return (
    <div className="flex flex-wrap items-center gap-4" data-tour={id}>
      <Head v={v} size={56} plain="bg-surface-sunken text-ink-gray" /><span className="min-w-[150px] flex-1 text-sm"><b className="block font-medium text-ink">{title}</b><span className="block text-13 text-ink-gray">{line}</span></span>
      <span className="flex flex-wrap gap-2"><Button size="sm" variant="secondary" aria-label={`${title}: from Media`} onClick={() => setWin('media')}><Images size={14} />Media</Button><Button size="sm" variant="secondary" aria-label={`${title}: upload`} onClick={() => setWin('up')}><Upload size={14} />Upload</Button><Button size="sm" variant="secondary" aria-label={`${title}: from your name`} onClick={() => setWin('letters')}><Type size={14} />From your name</Button>{v && <Button size="sm" variant="ghost" aria-label={`${title}: take it out`} onClick={() => put('')}>Take it out</Button>}</span>
      {win === 'media' && <PickFiles title={title} pictures taken={v ? [v] : []} onPick={(f) => put(f.id)} onClose={() => setWin('')} />}
      {win === 'up' && <UploadWindow title={title} pictures folder="Logos" onDone={(l) => put(l[0].id)} onClose={() => setWin('')} />}
      {win === 'letters' && <Modal open onClose={() => setWin('')} title={`${title} from your name`} size="sm" footer={<><Button variant="secondary" size="lg" onClick={() => setWin('')}>Cancel</Button><Button size="lg" disabled={!text.trim()} data-tour="media.lettersTake" onClick={() => put(spec(shape))}>Take this one</Button></>}><div className="space-y-4"><label className="block text-sm font-medium text-ink">Letters<input aria-label="Letters" value={text} maxLength={3} onChange={(e) => setText(e.target.value.toUpperCase())} className="mt-1.5 h-10 w-full rounded-lg border border-line-strong bg-surface px-3 text-sm outline-none focus:border-brand" /></label><div role="radiogroup" aria-label="Shape" className="flex flex-wrap items-center gap-3">{kinds.map((k) => <button key={k} type="button" role="radio" aria-label={{ round: 'A circle', square: 'A square', line: 'Only a line', wide: 'The whole name' }[k]} aria-checked={shape === k} onClick={() => setShape(k)} className={cx('max-w-full overflow-hidden rounded-xl border-2 p-3', shape === k ? 'border-brand' : 'border-line')}><Letters spec={spec(k)} size={k === 'wide' ? 44 : 60} /></button>)}</div><label className="flex items-center gap-3 text-sm font-medium text-ink">Color<input type="color" aria-label="Color of the letters" value={color} onChange={(e) => setColor(e.target.value)} className="h-9 w-12 cursor-pointer rounded border border-line-strong bg-surface p-1" /></label></div></Modal>}
    </div>
  );
}
