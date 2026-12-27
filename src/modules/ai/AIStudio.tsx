/** AI Studio: he says what page he wants, it stands there, and he goes on talking to change it. Its own dark window, as in Kleegr. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { ArrowLeft, FolderOpen, Home, Lock, MoreHorizontal, Star } from 'lucide-react';
import { Button } from '@/components/ui/primitives';
import { Modal } from '@/components/ui/Modal';
import { Popover } from '@/modules/dashboard/Popover';
import { usePagePath } from '@/components/shell/useShell';
import { useStore } from '@/store/useStore';
import { useFocus } from '@/utils/useFocus';
import type { SitePage } from '@/types';
import { cx } from '@/utils';
import { low } from './call';
import { addressOf, makePage } from './page';
import { PageView } from './PageView';
import { StudioBox } from './StudioBox';
import { StudioBuilder } from './StudioBuilder';
import { onDate, Whole } from './parts';

export function AIStudio({ live }: { live?: boolean }) {
  const { pageId } = useParams(), navigate = useNavigate(), page = useStore((s) => s.pages.find((p) => p.id === pageId)); usePagePath('AI Studio'); useFocus('page', (id) => { if (id) navigate(`/ai-studio/${id}`); });
  if (page && live) return <Live page={page} />; if (page) return <StudioBuilder key={page.id} page={page} />; return <Start />;
}

/** The page at its address, without anything of Kleegr around it but the way back. */
function Live({ page }: { page: SitePage }) {
  const s = useStore(), navigate = useNavigate();
  return (
    <Whole label={`${page.name}, as a visitor sees it`} tour="studio.live" className="flex-col bg-[#22262f]">
      <div className="flex h-12 shrink-0 items-center gap-3 px-3"><button type="button" onClick={() => navigate(`/ai-studio/${page.id}`)} className="inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-13 font-medium text-white hover:bg-white/10"><ArrowLeft size={15} />Back to AI Studio</button><div className="mx-auto flex h-8 w-full max-w-[560px] items-center gap-2 rounded-full bg-[#0c0e12] px-4 text-13 text-[#cecfd2]"><Lock size={12} /><span className="truncate">{addressOf(page, s)}</span></div><span className="hidden w-[140px] text-right text-13 text-[#94979c] md:block">As a visitor sees it</span></div>
      <div className="min-h-0 flex-1 overflow-y-auto bg-surface">{page.published ? <PageView page={page} /> : <div className="grid h-full place-items-center p-8 text-center"><div><h1 className="text-xl font-semibold text-ink">There's nothing at this address yet</h1><p className="mt-1 text-sm text-ink-muted">The page shows here once you press Publish.</p></div></div>}</div>
    </Whole>
  );
}

/** "Let's build a ..." writes itself, one after the other. */
function Typing({ words }: { words: string[] }) {
  const [at, setAt] = useState({ i: 0, n: words[0].length, back: false, wait: 26 });
  useEffect(() => { if (matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t = window.setInterval(() => setAt((a) => { const w = words[a.i % words.length]; if (a.wait) return { ...a, wait: a.wait - 1, back: a.wait === 1 && a.n >= w.length ? true : a.back }; if (a.back) return a.n > 0 ? { ...a, n: a.n - 1 } : { i: a.i + 1, n: 0, back: false, wait: 3 }; return a.n < w.length ? { ...a, n: a.n + 1, wait: a.n + 1 === w.length ? 26 : 0 } : a; }), 62); return () => window.clearInterval(t); }, [words.join()]); // eslint-disable-line react-hooks/exhaustive-deps
  return <h1 className="min-h-9 text-center text-[24px] font-semibold leading-9 text-white md:text-[28px]"><span className="sr-only">Let's build a page</span><span aria-hidden>Let's build a {words[at.i % words.length].slice(0, at.n)}<span className="ml-0.5 inline-block h-6 w-px animate-pulse bg-white align-middle" /></span></h1>;
}

/** Six pages to start from, each made out of his own services. */
export const templates = (s: { products: { name: string; price: number; kind?: string }[] }) => { const p = s.products.find((x) => x.kind !== 'product' && x.price > 0); return [
  { id: 'special', name: 'Special offer', line: p ? `${p.name}, with the price in big letters and a button to book` : 'One thing, its price in big letters and a button to book', words: p ? `A page for our ${low(p.name)} special, $${p.price}, with a button to book` : 'A page for our special with a button to book' },
  { id: 'home', name: 'Home page', line: 'Who you are, what you do, reviews, booking and hours', words: 'A home page' }, { id: 'booking', name: 'Booking page', line: 'They pick a time that\'s free, it stands on your calendar', words: 'A booking page' }, { id: 'prices', name: 'Price list', line: 'Your services with their prices, always as in your products', words: 'A page with our price list' },
  { id: 'quote', name: 'Ask for a price', line: 'A form that lands in your inbox', words: 'A form to ask for a price' }, { id: 'contact', name: 'Get in touch', line: 'A short form, your hours and where you are', words: 'A contact page' }]; };
const TINT: Record<string, string> = { special: '#9b8afb', home: '#22ccee', booking: '#36bffa', prices: '#fdb022', quote: '#f670c7', contact: '#47cd89' };
/** A drawing of what the page will be like. */
function Sketch({ id }: { id: string }) {
  const c = TINT[id], bar = (x: number, y: number, w: number, h = 4, o = 0.35, f = '#cecfd2') => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} rx={2} fill={f} opacity={o} />, box = (x: number, y: number, w: number, h: number) => <rect key={`b${x}-${y}`} x={x} y={y} width={w} height={h} rx={4} fill="#cecfd2" opacity={0.08} />;
  const inside = { special: [bar(70, 40, 60, 6), bar(82, 52, 36, 12, 0.9, c), bar(80, 72, 40, 8, 0.7, c), box(16, 92, 168, 18)], home: [bar(62, 32, 76, 6), bar(84, 44, 32, 7, 0.8, c), box(16, 60, 52, 22), box(74, 60, 52, 22), box(132, 60, 52, 22), box(16, 88, 168, 20)], booking: [bar(16, 30, 60, 6), ...[0, 1, 2, 3, 4].map((i) => box(16 + i * 34, 44, 30, 18)), ...[0, 1, 2, 3].map((i) => bar(16 + i * 34, 70, 30, 12, i === 1 ? 0.9 : 0.12, i === 1 ? c : '#cecfd2')), bar(16, 92, 44, 9, 0.8, c)], prices: [0, 1, 2, 3].flatMap((i) => [bar(16, 34 + i * 19, 84, 5), bar(156, 34 + i * 19, 28, 5, 0.9, c), bar(16, 45 + i * 19, 168, 1, 0.12)]), quote: [bar(56, 28, 88, 6), box(44, 42, 112, 13), box(44, 60, 112, 13), box(44, 78, 112, 13), bar(44, 97, 40, 9, 0.8, c)], contact: [box(16, 30, 92, 14), box(16, 49, 92, 14), box(16, 68, 92, 24), bar(16, 98, 34, 8, 0.8, c), ...[0, 1, 2, 3, 4].map((i) => bar(124, 34 + i * 14, 60, 4, 0.25))] }[id];
  return <svg viewBox="0 0 200 116" className="block w-full rounded-lg bg-[#14162a]" aria-hidden><rect x={0} y={0} width={200} height={14} fill="#1b1e36" />{[8, 14, 20].map((x) => <circle key={x} cx={x} cy={7} r={1.8} fill="#3b3f63" />)}<rect x={30} y={4.500} width={160} height={5} rx={2.500} fill="#262a48" />{inside}</svg>;
}

/** The real page, small. */
function Small({ page }: { page: SitePage }) {
  const ref = useRef<HTMLDivElement>(null), [w, setW] = useState(240); useEffect(() => { const el = ref.current; if (!el) return; const o = new ResizeObserver(() => setW(el.clientWidth)); o.observe(el); return () => o.disconnect(); }, []);
  return <div ref={ref} className="pointer-events-none relative aspect-[200/116] overflow-hidden rounded-lg bg-surface"><div className="absolute left-0 top-0 origin-top-left" style={{ width: 1000, transform: `scale(${w / 1000})` }}><PageView page={page} mini /></div></div>;
}

function Card({ page, onDelete }: { page: SitePage; onDelete: () => void }) {
  const s = useStore(), navigate = useNavigate(), [open, setOpen] = useState(false), [name, setName] = useState<string | null>(null);
  const copy = () => { const blocks = page.blocks.map((b) => { const f = b.kind === 'form' && s.forms.find((x) => x.id === b.formId); return f ? { ...b, fields: f.fields, formId: s.addForm({ name: `${page.name} copy`, fields: f.fields }).id } : b; }); s.addPage({ name: `${page.name} copy`, blocks, color: page.color, dark: page.dark }); }, acts: [string, () => void][] = [['Open', () => navigate(`/ai-studio/${page.id}`)], [page.starred ? 'Take the star off' : 'Star', () => s.changePage(page.id, { starred: !page.starred })], ['Rename', () => setName(page.name)], ['Duplicate', copy], ['Delete', onDelete]];
  const save = () => { if (name?.trim()) s.changePage(page.id, { name: name.trim() }); setName(null); };
  return (
    <li data-id={page.id} className="relative min-w-0">
      <div className="relative overflow-hidden rounded-lg border border-[#2b2f3a] hover:border-[#7f56d9]"><Small page={page} /><button type="button" onClick={() => navigate(`/ai-studio/${page.id}`)} aria-label={`Open ${page.name}`} className="absolute inset-0 rounded-lg" /></div>
      <div className="mt-2 flex items-start gap-1"><div className="min-w-0 flex-1">{name === null ? <p className="truncate text-sm font-semibold text-[#f7f7f7]">{page.starred && <Star size={12} className="mr-1 inline fill-[#fdb022] text-[#fdb022]" />}{page.name}</p> : <input autoFocus aria-label="Name of the page" value={name} onChange={(e) => setName(e.target.value)} onBlur={save} onKeyDown={(e) => e.key === 'Enter' && save()} className="h-7 w-full rounded border border-[#7f56d9] bg-[#0c0e12] px-2 text-sm text-white outline-none" />}<p className="mt-0.5 truncate text-13 text-[#94979c]"><span className={page.published ? 'text-[#47cd89]' : ''}>{page.published ? 'Published' : 'Draft'}</span> · {onDate(page.updatedAt)}</p></div>
        <Popover open={open} setOpen={setOpen} width="w-44" trigger={<button type="button" aria-label={`More for ${page.name}`} aria-expanded={open} onClick={() => setOpen(!open)} className="grid h-7 w-7 place-items-center rounded text-[#cecfd2] hover:bg-white/10"><MoreHorizontal size={16} /></button>}><ul className="p-1">{acts.map(([l, act]) => <li key={l}><button type="button" onClick={() => { setOpen(false); act(); }} className={cx('block w-full rounded px-2.5 py-1.5 text-left text-sm hover:bg-surface-sunken', l === 'Delete' ? 'text-bad' : 'text-ink')}>{l}</button></li>)}</ul></Popover>
      </div>
    </li>
  );
}

const LABEL: [Tab, string][] = [['mine', 'My projects'], ['starred', 'Starred'], ['templates', 'Templates']];
type Tab = 'mine' | 'starred' | 'templates';
function Start() {
  const s = useStore(), navigate = useNavigate(), [params] = useSearchParams(), ask = params.get('tab') as Tab | null, [tab, setTab] = useState<Tab>(ask && LABEL.some(([t]) => t === ask) ? ask : 'templates'), [say, setSay] = useState<{ words: string; say: string } | null>(null), [gone, setGone] = useState<SitePage | null>(null), below = useRef<HTMLDivElement>(null);
  const make = (words: string) => { const r = makePage(words); if (r.id) navigate(`/ai-studio/${r.id}`); else setSay({ words, say: r.say }); }, pages = [...s.pages].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)), shown = tab === 'starred' ? pages.filter((p) => p.starred) : pages, T = templates(s);
  const show = (t: Tab) => { setTab(t); below.current?.scrollIntoView({ behavior: 'smooth' }); }, side = 'flex h-9 w-full items-center gap-2.5 rounded-md px-2.5 text-left text-13 font-medium text-[#cecfd2] hover:bg-white/5';
  const services = s.products.filter((p) => p.kind !== 'product' && p.price > 0).slice(0, 2), typed = [...services.map((p) => `page for our ${low(p.name)}`), 'booking page', 'price list', 'form for new customers'];
  return (
    <Whole label="AI Studio" tour="studio.page" className="bg-[#0c0e12] text-[#cecfd2]">
      <aside className="flex w-[186px] shrink-0 flex-col border-r border-[#22262f] bg-[#101319] p-2.5">
        <div className="mb-3 flex items-center gap-1.5"><button type="button" onClick={() => navigate('/')} aria-label="Back to Kleegr" data-tour="studio.back" className="grid h-8 w-8 shrink-0 place-items-center rounded-md hover:bg-white/10"><ArrowLeft size={16} /></button><span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#16b364] text-10 font-bold text-white">{s.account.logoText.slice(0, 2)}</span><span className="truncate text-13 font-semibold text-[#f7f7f7]">{s.account.name}</span></div>
        <button type="button" onClick={() => { setTab('templates'); below.current?.parentElement?.scrollTo({ top: 0, behavior: 'smooth' }); }} aria-current="page" className={cx(side, 'bg-[#1f1936] text-[#bdb4fe]')}><Home size={15} />Home</button>
        <p className="mt-5 px-2.5 pb-1 text-xs font-semibold uppercase tracking-wide text-[#94979c]">Projects</p><button type="button" aria-current={tab === 'mine'} onClick={() => show('mine')} className={cx(side, tab === 'mine' && 'text-[#f7f7f7]')}><FolderOpen size={15} />All projects</button><button type="button" aria-current={tab === 'starred'} onClick={() => show('starred')} className={cx(side, tab === 'starred' && 'text-[#f7f7f7]')}><Star size={15} />Starred</button>
        <p className="mt-5 px-2.5 pb-1 text-xs font-semibold uppercase tracking-wide text-[#94979c]">Recents</p>{pages.slice(0, 6).map((p) => <button key={p.id} type="button" data-id={p.id} onClick={() => navigate(`/ai-studio/${p.id}`)} className={side}><span className="truncate">{p.name}</span></button>)}{!pages.length && <p className="px-2.5 text-13 text-[#94979c]">No recent projects</p>}
      </aside>
      <div className="min-w-0 flex-1 overflow-y-auto">
        <div className="px-6 pb-14 pt-16" style={{ background: 'radial-gradient(60% 70% at 85% 45%, #0fb5ae 0%, rgb(15 181 174 / 0) 70%), radial-gradient(50% 60% at 12% 60%, #6f8fd8 0%, rgb(111 143 216 / 0) 72%), radial-gradient(60% 50% at 50% 95%, #0a6a78 0%, rgb(10 106 120 / 0) 75%), #0c0e12' }}>
          <div className="mx-auto max-w-[560px]"><Typing words={typed} /><div className="mt-5"><StudioBox key={say?.say ?? 'new'} label="Describe what you want to build" hint="Describe what you want to build..." onSend={make} plus start={say?.words} />{say && <p role="status" data-tour="studio.answer" className="animate-in mt-3 rounded-lg bg-[#0c0e12]/70 px-3.5 py-2.5 text-sm text-white">{say.say}</p>}</div></div>
        </div>
        <div ref={below} className="m-5 rounded-xl border border-[#22262f] bg-[#13161b] p-4">
          <div role="tablist" className="flex gap-1">{LABEL.map(([id, l]) => <button key={id} type="button" role="tab" aria-selected={tab === id} data-tour={`studio.${id}`} onClick={() => setTab(id)} className={cx('h-8 rounded-md px-3 text-13 font-medium', tab === id ? 'bg-[#22262f] text-[#f7f7f7]' : 'text-[#94979c] hover:text-[#f7f7f7]')}>{l}</button>)}</div>
          {tab === 'templates' ? <Grid>{T.map((t) => <li key={t.id}><button type="button" onClick={() => make(t.words)} data-tour="studio.template" className="block w-full rounded-lg text-left outline-offset-4 hover:opacity-90"><Sketch id={t.id} /><span className="mt-2 block text-sm font-semibold text-[#f7f7f7]">{t.name}</span><span className="mt-0.5 block text-13 leading-[18px] text-[#94979c]">{t.line}</span></button></li>)}</Grid>
            : shown.length ? <Grid>{shown.map((p) => <Card key={p.id} page={p} onDelete={() => setGone(p)} />)}</Grid> : <p className="py-12 text-center text-sm text-[#94979c]">{tab === 'starred' ? 'No page has a star yet. Give one from the three dots on a page.' : 'No pages yet. Say above what you want, or take a template.'}</p>}
        </div>
      </div>
      {gone && <Modal open onClose={() => setGone(null)} title={`Delete ${gone.name}?`} size="sm" footer={<><Button variant="secondary" onClick={() => setGone(null)}>Keep it</Button><Button variant="danger" onClick={() => { s.removePage(gone.id); setGone(null); }}>Delete</Button></>}><p className="text-sm text-ink-muted">{gone.published ? `It's on the web at ${addressOf(gone, s)}. Nobody will find it there any more.` : 'Nobody saw it yet, it was never published.'}</p></Modal>}
    </Whole>
  );
}
const Grid = ({ children }: { children: ReactNode }) => <ul className="mt-4 grid grid-cols-[repeat(auto-fill,minmax(210px,1fr))] gap-4">{children}</ul>;
