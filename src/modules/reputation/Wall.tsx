/** The reviews on the website: in the look of the first widget, with the videos he put there. */
import { useState } from 'react';
import { PlayCircle } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { Stars } from '../payments/more/shop';
import { Film } from '../memberships/more/Learn';
import { PhotoArt } from '../sites/PhotoArt';

export type Look = 'cards' | 'list' | 'slide' | 'badge';
export interface Widget { id: string; name: string; kind: Look; dark: boolean; min: number }
/** What he set for the website. Nothing changed yet: undefined, and the page shows three as always. */
export function useWidget(): Widget | undefined { const v = useStore((s) => s.prefs.find((p) => p.id === 'review.widgets')?.value); if (typeof v !== 'string') return undefined; try { return (JSON.parse(v) as Widget[])[0]; } catch { return undefined; } }
export function Wall({ w, small, color, write }: { w: Widget; small?: boolean; color: string; write?: () => void }) {
  const reviews = useStore((s) => s.reviews), a = useStore((s) => s.account), [at, setAt] = useState(0), l = reviews.filter((r) => r.rating >= w.min), mean = reviews.length ? reviews.reduce((n, r) => n + r.rating, 0) / reviews.length : 5, tile = cx('rounded-xl border p-5', w.dark ? 'border-white/15 bg-white/5 text-white' : 'border-line bg-white text-ink'), soft = w.dark ? 'text-white/70' : 'text-ink-gray';
  const one = (r: (typeof l)[number]) => <div key={r.id} className={tile}><Stars n={r.rating} /><p className="mt-3 text-sm leading-6">{r.text}</p><p className={cx('mt-3 text-13 font-medium', soft)}>{r.author}</p></div>;
  if (w.kind === 'badge') return <button type="button" onClick={write} className={cx(tile, 'inline-flex items-center gap-3 text-left')} data-tour="reviews.wall"><span className="grid h-11 w-11 place-items-center rounded-lg text-sm font-bold text-white" style={{ background: color }}>{a.logoText}</span><span><b className="block text-sm font-semibold">{a.name}</b><span className="flex items-center gap-1.5 text-13"><Stars n={Math.round(mean)} size={13} />{mean.toFixed(1)} from {reviews.length}</span></span></button>;
  return <div className={cx(w.dark && 'rounded-2xl bg-[#101828] p-6')} data-tour="reviews.wall"><p className={cx('mb-4 flex flex-wrap items-center gap-2 text-sm', soft)}><Stars n={Math.round(mean)} />{mean.toFixed(1)} from {reviews.length} reviews{write && <button type="button" onClick={write} className="ml-auto h-9 rounded-md px-3.5 text-sm font-semibold text-white" style={{ background: color }}>Write a review</button>}</p>
    {w.kind === 'cards' && <div className={cx('grid gap-4', small ? 'grid-cols-1' : 'grid-cols-3')}>{l.slice(0, 6).map(one)}</div>}{w.kind === 'list' && <div className="space-y-3">{l.slice(0, 5).map(one)}</div>}{w.kind === 'slide' && l.length > 0 && <div className="mx-auto max-w-[520px]">{one(l[at % l.length])}<p className="mt-3 flex justify-center gap-1.5">{l.slice(0, 8).map((r, i) => <button key={r.id} type="button" aria-label={`Review ${i + 1}`} aria-current={i === at % l.length} onClick={() => setAt(i)} className="h-2.5 w-2.5 rounded-full" style={{ background: i === at % l.length ? color : '#d0d5dd' }} />)}</p></div>}</div>;
}
/** The videos that stand on the website. */
export function Videos_({ small, color, dark }: { small?: boolean; color: string; dark?: boolean }) {
  const clips = useStore((s) => s.clips), contacts = useStore((s) => s.contacts), [play, setPlay] = useState<string | null>(null), l = clips.filter((c) => c.onSite && c.status === 'came'); if (!l.length) return null;
  return <div className={cx('mt-5 grid gap-4', small ? 'grid-cols-1' : 'grid-cols-3')} data-tour="reviews.videos">{l.slice(0, 6).map((c) => { const p = contacts.find((x) => x.id === c.contactId), name = p ? fullName(p) : 'A customer'; return <figure key={c.id} className="overflow-hidden rounded-xl">{play === c.id ? <Film l={{ id: c.id, title: name, minutes: Math.max(1, (c.seconds ?? 30) / 60), text: '' }} color={color} height={190} /> : <button type="button" aria-label={`Play ${name}`} onClick={() => setPlay(c.id)} className="relative block w-full"><PhotoArt words={name} color={color} height={190} /><PlayCircle size={46} className="absolute inset-0 m-auto text-white drop-shadow" /></button>}<figcaption className={cx('pt-2 text-13', dark ? 'text-white/75' : 'text-ink-muted')}>{c.words && <span className="line-clamp-2">{c.words}</span>}<b className="font-semibold">{name}</b></figcaption></figure>; })}</div>;
}
