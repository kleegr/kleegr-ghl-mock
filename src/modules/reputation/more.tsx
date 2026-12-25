/** The deeper parts of Reputation: how one is asked, how the AI answers by the stars, what's hidden, where reviews come from, the others in town, and the pages where customers talk into their phone. */
import { useState, type ReactNode } from 'react';
import { ArrowDown, ArrowUp, Copy, EyeOff, Plus, Star } from 'lucide-react';
import type { ID, Review } from '@/types';
import { useStore } from '@/store/useStore';
import { nowIso } from '@/store/base';
import { roll } from '@/data/rand';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { usePref } from '@/modules/settings/usePref';
import { AREA, Box, copy, day, Drawer, Field, INPUT, Pill, say, Switch, Table } from '../office/kit';
import { QrArt } from '../office/QrArt';
import { Bars, Flip, Line, Parts, Pick, Word } from '../marketing/more/bits';
import { Stars } from '../sites/SiteView';

export const ASK = { sms: 'Hi {first}, how did we do? Two words from you help us a lot.', email: 'Hi {first},\n\nThank you for having us. Would you write two lines about how it went? It takes a minute, and it helps the next one who looks for us.', whatsapp: 'Hi {first}! How did we do? Two words here are enough: {link}' };
type Part = 'ai' | 'sms' | 'email' | 'whatsapp' | 'link' | 'from' | 'spam' | 'talks';
const PARTS: [Part, string][] = [['ai', 'Reviews AI'], ['sms', 'Requests by text'], ['email', 'Requests by email'], ['whatsapp', 'Requests by WhatsApp'], ['link', 'Link and QR code'], ['from', 'Where they come from'], ['spam', 'Spam reviews'], ['talks', 'Reviews in Conversations']];

export function ReviewSettings({ ai, link }: { ai: ReactNode; link: string }) {
  const [part, setPart] = useState<Part>('ai'), a = useStore((s) => s.account), by = part === 'sms' || part === 'email' || part === 'whatsapp' ? part : null;
  return (
    <div className="flex flex-wrap items-start gap-6" data-tour="reputation.settings"><Parts side label="Review settings" list={PARTS} at={part} set={setPart} />
      <div className="min-w-[320px] max-w-[820px] flex-1 space-y-5">
        {part === 'ai' && <>{ai}<Tones /></>}
        {by && <Box title={PARTS.find((p) => p[0] === by)![1]}><div className="divide-y divide-line"><Flip id={`review.${by}.on`} usual={by !== 'whatsapp'} title="Ask this way" /><div className="grid gap-5 p-4 md:grid-cols-[1fr_260px]"><div className="space-y-4">{by === 'email' && <Word id="review.email.subject" usual="{first}, how did we do?" title="Subject" />}<Word wide id={`review.${by}`} usual={ASK[by]} title="The words" hint="{first} is the first name, {link} the page where one writes it." /></div><Sample by={by} name={a.name} link={link} /></div><Pick id={`review.${by}.after`} usual="2 hours" title="How long after the work" of={['Right away', '1 hour', '2 hours', 'The next morning', '3 days']} /><Pick id={`review.${by}.again`} usual="Once, after 3 days" title="If nothing comes, ask again" of={['Never', 'Once, after 3 days', 'Twice, every 4 days', 'Until an answer comes, 3 times at most']} /><Pick id={`review.${by}.stop`} usual="Not more than once in 6 months" title="The same customer" of={['Every time', 'Not more than once in 30 days', 'Not more than once in 6 months', 'Only once ever']} /></div></Box>}
        {part === 'link' && <Box title="Link and QR code"><div className="flex flex-wrap items-center gap-6 p-5"><QrArt words={link} size={140} /><div className="min-w-[220px] flex-1 space-y-3"><p className="text-sm font-medium text-ink">{link}</p><div className="flex gap-2"><Button size="sm" variant="secondary" onClick={() => copy(link, 'Link copied')}><Copy size={14} />Copy</Button><Button size="sm" variant="secondary" onClick={() => say('Ready to print', 'A page with the code and one line under it.')}>Print it</Button></div><Word id="review.qr" usual="How did we do? Scan and tell us." title="Words under the code" /></div></div><div className="border-t border-line"><Flip id="review.first" usual title="First ask how it was" line="Whoever wasn't happy can write to you right there. Everybody still gets the link to Google." /></div></Box>}
        {part === 'from' && <From />}
        {part === 'spam' && <Spam />}
        {part === 'talks' && <Box title="Reviews in Conversations"><div className="divide-y divide-line"><Flip id="review.inbox" title="A new review stands in the inbox" line="Like a message. You answer it there, and it goes under the review." /><Flip id="review.bell" title="Ring the bell for three stars and less" /><Flip id="review.ticket" usual={false} title="Three stars and less open a ticket" line="Somebody of your team calls back the same day." /><Flip id="review.thank" title="Four and five stars get a thank-you by text" /></div></Box>}
      </div>
    </div>
  );
}
function Sample({ by, name, link }: { by: 'sms' | 'email' | 'whatsapp'; name: string; link: string }) {
  const [w] = usePref(`review.${by}`, ASK[by]), full = w.replace(/\{first\}/g, 'Esty').replace(/\{link\}/g, link); return <div className={cx('self-start rounded-xl p-4', by === 'whatsapp' ? 'bg-[#efe7dd]' : 'bg-surface-sunken')}><p className="mb-1.5 text-xs text-ink-gray">{name}</p><p className="whitespace-pre-wrap rounded-2xl rounded-bl-sm bg-white px-3.5 py-2.5 text-sm text-ink shadow-card">{full}{!full.includes(link) && `\n${link}`}</p></div>;
}
/** Every number of stars has its own way of answering. */
function Tones() {
  const [open, setOpen] = useState<number | null>(null);
  return <Box title="By how many stars"><div className="divide-y divide-line">{[5, 4, 3, 2, 1].map((n) => <Tone key={n} n={n} open={open === n} press={() => setOpen(open === n ? null : n)} />)}<Pick id="review.wait" usual="10 minutes" title="Wait before it answers by itself" line="So it doesn't look like a machine." of={['No wait', '10 minutes', '1 hour', '5 hours', 'The next morning']} /><Pick id="review.sign" usual="With my first name" title="Signed" of={['With my first name', 'With the name of the business', 'Not at all']} /></div></Box>;
}
function Tone({ n, open, press }: { n: number; open: boolean; press: () => void }) {
  const [tone, setTone] = usePref(`review.tone.${n}`, n > 3 ? 'Warm and short' : 'Calm, says sorry once, offers a call'), [who, setWho] = usePref(`review.who.${n}`, n > 3 ? 'AI, by itself' : 'AI writes, a person sends');
  return <div className="px-4 py-3"><button type="button" aria-expanded={open} onClick={press} className="flex w-full items-center gap-4 text-left"><span className="flex w-[104px] shrink-0"><Stars n={n} size={16} /></span><span className="min-w-0 flex-1"><b className="block text-sm font-medium text-ink">{who}</b><span className="block truncate text-13 text-ink-gray">{tone}</span></span><span className="text-13 font-semibold text-brand-link">{open ? 'Close' : 'Change'}</span></button>{open && <div className="mt-3 grid gap-3 pb-1 md:grid-cols-[230px_1fr]"><Field label="Who answers"><select className={INPUT} value={who} onChange={(e) => setWho(e.target.value)}>{['AI, by itself', 'AI writes, a person sends', 'Only a person'].map((x) => <option key={x}>{x}</option>)}</select></Field><Field label="How"><input className={INPUT} value={tone} onChange={(e) => setTone(e.target.value)} /></Field></div>}</div>;
}
const SOURCES = [['google', 'Google', true], ['facebook', 'Facebook', true], ['yelp', 'Yelp', false], ['bbb', 'Better Business Bureau', false], ['angi', 'Angi', false], ['nextdoor', 'Nextdoor', false]] as const;
function From() {
  const l = useStore((s) => s.connections), set = useStore((s) => s.setConnection), reviews = useStore((s) => s.reviews), on = (id: string, usual: boolean) => l.find((c) => c.id === `review.${id}`)?.on ?? usual;
  return <Box title="Where they come from"><div className="divide-y divide-line">{SOURCES.map(([id, name, usual]) => { const v = on(id, usual); return <Line key={id} title={name} line={v ? `${reviews.filter((r) => r.source === id).length} reviews, looked at every hour` : 'Not connected'}>{v ? <Button size="sm" variant="secondary" onClick={() => { set(`review.${id}`, false); say(`${name} is taken off`); }}>Disconnect</Button> : <Button size="sm" onClick={() => { set(`review.${id}`, true); say(`${name} is connected`, 'New reviews come in by themselves.'); }}>Connect</Button>}</Line>; })}</div></Box>;
}
function Spam() {
  const reviews = useStore((s) => s.reviews), [ids, setIds] = usePref('review.spam', ''), out = ids.split(' ').filter(Boolean), [pick, setPick] = useState(''), hidden = reviews.filter((r) => out.includes(r.id)), put = (id: ID) => setIds([...out, id].join(' ')), low = reviews.filter((r) => !out.includes(r.id));
  return <Box title="Spam reviews"><div className="space-y-4 p-4"><p className="text-sm text-ink-muted">Somebody who was never your customer? Put it here. It doesn&apos;t count in your numbers and doesn&apos;t stand on the website. On Google it stays until Google takes it down, we send them the note.</p><div className="flex flex-wrap gap-2"><select aria-label="Which review" value={pick} onChange={(e) => setPick(e.target.value)} className={cx(INPUT, 'max-w-[420px]')}><option value="">Pick a review</option>{low.map((r) => <option key={r.id} value={r.id}>{`${r.rating} stars, ${r.author}: ${r.text.slice(0, 50)}`}</option>)}</select><Button disabled={!pick} onClick={() => { put(pick); setPick(''); say('It doesn\'t count any more', 'The note to Google is written.'); }}><EyeOff size={15} />This is spam</Button></div><Table<Review> rows={hidden} empty="Nothing here. Good." cols={[{ head: 'Who', cell: (r) => <b className="whitespace-nowrap font-semibold">{r.author}</b> }, { head: 'Stars', cell: (r) => r.rating }, { head: 'Words', wide: true, cell: (r) => <span className="line-clamp-2 text-ink-muted">{r.text}</span> }]} menu={(r) => [{ label: 'It\'s a real one', run: () => setIds(out.filter((x) => x !== r.id).join(' ')) }]} /></div></Box>;
}

/** The others in town who do the same. No names: made up, like everything here. */
export function Others() {
  const reviews = useStore((s) => s.reviews), a = useStore((s) => s.account), listings = useStore((s) => s.listings), n = reviews.length, mean = n ? reviews.reduce((x, r) => x + r.rating, 0) / n : 0, own = { id: 'me', name: a.name, stars: Number(mean.toFixed(1)), n, month: reviews.filter((r) => Date.now() - +new Date(r.createdAt) < 2592e6).length, back: Math.round((reviews.filter((r) => r.replied).length / Math.max(1, n)) * 100), me: true };
  const l = [own, ...['The one on Main Street', 'The big one by the highway', 'The new one across the bridge'].map((name, i) => ({ id: `o${i}`, name, stars: Number((3.9 + roll(`ot${i}`) * 0.8).toFixed(1)), n: Math.round(n * (0.5 + roll(`on${i}`) * 1.6)), month: Math.round(roll(`om${i}`) * 7), back: Math.round(roll(`ob${i}`) * 70), me: false }))].sort((x, y) => y.stars - x.stars), at = l.findIndex((x) => x.me);
  return (
    <div className="space-y-5" data-tour="reputation.others"><p className="text-sm text-ink-muted">Who else in {a.town} does what you do, and how you stand beside them. Looked at every Sunday.</p>
      <Table rows={l} cols={[{ head: 'Place', cell: (x) => l.indexOf(x) + 1 }, { head: 'Business', wide: true, cell: (x) => <span className="flex items-center gap-2"><b className="font-semibold">{x.name}</b>{x.me && <Pill tone="blue">You</Pill>}</span> }, { head: 'Stars', cell: (x) => <span className="flex items-center gap-1.5">{x.stars.toFixed(1)}<Star size={14} className="fill-[#fdb022] text-[#fdb022]" /></span> }, { head: 'Reviews', right: true, cell: (x) => x.n }, { head: 'New, 30 days', right: true, cell: (x) => x.month }, { head: 'Answered', right: true, cell: (x) => `${x.back}%` }]} />
      <div className="grid gap-5 md:grid-cols-2"><Box title="Reviews in 30 days"><Bars rows={l.map((x): [string, number] => [x.name, x.month])} /></Box><Box title="What would bring you further"><ul className="space-y-3 p-4 text-sm text-ink-strong">{[at ? `${Math.max(1, l[0].month + 1 - own.month)} reviews more a month, and you stand above "${l[0].name}".` : 'You stand on top. Two new reviews a week keep you there.', own.back < 100 ? `${reviews.filter((r) => !r.replied).length} reviews still have no answer. People read that too.` : 'Every review has an answer. None of the others does that.', listings.some((x) => !x.right) ? `${listings.filter((x) => !x.right).length} places show something wrong about you.` : 'Your name and phone are the same everywhere.'].map((x) => <li key={x} className="flex gap-2.5"><span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-brand" />{x}</li>)}</ul></Box></div>
    </div>
  );
}
/** Pages where customers say it themselves, each with its own questions. */
export function Collectors() {
  const l = useStore((s) => s.collectors), clips = useStore((s) => s.clips), a = useStore((s) => s.account), { addTo, changeIn, dropFrom } = useStore.getState(), [at, setAt] = useState<ID | null>(null), x = l.find((q) => q.id === at), url = (id: ID) => `${a.website}/say/${id.replace(/\W/g, '').slice(-4)}`;
  return (
    <div><div className="mb-3 flex justify-end"><Button onClick={() => setAt(addTo('collectors', { name: 'New page', asks: ['How was it?'], on: true, seen: 0, at: nowIso() }).id)}><Plus size={16} />Create collector</Button></div>
      <Table rows={l} onRow={(q) => setAt(q.id)} empty="No page yet." cols={[{ head: 'Name', wide: true, cell: (q) => <span><b className="block font-semibold">{q.name}</b><span className="text-13 text-ink-gray">{url(q.id)}</span></span> }, { head: 'Questions', right: true, cell: (q) => q.asks.length }, { head: 'Opened', right: true, cell: (q) => q.seen }, { head: 'Came in', right: true, cell: (q) => (q.id === l[l.length - 1]?.id ? clips.filter((c) => c.status === 'came').length : 0) }, { head: 'On', cell: (q) => <Switch label={`${q.name} on`} on={q.on} onChange={(on) => changeIn('collectors', q.id, { on })} /> }]} menu={(q) => [{ label: 'Copy the link', run: () => copy(url(q.id), 'Link copied') }, { label: 'Delete', bad: true, run: () => dropFrom('collectors', q.id) }]} />
      {x && <Drawer open onClose={() => setAt(null)} title="Page where customers talk" foot={<Button onClick={() => { setAt(null); say('Saved', day(x.at)); }}>Done</Button>}><div className="space-y-4"><Field label="Name"><input autoFocus className={INPUT} value={x.name} onChange={(e) => changeIn('collectors', x.id, { name: e.target.value })} /></Field><Field label="What we ask, one on a line"><textarea rows={5} className={AREA} value={x.asks.join('\n')} onChange={(e) => changeIn('collectors', x.id, { asks: e.target.value.split('\n') })} /></Field><p className="flex items-center gap-2 rounded-lg bg-surface-sunken px-3 py-2.5 text-sm text-ink">{url(x.id)}<button type="button" aria-label="Copy" onClick={() => copy(url(x.id), 'Link copied')} className="ml-auto text-ink-gray"><Copy size={15} /></button></p></div></Drawer>}
    </div>
  );
}
/** Which boxes stand on the overview, and in what order. */
export const SECTIONS = [['stars', 'The four numbers'], ['trend', 'Trend and stars'], ['new', 'Newest reviews']] as const;
export function useSections() {
  const [w, set] = usePref('review.boxes', SECTIONS.map((x) => x[0]).join(' ')), l = w.split(' ').filter(Boolean); return { l, set: (x: string[]) => set(x.join(' ')), has: (k: string) => l.includes(k), at: (k: string) => l.indexOf(k) };
}
export function SectionsWindow({ onClose }: { onClose: () => void }) {
  const s = useSections(), [l, setL] = useState<string[]>([...s.l, ...SECTIONS.map((x) => x[0] as string).filter((k) => !s.l.includes(k))]), [on, setOn] = useState<string[]>(s.l), move = (i: number, d: number) => { const n = [...l], [x] = n.splice(i, 1); n.splice(Math.max(0, i + d), 0, x); setL(n); };
  return <Drawer open width={420} onClose={onClose} title="Reorder section" foot={<><Button variant="secondary" onClick={onClose}>Cancel</Button><Button onClick={() => { s.set(l.filter((k) => on.includes(k))); onClose(); }}>Apply</Button></>}><div className="space-y-2">{l.map((k, i) => <div key={k} className="flex items-center gap-2 rounded-lg border border-line px-3 py-2.5 text-sm text-ink"><Switch label={SECTIONS.find((x) => x[0] === k)![1]} on={on.includes(k)} onChange={(v) => setOn(v ? [...on, k] : on.filter((x) => x !== k))} /><span className="flex-1 font-medium">{SECTIONS.find((x) => x[0] === k)![1]}</span><button type="button" aria-label="Higher" disabled={!i} onClick={() => move(i, -1)} className="grid h-8 w-8 place-items-center rounded text-ink-gray disabled:opacity-30"><ArrowUp size={15} /></button><button type="button" aria-label="Lower" disabled={i === l.length - 1} onClick={() => move(i, 1)} className="grid h-8 w-8 place-items-center rounded text-ink-gray disabled:opacity-30"><ArrowDown size={15} /></button></div>)}</div></Drawer>;
}
