/** What Google and the AI answers see of a page, its address, and how it looks there. */
import { Globe } from 'lucide-react';
import type { SitePage } from '@/types';
import { useStore } from '@/store/useStore';
import { AREA, Field, INPUT } from '../../office/kit';
import { Group } from '../../build/Builder';

export function Seo({ p }: { p: SitePage }) {
  const account = useStore((s) => s.account), taken = useStore((s) => s.pages.some((x) => x.id !== p.id && x.slug === p.slug)), { changePage } = useStore.getState(), url = `${account.website}${p.slug === '/' ? '' : p.slug}`, title = p.seo?.title || `${p.name}, ${account.name}`;
  return <div className="space-y-4">
    <Group title="Address"><Field label="Path"><input className={INPUT} value={p.slug} onChange={(e) => changePage(p.id, { slug: `/${e.target.value.replace(/^\//, '').toLowerCase().replace(/[^a-z0-9/-]+/g, '-')}` })} /></Field>{taken && <p className="text-13 text-bad">Another page has this address.</p>}</Group>
    <Group title="SEO"><Field label="Title" hint={`${(p.seo?.title ?? p.name).length} of 60 letters`}><input className={INPUT} value={p.seo?.title ?? ''} placeholder={`${p.name}, ${account.name}`} onChange={(e) => changePage(p.id, { seo: { ...p.seo, title: e.target.value } })} /></Field><Field label="Description" hint={`${(p.seo?.about ?? '').length} of 160 letters`}><textarea rows={3} className={AREA} value={p.seo?.about ?? ''} onChange={(e) => changePage(p.id, { seo: { ...p.seo, about: e.target.value } })} /></Field>
      <div className="rounded-lg border border-line p-3"><p className="flex items-center gap-1.5 truncate text-xs text-ink-gray"><Globe size={12} />{url}</p><p className="mt-0.5 truncate text-[15px] text-[#1a0dab]">{title}</p><p className="mt-0.5 line-clamp-2 text-xs leading-4 text-ink-muted">{p.seo?.about || account.trade}</p></div></Group>
  </div>;
}
