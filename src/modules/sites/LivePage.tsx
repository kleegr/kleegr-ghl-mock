/** A page of his website, open the way a customer has it: address on top, fill it in, send it. */
import { useState } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Lock, Monitor, Pencil, Smartphone } from 'lucide-react';
import type { ID } from '@/types';
import { usePagePath } from '@/components/shell/useShell';
import { useShell } from '@/components/shell/useShell';
import { useGo } from '@/components/shell/useGo';
import { Button } from '@/components/ui/primitives';
import { useStore } from '@/store/useStore';
import { cx, fullName } from '@/utils';
import { SiteView } from './SiteView';
import { useFreshPage } from '@/people/fresh';

export const slugOf = (slug: string) => slug.replace(/^\//, '') || 'home';

export function LivePage() {
  const { slug = 'home' } = useParams(), navigate = useNavigate(), go = useGo(), tiny = useShell((s) => s.tiny);
  const pages = useStore((s) => s.pages), account = useStore((s) => s.account), page = pages.find((p) => slugOf(p.slug) === slug) ?? pages.find((p) => p.id === slug);
  const [phone, setPhone] = useState(false), [came, setCame] = useState<ID | null>(null), small = phone || tiny;
  usePagePath(page?.name ?? 'Website', [], 'websites'); useFreshPage(); // on top it says Sites, Websites
  if (!page) return <Navigate to="/sites?tab=websites" replace />;
  const press = (words: string) => {
    const w = words.toLowerCase(), to = pages.find((p) => p.name.toLowerCase() === w); if (to) return navigate(`/sites/${slugOf(to.slug)}`); if (/\btime\b|\bbook|appointment/.test(w)) return navigate('/book');
    const has = page.blocks.find((b) => b.kind === 'form'); if (has) return document.querySelector(`[data-id="${has.id}"]`)?.scrollIntoView({ behavior: 'smooth' });
    const form = pages.find((p) => p.blocks.some((b) => b.kind === 'form')); if (form) navigate(`/sites/${slugOf(form.slug)}`);
  };
  return (
    <div className="flex h-full flex-col bg-surface-behind" data-tour="site.live">
      <div className="flex h-12 shrink-0 items-center gap-2 border-b border-line bg-surface px-3">
        <button type="button" onClick={() => go('/sites?tab=websites')} aria-label="Back to Websites" className="grid h-8 w-8 place-items-center rounded-md text-ink-gray hover:bg-surface-sunken"><ArrowLeft size={17} /></button>
        <div className="flex h-8 min-w-0 flex-1 items-center gap-2 rounded-full bg-surface-behind px-3.5 text-13 text-ink-muted"><Lock size={12} className="shrink-0" /><span className="truncate">{account.website}{page.slug === '/' ? '' : page.slug}</span></div>
        <div className="flex rounded-md border border-line-strong p-0.5">{([[false, Monitor, 'Computer'], [true, Smartphone, 'Phone']] as const).map(([is, Icon, label]) => <button key={label} type="button" aria-label={label} aria-pressed={phone === is} onClick={() => setPhone(is)} className={cx('grid h-7 w-8 place-items-center rounded', phone === is ? 'bg-brand-soft text-brand-link' : 'text-ink-gray')}><Icon size={15} /></button>)}</div>
        <Button variant="secondary" size="sm" onClick={() => go('/sites?tab=websites', ['page', page.id])}><Pencil size={14} />Edit</Button>
      </div>
      {came && <Came id={came} />}
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className={cx('mx-auto', small && !tiny ? 'my-5 max-w-[390px] overflow-hidden rounded-[28px] border-[6px] border-ink shadow-pop' : 'min-h-full')}><SiteView key={page.id} page={page} small={small} onSent={setCame} onButton={press} /></div>
      </div>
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
