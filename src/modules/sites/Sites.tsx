/** Sites: the website, forms, the shop, the blog, webinars, the box to write in, QR codes, and what all of it brings. */
import { useState } from 'react';
import { Sparkles } from 'lucide-react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { usePagePath, useTab } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { useFocus } from '@/utils/useFocus';
import { Button } from '@/components/ui/primitives';
import { AREA, copy, Drawer, Field, Find, Head, Page, say, stamp, Table } from '../office/kit';
import { byAI } from '../ai/more/pen';
import { Events } from '../memberships/Events';
import { pageFrom } from './builder';
import { Editor } from './Editor';
import { Forms } from './Forms';
import { slugOf } from './LivePage';
import { ArticleRoom, Blog, useArticle } from './more/Blogs';
import { Chats } from './more/Chats';
import { Store } from './more/Stores';
import { SiteNumbers } from './more/SiteNumbers';
import { Tracking } from './more/Tracking';
import { WordPress } from './more/WordPress';
import { HomeRow, useFolders } from '../marketing/more/bits';
import { Codes } from './more/Codes';
import { MakeNew, upload } from './more/Kept';
import { Funnels } from './build/Funnels';

const TABS = [{ id: 'websites', label: 'Websites' }, { id: 'funnels', label: 'Funnels' }, { id: 'forms', label: 'Forms' }, { id: 'surveys', label: 'Surveys' }, { id: 'quizzes', label: 'Quizzes' }, { id: 'stores', label: 'Stores' }, { id: 'blogs', label: 'Blogs' }, { id: 'wordpress', label: 'WordPress' }, { id: 'webinars', label: 'Webinars' }, { id: 'analytics', label: 'Site Analytics' }, { id: 'external-tracking', label: 'External Tracking' }, { id: 'chat-widget', label: 'Chat Widget' }, { id: 'qr-codes', label: 'QR Codes' }];
export function Sites() {
  const [tab, setTab_] = useTab(TABS, 'websites'), [page, setPage] = useState<ID | null>(null), [form, setForm] = useState<ID | null>(null), article = useArticle((s) => s.id), [turn, setTurn] = useState(0), setTab = (t: string) => { setTab_(t); setPage(null); setForm(null); setTurn((n) => n + 1); if (t !== tab) useArticle.setState({ id: null }); };
  usePagePath('Sites', TABS, tab, setTab);
  useFocus(['page', 'form'], (id, kind) => { if (kind === 'page') { setTab_('websites'); setPage(id ?? null); } else { const s = useStore.getState(); setTab_(s.surveys.some((x) => x.id === id) ? 'surveys' : s.quizzes.some((x) => x.id === id) ? 'quizzes' : 'forms'); setForm(id ?? null); } });
  if (tab === 'websites' && page) return <Editor key={page} id={page} back={() => setPage(null)} open={setPage} />;
  if (tab === 'blogs' && article) return <ArticleRoom key={article} id={article} />;
  if (tab === 'forms' || tab === 'surveys' || tab === 'quizzes') return <Forms key={`${tab}${form}`} kind={tab} open={form} />;
  return (
    <Page tour="sites.page" title={TABS.find((t) => t.id === tab)?.label ?? 'Sites'}>
      <div>
        {tab === 'websites' && <Websites open={setPage} />}{tab === 'funnels' && <Funnels open={(id) => { setTab_('websites'); setPage(id); }} />}{tab === 'stores' && <Store />}{tab === 'blogs' && <Blog />}{tab === 'webinars' && <Events online />}{tab === 'wordpress' && <WordPress />}{tab === 'analytics' && <SiteNumbers />}{tab === 'external-tracking' && <Tracking />}{tab === 'chat-widget' && <Chats key={turn} />}{tab === 'qr-codes' && <Codes />}
      </div>
    </Page>
  );
}

function Websites({ open }: { open: (id: ID) => void }) {
  const l = useStore((s) => s.pages), account = useStore((s) => s.account), products = useStore((s) => s.products), forms = useStore((s) => s.forms), { addPage, removePage, changePage } = useStore.getState(), go = useGo(), folders = useFolders('pages', 'websites'), [recent, setRecent] = useState(false), [find, setFind] = useState(''), [ask, setAsk] = useState<string | null>(null);
  const build = () => { byAI(`A page about ${ask}`); const x = pageFrom(ask ?? '', account, products, forms), p = addPage(x); changePage(p.id, { published: true }); setAsk(null); open(p.id); say(`"${x.name}" is built`, `${x.blocks.length} parts, press on any of them to change it.`); };
  const idea = `A page for ${products[1]?.name.toLowerCase() ?? 'our work'} with reviews and a form, in dark green`;
  return (
    <div><Head title="Websites" sub="Create and manage websites to showcase your products and build a trusted brand.">{folders.icon}<Button variant="secondary" data-tour="sites.ai" className="!border-[#bdb4fe] !text-[#5925dc]" onClick={() => setAsk('')}><Sparkles size={15} />Build with AI</Button><MakeNew tour="sites.newSite" label="New website" blank={() => { const p = addPage({ name: 'New page', blocks: pageFrom('', account, products, forms).blocks }); open(p.id); }} from={(x) => open(addPage({ ...x, name: `${x.name}, new` }).id)} /></Head>
      {folders.layer}<HomeRow home={folders.home} here={folders.open?.name} recent={recent} setRecent={setRecent}><Find value={find} onChange={setFind} label="Search for websites" /></HomeRow>
      <div data-tour="sites.grid"><Table top={find ? [] : folders.top} rows={l.filter((p) => (find || folders.here(p.id)) && p.name.toLowerCase().includes(find.trim().toLowerCase())).sort((a, b) => (recent ? (a.updatedAt < b.updatedAt ? 1 : -1) : a.name.localeCompare(b.name)))} onRow={(p) => open(p.id)} cols={[{ head: 'Name', wide: true, cell: (p) => <span data-tour="sites.card"><span className="block text-ink-strong">{p.name}</span><span className="text-13 text-ink-gray">{account.website}{p.slug === '/' ? '' : p.slug}</span></span> }, { head: 'Last updated', cell: (p) => <span className="text-ink-muted">{stamp(p.updatedAt)}</span>, hide: 'sm' }, { head: 'Website pages', cell: (p) => <span className="text-ink-muted">1 Page{!p.published && ', draft'}</span>, hide: 'md' }]} menu={(p) => [{ label: 'Edit', run: () => open(p.id) }, { label: 'Preview', run: () => go(`/sites/${slugOf(p.slug)}`) }, { label: 'Clone', run: () => { addPage({ name: `${p.name}, copy`, blocks: p.blocks, color: p.color, dark: p.dark }); } }, ...folders.menu(p.id), upload(p), { label: 'Share', run: () => copy(`${account.website}${p.slug === '/' ? '' : p.slug}`, 'Link copied') }, { label: 'Delete', bad: true, run: () => { removePage(p.id); say('Deleted'); } }]} /></div>
      {ask !== null && <Drawer open onClose={() => setAsk(null)} title="Build with AI" foot={<Button className="!border-[#6938ef] !bg-[#6938ef]" disabled={!ask.trim()} onClick={build}><Sparkles size={15} />Build it</Button>}><Field label="What is the page for?"><textarea autoFocus rows={4} className={AREA} value={ask} onChange={(e) => setAsk(e.target.value)} placeholder={idea} /></Field><button type="button" onClick={() => setAsk(idea)} className="mt-3 rounded-full bg-ai-soft px-3 py-1.5 text-left text-13 font-medium text-[#5925dc]">{idea}</button></Drawer>}
    </div>
  );
}


