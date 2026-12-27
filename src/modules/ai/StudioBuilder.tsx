/** The builder: the talk at the left, the page itself at the right. Words change it, or a finger with Visual edits on. Every step stands in the history. */
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Check, ChevronDown, CodeXml, Copy, ExternalLink, Eye, History, Monitor, MousePointerClick, Plus, Rocket, Smartphone, Tablet, X } from 'lucide-react';
import { Popover } from '@/modules/dashboard/Popover';
import { useStore } from '@/store/useStore';
import type { PageBlock, SitePage } from '@/types';
import { cx } from '@/utils';
import { StudioBox } from './StudioBox';
import { addressOf, backTo, ideas, isFresh, tellPage } from './page';
import { PageView } from './PageView';
import { CodeOf } from './StudioCode';
import { atHour, onDate, useBottom, Whole } from './parts';

const SIZES = [['computer', 'Computer', Monitor, '100%'], ['tablet', 'Tablet', Tablet, '768px'], ['phone', 'Phone', Smartphone, '390px']] as const;
const STEP: Record<PageBlock['kind'], string> = { top: 'The title', text: 'The text', services: 'Your services and prices', photo: 'A place for a picture', hours: 'Your hours', reviews: 'Your reviews', form: 'The form', booking: 'Times to pick, off your calendar', button: 'A button', foot: 'Address and phone', rows: 'Own section' };
const icon = 'grid h-8 w-8 place-items-center rounded-md';

export function StudioBuilder({ page }: { page: SitePage }) {
  const s = useStore(), navigate = useNavigate(), [size, setSize] = useState<string>('computer'), [edit, setEdit] = useState(false), [chosen, setChosen] = useState<string>(), [past, setPast] = useState(false), [code, setCode] = useState(false), talk = page.talk ?? [], box = useBottom(talk.length), fresh = isFresh(page);
  const say = (w: string) => { tellPage(page.id, w); }, width = SIZES.find(([id]) => id === size)![3];
  return (
    <Whole label={`${page.name} in AI Studio`} tour="studio.builder" className="flex-col bg-[#0c0e12] text-[#cecfd2]">
      <div className="flex h-14 shrink-0 items-center gap-2 border-b border-[#22262f] px-3">
        <button type="button" onClick={() => navigate('/ai-studio?tab=mine')} aria-label="Back to all projects" data-tour="studio.back" className={cx(icon, 'hover:bg-white/10')}><ArrowLeft size={17} /></button>
        <label className="min-w-0 flex-1"><span className="sr-only">Name of the page</span><input value={page.name} onChange={(e) => s.changePage(page.id, { name: e.target.value })} className="h-8 w-full max-w-[260px] truncate rounded-md bg-transparent px-2 text-sm font-semibold text-[#f7f7f7] outline-none hover:bg-white/5 focus:bg-[#181b22]" /></label>
        <div role="radiogroup" aria-label="Look at it on" data-tour="studio.size" className="flex rounded-lg bg-[#181b22] p-0.5">{SIZES.map(([id, label, Icon]) => <button key={id} type="button" role="radio" aria-checked={size === id} aria-label={label} title={label} onClick={() => setSize(id)} className={cx(icon, size === id ? 'bg-[#2b2f3a] text-white' : 'text-[#94979c] hover:text-white')}><Icon size={16} /></button>)}</div>
        <div role="radiogroup" aria-label="Preview or code" className="flex rounded-lg bg-[#181b22] p-0.5">{([[false, 'Preview', Eye], [true, 'Code', CodeXml]] as const).map(([v, label, Icon]) => <button key={label} type="button" role="radio" aria-checked={code === v} aria-label={label} data-tour={`studio.${label.toLowerCase()}`} onClick={() => setCode(v)} className={cx('inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-13 font-medium', code === v ? 'bg-[#2b2f3a] text-white' : 'text-[#94979c] hover:text-white')}><Icon size={15} /><span className="hidden md:inline">{label}</span></button>)}</div>
        <div className="flex flex-1 items-center justify-end gap-1.5">
          <button type="button" aria-pressed={edit} data-tour="studio.edit" onClick={() => { setEdit(!edit); setChosen(undefined); }} className={cx('inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-13 font-medium', edit ? 'bg-[#42307d] text-white' : 'hover:bg-white/10')}><MousePointerClick size={15} />Visual edits</button>
          <button type="button" aria-pressed={past} aria-label="Version history" title="Version history" data-tour="studio.history" onClick={() => setPast(!past)} className={cx(icon, past ? 'bg-[#2b2f3a] text-white' : 'hover:bg-white/10')}><History size={16} /></button>
          <Publish page={page} />
        </div>
      </div>
      <div className="flex min-h-0 flex-1">
        <aside className="flex w-[312px] shrink-0 flex-col border-r border-[#22262f]" data-tour="studio.talk">
          <div ref={box} className="min-h-0 flex-1 space-y-4 overflow-y-auto p-4 text-sm leading-[21px]">
            {!talk.length && <p className="text-[#f7f7f7]">This is {page.name === 'Home' ? 'your home page' : `the page "${page.name}"`}. Tell me what to change on it.</p>}
            {talk.map((t, i) => t.who === 'you' ? <p key={i} className="animate-in ml-auto w-fit max-w-[88%] rounded-xl bg-[#22262f] px-3 py-2 text-[#f7f7f7]">{t.text}</p> : <div key={i} className="animate-in">{i === 1 && page.versions.length === 0 && <ul className="mb-3 space-y-1.5" aria-label="What went on the page">{page.blocks.map((b, k) => <li key={b.id} style={fresh ? { animationDelay: `${k * 0.7}s` } : undefined} className={cx('flex items-center gap-2 text-13 text-[#94979c]', fresh && 'animate-in')}><Check size={14} className="text-[#47cd89]" />{STEP[b.kind]}</li>)}</ul>}<p style={fresh && i === talk.length - 1 ? { animationDelay: `${page.blocks.length * 0.7}s` } : undefined} className={cx('text-[#cecfd2]', fresh && 'animate-in')}>{t.text}</p></div>)}
          </div>
          <div className="space-y-2.5 p-3"><div className="flex flex-wrap gap-1.5" data-tour="studio.ideas">{ideas(page, s).map((x) => <button key={x} type="button" onClick={() => say(x)} className="min-h-7 rounded-full border border-[#373a41] px-2.5 text-13 text-[#cecfd2] hover:border-[#7f56d9] hover:text-white">{x}</button>)}</div><StudioBox label="Ask for a change" hint="Ask for a change..." onSend={say} rows={2} /></div>
        </aside>
        <div className="flex min-w-0 flex-1 flex-col bg-[#22262f]">
          {code ? <CodeOf page={page} /> : <>{edit && <EditBar page={page} />}
          <div className={cx('min-h-0 flex-1 overflow-y-auto', size !== 'computer' && 'p-5')}><div className={cx('mx-auto min-h-full overflow-hidden bg-surface', size === 'phone' ? 'rounded-[26px] border-[6px] border-[#0c0e12]' : size === 'tablet' ? 'rounded-xl' : '')} style={{ width, maxWidth: '100%' }}>
            <PageView key={`${page.blocks.length ? page.id : ''}${edit}`} page={page} edit={edit ? { chosen, choose: setChosen, change: (id, p) => s.changeBlock(page.id, id, p), move: (id, by) => s.moveBlock(page.id, id, page.blocks.findIndex((b) => b.id === id) + by), remove: (id) => { s.removeBlock(page.id, id); setChosen(undefined); } } : undefined} />
          </div></div></>}
        </div>
        {past && <Past page={page} onClose={() => setPast(false)} />}
      </div>
    </Whole>
  );
}

const COLORS: [string, string][] = [['#155eef', 'Blue'], ['#1d3a6e', 'Dark blue'], ['#12805c', 'Green'], ['#0e8a8a', 'Teal'], ['#c8322b', 'Red'], ['#d9600f', 'Orange'], ['#6938ef', 'Purple'], ['#101828', 'Black']];
const PARTS = ['Text', 'Booking', 'Form', 'Services', 'Reviews', 'Hours', 'Picture'];
function EditBar({ page }: { page: SitePage }) {
  const s = useStore(), [open, setOpen] = useState(false), own = s.account.color, all: [string, string][] = COLORS.some(([c]) => c === own) ? COLORS : [[own, 'Your own color'], ...COLORS];
  const add = (p: string) => { setOpen(false); if (p === 'Text') s.addBlock(page.id, { kind: 'text', title: 'A new title', text: 'Press here and write what you want to say.' }, 1); else tellPage(page.id, `Add ${{ Booking: 'booking', Form: 'a form', Services: 'our services', Reviews: 'the reviews', Hours: 'our hours', Picture: 'a picture' }[p]}`); };
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 border-b border-[#373a41] px-4 py-2 text-13"><span>Press on a text and type. Press on a part to move it or take it out.</span>
      <div className="flex items-center gap-1.5" role="radiogroup" aria-label="Color">{all.map(([c, l]) => <button key={c} type="button" role="radio" aria-checked={page.color === c} aria-label={l} title={l} onClick={() => page.color !== c && s.changePage(page.id, { color: c }, `Color: ${l.toLowerCase()}`)} className={cx('h-5 w-5 rounded-full border', page.color === c ? 'border-white ring-2 ring-[#9e77ed]' : 'border-white/30')} style={{ background: c }} />)}</div>
      <button type="button" aria-pressed={!!page.dark} onClick={() => s.changePage(page.id, { dark: !page.dark }, page.dark ? 'Light' : 'Dark')} className="h-7 rounded-md border border-[#535862] px-2.5 font-medium hover:bg-white/10">{page.dark ? 'Make it light' : 'Make it dark'}</button>
      <Popover open={open} setOpen={setOpen} align="left" width="w-40" trigger={<button type="button" aria-expanded={open} onClick={() => setOpen(!open)} data-tour="studio.add" className="inline-flex h-7 items-center gap-1 rounded-md border border-[#535862] px-2.5 font-medium hover:bg-white/10"><Plus size={13} />Add a part</button>}><ul className="p-1">{PARTS.map((p) => <li key={p}><button type="button" onClick={() => add(p)} className="block w-full rounded px-2.5 py-1.5 text-left text-sm text-ink hover:bg-surface-sunken">{p}</button></li>)}</ul></Popover>
    </div>
  );
}

/** Each step with the words that made it. A press on one brings the page back to how it was then. */
function Past({ page, onClose }: { page: SitePage; onClose: () => void }) {
  const v = page.versions, rows = [{ at: page.updatedAt, words: v[0]?.words ?? 'First version', i: -1 }, ...v.map((_, i) => ({ at: v[i + 1]?.at ?? v[i].at, words: v[i + 1]?.words ?? 'First version', i }))];
  return (
    <aside className="flex w-[264px] shrink-0 flex-col border-l border-[#22262f]" data-tour="studio.versions"><div className="flex items-center justify-between px-4 py-3"><h2 className="text-sm font-semibold text-[#f7f7f7]">Version history</h2><button type="button" onClick={onClose} aria-label="Close" className={cx(icon, 'hover:bg-white/10')}><X size={16} /></button></div>
      <ol className="min-h-0 flex-1 space-y-1 overflow-y-auto px-2 pb-3">{rows.map((r) => <li key={r.i} className="rounded-lg px-2.5 py-2 hover:bg-white/5"><p className="text-13 leading-[18px] text-[#f7f7f7]">{r.words}</p><div className="mt-0.5 flex items-center justify-between text-xs text-[#94979c]"><span>{onDate(r.at)}, {atHour(r.at)}</span>{r.i < 0 ? <span className="text-[#47cd89]">On the page now</span> : <button type="button" onClick={() => backTo(page.id, r.i)} className="font-semibold text-[#bdb4fe] hover:underline">Go back to this</button>}</div></li>)}</ol>
    </aside>
  );
}

function Publish({ page }: { page: SitePage }) {
  const s = useStore(), navigate = useNavigate(), [open, setOpen] = useState(false), [slug, setSlug] = useState<string | null>(null), [copied, setCopied] = useState(false), host = addressOf({ ...page, slug: '/' }, s), now = slug ?? page.slug.replace(/^\//, ''), tidy = `/${now.toLowerCase().trim().replace(/[^a-z0-9-]+/g, '-').replace(/^-+|-+$/g, '')}`, taken = s.pages.some((p) => p.id !== page.id && p.published && p.slug === tidy), address = addressOf(page, s);
  const save = () => { if (taken) return; s.changePage(page.id, { slug: tidy, published: true }); setSlug(null); };
  return (
    <Popover open={open} setOpen={setOpen} width="w-[340px]" trigger={<button type="button" aria-expanded={open} data-tour="studio.publish" onClick={() => setOpen(!open)} className="inline-flex h-8 items-center gap-1.5 rounded-md bg-[#7f56d9] px-3 text-13 font-semibold text-white hover:bg-[#6941c6]"><Rocket size={14} />{page.published ? 'Published' : 'Publish'}<ChevronDown size={13} /></button>}>
      <div className="p-4 text-ink"><p className="text-sm font-semibold">{page.published ? 'It\'s on the web' : 'Put it on the web'}</p><p className="mt-0.5 text-13 text-ink-gray">{page.published ? 'What you change here shows there at once.' : 'Nobody sees the page until you press Publish.'}</p>
        <label className="mt-3 block text-13 font-medium text-ink-strong">Address<span className="mt-1 flex items-center rounded-md border border-line-strong bg-surface-sunken pl-2.5 text-13"><span className="max-w-[190px] truncate text-ink-gray">{host}/</span><input value={now} onChange={(e) => setSlug(e.target.value)} aria-label="Last part of the address" className="h-9 min-w-0 flex-1 rounded-r-md bg-surface px-2 text-sm text-ink outline-none" /></span></label>{taken && <p className="mt-1 text-13 text-bad">Another page of yours has this address.</p>}
        {(!page.published || tidy !== page.slug) && <button type="button" disabled={taken} onClick={save} data-tour="studio.publishNow" className="mt-3 h-9 w-full rounded-md bg-[#7f56d9] text-sm font-semibold text-white hover:bg-[#6941c6] disabled:opacity-50">{page.published ? 'Change the address' : 'Publish'}</button>}
        {page.published && <div className="mt-3 flex flex-wrap items-center gap-2"><button type="button" onClick={() => navigate(`/ai-studio/${page.id}/live`)} data-tour="studio.open" className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong px-2.5 text-13 font-medium hover:bg-surface-sunken"><ExternalLink size={13} />Open the page</button><button type="button" onClick={() => void navigator.clipboard?.writeText(`https://${address}`).then(() => { setCopied(true); window.setTimeout(() => setCopied(false), 1500); }, () => undefined)} className="inline-flex h-8 items-center gap-1.5 rounded-md border border-line-strong px-2.5 text-13 font-medium hover:bg-surface-sunken">{copied ? <Check size={13} /> : <Copy size={13} />}{copied ? 'Copied' : 'Copy the address'}</button><button type="button" onClick={() => s.changePage(page.id, { published: false })} className="h-8 px-1.5 text-13 font-medium text-bad hover:underline">Take it off the web</button></div>}
      </div>
    </Popover>
  );
}
