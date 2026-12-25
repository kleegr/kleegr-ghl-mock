/** The deeper parts of the Social Planner: whose accounts, a post that comes again, many at once out of a list, a queue that never runs empty, and somebody who says yes first. */
import { useState } from 'react';
import { CheckCircle2, FileSpreadsheet, Infinity as Endless, Link2, Repeat, Rss, UploadCloud } from 'lucide-react';
import type { Place, SocialPost } from '@/data/office';
import { useStore } from '@/store/useStore';
import { at, workday } from '@/data/hours';
import { roll } from '@/data/rand';
import { readDay } from '@/assistant/time';
import { Button } from '@/components/ui/primitives';
import { cx } from '@/utils';
import { usePref } from '@/modules/settings/usePref';
import { AREA, Box, copy, dayTime, Drawer, Field, Head, INPUT, Pill, say, Table } from '../../office/kit';
import { post as writePost } from '../../office/write';
import { Logo, PLACES } from '../Social';
import { Flip } from './bits';

export type Kind = 'again' | 'list' | 'queue' | 'news';
export const KINDS: [Kind, string, string, typeof Repeat][] = [['again', 'Recurring Post', 'Every week or every month, the same day and hour.', Repeat], ['list', 'Bulk Scheduling with CSV', 'Paste them or take a file, one on a line.', FileSpreadsheet], ['queue', 'Evergreen Queue Post', 'Good posts that may come back. One goes out whenever nothing else is planned.', Endless], ['news', 'Generate Feed from RSS Post', 'What you write in the blog becomes a post by itself.', Rss]];

/** His pages on Facebook, Instagram and the rest. */
export function Accounts() {
  const l = useStore((s) => s.connections), set = useStore((s) => s.setConnection), a = useStore((s) => s.account), [ask, setAsk] = useState<Place | null>(null), on = (p: Place) => l.find((c) => c.id === `social.${p}`)?.on ?? ['facebook', 'instagram', 'google'].includes(p), page = (p: Place) => (p === 'instagram' || p === 'threads' || p === 'tiktok' ? `@${a.name.toLowerCase().replace(/[^a-z]+/g, '')}` : a.name);
  return (
    <div data-tour="social.accounts" className="mx-auto max-w-[1080px]"><div className="mx-auto max-w-[640px] py-4 text-center"><h2 className="text-2xl font-semibold text-ink">Grow your audience by posting across platforms in minutes</h2><p className="mt-2 text-sm text-ink-gray">One unified platform to manage all your social media. Create content once and publish it automatically across Facebook, Instagram, LinkedIn, TikTok, and more.</p></div>
      <h3 className="mt-4 text-base font-semibold text-ink">Connect your social accounts</h3><p className="mt-0.5 text-sm text-ink-gray">Pick where you want to publish. You can add or remove networks anytime.</p>
      {([['Major networks', ['facebook', 'instagram', 'linkedin', 'tiktok', 'youtube']], ['Also available', ['pinterest', 'threads', 'google']]] as [string, Place[]][]).map(([t, ps]) => <div key={t} className="mt-5"><p className="mb-2 text-13 font-medium text-ink-gray">{t}</p><div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">{ps.map((p) => <div key={p} data-id={`social.${p}`} className="flex flex-col items-center gap-2 rounded-lg border border-line bg-surface p-4 text-center"><Logo p={p} size={32} /><b className="text-sm font-semibold text-ink">{p === 'google' ? 'GBP' : PLACES[p].label}</b>{on(p) ? <><span className="w-full truncate text-xs text-ink-gray">{page(p)}, {Math.round(180 + roll(`soc${p}`) * 2600).toLocaleString('en-US')}</span><button type="button" onClick={() => { set(`social.${p}`, false); say(`${PLACES[p].label} is taken off`); }} className="h-8 w-full rounded-md bg-good-soft text-13 font-semibold text-good" title="Press to take it off">Connected</button></> : <button type="button" onClick={() => setAsk(p)} className="mt-auto h-8 w-full rounded-md bg-surface-sunken text-13 font-semibold text-ink-strong hover:bg-line">+ Connect</button>}</div>)}</div></div>)}
      <div className="mt-5 flex flex-wrap items-center gap-3 rounded-lg bg-brand-soft/60 px-4 py-3"><span className="mr-auto text-sm font-medium text-ink">Need your client to connect accounts for you?</span><Button size="sm" variant="secondary" onClick={() => copy(`${a.website}/connect`, 'Invite link copied')}><Link2 size={15} />Send social connect invite</Button></div>
      <Box title="Before something goes out" className="mt-5"><div className="divide-y divide-line"><Flip id="social.yes" usual={false} title="Somebody has to say yes first" line="A new post waits until you or whoever you pick presses Approve." /><Flip id="social.foot" usual={false} title="Our phone number under every post" /><Flip id="social.short" title="Make links short" line="And you see how many people pressed them." /></div></Box>
      {ask && <Drawer open width={420} onClose={() => setAsk(null)} title={`Connect ${PLACES[ask].label}`} foot={<><Button variant="secondary" onClick={() => setAsk(null)}>Cancel</Button><Button onClick={() => { set(`social.${ask}`, true); say(`${PLACES[ask].label} is connected`, page(ask)); setAsk(null); }}>Allow</Button></>}><div className="flex items-center gap-3 rounded-lg border border-line p-4"><Logo p={ask} size={40} /><span><b className="block text-sm font-semibold text-ink">{page(ask)}</b><span className="text-13 text-ink-gray">This page gets connected</span></span></div><ul className="mt-4 space-y-2 text-sm text-ink-muted">{['Write posts and take them down', 'See likes and answers', 'Read and answer messages in Conversations'].map((x) => <li key={x} className="flex items-center gap-2"><CheckCircle2 size={16} className="text-good" />{x}</li>)}</ul></Drawer>}
    </div>
  );
}

/** Lines of a list into posts: "Monday 11 AM; Facebook, Instagram; the words". What's missing is filled in. */
export function postsFrom(text: string): Omit<SocialPost, 'id'>[] {
  return text.split(/\n+/).map((x) => x.trim()).filter((x) => x && !/^(day|date|when)\b.*\b(words|text|post)\b/i.test(x)).map((line, i) => {
    const cells = line.split(/\s*[;\t|]\s*/), words = cells.reduce((a, b) => (b.length > a.length ? b : a), ''), rest = cells.filter((c) => c !== words).join(' '), to = (Object.keys(PLACES) as Place[]).filter((p) => new RegExp(p === 'google' ? 'google' : PLACES[p].label, 'i').test(rest)), d = rest ? readDay(rest) : undefined, h = rest.match(/\b(\d{1,2})(?::(\d\d))?\s*(am|pm)\b/i), min = h ? (Number(h[1]) % 12 + (/pm/i.test(h[3]) ? 12 : 0)) * 60 + Number(h[2] ?? 0) : 660, day = d ? workday(0, +d) : workday(i + 1);
    return { text: words.replace(/^"|"$/g, ''), to: to.length ? to : (['facebook', 'instagram'] as Place[]), at: new Date(at(day, new Date(day).getDay() === 5 ? Math.min(min, 720) : min)).toISOString(), status: 'planned' as const, likes: 0, answers: 0 };
  });
}

export function NewKind({ kind, onClose }: { kind: Kind; onClose: () => void }) {
  const a = useStore((s) => s.account), products = useStore((s) => s.products), blog = useStore((s) => s.blog), { addTo } = useStore.getState(), S = products.filter((p) => p.kind !== 'product'), pick = (i: number) => S[i % S.length]?.name ?? a.trade, K = KINDS.find((k) => k[0] === kind)!;
  const [text, setText] = useState(kind === 'again' ? writePost(pick(1), 'warm', a, products) : ''), [often, setOften] = useState<'week' | 'month'>('week'), [to, setTo] = useState<Place[]>(['facebook', 'instagram']), [queue, setQueue] = usePref('social.queue', false), [news, setNews] = usePref('social.news', ''), list = kind === 'list' ? postsFrom(text) : [], [next, setNext] = useState(false), [form, setForm] = useState<'basic' | 'more'>('basic');
  const sample = [1, 2, 3].map((i) => `${['Monday 11 AM', 'Wednesday 5 PM', 'Friday 10 AM'][i - 1]}; Facebook, Instagram; ${writePost(pick(i), (['warm', 'short', 'offer'] as const)[i - 1], a, products, i).replace(/\s*\n+\s*/g, ' ')}`).join('\n');
  const file = (as: string) => { setText(sample); say(`The sample ${as} is in`, 'Press Next to see the posts.'); };
  const save = () => {
    if (kind === 'list') { list.forEach((p) => addTo('posts', p)); say(`${list.length} posts are planned`, list[0] && `The first one ${dayTime(list[0].at)}`); }
    if (kind === 'again') { const first = workday(1); [0, 1, 2, 3].forEach((i) => { const d = new Date(first); if (often === 'week') d.setDate(d.getDate() + i * 7); else d.setMonth(d.getMonth() + i); addTo('posts', { text: text.trim(), to, at: new Date(at(workday(0, +d), 660)).toISOString(), status: 'planned', likes: 0, answers: 0, again: often }); }); say(`It comes every ${often}`, 'The next four stand in the calendar.'); }
    if (kind === 'queue') { setQueue(true); const l = text.split(/\n{2,}/).map((x) => x.trim()).filter(Boolean); (l.length ? l : [1, 2, 3, 4].map((i) => writePost(pick(i), 'short', a, products, i))).forEach((w, i) => addTo('posts', { text: w, to, at: new Date(at(workday(6 + i * 3), 720)).toISOString(), status: 'planned', likes: 0, answers: 0, queue: true })); say('The queue is on'); }
    if (kind === 'news') { setNews(news || `${a.website}/blog`); const b = blog.find((x) => x.published) ?? blog[0]; if (b) addTo('posts', { text: `New in our blog: ${b.title}\n\n${a.website}/blog`, to, at: new Date(at(workday(1), 720)).toISOString(), status: 'planned', likes: 0, answers: 0 }); say('Every new article becomes a post'); }
    onClose();
  };
  const where = <Field label="Where"><span className="flex flex-wrap gap-2">{(Object.keys(PLACES) as Place[]).map((p) => <button key={p} type="button" aria-pressed={to.includes(p)} aria-label={PLACES[p].label} onClick={() => setTo(to.includes(p) ? to.filter((x) => x !== p) : [...to, p])} className={cx('rounded-full border p-1.5', to.includes(p) ? 'border-brand bg-brand-soft/60' : 'border-line-strong opacity-60')}><Logo p={p} size={20} /></button>)}</span></Field>;
  return (
    <Drawer open width={kind === 'list' ? 820 : 520} onClose={onClose} title={K[1]} tour={`social.${kind}`} foot={<><Button variant="secondary" onClick={next ? () => setNext(false) : onClose}>{next ? 'Back' : 'Cancel'}</Button><Button disabled={kind === 'list' ? !list.length : kind === 'again' ? !text.trim() || !to.length : !to.length} onClick={kind === 'list' && !next ? () => setNext(true) : save}>{kind === 'list' ? (next ? `Schedule ${list.length} posts` : 'Next') : kind === 'news' ? 'Connect it' : kind === 'queue' ? 'Start the queue' : 'Plan it'}</Button></>}>
      <div className="space-y-4"><p className="text-sm text-ink-muted">{K[2]}</p>
        {kind === 'list' && !next && <><div className="grid gap-3 sm:grid-cols-2">{([['basic', 'Basic Format', 'The day, where it goes, and the words.'], ['more', 'Advance Format', 'Also the first comment, the picture and a link.']] as const).map(([k, t, line]) => <button key={k} type="button" aria-pressed={form === k} onClick={() => setForm(k)} className={cx('rounded-lg border p-4 text-left', form === k ? 'border-brand bg-brand-soft/50' : 'border-line-strong hover:border-brand')}><b className="block text-sm font-semibold text-ink">{t}</b><span className="text-13 text-ink-gray">{line}</span></button>)}</div>
          <label onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); const f = e.dataTransfer.files[0]; if (f) void f.text().then(setText); }} className="flex cursor-pointer flex-col items-center gap-1 rounded-lg border border-dashed border-line-strong py-8 text-sm text-ink-muted hover:border-brand"><UploadCloud size={22} className="text-ink-gray" /><span><b className="font-semibold text-brand-link">Click to upload</b> or drag and drop</span><span className="text-13 text-ink-gray">CSV, one post on a line</span><input type="file" accept=".csv,.txt" className="sr-only" onChange={(e) => { const f = e.target.files?.[0]; if (f) void f.text().then(setText); }} /></label>
          <p className="text-13 text-ink-muted">Take the <button type="button" className="font-semibold text-brand-link" onClick={() => file('CSV')}>sample CSV</button> or the <button type="button" className="font-semibold text-brand-link" onClick={() => file('XLSX')}>sample XLSX</button> to see how it works.</p>
          <details className="rounded-lg border border-line px-4 py-3 text-sm text-ink-muted"><summary className="cursor-pointer font-semibold text-ink">Formatting Tips</summary><ul className="mt-2 list-disc space-y-1 pl-5"><li>One post on a line, the parts apart with a semicolon.</li><li>The day in any way: &quot;Monday 11 AM&quot;, &quot;1/5 5 PM&quot;.</li><li>What&apos;s missing we fill in: every working day at eleven, on Facebook and Instagram.</li></ul></details>
          <Field label="Or paste them here"><textarea rows={5} className={AREA} value={text} onChange={(e) => setText(e.target.value)} placeholder="Monday 11 AM; Facebook; ..." /></Field></>}
        {kind === 'list' && next && <Table step={10} rows={list.map((p, i) => ({ ...p, id: String(i) }))} cols={[{ head: 'When', cell: (p) => <span className="whitespace-nowrap">{dayTime(p.at)}</span> }, { head: 'Where', cell: (p) => <span className="flex gap-1">{p.to.map((x) => <Logo key={x} p={x} />)}</span> }, { head: 'Post', wide: true, cell: (p) => <span className="line-clamp-2">{p.text}</span> }]} />}
        {kind === 'again' && <><Field label="How often"><select className={INPUT} value={often} onChange={(e) => setOften(e.target.value as typeof often)}><option value="week">Every week</option><option value="month">Every month</option></select></Field>{where}<Field label="Words"><textarea rows={7} className={AREA} value={text} onChange={(e) => setText(e.target.value)} /></Field></>}
        {kind === 'queue' && <>{where}<Field label="Posts that may come back" hint="An empty line between two posts. Leave it empty, and the AI writes four about your services."><textarea rows={8} className={AREA} value={text} onChange={(e) => setText(e.target.value)} /></Field>{queue && <Pill tone="green">The queue is on</Pill>}</>}
        {kind === 'news' && <><Field label="The page with the news"><input className={INPUT} value={news || `${a.website}/blog`} onChange={(e) => setNews(e.target.value)} /></Field>{where}</>}
      </div>
    </Drawer>
  );
}
/** Those that wait for a yes. */
export function Waiting({ l, open }: { l: SocialPost[]; open: (p: SocialPost) => void }) {
  const { changeIn } = useStore.getState(), w = l.filter((p) => p.waits); if (!w.length) return null;
  return <Box title={`${w.length} wait${w.length === 1 ? 's' : ''} for your yes`} className="mb-4"><div className="divide-y divide-line">{w.map((p) => <div key={p.id} data-id={p.id} className="flex flex-wrap items-center gap-3 px-4 py-3"><span className="flex gap-1">{p.to.slice(0, 4).map((x) => <Logo key={x} p={x} size={18} />)}</span><button type="button" onClick={() => open(p)} className="min-w-[200px] flex-1 text-left text-sm text-ink"><span className="line-clamp-2">{p.text}</span></button><span className="text-13 text-ink-gray">{dayTime(p.at)}</span><Button size="sm" onClick={() => { changeIn('posts', p.id, { waits: false }); say('Approved', dayTime(p.at)); }}>Approve</Button></div>)}</div></Box>;
}
