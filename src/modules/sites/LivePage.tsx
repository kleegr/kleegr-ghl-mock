/** A page of his website, open the way a customer has it: address on top, fill it in, send it. */
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Navigate, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { create } from 'zustand';
import { perVisitor } from '@/utils/perVisitor';
import { bring } from '../marketing/partners/do';
import { ArrowLeft, Lock, Monitor, Pencil, Smartphone } from 'lucide-react';
import type { ID } from '@/types';
import { usePagePath } from '@/components/shell/useShell';
import { useShell } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import { isMade } from '@/store/base';
import { cx, fullName } from '@/utils';
import { pageCtx, SiteView } from './SiteView';
import { PopupBox, usePopup } from './build/Popup';
import { boxFor, ChatWindow } from './more/ChatWindow';
import { Public, publicOf } from './Public';
import { useLeads } from '../marketing/more/MailResults';
import { useFreshPage } from '@/people/fresh';

export const slugOf = (slug: string) => slug.replace(/^\//, '') || 'home';

/** Over whose link he came: whoever signs up afterwards stands under that name. */
export const useFrom = perVisitor(create<{ id: ID | null; at: number }>(() => ({ id: null, at: 0 })));
const over = (contact: ID) => { const id = useFrom.getState().id, s = useStore.getState(), p = s.partners.find((x) => x.id === id); if (!p || Date.now() - useFrom.getState().at > Number(s.prefs.find((x) => x.id === 'partner.days')?.value ?? 90) * 864e5) return; s.changeIn('partners', p.id, { clicks: Math.max(0, p.clicks - 1) }); if (!bring(p.id, contact)) s.changeIn('partners', p.id, { clicks: p.clicks }); };

export function LivePage() {
  const [q] = useSearchParams(), code = q.get('from'); useEffect(() => { const s = useStore.getState(), p = code ? s.partners.find((x) => x.code === code && !x.off) : undefined; if (p) { s.changeIn('partners', p.id, { clicks: p.clicks + 1 }); useFrom.setState({ id: p.id, at: Date.now() }); } }, [code]);
  const { slug = 'home' } = useParams(), navigate = useNavigate(), go = useGo(), tiny = useShell((s) => s.tiny);
  const chats = useStore((s) => s.chats), chatBox = useStore((s) => s.chatBox), pages = useStore((s) => s.pages), account = useStore((s) => s.account), page = pages.find((p) => slugOf(p.slug) === slug) ?? pages.find((p) => p.id === slug);
  const as = q.get('as'), [phone, setPhone] = useState(as === 'phone'); useEffect(() => { if (as) setPhone(as === 'phone'); }, [as]); const [came, setCame_] = useState<ID | null>(null), setCame = (id: ID) => { setCame_(id); over(id); }, [opened, setOpened] = useState<string[]>([]), small = phone || tiny;
  const now = useRef<ID | null>(null), box = useRef<HTMLDivElement>(null), pop = usePopup(page, box, q.get('popup') === 'on'), leads = useLeads(), pid = page?.id; useEffect(() => { now.current = pid ?? null; if (pid) useStore.setState((s) => ({ pages: s.pages.map((p) => (p.id === pid ? { ...p, seen: (p.seen ?? 0) + 1 } : p)) })); }, [pid]);
  const own = useStore((s) => (page ? undefined : publicOf(slug, s)?.name)), other = own ? publicOf(slug, useStore.getState()) : undefined;
  usePagePath(page?.name ?? own ?? 'Website', [], 'websites'); useFreshPage(); // on top it says Sites, Websites
  const chat = boxFor(chats, chatBox, page?.id ?? slug);
  if (other) return <Frame path={other.path} edit={() => go(other.edit)} phone={phone} setPhone={setPhone} came={came} chat={/^(review|say|credential-|form-|portal|join-|learn-|event-)/.test(slug) ? undefined : chat && <ChatWindow key={chat.id} w={chat} count onCame={setCame} />}><div className={cx('mx-auto', small && !tiny ? 'my-5 min-h-[600px] max-w-[390px] overflow-hidden rounded-[28px] border-[6px] border-ink shadow-pop' : 'h-full')}><Public key={slug.replace(/^shop.*/, 'shop')} slug={slug} small={small} to={(x) => leads(x)} came={setCame} /></div></Frame>;
  if (!page) return <Navigate to="/sites?tab=websites" replace />;
  /** Where in a funnel this page stands, and the way to the next step. Of two versions each visitor gets one. */
  const step = () => { const f = useStore.getState().funnels.find((x) => x.steps.some((q) => q.pageId === page.id || q.other === page.id)); return { f, i: f?.steps.findIndex((q) => q.pageId === page.id || q.other === page.id) ?? -1 }; }, onward = () => { const { f, i } = step(), n = f?.steps[i + 1]; if (!n) return; if (n.pageId === 'book') return void navigate('/book'); const a = pages.find((p) => p.id === n.pageId), b = pages.find((p) => p.id === n.other), t = b && (((a?.seen ?? 0) + (b.seen ?? 0)) * 37) % 100 < (n.split ?? 50) ? b : a; if (t) navigate(`/sites/${slugOf(t.slug)}`); };
  const sent = (id: ID) => { setCame(id); useStore.setState((s) => ({ forms: s.forms.map((x) => (x.rows[0]?.contactId === id && !x.rows[0].page && Date.now() - +new Date(x.rows[0].at) < 5000 ? { ...x, rows: [{ ...x.rows[0], page: page.id }, ...x.rows.slice(1)] } : x)) })); const { f, i } = step(); if (!f) return; useStore.getState().changeIn('funnels', f.id, { steps: f.steps.map((q, k) => (k === i && !q.in.includes(id) ? { ...q, in: [...q.in, id] } : q)) }); const form = useStore.getState().forms.find((x) => x.rows[0]?.contactId === id); if (isMade(f.id) || form?.after === 'next') setTimeout(() => { if (now.current === page.id) onward(); }, 2600); };
  const press = (words: string) => {
    const w = words.toLowerCase(), to = pages.find((p) => p.name.toLowerCase() === w); if (to) return navigate(`/sites/${slugOf(to.slug)}`); if (/\btime\b|\bbook|appointment/.test(w)) return navigate('/book');
    const has = page.blocks.find((b) => b.kind === 'form'); if (has) return document.querySelector(`[data-id="${has.id}"]`)?.scrollIntoView({ behavior: 'smooth' });
    const form = pages.find((p) => p.blocks.some((b) => b.kind === 'form')); if (form) navigate(`/sites/${slugOf(form.slug)}`);
  };
  /** A part he built leads somewhere: another page, the next step, the form, the pop-up, a trigger link. */
  const lead = (to: string, words: string) => { if (!to) return press(words); if (to === 'popup') return pop.show(); if (to === 'form') return press('form'); if (to === 'next') { onward(); return; } if (to.startsWith('page:')) { const t = pages.find((p) => p.id === to.slice(5)); if (t) navigate(`/sites/${slugOf(t.slug)}`); return; } if (to.startsWith('/book')) return void navigate('/book'); leads(to); };
  return (
    <Frame path={page.slug === '/' ? '' : page.slug} edit={() => go('/sites?tab=websites', ['page', page.id])} phone={phone} setPhone={setPhone} came={came} chat={chat && <ChatWindow key={chat.id} w={chat} count onCame={setCame} />} hold={box}
      over={pop.open && <PopupBox page={page} close={pop.close} c={pageCtx(page, { color: page.color, small, onSent: (id) => { sent(id); }, onButton: (w) => { pop.close(); press(w); }, onLink: (to, w) => { pop.close(); lead(to, w); } })} />}>
      <div className={cx('mx-auto', small && !tiny ? 'my-5 max-w-[390px] overflow-hidden rounded-[28px] border-[6px] border-ink shadow-pop' : 'min-h-full')}>{page.lock && !opened.includes(page.lock) ? <Asks word={page.lock} color={page.color} name={account.name} ok={() => setOpened([...opened, page.lock!])} /> : <SiteView key={page.id} page={page} small={small} onSent={sent} onButton={press} onLink={lead} />}</div>
    </Frame>
  );
}

/** A page with a password: nothing of it is seen before. */
function Asks({ word, color, name, ok }: { word: string; color: string; name: string; ok: () => void }) {
  const [v, setV] = useState(''), [bad, setBad] = useState(false);
  return <form onSubmit={(e) => { e.preventDefault(); if (v.trim() === word) ok(); else setBad(true); }} className="mx-auto grid max-w-[360px] gap-3 px-6 py-24 text-center"><Lock size={26} className="mx-auto text-ink-gray" /><p className="text-lg font-semibold text-ink">{name}</p><p className="text-sm text-ink-muted">This page opens with a password.</p><input aria-label="Password" type="text" autoComplete="off" value={v} onChange={(e) => { setV(e.target.value); setBad(false); }} className="h-11 rounded-md border border-line-strong px-3 text-center text-ink outline-none focus:border-brand" />{bad && <p className="text-13 text-bad">That's not it.</p>}<button type="submit" className="h-11 rounded-md font-semibold text-white" style={{ background: color }}>Open</button></form>;
}

/** The window of his customer: the address on top, computer or phone, and what the office has of it. */
function Frame({ path, edit, phone, setPhone, came, chat, over, hold, children }: { path: string; edit: () => void; phone: boolean; setPhone: (v: boolean) => void; came: ID | null; chat?: ReactNode; over?: ReactNode; hold?: React.RefObject<HTMLDivElement>; children: ReactNode }) {
  const go = useGo(), account = useStore((s) => s.account);
  return (
    <div className="flex h-full flex-col bg-surface-behind" data-tour="site.live">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line bg-surface px-3">
        <button type="button" onClick={() => go('/sites?tab=websites')} aria-label="Back to Websites" className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><ArrowLeft size={17} /></button>
        <div className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-full bg-surface-behind px-3.5 text-13 text-ink-muted"><Lock size={12} className="shrink-0" /><span className="truncate">{account.website}{path}</span></div>
        <div className="flex rounded-md border border-line-strong p-0.5">{([[false, Monitor, 'Computer'], [true, Smartphone, 'Phone']] as const).map(([is, Icon, label]) => <button key={label} type="button" aria-label={label} aria-pressed={phone === is} onClick={() => setPhone(is)} className={cx('grid h-7 w-8 place-items-center rounded', phone === is ? 'bg-brand-soft text-brand-link' : 'text-ink-gray')}><Icon size={15} /></button>)}</div>
        <Button variant="secondary" size="sm" onClick={edit}><Pencil size={14} />Edit</Button>
      </div>
      {came && <Came id={came} />}{over}
      <div className="relative min-h-0 flex-1"><div ref={hold} className="h-full overflow-y-auto">{children}</div>{chat}</div>
    </div>
  );
}

/** What the office has of it the same second. Every part opens. */
function Came({ id }: { id: ID }) {
  const go = useGo(), c = useStore((s) => s.contacts.find((x) => x.id === id)), deal = useStore((s) => s.opportunities.find((o) => o.contactId === id && o.status === 'open')), pipe = useStore((s) => s.pipelines.find((p) => p.id === deal?.pipelineId)), conv = useStore((s) => s.conversations.find((x) => x.contactId === id)), task = useStore((s) => s.tasks.find((t) => t.contactId === id && t.status === 'open'));
  if (!c) return null;
  const chip = 'inline-flex h-7 items-center rounded-full border border-[#a6f4c5] bg-surface px-3 text-13 font-medium text-good hover:bg-good-soft';
  return (
    <div className="animate-in flex shrink-0 flex-wrap items-center gap-2 border-b border-[#a6f4c5] bg-good-soft px-4 py-2 text-13 text-good" data-tour="site.came" role="status">
      <span className="mr-1 font-semibold">{fullName(c).trim()} is in.</span>
      <button type="button" className={chip} onClick={() => go('/contacts', ['contact', c.id])}>Contact</button>
      {deal && pipe && <button type="button" className={chip} onClick={() => go('/opportunities', ['opportunity', deal.id])}>{pipe.name}: {pipe.stages.find((s) => s.id === deal.stageId)?.name}</button>}
      {conv && <button type="button" className={chip} onClick={() => go('/conversations', ['conversation', conv.id])}>Conversation</button>}
      {task && <button type="button" className={chip} onClick={() => go('/productivity', ['task', task.id])}>Task: {task.title}</button>}
    </div>
  );
}
