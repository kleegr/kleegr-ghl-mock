/** Reputation: the stars, asking for a review, answering, showing them on the website, and being right everywhere on the internet. */
import { useMemo, useState } from 'react';
import { Check, Copy, Mail, MessageSquare, Pause, Play, Plus, QrCode as Qr, RefreshCw, Search, Send, Sparkles, Star, Wand2 } from 'lucide-react';
import type { ID, Review } from '@/types';
import { useStore } from '@/store/useStore';
import { nowIso } from '@/store/base';
import { dayKey } from '@/data/hours';
import { usePagePath, useTab } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { useFocus } from '@/utils/useFocus';
import { Avatar, Button } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { AREA, Box, Choice, copy, day, dayTime, Dots, Drawer, Field, INPUT, Page, Pill, say, Switch, Table } from '../office/kit';
import { QrArt } from '../office/QrArt';
import { describe, thanks } from '../office/write';
import { Stars } from '../sites/SiteView';
import { ASK } from '../marketing/more/settings';
import { Collectors, Others, ReviewAgents, ReviewSettings, SectionsWindow, useSections } from './more';
import { Parts } from '../marketing/more/bits';
import { usePref } from '@/modules/settings/usePref';

const TABS = [{ id: 'overview', label: 'Overview' }, { id: 'requests', label: 'Requests' }, { id: 'reviews', label: 'Reviews' }, { id: 'testimonials', label: 'Video Testimonials' }, { id: 'widgets', label: 'Widgets' }, { id: 'listings', label: 'Listings' }, { id: 'gbp', label: 'GBP Optimization' }, { id: 'settings', label: 'Settings' }];
export function Reputation() {
  const [tab, setTab] = useTab(TABS, 'overview'), [ask, setAsk] = useState(false), [open, setOpen] = useState<ID | null>(null), waiting = useStore((s) => s.reviews.filter((r) => !r.replied).length);
  usePagePath('Reputation', TABS, tab, setTab);
  useFocus('review', (id) => { setTab('reviews'); setOpen(id ?? null); });
  return (
    <Page tour="reputation.page" title={tab === 'overview' || tab === 'others' ? 'Overview' : tab === 'reviews' && waiting ? `Reviews (${waiting} to answer)` : TABS.find((t) => t.id === tab)!.label} tabs={tab === 'overview' || tab === 'others' ? [{ id: 'overview', label: 'My Stats' }, { id: 'others', label: 'Competitor Analysis' }] : undefined} active={tab} onTab={setTab} right={<Button data-tour="reputation.requestButton" onClick={() => setAsk(true)}><Send size={15} />Send Review Request</Button>}>
      <div>
        {tab === 'overview' && <Overview go={setTab} />}{tab === 'others' && <Others />}{tab === 'requests' && <Requests ask={() => setAsk(true)} />}{tab === 'reviews' && <Reviews open={open} />}{tab === 'testimonials' && <Videos />}{tab === 'widgets' && <Widgets />}{tab === 'listings' && <Listings />}{tab === 'gbp' && <Google />}{tab === 'settings' && <Settings />}
      </div>
      {ask && <Ask onClose={() => setAsk(false)} />}
    </Page>
  );
}

function Videos() {
  const [part, setPart] = useState<'came' | 'pages' | 'answers'>('came'); return <><Parts label="Video testimonials" list={[['came', 'Overview'], ['pages', 'Video Collectors'], ['answers', 'Responses']]} at={part} set={setPart} />{part === 'pages' ? <Collectors /> : <Clips over={part === 'came'} />}</>;
}
function Overview({ go }: { go: (t: string) => void }) {
  const boxes = useSections(), [order, setOrder] = useState(false), put = (k: string) => ({ order: boxes.at(k), display: boxes.has(k) ? undefined : 'none' });
  const all = useStore((s) => s.reviews), [src, setSrc] = useState(''), [from, setFrom] = useState(''), [to, setTo] = useState(''), reviews = useMemo(() => all.filter((r) => (!src || r.source === src) && (!from || dayKey(r.createdAt) >= from) && (!to || dayKey(r.createdAt) <= to)), [all, src, from, to]), asked = useStore((s) => s.reviewRequests), n = reviews.length, mean = n ? reviews.reduce((a, r) => a + r.rating, 0) / n : 0, done = reviews.filter((r) => r.replied).length;
  const months = useMemo(() => Array.from({ length: 6 }, (_, i) => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 5 + i); const l = reviews.filter((r) => { const x = new Date(r.createdAt); return x.getMonth() === d.getMonth() && x.getFullYear() === d.getFullYear(); }); return { name: d.toLocaleDateString('en-US', { month: 'short' }), n: l.length, mean: l.length ? l.reduce((a, r) => a + r.rating, 0) / l.length : 0 }; }), [reviews]), top = Math.max(1, ...months.map((m) => m.n));
  const card = 'rounded-lg border border-line bg-surface p-4 text-left shadow-card';
  return (
    <div className="flex flex-col gap-5" data-tour="reputation.summary">
      <div className="flex flex-wrap items-center justify-end gap-2" style={{ order: -1 }}><select aria-label="Sources" value={src} onChange={(e) => setSrc(e.target.value)} className={cx(INPUT, '!w-auto')}><option value="">All sources</option><option value="google">Google</option><option value="facebook">Facebook</option></select><input type="date" aria-label="From" title="From" value={from} max={to || undefined} onChange={(e) => setFrom(e.target.value)} className={cx(INPUT, '!w-auto')} /><input type="date" aria-label="To" title="To" value={to} min={from || undefined} onChange={(e) => setTo(e.target.value)} className={cx(INPUT, '!w-auto')} /><Button variant="secondary" onClick={() => setOrder(true)}>Sections</Button></div>{order && <SectionsWindow onClose={() => setOrder(false)} />}
      <div style={put('stars')} className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <button type="button" onClick={() => go('reviews')} className={card}><p className="text-13 font-medium text-ink-gray">Average rating</p><p className="mt-1 flex items-center gap-2.5 text-[30px] font-semibold leading-10 text-ink">{mean.toFixed(1)}<Stars n={Math.round(mean)} size={18} /></p><p className="text-xs text-ink-gray">out of {n} reviews</p></button>
        <button type="button" onClick={() => go('requests')} className={card}><p className="text-13 font-medium text-ink-gray">Requests sent</p><p className="mt-1 text-[30px] font-semibold leading-10 text-ink">{asked.length}</p><p className="text-xs text-ink-gray">{asked.filter((r) => r.status === 'reviewed').length} wrote one</p></button>
        <button type="button" onClick={() => go('reviews')} className={card}><p className="text-13 font-medium text-ink-gray">Answered</p><p className="mt-1 text-[30px] font-semibold leading-10 text-ink">{n ? Math.round((done / n) * 100) : 0}%</p><p className="text-xs text-ink-gray">{n - done ? `${n - done} still wait` : 'all of them'}</p></button>
        <button type="button" onClick={() => go('listings')} className={card}><p className="text-13 font-medium text-ink-gray">Listings that are right</p><p className="mt-1 text-[30px] font-semibold leading-10 text-ink"><Right /></p><p className="text-xs text-ink-gray">same name, address and phone</p></button>
      </div>
      <div style={put('trend')} className="grid items-start gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Box title="Reviews and ratings trend"><div className="flex h-[220px] items-end gap-4 px-6 pb-4 pt-8">{months.map((m) => <div key={m.name} className="flex h-full flex-1 flex-col items-center justify-end gap-2"><span className="text-xs font-medium text-ink-gray">{m.n ? `${m.mean.toFixed(1)} ★` : ''}</span><span className="w-full max-w-[56px] rounded-t-md bg-brand" style={{ height: `${(m.n / top) * 72}%`, minHeight: m.n ? 6 : 2, opacity: m.n ? 1 : 0.15 }} title={`${m.n} reviews`} /><span className="text-xs text-ink-muted">{m.name}</span></div>)}</div></Box>
        <Box title="How the stars fall"><div className="space-y-2.5 p-4">{[5, 4, 3, 2, 1].map((x) => { const k = reviews.filter((r) => r.rating === x).length; return <p key={x} className="flex items-center gap-3 text-sm"><span className="flex w-9 items-center gap-1 font-medium text-ink">{x}<Star size={13} className="fill-[#fdb022] text-[#fdb022]" /></span><span className="h-2 flex-1 overflow-hidden rounded-full bg-surface-sunken"><span className="block h-full rounded-full bg-[#fdb022]" style={{ width: `${n ? (k / n) * 100 : 0}%` }} /></span><span className="w-6 text-right text-ink-gray">{k}</span></p>; })}<div className="flex gap-4 border-t border-line pt-3 text-13 text-ink-muted"><span>Google: <b className="text-ink">{reviews.filter((r) => r.source === 'google').length}</b></span><span>Facebook: <b className="text-ink">{reviews.filter((r) => r.source === 'facebook').length}</b></span></div></div></Box>
      </div>
      <div style={put('new')}><Box title="Newest" right={<button type="button" onClick={() => go('reviews')} className="text-13 font-semibold text-brand-link">All reviews</button>}><div className="divide-y divide-line">{reviews.slice(0, 3).map((r) => <p key={r.id} className="flex items-start gap-3 px-4 py-3 text-sm"><Avatar name={r.author} size="sm" /><span className="min-w-0 flex-1"><span className="flex flex-wrap items-center gap-2"><b className="font-semibold text-ink">{r.author}</b><Stars n={r.rating} size={13} /><span className="text-xs text-ink-gray">{day(r.createdAt)}</span></span><span className="mt-0.5 block text-ink-muted">{r.text}</span></span></p>)}</div></Box></div>
    </div>
  );
}
const Right = () => { const l = useStore((s) => s.listings); return <>{l.filter((x) => x.right).length} of {l.length}</>; };

function Requests({ ask }: { ask: () => void }) {
  const l = useStore((s) => s.reviewRequests), contacts = useStore((s) => s.contacts), again = useStore((s) => s.requestReview), T = { sent: ['gray', 'Sent'], opened: ['blue', 'Opened'], reviewed: ['green', 'Wrote a review'] } as const;
  return <Table rows={l} empty={<>Nobody was asked yet. <button type="button" onClick={ask} className="font-semibold text-brand-link">Ask the first one</button></>} cols={[{ head: 'Customer', wide: true, cell: (r) => { const c = contacts.find((x) => x.id === r.contactId); return <span className="flex items-center gap-2.5 font-medium"><Avatar name={c ? fullName(c) : '?'} size="sm" />{c ? fullName(c) : 'Gone'}</span>; } }, { head: 'By', cell: (r) => <span className="flex items-center gap-1.5 text-ink-muted">{r.channel === 'email' ? <Mail size={14} /> : <MessageSquare size={14} />}{r.channel === 'email' ? 'Email' : 'Text'}</span> }, { head: 'When', cell: (r) => <span className="text-ink-muted">{dayTime(r.at)}</span>, hide: 'sm' }, { head: 'Who asked', cell: (r) => <span className="text-ink-muted">{r.auto ?? 'By hand'}</span>, hide: 'md' }, { head: 'Status', cell: (r) => <Pill tone={T[r.status][0]}>{T[r.status][1]}</Pill> }]} menu={(r) => (r.status === 'reviewed' ? [] : [{ label: 'Ask once more', run: () => { again(r.contactId, { channel: r.channel }); say('Asked once more'); } }])} />;
}

function Ask({ onClose }: { onClose: () => void }) {
  const contacts = useStore((s) => s.contacts), account = useStore((s) => s.account), send = useStore((s) => s.requestReview), [by, setBy] = useState<'sms' | 'email' | 'qr'>('sms'), [who, setWho] = useState<ID[]>([]), [find, setFind] = useState(''), [ready] = usePref(`review.${by === 'email' ? 'email' : 'sms'}`, by === 'email' ? ASK.email : ASK.sms), [mine, setWords] = useState<string | null>(null), words = mine ?? ready;
  const l = contacts.filter((c) => !c.dnd && fullName(c).toLowerCase().includes(find.toLowerCase())).slice(0, 40), link = `${account.website}/review`;
  const go = () => { who.forEach((id) => { const c = contacts.find((x) => x.id === id); if (c) send(id, { channel: by === 'email' ? 'email' : 'sms', words: words.replace(/\{first\}/g, c.firstName || c.lastName) }); }); say(`Asked ${who.length} customer${who.length === 1 ? '' : 's'}`); onClose(); };
  return (
    <Drawer open onClose={onClose} title="Send Review Request" tour="reputation.askWindow" foot={by === 'qr' ? <Button onClick={onClose}>Done</Button> : <><Button variant="secondary" onClick={onClose}>Cancel</Button><Button data-tour="reputation.requestSubmit" disabled={!who.length || !words.trim()} onClick={go}><Send size={15} />Send{who.length > 1 ? ` to ${who.length}` : ''}</Button></>}>
      <div className="space-y-5">
        <div data-tour="reputation.channelChoice" className="grid grid-cols-3 gap-2">{([['sms', 'Text', MessageSquare], ['email', 'Email', Mail], ['qr', 'QR code', Qr]] as const).map(([k, label, I]) => <button key={k} type="button" aria-pressed={by === k} onClick={() => setBy(k)} className={cx('flex h-16 flex-col items-center justify-center gap-1 rounded-lg border text-sm font-medium', by === k ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong text-ink-strong')}><I size={18} />{label}</button>)}</div>
        {by === 'qr' ? <div className="flex flex-col items-center gap-3 rounded-lg border border-line p-6 text-center"><QrArt words={link} size={190} /><p className="text-sm font-medium text-ink">Print it for the counter or the bill</p><p className="text-13 text-ink-gray">Whoever scans it lands on the page to write a review.</p><Button variant="secondary" size="sm" onClick={() => copy(link, 'Link copied')}><Copy size={14} />Copy the link</Button></div> : <>
          <Field label="Who"><span className="mb-2 flex h-9 items-center gap-2 rounded-md border border-line-strong px-2.5 text-ink-gray"><Search size={15} /><input value={find} onChange={(e) => setFind(e.target.value)} aria-label="Find a customer" placeholder="Find a customer" className="min-w-0 flex-1 bg-transparent text-sm text-ink outline-none" /></span></Field>
          <div className="!mt-1 max-h-[230px] overflow-y-auto rounded-md border border-line">{l.map((c) => <label key={c.id} data-id={c.id} className="flex cursor-pointer items-center gap-3 border-b border-line px-3 py-2 text-sm last:border-0 hover:bg-surface-sunken"><input type="checkbox" className="h-4 w-4 accent-brand" checked={who.includes(c.id)} onChange={() => setWho(who.includes(c.id) ? who.filter((x) => x !== c.id) : [...who, c.id])} /><span className="font-medium text-ink">{fullName(c)}</span><span className="ml-auto truncate text-13 text-ink-gray">{by === 'email' ? c.email : c.phone}</span></label>)}</div>
          <Field label="Message" hint="{first} turns into the first name. Everybody gets the same link, happy or not."><textarea rows={3} value={words} onChange={(e) => setWords(e.target.value)} className={AREA} /></Field></>}
      </div>
    </Drawer>
  );
}

function Reviews({ open }: { open: ID | null }) {
  const reviews = useStore((s) => s.reviews), [f, setF] = useState<'all' | 'wait' | 'low'>('all'), [src, setSrc] = useState<'' | Review['source']>(''), l = reviews.filter((r) => (f === 'all' || (f === 'wait' ? !r.replied : r.rating <= 3)) && (!src || r.source === src)).sort((a, b) => (b.id === open ? 1 : 0) - (a.id === open ? 1 : 0));
  const all = () => { const s = useStore.getState(); let k = 0; for (const r of s.reviews) if (!r.replied && !r.suggested) { s.suggestReview(r.id, thanks(r, s.account)); k++; } say(k ? `${k} answers written` : 'They all have an answer', k ? 'Read them, change what you want, press Post.' : undefined); };
  return (
    <div data-tour="reputation.reviews">
      <div className="mb-4 flex flex-wrap items-center gap-2">{([['all', 'All'], ['wait', 'Waiting for an answer'], ['low', 'Three stars and less']] as const).map(([k, v]) => <button key={k} type="button" aria-pressed={f === k} onClick={() => setF(k)} className={cx('h-8 rounded-full border px-3 text-13 font-medium', f === k ? 'border-brand bg-brand-soft text-brand-link' : 'border-line-strong bg-surface text-ink-strong')}>{v}</button>)}<select aria-label="Where from" value={src} onChange={(e) => setSrc(e.target.value as typeof src)} className={cx(INPUT, '!h-8 !w-auto')}><option value="">Everywhere</option><option value="google">Google</option><option value="facebook">Facebook</option></select><span className="flex-1" /><Button variant="secondary" size="sm" className="!text-[#5925dc]" onClick={all}><Sparkles size={14} />Write all answers with AI</Button></div>
      <div className="space-y-3">{l.map((r) => <One key={r.id} r={r} on={r.id === open} />)}{!l.length && <p className="rounded-lg border border-line bg-surface py-14 text-center text-sm text-ink-gray">Nothing here.</p>}</div>
    </div>
  );
}
export function One({ r, on }: { r: Review; on: boolean }) {
  const account = useStore((s) => s.account), { answerReview, suggestReview, addTicket } = useStore.getState(), go = useGo(), [write, setWrite] = useState(false), [words, setWords] = useState(''), [n, setN] = useState(0), editing = write || !!r.suggested, value = write ? words : r.suggested ?? '';
  const ai = () => { let k = n, t = thanks(r, account, k); for (let i = 0; i < 4 && t === r.suggested; i++) t = thanks(r, account, ++k); suggestReview(r.id, t); setN(k + 1); setWrite(false); }; // always another one than what stands there
  return (
    <article data-id={r.id} className={cx('rounded-lg border bg-surface p-4 shadow-card', on ? 'border-brand ring-2 ring-brand/20' : 'border-line')}>
      <div className="flex items-start gap-3"><Avatar name={r.author} /><div className="min-w-0 flex-1"><p className="flex flex-wrap items-center gap-2 text-sm"><b className="font-semibold text-ink">{r.author}</b><Pill>{r.source === 'google' ? 'Google' : 'Facebook'}</Pill>{!r.replied && <Pill tone="orange">Waits for an answer</Pill>}</p><p className="mt-1 flex items-center gap-2 text-xs text-ink-gray"><Stars n={r.rating} />{day(r.createdAt)}</p><p className="mt-2 text-[15px] leading-6 text-ink-strong">{r.text}</p></div>
        <Dots items={[...(r.contactId ? [{ label: 'Open the customer', run: () => go('/contacts', ['contact', r.contactId!]) }] : []), ...(r.rating <= 3 ? [{ label: 'Make a ticket of it', run: () => { const t = addTicket({ title: `Review with ${r.rating} stars: call back`, contactId: r.contactId, channel: 'internal', priority: 'high' }); go('/tickets', ['ticket', t.id]); } }] : []), { label: 'Copy the words', run: () => copy(r.text) }]} /></div>
      {r.replied ? <div className="ml-[52px] mt-3 rounded-lg bg-surface-sunken px-3.5 py-2.5 text-sm"><p className="text-xs font-semibold text-ink-gray">{account.name} answered</p><p className="mt-1 text-ink-strong">{r.replyText}</p></div>
        : editing ? <div className="ml-[52px] mt-3"><textarea rows={3} aria-label="Your answer" autoFocus={write} value={value} onChange={(e) => (write ? setWords(e.target.value) : suggestReview(r.id, e.target.value))} className={cx(AREA, r.suggested && !write && 'border-[#d9d6fe] bg-ai-soft')} /><div className="mt-2 flex flex-wrap items-center gap-2"><Button size="sm" data-tour="reputation.post" disabled={!value.trim()} onClick={() => { answerReview(r.id, value); setWrite(false); say('The answer stands under the review'); }}>Post</Button><Button size="sm" variant="secondary" className="!text-[#5925dc]" onClick={ai}><RefreshCw size={13} />Another one</Button></div></div>
        : <div className="ml-[52px] mt-3 flex gap-2"><Button size="sm" variant="secondary" onClick={() => setWrite(true)}>Answer</Button><Button size="sm" variant="secondary" className="!text-[#5925dc]" onClick={ai}><Sparkles size={14} />Write it with AI</Button></div>}
    </article>
  );
}

/** No faces: a dark tile with the sound, and the words run along. */
/** `over`: the first page, with the numbers and who to ask. Without it only what came in. */
function Clips({ over }: { over?: boolean }) {
  const l = useStore((s) => s.clips), contacts = useStore((s) => s.contacts), account = useStore((s) => s.account), { addTo, changeIn, dropFrom, write } = useStore.getState(), [play, setPlay] = useState<ID | null>(null), [who, setWho] = useState(''), [make, setMake] = useState(false), came = l.filter((c) => c.status === 'came'), code = `<script src="${account.website}/videos.js"></script>`;
  const name = (id: ID) => { const c = contacts.find((x) => x.id === id); return c ? fullName(c) : 'A customer'; };
  const ask = () => { const c = contacts.find((x) => x.id === who); if (!c) return; addTo('clips', { contactId: who, at: nowIso(), status: 'sent' }); write(who, `Hi ${c.firstName}, would you say two sentences about us? Press here and talk, that's all: ${account.website}/say`, { channel: 'sms' }); setWho(''); say(`${c.firstName} got the link`); };
  return (
    <div className="space-y-5">
      {over && <div className="flex justify-end"><Button variant="secondary" onClick={() => setMake(true)}><Plus size={15} />Create a Video Widget</Button></div>}
      {over && <div className="grid gap-4 sm:grid-cols-3">{([['Asked', l.length], ['Came in', came.length], ['On the website', came.filter((c) => c.onSite).length]] as const).map(([k, v]) => <div key={k} className="rounded-lg border border-line bg-surface p-4 shadow-card"><p className="text-13 font-medium text-ink-gray">{k}</p><p className="mt-1 text-[30px] font-semibold leading-10 text-ink">{v}</p></div>)}</div>}
      {make && <Drawer open width={480} onClose={() => setMake(false)} title="Create a Video Widget" foot={<><Button variant="secondary" onClick={() => copy(code, 'Code copied')}><Copy size={14} />Copy the code</Button><Button onClick={() => { setMake(false); say('The widget stands on the website', `${came.filter((c) => c.onSite).length} videos in it`); }}>Save</Button></>}><p className="mb-3 text-sm text-ink-muted">Which ones should play in it?</p><div className="divide-y divide-line rounded-lg border border-line">{came.map((c) => <label key={c.id} className="flex items-center gap-3 px-3 py-2.5 text-sm text-ink"><span className="min-w-0 flex-1"><b className="block font-semibold">{name(c.contactId)}</b><span className="line-clamp-1 text-13 text-ink-gray">{c.words}</span></span><Switch label={`${name(c.contactId)} in the widget`} on={!!c.onSite} onChange={(onSite) => changeIn('clips', c.id, { onSite })} /></label>)}{!came.length && <p className="px-3 py-6 text-center text-sm text-ink-gray">Nobody sent one yet.</p>}</div></Drawer>}
      {over && <Box><div className="flex flex-wrap items-end gap-3 p-4"><div className="min-w-[240px] flex-1"><p className="text-[15px] font-semibold text-ink">Ask a customer to say it on video</p><p className="mb-3 mt-0.5 text-13 text-ink-gray">They get a link and talk for half a minute into their phone, with the picture or only the voice. You decide what goes on the website.</p><select aria-label="Which customer" value={who} onChange={(e) => setWho(e.target.value)} className={cx(INPUT, 'max-w-[320px]')}><option value="">Pick a customer</option>{contacts.map((c) => <option key={c.id} value={c.id}>{fullName(c)}</option>)}</select></div><Button disabled={!who} onClick={ask}><Send size={15} />Send the link</Button></div></Box>}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{(over ? l.slice(0, 3) : came).map((c) => { const on = play === c.id, words = c.words?.split(' ') ?? []; return (
        <div key={c.id} data-id={c.id} className="overflow-hidden rounded-lg border border-line bg-surface shadow-card">
          <button type="button" disabled={c.status === 'sent'} aria-label={on ? 'Stop' : 'Play'} onClick={() => setPlay(on ? null : c.id)} className="relative flex h-[180px] w-full flex-col items-center justify-center overflow-hidden px-5 text-white" style={{ background: `linear-gradient(140deg, #101828, ${account.color})` }}>
            {c.status === 'sent' ? <span className="text-sm text-white/80">Waiting for {name(c.contactId).split(' ')[0]}</span> : on ? <><span key={c.id} className="text-center text-[15px] font-medium leading-6">{words.map((w, i) => <span key={i} className="animate-in opacity-0" style={{ animation: `fadeIn .3s ${i * 0.32}s forwards` }}>{w} </span>)}</span><style>{'@keyframes fadeIn{to{opacity:1}}'}</style><Pause size={18} className="absolute bottom-3 right-3" /></> : <><span className="grid h-14 w-14 place-items-center rounded-full bg-white/20"><Play size={26} className="ml-1 fill-white" /></span><span className="mt-6 flex h-8 items-center gap-[3px]">{Array.from({ length: 36 }, (_, i) => <span key={i} className="w-[3px] rounded-full bg-white/60" style={{ height: 6 + Math.abs(Math.sin(i * 1.7) * 22) }} />)}</span></>}
          </button>
          <div className="flex items-center gap-2 p-3"><span className="min-w-0 flex-1"><span className="block truncate text-sm font-semibold text-ink">{name(c.contactId)}</span><span className="block text-xs text-ink-gray">{c.status === 'sent' ? `Asked ${day(c.at)}` : `${c.seconds} seconds, ${day(c.at)}`}</span></span>{c.status === 'came' && <label className="flex items-center gap-2 text-xs text-ink-gray">On the website<Switch label="On the website" on={!!c.onSite} onChange={(onSite) => changeIn('clips', c.id, { onSite })} /></label>}<Dots items={[{ label: 'Delete', bad: true, run: () => dropFrom('clips', c.id) }]} /></div>
        </div>); })}</div>
    </div>
  );
}

function Widgets() {
  const reviews = useStore((s) => s.reviews), account = useStore((s) => s.account), pages = useStore((s) => s.pages), { addBlock, removeBlock } = useStore.getState(), go = useGo(), [kind, setKind] = useState<'cards' | 'list' | 'badge' | 'slide'>('cards'), [dark, setDark] = useState(false), [min, setMin] = useState(4), [at, setAt] = useState(0);
  const l = reviews.filter((r) => r.rating >= min), mean = reviews.length ? reviews.reduce((a, r) => a + r.rating, 0) / reviews.length : 5, home = pages[0], block = home?.blocks.find((b) => b.kind === 'reviews'), code = `<script src="${account.website}/reviews.js" data-look="${kind}"></script>`, tile = cx('rounded-xl border p-4', dark ? 'border-white/15 bg-white/5 text-white' : 'border-line bg-white text-ink'), soft = dark ? 'text-white/70' : 'text-ink-gray';
  const Tile = ({ r }: { r: Review }) => <div className={tile}><Stars n={r.rating} /><p className="mt-2 text-sm leading-6">{r.text}</p><p className={cx('mt-2 text-13 font-medium', soft)}>{r.author}, {day(r.createdAt)}</p></div>;
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[300px_1fr]">
      <Box title="How it looks"><div className="space-y-4 p-4"><div className="grid grid-cols-2 gap-2">{([['cards', 'Cards'], ['list', 'List'], ['slide', 'One after the other'], ['badge', 'Small badge']] as const).map(([k, v]) => <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={cx('min-h-[44px] rounded-md border px-2 text-13 font-medium', kind === k ? 'border-brand bg-brand-soft/60 text-brand-link' : 'border-line-strong text-ink-strong')}>{v}</button>)}</div><label className="flex items-center justify-between text-sm text-ink-strong">Dark<Switch label="Dark" on={dark} onChange={setDark} /></label><Field label="Show from"><select className={INPUT} value={min} onChange={(e) => setMin(Number(e.target.value))}>{[1, 3, 4, 5].map((x) => <option key={x} value={x}>{x === 1 ? 'All of them' : `${x} stars and up`}</option>)}</select></Field>
        <div className="space-y-2 border-t border-line pt-4"><Button className="w-full" variant={block ? 'secondary' : 'primary'} onClick={() => { if (!home) return; if (block) { removeBlock(home.id, block.id); say('Taken off the website'); } else { addBlock(home.id, { kind: 'reviews', title: 'What people say' }, 2); say('It stands on the website'); } }}>{block ? <><Check size={15} />On the website, take it off</> : 'Put it on the website'}</Button><Button className="w-full" variant="secondary" onClick={() => copy(code, 'Code copied')}><Copy size={14} />Copy the code</Button>{home && <Button className="w-full" variant="ghost" onClick={() => go('/sites/home')}>Look at the website</Button>}</div></div></Box>
      <div className={cx('min-h-[320px] rounded-lg border border-line p-6', dark ? 'bg-[#101828]' : 'bg-white')}>
        <p className={cx('mb-4 flex items-center gap-2 text-sm', dark ? 'text-white' : 'text-ink')}><b className="text-2xl">{mean.toFixed(1)}</b><Stars n={Math.round(mean)} size={18} /><span className={soft}>{reviews.length} reviews</span></p>
        {kind === 'cards' && <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{l.slice(0, 6).map((r) => <Tile key={r.id} r={r} />)}</div>}{kind === 'list' && <div className="space-y-3">{l.slice(0, 5).map((r) => <Tile key={r.id} r={r} />)}</div>}
        {kind === 'slide' && l.length > 0 && <div className="mx-auto max-w-[460px]"><Tile r={l[at % l.length]} /><p className="mt-3 flex justify-center gap-1.5">{l.slice(0, 8).map((r, i) => <button key={r.id} type="button" aria-label={`Review ${i + 1}`} onClick={() => setAt(i)} className={cx('h-2.5 w-2.5 rounded-full', i === at % l.length ? 'bg-brand' : 'bg-line-strong')} />)}</p></div>}
        {kind === 'badge' && <div className={cx(tile, 'inline-flex items-center gap-3')}><span className="grid h-10 w-10 place-items-center rounded-lg text-sm font-bold text-white" style={{ background: account.color }}>{account.logoText}</span><span><span className="block text-sm font-semibold">{account.name}</span><span className="flex items-center gap-1.5 text-13"><Stars n={Math.round(mean)} size={13} />{mean.toFixed(1)}</span></span></div>}
      </div>
    </div>
  );
}

function Listings() {
  const l = useStore((s) => s.listings), account = useStore((s) => s.account), change = useStore((s) => s.changeIn), wrong = l.filter((x) => !x.right), fix = (ids: ID[]) => { ids.forEach((id) => change('listings', id, { right: true, what: undefined, phone: '' })); say(ids.length === 1 ? 'Fixed' : `${ids.length} fixed`, `${account.name}, ${account.street}, ${account.phone}`); };
  return (
    <div className="space-y-4">
      <Box><div className="flex flex-wrap items-center gap-4 p-4"><div className="min-w-0 flex-1"><p className="text-[15px] font-semibold text-ink">{account.name}</p><p className="mt-0.5 text-sm text-ink-gray">{account.street}, {account.town}, {account.state} {account.zip}, {account.phone}</p></div>{wrong.length ? <Button onClick={() => fix(wrong.map((x) => x.id))}><Wand2 size={15} />Make all {wrong.length} right</Button> : <Pill tone="green">The same everywhere</Pill>}</div></Box>
      <Table rows={l} step={12} cols={[{ head: 'Place', wide: true, cell: (x) => <b className="font-semibold">{x.place}</b> }, { head: 'What stands there', cell: (x) => <span className={x.right ? 'text-ink-muted' : 'text-bad'}>{x.right ? `${account.town}, ${account.phone}` : `${x.what}${x.phone ? `: ${x.phone}` : ''}`}</span> }, { head: 'Status', cell: (x) => (x.right ? <Pill tone="green">Right</Pill> : <Pill tone="red">Wrong</Pill>) }, { head: ' ', right: true, cell: (x) => (x.right ? null : <Button size="sm" variant="secondary" onClick={() => fix([x.id])}>Fix it</Button>) }]} />
    </div>
  );
}

function Google() {
  const l = useStore((s) => s.google), account = useStore((s) => s.account), products = useStore((s) => s.products), reviews = useStore((s) => s.reviews), change = useStore((s) => s.changeIn), go = useGo(), [open, setOpen] = useState<ID | null>(null), [words, setWords] = useState('');
  const done = l.map((x) => (/review/i.test(x.label) ? { ...x, done: reviews.every((r) => r.replied) } : x)), score = Math.round((done.filter((x) => x.done).length / Math.max(1, l.length)) * 100), step = done.find((x) => x.id === open);
  const press = (id: ID, label: string) => { if (/review/i.test(label)) return go('/reputation?tab=reviews'); if (/picture/i.test(label)) return go('/media'); if (/post/i.test(label)) return go('/marketing/email?tab=social'); if (/hours|name/i.test(label)) return go('/settings/business'); if (/what you do/i.test(label)) return go('/payments?tab=products'); const x = l.find((y) => y.id === id); setWords(x?.text ?? ''); setOpen(id); };
  return (
    <div className="grid items-start gap-5 lg:grid-cols-[1fr_340px]">
      <Box title="What Google looks at" right={<Pill tone={score > 80 ? 'green' : 'orange'}>{score}% done</Pill>}><div className="divide-y divide-line">{done.map((x) => <div key={x.id} data-id={x.id} className="flex items-center gap-3 px-4 py-3.5"><span className={cx('grid h-6 w-6 shrink-0 place-items-center rounded-full', x.done ? 'bg-good text-white' : 'border-2 border-line-strong')}>{x.done && <Check size={14} strokeWidth={3} />}</span><span className="min-w-0 flex-1"><span className="block text-sm font-semibold text-ink">{x.label}</span><span className="block text-13 text-ink-gray">{x.help}</span></span><Button size="sm" variant="secondary" onClick={() => press(x.id, x.label)}>{x.done ? 'Look' : 'Do it'}</Button></div>)}</div></Box>
      <Box title="How people see it"><div className="p-4"><div className="h-24 rounded-lg" style={{ background: `linear-gradient(120deg, ${account.color}, ${account.color}88)` }} /><p className="mt-3 text-lg font-semibold text-ink">{account.name}</p><p className="flex items-center gap-1.5 text-13 text-ink-gray">{(reviews.reduce((a, r) => a + r.rating, 0) / Math.max(1, reviews.length)).toFixed(1)}<Stars n={5} size={13} />({reviews.length})</p><p className="mt-1 text-13 text-ink-gray">{account.trade} in {account.town}</p><p className="mt-3 text-13 leading-5 text-ink-muted">{l.find((x) => /description/i.test(x.label))?.text ?? 'No description yet.'}</p><p className="mt-3 text-13 text-ink-muted">{account.street}, {account.town}<br />{account.phone}</p></div></Box>
      {step && <Drawer open onClose={() => setOpen(null)} title={step.label} foot={<><Button variant="secondary" onClick={() => setOpen(null)}>Cancel</Button><Button disabled={!words.trim()} onClick={() => { change('google', step.id, { text: words.trim(), done: true }); setOpen(null); say('It stands on the listing'); }}>Save</Button></>}><p className="mb-3 text-sm text-ink-gray">{step.help}</p><textarea rows={7} aria-label={step.label} value={words} onChange={(e) => setWords(e.target.value)} className={AREA} /><Button size="sm" variant="secondary" className="mt-2 !text-[#5925dc]" onClick={() => setWords(describe(account, products))}><Sparkles size={14} />Write it with AI</Button></Drawer>}
    </div>
  );
}

function Settings() {
  const ai = useStore((s) => s.reviewAi), set = useStore((s) => s.setReviewAi), flows = useStore((s) => s.workflows), account = useStore((s) => s.account), go = useGo(), rule = flows.find((w) => /review/i.test(w.name) || w.steps?.some((x) => x.kind === 'review')), link = `${account.website}/review`;
  return <ReviewSettings link={link} ai={<>
      <Box title="Reviews AI"><div className="space-y-4 p-4"><div className="grid gap-3 sm:grid-cols-3"><Choice on={ai.mode === 'off'} onClick={() => set({ mode: 'off' })} title="Off" text="You answer by hand." /><Choice on={ai.mode === 'suggest'} onClick={() => set({ mode: 'suggest' })} title="Suggestive" text="The answer is written, you read it and press Post." /><Choice on={ai.mode === 'auto'} onClick={() => set({ mode: 'auto' })} title="Auto Responses" text="It answers the moment a review comes in." /></div>{ai.mode === 'auto' && <label className="flex items-center justify-between gap-3 text-sm text-ink-strong">Three stars and less wait for a person<Switch label="Three stars and less wait for a person" on={ai.low} onChange={(low) => set({ low })} /></label>}<Field label="How it should answer"><textarea rows={2} value={ai.words} onChange={(e) => set({ words: e.target.value })} className={AREA} /></Field></div></Box>
      <ReviewAgents />
      <Box title="Asking by itself"><div className="flex flex-wrap items-center gap-3 p-4"><p className="min-w-0 flex-1 text-sm text-ink-muted">{rule ? <>The automation <b className="text-ink">{rule.name}</b> asks every customer after the work, happy or not.</> : 'There is no automation yet that asks after the work.'}</p><Button variant="secondary" onClick={() => (rule ? go('/automations', ['workflow', rule.id]) : go('/automations'))}>{rule ? 'Open it' : 'To the automations'}</Button></div></Box>
</>} />;
}
