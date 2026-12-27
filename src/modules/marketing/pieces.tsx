/** Marketing, cut into pieces: a post, the week, a text to many, an ad, the colors, a link that says who pressed it, a clock for an offer, ready words. */
import { useEffect, useState } from 'react';
import { Minus, Plus, Send } from 'lucide-react';
import type { Place, SocialPost } from '@/data/office';
import type { Args, Piece } from '@/canvas/types';
import type { Campaign, ID } from '@/types';
import { useStore } from '@/store/useStore';
import { at, dayEnd, workday } from '@/data/hours';
import { cx, fullName } from '@/utils';
import { onColor, usd } from '../office/kit';
import { Go, Picks, Row, Sheet, useNew } from '../office/Big';
import { post as write } from '../office/write';
import { PostShot } from '@/channels/film';
import { answered } from './Emails';
import { Clock } from './Marketing';
import { isOut, Logo } from './Social';

const S = () => useStore.getState(), str = (x: unknown) => String(x ?? '').trim();
const USED: Place[] = ['facebook', 'instagram', 'google', 'linkedin'];
const goods = () => S().products.filter((p) => p.kind !== 'product');

/** The post as people see it. A press on a sign takes that place in or out. */
function Post({ about, words }: { about: string; words: string }) {
  const a = useStore((s) => s.account), made = useNew((s) => s.posts), [text] = useState(() => words || write(about || goods()[1]?.name || '', 'short', a, S().products)), [to, setTo] = useState<Place[]>(['facebook', 'instagram']), p: Partial<SocialPost> = made ?? { text, to, picture: about || goods()[1]?.name || a.trade }, out = !!made;
  return (
    <div className="bg-white text-ink"><p className="flex items-center gap-3 px-5 pb-3 pt-4"><span className="grid h-11 w-11 place-items-center rounded-full text-base font-bold" style={{ background: a.color, color: onColor(a.color) }}>{a.logoText}</span><b className="min-w-0 flex-1 truncate text-lg font-semibold">{a.name}</b></p>
      <p className="line-clamp-4 whitespace-pre-line px-5 pb-3 text-[17px] leading-6">{p.text}</p><div className="aspect-[1200/628] w-full"><PostShot src={p.picture} text={p.text} shape="wide" still /></div>
      <div className="space-y-4 p-5"><p className="flex justify-between">{USED.map((x) => { const on = (p.to ?? []).includes(x); return <button key={x} type="button" aria-label={x} aria-pressed={on} disabled={out} onClick={() => setTo(on ? to.filter((y) => y !== x) : [...to, x])} className={cx('grid h-14 w-14 place-items-center rounded-2xl transition', on ? 'opacity-100' : 'opacity-25 grayscale')}><Logo p={x} size={48} /></button>; })}</p>
        <Go off={!to.length} done={out && (isOut(made) ? `Out in ${made.to.length} places` : 'Planned')} run={() => S().addTo('posts', { text, to, picture: p.picture, status: 'planned', at: new Date().toISOString(), likes: 0, answers: 0 })}><Send size={20} />Post it</Go></div></div>
  );
}
/** Five days, one post each. */
function Week() {
  const [had] = useState(() => new Set(S().posts.map((p) => p.id))), all = useStore((s) => s.posts), fresh = all.filter((p) => !had.has(p.id)), next = (l: SocialPost[]) => l.filter((p) => p.status === 'planned' && !isOut(p)).sort((x, y) => x.at.localeCompare(y.at)).slice(0, 5), l = next(fresh.length > 2 ? fresh : all), [open, setOpen] = useState<ID | null>(null);
  const plan = () => { const s = S(), g = goods(); [1, 2, 3, 4, 5].forEach((d, i) => { const x = g[(i * 2 + 1) % g.length]; s.addTo('posts', { text: write(x.name, (['short', 'warm', 'short', 'offer', 'short'] as const)[i], s.account, s.products, i), to: (i % 2 ? ['google', 'facebook'] : i % 4 ? ['instagram', 'facebook'] : ['facebook', 'instagram']) as Place[], picture: x.name, status: 'planned', at: new Date(at(workday(d), new Date(workday(d)).getDay() === 5 ? 660 : 720)).toISOString(), likes: 0, answers: 0 }); }); };
  return (
    <Sheet>{l.map((p) => <div key={p.id} data-id={p.id} className="animate-in border-b border-line last:border-0"><button type="button" onClick={() => setOpen(open === p.id ? null : p.id)} className="flex min-h-[62px] w-full items-center gap-3 py-2 text-left"><b className="w-12 shrink-0 text-lg font-semibold">{new Date(p.at).toLocaleDateString('en-US', { weekday: 'short' })}</b><span className={cx('min-w-0 flex-1 text-[17px] leading-6', open === p.id ? 'whitespace-pre-line' : 'truncate')}>{p.text}</span><Logo p={p.to[0]} size={28} /></button></div>)}
      {fresh.length < 3 && <div className="pt-4"><Go run={plan}>Write my week</Go></div>}</Sheet>
  );
}
/** Words, who gets them, and one press. Then how many got it and how many answered. */
function Many({ to: first, words, type }: { to: string; words: string; type: Campaign['type'] }) {
  const contacts = useStore((s) => s.contacts), made = useNew((s) => s.campaigns), a = useStore((s) => s.account), { audience } = S();
  const [groups] = useState(() => { const top = (l: (string | undefined)[]) => { const n = new Map<string, number>(); l.forEach((x) => x && n.set(x, (n.get(x) ?? 0) + 1)); return [...n].sort((x, y) => y[1] - x[1])[0]?.[0]; }, town = top(contacts.map((c) => c.town)), tag = top(contacts.flatMap((c) => c.tags)); return [['Everybody', 'Everybody'], ...(town ? [[`Town: ${town}`, town]] : []), ...(tag ? [[`Tag: ${tag}`, tag.replace(/^./, (x) => x.toUpperCase())]] : [])] as [string, string][]; });
  const [to, setTo] = useState(() => groups.find(([k, w]) => first && `${k} ${w}`.toLowerCase().includes(first.toLowerCase()))?.[0] ?? 'Everybody'), [body, setBody] = useState(() => words ? words[0].toUpperCase() + words.slice(1) : type === 'email' ? `This week: ${goods()[1]?.name ?? 'an opening'}${goods()[1]?.price ? ` for ${usd(goods()[1].price)}` : ''}. Answer yes, and we come to you.` : `We have two openings this week for ${goods()[1]?.name.toLowerCase() ?? 'you'}. Just answer yes.`), n = made ? made.metrics.delivered ?? made.audienceSize ?? 0 : audience(to).length;
  const send = () => { const c = S().addCampaign({ type, name: body.slice(0, 40), audience: to, content: { subject: type === 'email' ? `News from ${a.name}` : undefined, body: `Hi {first}! ${body}` } }); S().sendCampaign(c.id); };
  if (made) return <Sheet><p className="whitespace-pre-line rounded-2xl bg-brand-soft px-4 py-3 text-[17px] leading-6">{made.content.body.replace(/\{first\}/g, (audience(made.audience ?? '')[0] ?? contacts[0])?.firstName ?? '').replace(/\n\n/g, '\n')}</p><div className="mt-5 grid grid-cols-2 gap-4 text-center"><p className="animate-in"><b className="block text-[52px] font-semibold leading-[56px] tabular-nums">{n}</b><span className="text-lg text-ink-muted">got it</span></p><Came c={made} /></div></Sheet>;
  return (
    <Sheet className="space-y-4"><Picks of={groups} now={to} put={setTo} />{type === 'email' && <p className="truncate border-b border-line pb-3 text-xl font-semibold">News from {a.name}</p>}<textarea aria-label="Your words" rows={4} value={body} onChange={(e) => setBody(e.target.value)} className="w-full resize-none rounded-2xl bg-brand-soft px-4 py-3 text-lg leading-7 text-ink outline-none" /><Go tour="marketing.send" off={!n || !body.trim()} run={send}><Send size={20} />Send to {n} people</Go></Sheet>
  );
}
function Came({ c }: { c: Campaign }) { const [, look] = useState(0); useEffect(() => { const t = setInterval(() => look((x) => x + 1), 1500); return () => clearInterval(t); }, []); return <p className="animate-in"><b className="block text-[52px] font-semibold leading-[56px] tabular-nums text-good">{Math.round((c.metrics.delivered ?? 0) * answered(c))}</b><span className="text-lg text-ink-muted">answered</span></p>; }

/** The ad as it stands on Google, and what a day costs. */
function Ad() {
  const made = useNew((s) => s.ads), all = useStore((s) => s.ads), a = useStore((s) => s.account), { changeIn } = S(), x = made ?? all.find((y) => y.on) ?? all[0]; if (!x) return <p className="p-10 text-center text-lg text-ink-muted">No ad yet.</p>;
  const step = (d: number) => changeIn('ads', x.id, { budget: Math.max(5, x.budget + d) }), b = 'grid h-14 w-14 place-items-center rounded-full bg-surface-sunken text-ink';
  return (
    <Sheet><p className="flex items-center gap-2.5 text-base text-ink-muted"><Logo p={x.place} size={28} />Sponsored</p><p className="mt-2 text-xl font-semibold leading-7 text-[#1a0dab]">{x.name}</p><p className="mt-1 line-clamp-3 text-[17px] leading-6 text-ink-strong">{x.words}</p><p className="mt-1 text-base text-ink-muted">{a.website}</p>
      <div className="mt-5 flex items-center justify-between rounded-2xl border border-line p-3"><button type="button" aria-label="Five dollars less" onClick={() => step(-5)} className={b}><Minus size={26} /></button><p className="text-center"><b className="block text-[34px] font-semibold leading-10 tabular-nums">{usd(x.budget)}</b><span className="text-base text-ink-muted">a day</span></p><button type="button" aria-label="Five dollars more" onClick={() => step(5)} className={b}><Plus size={26} /></button></div>
      {x.leads > 0 && <p className="mt-4 text-center text-lg"><b className="font-semibold">{x.leads}</b> people asked, {usd(Math.round(x.spent / x.leads))} each</p>}</Sheet>
  );
}
const COLORS = ['#155eef', '#0e7490', '#15803d', '#b45309', '#b42318', '#6938ef'];
/** One color, and everything his customers see wears it. */
function Colors() {
  const a = useStore((s) => s.account), pages = useStore((s) => s.pages), set = (color: string) => { const was = a.color; S().setAccount({ color }); pages.forEach((p) => p.color === was && S().changePage(p.id, { color }, 'New color')); };
  return <div className="bg-white text-ink"><div className="px-5 py-7 transition-colors duration-300" style={{ background: a.color, color: onColor(a.color) }}><span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/20 text-xl font-bold">{a.logoText}</span><p className="mt-3 text-[26px] font-semibold leading-8">{a.name}</p><span className="mt-4 inline-block rounded-xl bg-white px-5 py-3 text-lg font-semibold text-ink">Pick a time</span></div><p className="flex justify-between p-5">{COLORS.map((c) => <button key={c} type="button" aria-label="This color" aria-pressed={a.color === c} onClick={() => set(c)} className={cx('h-12 w-12 rounded-full', a.color === c && 'ring-4 ring-ink ring-offset-2')} style={{ background: c }} />)}</p></div>;
}
/** The text with the link in it. Press it as the customer, and his name stands there. */
function Link({ who }: { who: ID }) {
  const all = useStore((s) => s.links), contacts = useStore((s) => s.contacts), a = useStore((s) => s.account), [id] = useState(() => (all.find((x) => x.to === '/book') ?? all[0])?.id), x = all.find((y) => y.id === id), c = contacts.find((y) => y.id === who); if (!x || !c) return <p className="p-10 text-center text-lg text-ink-muted">No link yet.</p>;
  const l = [...x.clicks].sort((p, q) => (p.at < q.at ? 1 : -1)).filter((k) => contacts.some((y) => y.id === k.contactId)).slice(0, 3), his = l.some((k) => k.contactId === c.id && Date.now() - +new Date(k.at) < 6e4);
  return <Sheet><p className="rounded-2xl bg-surface-sunken px-4 py-3 text-lg leading-7">Hi {c.firstName}, {x.to === '/book' ? 'pick a time' : 'have a look'}: <button type="button" disabled={his} onClick={() => S().changeIn('links', x.id, { clicks: [{ contactId: c.id, at: new Date().toISOString() }, ...x.clicks] })} className="text-left font-semibold text-brand-link underline underline-offset-4">{a.website}/l/{x.id.replace(/\D/g, '').slice(-4)}</button></p><p className="mb-1 mt-5 text-base font-medium text-ink-muted">Pressed it</p>{l.map((k) => { const p = contacts.find((y) => y.id === k.contactId)!; return <div key={k.contactId + k.at} className="animate-in"><Row head={fullName(p)} sub={Date.now() - +new Date(k.at) < 6e4 ? 'Just now' : new Date(k.at).toLocaleDateString('en-US', { weekday: 'long' })} /></div>; })}</Sheet>;
}
function Offer() {
  const l = useStore((s) => s.timers), t = l[0], a = useStore((s) => s.account), day = t && workday(1, +new Date(t.ends)); if (!t) return <Sheet><Go run={() => S().addTo('timers', { name: `10% off ${goods()[1]?.name.toLowerCase() ?? ''}`, ends: new Date(dayEnd(workday(3))).toISOString(), color: a.color })}>Start a clock</Go></Sheet>;
  return <Sheet className="text-center"><p className="mb-4 text-xl font-semibold leading-7">{t.name}</p><span className="block [&_b]:text-[30px] [&_b]:leading-9 [&_span>span>span]:text-base [&>span]:!flex [&>span]:!gap-2 [&>span>span]:!min-w-0 [&>span>span]:flex-1 [&>span>span]:!px-0"><Clock ends={t.ends} color={t.color} /></span><div className="mt-5"><Go run={() => S().changeIn('timers', t.id, { ends: new Date(dayEnd(day)).toISOString() })}>One day longer</Go></div></Sheet>;
}
function Ready({ who }: { who: ID }) {
  const l = useStore((s) => s.snippets).filter((x) => x.kind !== 'email').slice(0, 3), c = useStore((s) => s.contacts.find((x) => x.id === who)), [sent, setSent] = useState<ID | null>(null), x = l.find((y) => y.id === sent); if (!c) return null;
  return <Sheet><p className="mb-1 text-xl font-semibold">{fullName(c)}</p>{l.map((y) => <Row key={y.id} id={y.id} head={y.name} on={sent === y.id} run={() => { S().sendSnippet(y.id, c.id); setSent(y.id); }} right={<Send size={22} className="shrink-0 text-brand" />} />)}{x && <p key={x.id} className="animate-in mt-4 rounded-2xl bg-brand-soft px-4 py-3 text-[17px] leading-6">{x.body.replace(/\{\w*first\w*\}/g, c.firstName)}</p>}</Sheet>;
}
const many = (type: Campaign['type']) => (a: Args) => <Many key={type + str(a.to) + str(a.words || a.about)} type={type} to={str(a.to)} words={str(a.words).replace(/^hi \{?\w+\}?,? ?/i, '') || str(a.about)} />;
export const pieces: Piece[] = [
  { name: 'post', shows: 'one post for Facebook, Instagram, Google and the rest, the way people see it', needs: { 'about?': 'what it is about', 'words?': 'the post itself, short' }, at: '/marketing/email?tab=social', wide: 370, draw: (a) => <Post key={str(a.about) + str(a.words)} about={str(a.about)} words={str(a.words)} />,
    try: 'press Post it', for: ['post.write'], next: ['post.week', 'review.stars'] },
  { name: 'post.week', shows: 'the posts of the coming week, one a day', at: '/marketing/email?tab=social', wide: 380, draw: () => <Week />,
    try: 'press Write my week, and five posts stand there', for: ['post.*'], next: ['post'] },
  { name: 'text.many', label: 'Texts to many', shows: 'one text to many customers at once, and how many answer', needs: { 'words?': 'the text', 'to?': 'everybody, a town, or a tag' }, at: '/marketing/sms', wide: 375, draw: many('sms'),
    try: 'pick who gets it, then press Send', for: ['text.many', 'message.many'], next: ['talk', 'post'] },
  { name: 'email.many', label: 'Emails', shows: 'one email to many customers at once', needs: { 'words?': 'the email', 'to?': 'everybody, a town, or a tag' }, at: '/marketing/email?tab=emails', wide: 375, draw: many('email'),
    try: 'pick who gets it, then press Send', for: ['email.many'], next: ['text.many'] },
  { name: 'ad', label: 'Ads', shows: 'one ad on Google or Facebook, what a day costs and how many asked', at: '/marketing/email?tab=ads', wide: 375, draw: () => <Ad />,
    try: 'press plus, the ad gets five dollars more a day', for: ['ad.*'], next: ['report', 'post'] },
  { name: 'colors', label: 'His colors', shows: 'his logo and color, the way customers see them', at: '/marketing/email?tab=brands&part=design', wide: 370, draw: () => <Colors />, try: 'press a color, everything wears it', next: ['page', 'book'] },
  { name: 'link', label: 'Trigger Links', shows: 'a link in a text, and who pressed it', needs: { 'who?': 'the customer' }, at: '/marketing/email?tab=trigger-links', wide: 380, draw: (a, k) => <Link who={k.person(a.who).id} />, try: 'be the customer and press the link', next: ['book', 'text.many'] },
  { name: 'offer.clock', label: 'Countdown', shows: 'an offer with a clock that runs down', at: '/marketing/email?tab=timers', wide: 380, draw: () => <Offer />, try: 'press One day longer', next: ['text.many'] },
  { name: 'ready.words', label: 'Snippets', shows: 'words he writes again and again, one press sends them', needs: { 'who?': 'the customer' }, at: '/marketing/email?tab=snippets', wide: 380, draw: (a, k) => <Ready who={k.person(a.who).id} />, try: 'press one, the customer has it', next: ['talk'] },
];
