/** The websites: each one with its pages, as in the real one. */
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { AREA, copy, Drawer, Field, Find, Head, INPUT, say, stamp, Table } from '../../office/kit';
import { byAI } from '../../ai/more/pen';
import { HomeRow, useFolders } from '../../marketing/more/bits';
import { pageFrom } from '../builder';
import { slugOf } from '../LivePage';
import { MakeNew, upload } from '../more/Kept';
import { traffic } from '../traffic';
import { Room } from './Room';
import { siteName, sites, type Site } from './site';

export function Websites({ at, setAt, open }: { at: string | null; setAt: (id: string | null) => void; open: (id: ID) => void }) {
  const s = useStore(), { pages, account, products, forms, funnels } = s, { addPage, removePage, changePage } = useStore.getState(), go = useGo(), folders = useFolders('pages', 'websites'), [recent, setRecent] = useState(false), [find, setFind] = useState(''), [ask, setAsk] = useState<string | null>(null), l = sites(pages, funnels, account.name), on = l.find((x) => x.id === at), last = (x: Site) => x.pages.reduce((a, p) => (p.updatedAt > a ? p.updatedAt : a), ''), addr = (x: Site) => `${account.website}${x.pages[0].slug === '/' ? '' : x.pages[0].slug}`;
  const build = () => { byAI(`A page about ${ask}`); const x = pageFrom(ask ?? '', account, products, forms), p = addPage({ ...x, site: siteName(pages, x.name) }); changePage(p.id, { published: true }); setAsk(null); setAt(p.site!); open(p.id); say(`"${x.name}" is built`, `${x.blocks.length} parts, press on any of them to change it.`); };
  const idea = `A page for ${products[1]?.name.toLowerCase() ?? 'our work'} with reviews and a form, in dark green`, twin = (x: Site) => { const site = siteName(pages, `${x.name}, copy`); [...x.pages].reverse().forEach((p) => addPage({ name: p.name, blocks: p.blocks, color: p.color, dark: p.dark, site })); say('Cloned', site); }, drop = (x: Site) => { x.pages.forEach((p) => removePage(p.id)); say('Deleted', x.name); };
  if (on) return <One x={on} back={() => setAt(null)} edit={open} moved={setAt} />;
  return (
    <div><Head title="Websites" sub="Create and manage websites to showcase your products and build a trusted brand.">{folders.icon}<Button variant="secondary" data-tour="sites.ai" className="!border-[#bdb4fe] !text-[#5925dc]" onClick={() => setAsk('')}><Sparkles size={15} />Build with AI</Button><MakeNew tour="sites.newSite" label="New website" blank={() => { const site = siteName(pages, 'New website'), p = addPage({ name: 'Home', blocks: pageFrom('', account, products, forms).blocks, site }); changePage(p.id, { slug: `/${site.toLowerCase().replace(/[^a-z0-9]+/g, '-')}` }); setAt(site); open(p.id); }} from={(x) => { const site = siteName(pages, x.name), p = addPage({ ...x, name: `${x.name}, new`, site }); setAt(site); open(p.id); }} /></Head>
      {folders.layer}<HomeRow home={folders.home} here={folders.open?.name} recent={recent} setRecent={setRecent}><Find value={find} onChange={setFind} label="Search for websites" /></HomeRow>
      <div data-tour="sites.grid"><Table top={find ? [] : folders.top} rows={l.filter((x) => (find || folders.here(x.pages[0].id)) && `${x.name} ${x.pages.map((p) => p.name).join(' ')}`.toLowerCase().includes(find.trim().toLowerCase())).sort((a, b) => (recent ? (last(a) < last(b) ? 1 : -1) : a.name.localeCompare(b.name)))} onRow={(x) => setAt(x.id)} cols={[{ head: 'Name', wide: true, cell: (x) => <span data-tour="sites.card"><span className="block text-ink-strong">{x.name}</span><span className="text-13 text-ink-gray">{addr(x)}</span></span> }, { head: 'Last updated', cell: (x) => <span className="text-ink-muted">{stamp(last(x))}</span>, hide: 'sm' }, { head: 'Website pages', cell: (x) => <span className="text-ink-muted">{x.pages.length} Page{x.pages.length === 1 ? '' : 's'}{!x.pages.some((p) => p.published) && ', draft'}</span>, hide: 'md' }]}
        menu={(x) => [{ label: 'Edit', run: () => setAt(x.id) }, { label: 'Preview', run: () => go(`/sites/${slugOf(x.pages[0].slug)}`) }, { label: 'Clone', run: () => twin(x) }, ...folders.menu(x.pages[0].id), upload(x.pages[0]), { label: 'Share', run: () => copy(addr(x), 'Link copied') }, { label: 'Delete', bad: true, run: () => drop(x) }]} /></div>
      {ask !== null && <Drawer open onClose={() => setAsk(null)} title="Build with AI" foot={<Button className="!border-[#6938ef] !bg-[#6938ef]" disabled={!ask.trim()} onClick={build}><Sparkles size={15} />Build it</Button>}><Field label="What is the page for?"><textarea autoFocus rows={4} className={AREA} value={ask} onChange={(e) => setAsk(e.target.value)} placeholder={idea} /></Field><button type="button" onClick={() => setAsk(idea)} className="mt-3 rounded-full bg-ai-soft px-3 py-1.5 text-left text-13 font-medium text-[#5925dc]">{idea}</button></Drawer>}
    </div>
  );
}

function One({ x, back, edit, moved }: { x: Site; back: () => void; edit: (id: ID) => void; moved: (id: string) => void }) {
  const s = useStore(), { addPage, changePage, removePage } = useStore.getState(), [add, setAdd] = useState<{ name: string; from: string } | null>(null), t = traffic(s.pages, s.forms), site = x.id === 'main' ? undefined : x.id, first = x.pages[0];
  const make = () => { if (!add?.name.trim()) return; const from = s.pages.find((p) => p.id === add.from), p = addPage({ name: add.name.trim(), blocks: from ? from.blocks : [{ kind: 'top', title: add.name.trim(), text: '', button: 'Pick a time' }, { kind: 'foot' }], color: (from ?? first)?.color, dark: from?.dark, site }); changePage(p.id, { published: true }); setAdd(null); say('The page is there', p.name); };
  return <><Room kind="site" id={x.id} name={x.name} stages={x.pages.map((p) => ({ id: p.id, name: p.name, page: p }))} n={x.pages.map((p) => { const who = [...new Set(t.sent(p).map((r) => r.contactId).filter((c): c is ID => !!c))]; return { views: t.page(p.id), went: who.length, who }; })} back={back} edit={edit} rename={(name) => { x.pages.forEach((p) => changePage(p.id, { site: name })); moved(name); }} add={() => setAdd({ name: '', from: '' })}
    drop={(q) => { removePage(q.id); say('The page is out', q.name); }} clone={(q) => { if (!q.page) return; const p = addPage({ name: `${q.name}, copy`, blocks: q.page.blocks, color: q.page.color, dark: q.page.dark, site }); changePage(p.id, { published: true }); say('Cloned', p.name); }} />
    {add && <Drawer open width={420} onClose={() => setAdd(null)} title="Add new page" foot={<><Button variant="secondary" onClick={() => setAdd(null)}>Cancel</Button><Button disabled={!add.name.trim()} onClick={make}>Create page</Button></>}><div className="space-y-4"><Field label="Name of the page"><input autoFocus className={INPUT} value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} placeholder="Our work" /></Field><Field label="Start with"><select className={INPUT} value={add.from} onChange={(e) => setAdd({ ...add, from: e.target.value })}><option value="">An empty page</option>{s.pages.map((p) => <option key={p.id} value={p.id}>A copy of "{p.name}"</option>)}</select></Field></div></Drawer>}</>;
}
