/** What stands beside a product where customers see it: the stars, the last words about it, how many are left, and a place to say something oneself. The shop on the website, the payment link and the big pieces use the same. */
import { useState } from 'react';
import { Star } from 'lucide-react';
import { canBuy, leftWords, starsOf } from '@/store/moneyDeep';
import { useStore } from '@/store/useStore';
import type { Collection } from '@/data/more/money';
import type { ID } from '@/types';
import { cx } from '@/utils';
import { FileLook } from '@/modules/media/Media';
import { PhotoArt } from '@/modules/sites/PhotoArt';

const GOLD = '#f5a524';
/** Five stars, so many of them full. With `onPick` one presses them. */
export function Stars({ n, size = 16, onPick }: { n: number; size?: number; onPick?: (n: number) => void }) {
  const one = (i: number) => <Star size={size} strokeWidth={1.8} style={{ color: GOLD }} fill={n >= i - 0.25 ? GOLD : 'none'} />;
  return <span className="inline-flex shrink-0 items-center" role={onPick ? 'radiogroup' : 'img'} aria-label={onPick ? 'How many stars' : `${n} of 5 stars`}>{[1, 2, 3, 4, 5].map((i) => (onPick ? <button key={i} type="button" role="radio" aria-checked={n === i} aria-label={`${i} star${i === 1 ? '' : 's'}`} onClick={() => onPick(i)} className="touch-manipulation p-1">{one(i)}</button> : <span key={i}>{one(i)}</span>))}</span>;
}
/** "4.7 (3)" and "Only 2 left", one line under the price. Nothing to say: nothing there. */
export function Beside({ id, big, className }: { id: ID; big?: boolean; className?: string }) {
  const p = useStore((s) => s.products.find((x) => x.id === id)), all = useStore((s) => s.productReviews), r = starsOf(all, id), left = leftWords(p); if (!r.n && !left) return null;
  return <p data-beside={id} className={cx('flex flex-wrap items-center gap-x-3 gap-y-1', big ? 'text-base' : 'text-13', className)}>{r.n > 0 && <span className="flex items-center gap-1.5 text-ink-muted"><Stars n={r.avg} size={big ? 20 : 14} /><b className="font-semibold text-ink">{r.avg}</b>({r.n})</span>}{left && <span className={cx('font-semibold', canBuy(p) ? 'text-warn' : 'text-bad')}>{left}</span>}</p>;
}
/** The last words about it. */
export function Words({ id, most = 2 }: { id: ID; most?: number }) {
  const all = useStore((s) => s.productReviews), l = starsOf(all, id).list.slice(0, most); if (!l.length) return null;
  return <ul data-tour="payments.phoneStars" className="mt-5 space-y-3 border-t border-line pt-4">{l.map((r) => <li key={r.id}><p className="flex items-center gap-2 text-sm"><Stars n={r.rating} size={14} /><span className="font-medium text-ink">{r.title || r.author}</span></p>{r.body && <p className="mt-0.5 text-sm text-ink-muted">{r.body}</p>}<p className="text-xs text-ink-gray">{r.author}</p>{r.answer && <p className="mt-1 border-l-2 border-line pl-2.5 text-sm text-ink-muted">{r.answer}</p>}</li>)}</ul>;
}
/** Bought: how is it? What he says goes to the office first. */
export function Say({ id, contactId }: { id: ID; contactId?: ID }) {
  const [n, setN] = useState(0), [words, setWords] = useState(''), [done, setDone] = useState(false), came = useStore((s) => s.starsCame);
  if (done) return <p data-tour="payments.sayStars" role="status" className="mt-6 rounded-xl bg-good-soft px-4 py-3 text-center text-sm font-medium text-good">Thank you! It stands there as soon as somebody looked at it.</p>;
  return (
    <div data-tour="payments.sayStars" className="mt-6 rounded-xl border border-line p-4 text-center"><p className="text-sm font-medium text-ink">How is it?</p><div className="mt-1.5"><Stars n={n} size={30} onPick={setN} /></div>
      {n > 0 && <><textarea aria-label="A few words" rows={2} value={words} placeholder="A few words, if you like" onChange={(e) => setWords(e.target.value)} className="mt-2 w-full rounded-lg border border-line-strong bg-surface px-3 py-2 text-base text-ink outline-none focus:border-brand" /><button type="button" data-tour="payments.sayStarsSend" onClick={() => { came({ productId: id, contactId, rating: n, body: words }); setDone(true); }} className="mt-2 h-11 w-full rounded-lg bg-brand text-sm font-semibold text-white">Send</button></>}
    </div>
  );
}
/** The picture of a group: his own, one out of Media Storage, or one drawn out of its name. */
export function Cover({ c, height, className }: { c: Pick<Collection, 'name' | 'picture'>; height: number; className?: string }) {
  const f = useStore((s) => s.files.find((x) => x.id === c.picture)), color = useStore((s) => s.account.color);
  return <span className={cx('block w-full overflow-hidden', className)} style={{ height }}>{c.picture?.startsWith('data:') ? <img src={c.picture} alt="" className="h-full w-full object-cover" /> : f ? <FileLook f={f} height={height} /> : <PhotoArt words={c.name} color={color} height={height} />}</span>;
}
/** The groups as buttons over the shop. */
export function GroupBar({ at, set, on }: { at: ID; set: (id: ID) => void; /** Only groups with one of these in it. */ on: ID[] }) {
  const l = useStore((s) => s.collections).filter((c) => c.productIds.some((id) => on.includes(id))); if (!l.length) return null;
  return <div data-tour="shop.groups" className="flex flex-wrap gap-2 px-5 pt-5">{[{ id: '', name: 'Everything' }, ...l].map((c) => <button key={c.id} type="button" data-id={c.id || undefined} aria-pressed={at === c.id} onClick={() => set(c.id)} className={cx('h-9 rounded-full border px-4 text-sm font-medium', at === c.id ? 'border-ink bg-ink text-white' : 'border-line-strong bg-surface text-ink-strong')}>{c.name}</button>)}</div>;
}
export const inGroup = (l: Collection[], at: ID) => { const c = l.find((x) => x.id === at); return (id: ID) => !c || c.productIds.includes(id); };
