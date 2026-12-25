/** Reviews, cut into pieces: one review and its answer, asking a customer for one, the stars, and where else they work for him. */
import { useState } from 'react';
import { Check, Pause, Play, Send, Star } from 'lucide-react';
import type { ID, Review } from '@/types';
import type { Piece } from '@/canvas/types';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { onColor } from '../office/kit';
import { Dot, Go, Row, Sheet } from '../office/Big';
import { Stars } from '../sites/SiteView';
import { One } from './Reputation';

const S = () => useStore.getState();
/** The one he names, else the unhappiest one that still waits. Stays that one after it's answered. */
const which = (who: string): ID | undefined => { const w = who.trim().toLowerCase(), l = S().reviews, r = [...l].filter((x) => (w ? x.author.toLowerCase().includes(w) : !x.replied)).sort((a, b) => a.rating - b.rating)[0] ?? l[0]; return r?.id; };
function Answer({ who }: { who: string }) {
  const [id] = useState(() => which(who)), r = useStore((s) => s.reviews.find((x) => x.id === id));
  return <div className="p-1">{r ? <One r={r} on={false} /> : <p className="p-10 text-center text-base text-ink-muted">No review yet.</p>}</div>;
}

/** The text that goes out, one button, and then what comes back: he opens it, and his review stands there. */
function Ask({ id }: { id: ID }) {
  const c = useStore((s) => s.contacts.find((x) => x.id === id)), a = useStore((s) => s.account), send = useStore((s) => s.requestReview);
  const [had] = useState(() => ({ asked: new Set(S().reviewRequests.map((x) => x.id)), came: new Set(S().reviews.map((x) => x.id)) })), asked = useStore((s) => s.reviewRequests.find((x) => x.contactId === id && !had.asked.has(x.id))), came: Review | undefined = useStore((s) => s.reviews.find((x) => x.contactId === id && !had.came.has(x.id)));
  const [words, setWords] = useState(() => `Hi ${c?.firstName || c?.lastName}, how did we do? Two words from you help us a lot.`); if (!c) return null;
  return (
    <div className="flex flex-col gap-4 bg-surface p-5">
      <p className="flex items-center gap-3"><Avatar name={fullName(c)} /><b className="flex-1 truncate text-lg font-semibold text-ink">{fullName(c)}</b>{asked && !came && <span className="animate-in flex items-center gap-1.5 text-base font-medium text-good"><Check size={18} />{asked.status === 'opened' ? 'Opened' : 'Sent'}</span>}</p>
      {came ? <div className="animate-in rounded-xl border border-line p-4" data-id={came.id}><Stars n={came.rating} size={34} /><p className="mt-3 text-lg leading-7 text-ink">{came.text}</p></div>
        : <><textarea aria-label="Message" rows={3} readOnly={!!asked} value={words} onChange={(e) => setWords(e.target.value)} className={cx('w-full resize-none rounded-xl border px-4 py-3 text-lg leading-7 text-ink outline-none focus:border-brand', asked ? 'border-transparent bg-brand-soft' : 'border-line-strong')} />
          {asked ? <p className="flex justify-center gap-2 py-1.5" aria-label="Waiting for the stars">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={36} strokeWidth={1.6} className="text-ink-subtle" />)}</p> : <button type="button" data-tour="reputation.requestSubmit" disabled={!words.trim() || c.dnd} onClick={() => send(id, { words })} className="flex h-14 items-center justify-center gap-2.5 rounded-xl text-lg font-semibold" style={{ background: a.color, color: onColor(a.color) }}><Send size={20} />Ask for a review</button>}</>}
    </div>
  );
}

/** The number, and under it how the stars fall. A press on a line shows one of those. */
function Fall() {
  const l = useStore((s) => s.reviews), n = l.length, mean = n ? l.reduce((a, r) => a + r.rating, 0) / n : 0, [star, setStar] = useState(0), one = star ? l.find((r) => r.rating === star) : undefined;
  return (
    <div className="bg-surface p-6">
      <p className="flex items-center gap-4"><b className="text-[64px] font-semibold leading-[64px] tracking-tight text-ink">{mean.toFixed(1)}</b><span><Stars n={Math.round(mean)} size={26} /><span className="mt-1 block text-base text-ink-muted">{n} reviews</span></span></p>
      <div className="mt-4">{[5, 4, 3, 2, 1].map((x) => { const k = l.filter((r) => r.rating === x).length; return <button key={x} type="button" aria-label={`${x} stars: ${k}`} disabled={!k} aria-pressed={star === x} onClick={() => setStar(star === x ? 0 : x)} className="flex h-10 w-full items-center gap-3 text-lg"><span className="flex w-10 items-center gap-1 font-medium text-ink">{x}<Star size={17} className="fill-[#fdb022] text-[#fdb022]" /></span><span className="h-3 flex-1 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full rounded-full bg-[#fdb022]" style={{ width: `${n ? (k / n) * 100 : 0}%` }} /></span><span className="w-7 text-right text-ink-muted">{k}</span></button>; })}</div>
      {one && <p key={one.id} className="animate-in mt-3 rounded-xl bg-surface-sunken px-4 py-3 text-base leading-6 text-ink"><b className="font-semibold">{one.author}: </b>{one.text}</p>}
    </div>
  );
}

/** His name, address and number on the big lists, the wrong ones first. */
function Everywhere() {
  const all = useStore((s) => s.listings), a = useStore((s) => s.account), [ids] = useState(() => [...S().listings].sort((x, y) => +x.right - +y.right).slice(0, 5).map((x) => x.id)), wrong = all.filter((x) => !x.right), fix = (l: ID[]) => l.forEach((id) => S().changeIn('listings', id, { right: true, what: undefined, phone: '' }));
  return <Sheet>{ids.map((id) => { const x = all.find((y) => y.id === id)!; return <Row key={id} id={id} head={x.place} sub={x.right ? a.phone : x.what} bad={!x.right} run={x.right ? undefined : () => fix([id])} right={<Dot on={x.right} />} />; })}<div className="mt-4"><Go done={!wrong.length && 'The same everywhere'} run={() => fix(wrong.map((x) => x.id))}>Make {wrong.length === 1 ? 'it' : `all ${wrong.length}`} right</Go></div></Sheet>;
}
/** One good review on his own website, and one press puts them there. */
function OnSite() {
  const l = useStore((s) => s.reviews).filter((r) => r.rating >= 4), a = useStore((s) => s.account), home = useStore((s) => s.pages[0]), [at, setAt] = useState(0), r = l[at % Math.max(1, l.length)], block = home?.blocks.find((b) => b.kind === 'reviews'); if (!r) return null;
  return <div className="bg-surface text-ink"><button type="button" aria-label="The next one" onClick={() => setAt(at + 1)} className="block w-full px-6 py-7 text-left" style={{ background: a.color, color: onColor(a.color) }}><span key={r.id} className="animate-in block"><Stars n={r.rating} size={28} /><span className="mt-3 line-clamp-5 block text-xl font-medium leading-8">{r.text}</span><span className="mt-3 block text-lg opacity-90">{r.author}</span></span></button><div className="p-5"><Go done={block && 'On the website'} run={() => home && S().addBlock(home.id, { kind: 'reviews', title: 'What people say' }, 2)}>Put them on my website</Go></div></div>;
}
/** A customer says it in his own voice. No face: the sound, and the words run along. */
function Voice() {
  const l = useStore((s) => s.clips).filter((c) => c.status === 'came' && c.words), a = useStore((s) => s.account), contacts = useStore((s) => s.contacts), [on, setOn] = useState(false), c = l[0], p = contacts.find((x) => x.id === c?.contactId); if (!c) return <p className="p-10 text-center text-lg text-ink-muted">Nobody talked yet.</p>;
  return <button type="button" aria-label={on ? 'Stop' : 'Play'} onClick={() => setOn(!on)} className="flex h-[330px] w-full flex-col items-center justify-center gap-6 px-6 text-white" style={{ background: `linear-gradient(140deg, #101828, ${a.color})` }}>{on ? <span className="text-center text-xl font-medium leading-8">{c.words!.split(' ').map((w, i) => <span key={i} className="opacity-0" style={{ animation: `fadeIn .3s ${i * 0.32}s forwards` }}>{w} </span>)}<style>{'@keyframes fadeIn{to{opacity:1}}'}</style></span> : <span className="grid h-24 w-24 place-items-center rounded-full bg-white/20"><Play size={46} className="ml-1.5 fill-white" /></span>}<span className="flex items-center gap-2.5 text-lg">{on && <Pause size={20} />}{p ? fullName(p) : 'A customer'}</span></button>;
}

const TIGHT = { '.text-xs': 'font-size:15px', '[class*="ml-[52px]"]': 'margin-left:0', 'article>div:first-child>div p:last-child': 'font-size:17px;line-height:25px', 'article textarea': 'font-size:16px;line-height:23px;min-height:104px', 'article button': 'height:44px;font-size:16px;padding:0 16px', 'article b': 'font-size:17px' };
export const pieces: Piece[] = [
  { name: 'review.answer', shows: 'one review, the one that hurts the most, and its answer', needs: { 'who?': 'who wrote it' }, at: '/reputation?tab=reviews', wide: 390, draw: (a) => <Answer key={String(a.who ?? '')} who={String(a.who ?? '')} />, hide: 'article [aria-label="More"],article p:first-child>span', look: TIGHT,
    try: 'press Write it with AI, then Post', for: ['review.answer', 'reviews.*'], next: ['review.stars', 'review.ask'] },
  { name: 'review.ask', shows: 'the text that asks one customer for a review, and the review as it comes back', needs: { 'who?': 'the customer' }, at: '/reputation?tab=requests', wide: 380, draw: (a, k) => { const c = k.person(a.who); return <Ask key={c.id} id={c.id} />; },
    try: 'press Ask for a review, and the stars come', for: ['review.*'], next: ['review.stars', 'review.answer'] },
  { name: 'review.stars', shows: 'how many stars he has, and how they fall', at: '/reputation', wide: 370, draw: () => <Fall />,
    try: 'press a line, one of those reviews opens', next: ['review.answer', 'review.ask'] },
  { name: 'review.site', label: 'Reviews on the website', shows: 'one good review the way it stands on his website', at: '/reputation?tab=widgets', wide: 380, draw: () => <OnSite />, try: 'press the review, the next one comes', next: ['page', 'review.stars'] },
  { name: 'review.voice', label: 'Testimonials', shows: 'a customer who says it in his own words', at: '/reputation?tab=testimonials', wide: 380, draw: () => <Voice />, try: 'press play', next: ['review.site'] },
  { name: 'listings', label: 'Listings', shows: 'his name and number on Google and the other lists, the wrong ones in red', at: '/reputation?tab=listings', wide: 380, draw: () => <Everywhere />, try: 'press the button, they are all right', next: ['review.stars'] },
];
