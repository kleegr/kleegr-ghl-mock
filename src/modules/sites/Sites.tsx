/** Sites: the website, forms, the shop, the blog, webinars, the box to write in, QR codes, and what all of it brings. */
import { useState } from 'react';
import type { ID } from '@/types';
import { useStore } from '@/store/useStore';
import { usePagePath, useTab } from '@/components/shell/useShell';
import { useFocus } from '@/utils/useFocus';
import { Page } from '../office/kit';
import { Events } from '../memberships/Events';
import { Editor } from './Editor';
import { Forms } from './Forms';
import { ArticleRoom, Blog, useArticle } from './more/Blogs';
import { Chats } from './more/Chats';
import { Store } from './more/Stores';
import { SiteNumbers } from './more/SiteNumbers';
import { Tracking } from './more/Tracking';
import { WordPress } from './more/WordPress';
import { Codes } from './more/Codes';
import { Funnels } from './build/Funnels';
import { sites } from './build/site';
import { Websites } from './build/Websites';

const TABS = [{ id: 'websites', label: 'Websites' }, { id: 'funnels', label: 'Funnels' }, { id: 'forms', label: 'Forms' }, { id: 'surveys', label: 'Surveys' }, { id: 'quizzes', label: 'Quizzes' }, { id: 'stores', label: 'Stores' }, { id: 'blogs', label: 'Blogs' }, { id: 'wordpress', label: 'WordPress' }, { id: 'webinars', label: 'Webinars' }, { id: 'analytics', label: 'Site Analytics' }, { id: 'external-tracking', label: 'External Tracking' }, { id: 'chat-widget', label: 'Chat Widget' }, { id: 'qr-codes', label: 'QR Codes' }];
export function Sites() {
  const [tab, setTab_] = useTab(TABS, 'websites'), [page, setPage] = useState<ID | null>(null), [form, setForm] = useState<ID | null>(null), article = useArticle((s) => s.id), [turn, setTurn] = useState(0), [site, setSite] = useState<string | null>(null), [fun, setFun] = useState<ID | null>(null), [from, setFrom] = useState<'websites' | 'funnels'>('websites'), setTab = (t: string) => { setTab_(t); setPage(null); setSite(null); setFun(null); setForm(null); setTurn((n) => n + 1); if (t !== tab) useArticle.setState({ id: null }); };
  usePagePath('Sites', TABS, tab, setTab);
  useFocus(['page', 'form'], (id, kind) => { if (kind === 'page') { const s = useStore.getState(); setTab_('websites'); setFrom('websites'); setSite(sites(s.pages, s.funnels, '').find((x) => x.pages.some((p) => p.id === id))?.id ?? null); setPage(id ?? null); } else { const s = useStore.getState(); setTab_(s.surveys.some((x) => x.id === id) ? 'surveys' : s.quizzes.some((x) => x.id === id) ? 'quizzes' : 'forms'); setForm(id ?? null); } });
  if (tab === 'websites' && page) return <Editor key={page} id={page} back={() => { setPage(null); if (from === 'funnels') setTab_('funnels'); }} open={setPage} />;
  if (tab === 'blogs' && article) return <ArticleRoom key={article} id={article} />;
  if (tab === 'forms' || tab === 'surveys' || tab === 'quizzes') return <Forms key={`${tab}${form}`} kind={tab} open={form} />;
  return (
    <Page tour="sites.page" title={TABS.find((t) => t.id === tab)?.label ?? 'Sites'}>
      <div>
        {tab === 'websites' && <Websites at={site} setAt={setSite} open={(id) => { setFrom('websites'); setPage(id); }} />}{tab === 'funnels' && <Funnels at={fun} setAt={setFun} open={(id) => { setFrom('funnels'); setTab_('websites'); setPage(id); }} />}{tab === 'stores' && <Store />}{tab === 'blogs' && <Blog />}{tab === 'webinars' && <Events online />}{tab === 'wordpress' && <WordPress />}{tab === 'analytics' && <SiteNumbers />}{tab === 'external-tracking' && <Tracking />}{tab === 'chat-widget' && <Chats key={turn} />}{tab === 'qr-codes' && <Codes />}
      </div>
    </Page>
  );
}
