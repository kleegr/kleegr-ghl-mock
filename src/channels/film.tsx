/** What stands where a photo or a video would: a picture out of his own words, or a film of a few scenes that plays by itself, over and over, and stops under his finger. */
import { useEffect, useState } from 'react';
import { Play } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { Picture } from '@/modules/studio/design';
import { listOf, type Size } from '@/modules/studio/make';
import { artFor, isFilm, scenes } from './art';

/** One scene. */ export const SCENE = 2600;
const CSS = `@keyframes ch-in{0%{transform:scale(1.001)}100%{transform:scale(1.07)}}.ch-scene{animation:ch-in ${SCENE + 200}ms linear both;will-change:transform}@keyframes ch-bar{from{transform:scaleX(0)}to{transform:scaleX(1)}}.ch-bar{transform-origin:0 50%;animation:ch-bar ${SCENE}ms linear both}@keyframes ch-heart{0%{opacity:0;transform:translate(0,0) scale(.4)}18%{opacity:1;transform:translate(var(--x,0),-26px) scale(1.15)}100%{opacity:0;transform:translate(calc(var(--x,0px)*2),-150px) scale(.9)}}.ch-heart{animation:ch-heart 1.7s ease-out both;pointer-events:none}@keyframes ch-new{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}.ch-new{animation:ch-new .35s ease-out both}`;
export const Moves = () => <style>{CSS}</style>;

/** It fills its box: 9 by 16, or cut to the middle in anything wider. */
export function Film({ src, text = '', still, bar = true, className }: { src: string; text?: string; /** Only its first picture. */ still?: boolean; /** The thin line at the foot. */ bar?: boolean; className?: string }) {
  const s = useStore((x) => x.account), products = useStore((x) => x.products), reviews = useStore((x) => x.reviews), l = scenes(src, text, { account: s, products, reviews }), [i, set] = useState(0), [on, setOn] = useState(true), at = still ? 0 : i % l.length;
  useEffect(() => { if (still || !on) return; const t = setTimeout(() => set((x) => x + 1), SCENE); return () => clearTimeout(t); }, [i, on, still]);
  return (
    <div className={cx('relative h-full w-full overflow-hidden bg-[#0a0d16]', className)} data-film={at} role="img" aria-label={`Video: ${l[0].head}`}>
      {!still && <Moves />}<div key={still ? 's' : i} className={cx('absolute left-1/2 top-1/2 aspect-[9/16] h-full min-w-full -translate-x-1/2 -translate-y-1/2', !still && 'ch-hold')}><div className={cx('h-full w-full', !still && on && 'ch-scene')}><Picture d={l[at]} still={still || !on} className="h-full w-full" /></div></div>
      {!still && <button type="button" aria-label={on ? 'Pause the video' : 'Play the video'} onClick={(e) => { e.stopPropagation(); setOn(!on); }} className="absolute inset-0 grid place-items-center">{!on && <span className="grid h-14 w-14 place-items-center rounded-full bg-black/50 text-white"><Play size={24} fill="currentColor" /></span>}</button>}
      {!still && bar && <span className="pointer-events-none absolute inset-x-0 bottom-0 flex h-[3px] gap-[2px]">{l.map((x, k) => <span key={x.id} className="h-full flex-1 overflow-hidden bg-white/30"><span key={`${i}${k}`} className={cx('block h-full bg-white', k > at && 'opacity-0', k === at && on && 'ch-bar')} /></span>)}</span>}
      {still && <span className="absolute inset-0 grid place-items-center"><span className="grid h-9 w-9 place-items-center rounded-full bg-black/45 text-white"><Play size={16} fill="currentColor" /></span></span>}
    </div>
  );
}
const isReal = (src?: string) => !!src && /^(data:|blob:|https?:)/.test(src);
/** Whatever stands in the place of a video: a film, a moving picture out of Creator Studio, or the one he took himself. */
export function Clip({ src, text }: { src: string; text?: string }) { if (isReal(src)) return <video src={src} autoPlay muted loop playsInline className="h-full w-full bg-black object-contain" />; const made = src.startsWith('design:') ? listOf(useStore.getState()).find((x) => x.id === src.slice(7)) : undefined; return made ? <div className="h-full w-full overflow-hidden bg-[#0a0d16]"><Picture d={{ ...made, moves: true }} className="h-full w-full" /></div> : <Film src={isFilm(src) ? src : `film:${src}`} text={text} />; }
/** The picture of a post in the shape of its place. */
export function PostShot({ src, text = '', shape, still, className }: { src?: string; text?: string; shape: Size; still?: boolean; className?: string }) {
  const account = useStore((x) => x.account), products = useStore((x) => x.products), reviews = useStore((x) => x.reviews);
  if (isFilm(src)) return <Film src={src!} text={text} still={still} className={className} />;
  if (src?.startsWith('blob:')) return <video src={src} muted playsInline preload="metadata" className={cx('block h-full w-full object-cover', className)} />;
  if (isReal(src)) return <img src={src} alt="" className={cx('block h-full w-full object-cover', className)} />;
  const made = src?.startsWith('design:') ? listOf(useStore.getState()).find((x) => x.id === src.slice(7)) : undefined;
  return <div className={cx('h-full w-full overflow-hidden bg-[#f2f4f7]', className)}><Picture d={made ?? artFor(src ?? '', text, shape, { account, products, reviews })} still className="h-full w-full" /></div>;
}
