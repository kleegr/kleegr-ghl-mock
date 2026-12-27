import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useGo } from './useGo';
import { Clock, Compass, Copy, ExternalLink, LayoutGrid, Search, Shapes, X } from 'lucide-react';
import { MicButton } from '@/modules/ai/AskAdd';
import { useStore } from '@/store/useStore';
import { Avatar } from '@/components/ui/primitives';
import { cx, fullName } from '@/utils';
import { visibleGroups, visiblePages } from './nav';

/** What the AI looks for: it opens with that word in it. */
export const looksFor = { word: '' };
const LOOKS = ['Contacts', 'Opportunities', 'Appointments', 'Tasks', 'Pages'];
type Part = 'search' | 'products' | 'explore';
interface Hit { key: string; kind: 'Contact' | 'Opportunity' | 'Appointment' | 'Task' | 'Page'; label: string; sub: string; path: string; focus?: [string, string] }


/** Search, or Ctrl K: the page behind gets white and blurred. */
export function SearchWindow() {
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const contacts = useStore((s) => s.contacts);
  const opportunities = useStore((s) => s.opportunities);
  const appointments = useStore((s) => s.appointments);
  const tasks = useStore((s) => s.tasks);
  const pipelines = useStore((s) => s.pipelines);
  const go = useGo();
  const [query, setQuery] = useState(looksFor.word); const path = useLocation().pathname, here = useRef(path);
  const [at, setAt] = useState(0), [part, setPart] = useState<Part>('search'), [look, setLook] = useState(1);
  useEffect(() => { const t = setInterval(() => setLook((n) => (n + 1) % LOOKS.length), 2600); return () => clearInterval(t); }, []);
  const field = useRef<HTMLInputElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const close = () => setSearchOpen(false);

  useEffect(() => { looksFor.word = ''; field.current?.focus(); }, []);
  // He, or the AI, went on to another page: it doesn't lie over that one.
  useEffect(() => { if (here.current !== path) setSearchOpen(false); }, [path, setSearchOpen]);

  const q = query.trim().toLowerCase();
  const hits = useMemo<Hit[]>(() => {
    const person = (c: (typeof contacts)[number]): Hit => ({ key: c.id, kind: 'Contact', label: fullName(c), sub: c.email || c.phone, path: '/contacts', focus: ['contact', c.id] });
    const deal = (o: (typeof opportunities)[number]): Hit => ({ key: o.id, kind: 'Opportunity', label: o.name, sub: pipelines.find((p) => p.id === o.pipelineId)?.name ?? '', path: '/opportunities', focus: ['opportunity', o.id] });
    const pages = visibleGroups().flatMap((g) => (g.path ? [{ label: g.label, path: g.path }] : visiblePages(g).filter((p) => !p.alias)).map((p): Hit => ({ key: `${g.id}${p.path}`, kind: 'Page', label: p.label, sub: g.label, path: p.path })));
    if (part === 'products') return pages.filter((h) => `${h.label} ${h.sub}`.toLowerCase().includes(q)).slice(0, 60);
    if (part === 'explore') return [['Launchpad', 'Your setup guide', '/launchpad'], ['Ask AI', 'Ask about your customers, jobs and money', '/ask-ai'], ['Workflow Maps', 'Everything that runs by itself, on one map', '/automations?tab=maps'], ['Managed Agents', 'Office jobs that get done by themselves', '/ai/managed'], ['Integrations', 'What else is connected', '/settings/integrations']].filter((x) => x.join(' ').toLowerCase().includes(q)).map(([label, sub, path]): Hit => ({ key: path, kind: 'Page', label, sub, path }));
    if (!q) {
      const latest = [...contacts].sort((a, b) => +new Date(b.lastActivityAt) - +new Date(a.lastActivityAt));
      return [...latest.slice(0, 6).map(person), ...opportunities.slice(0, 1).map(deal), ...latest.slice(6, 9).map(person)];
    }
    const digits = q.replace(/\D/g, '');
    return [
      ...contacts.filter((c) => `${fullName(c)} ${c.email}`.toLowerCase().includes(q) || (digits.length > 2 && c.phone.replace(/\D/g, '').includes(digits))).slice(0, 8).map(person),
      ...opportunities.filter((o) => o.name.toLowerCase().includes(q)).slice(0, 4).map(deal),
      ...appointments.filter((a) => a.title.toLowerCase().includes(q)).slice(0, 3).map((a): Hit => ({ key: a.id, kind: 'Appointment', label: a.title, sub: new Date(a.startTime).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), path: '/calendars', focus: ['appointment', a.id] })),
      ...tasks.filter((t) => t.title.toLowerCase().includes(q)).slice(0, 3).map((t): Hit => ({ key: t.id, kind: 'Task', label: t.title, sub: t.status === 'completed' ? 'Done' : 'Open', path: '/productivity', focus: ['task', t.id] })),
      ...pages.filter((h) => h.label.toLowerCase().includes(q)).slice(0, 4),
    ];
  }, [q, part, contacts, opportunities, appointments, tasks, pipelines]);

  useEffect(() => setAt(0), [q, part]);
  useEffect(() => { list.current?.querySelector(`[data-row="${at}"]`)?.scrollIntoView({ block: 'nearest' }); }, [at]);

  const openHit = (hit?: Hit) => {
    if (!hit) return;
    close();
    go(hit.path, hit.focus);
  };

  const small = 'grid h-6 w-6 shrink-0 place-items-center rounded-md border border-line bg-surface text-ink-strong hover:bg-surface-sunken';
  const key = 'inline-grid h-5 min-w-5 place-items-center rounded border border-line bg-surface px-1 text-[11px] text-ink-muted';
  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center gap-4 px-4 pt-24" role="dialog" aria-modal="true" aria-label="Search">
      <button aria-label="Close search" tabIndex={-1} className="absolute inset-0 cursor-default bg-white/70 backdrop-blur-md" onClick={close} />
      <div className="animate-pop relative flex max-h-[min(550px,75%)] w-[746px] min-w-0 flex-col overflow-hidden rounded-[20px] border border-line bg-surface shadow-[0_20px_48px_-12px_rgb(16_24_40/0.18)]">
        <div className="flex h-14 shrink-0 items-center gap-2 border-b border-line px-5">
          <Search size={18} className="shrink-0 text-ink-gray" />
          <input
            ref={field} id="tbsearch" value={query} placeholder={part === 'products' ? 'Search products' : part === 'explore' ? 'Explore' : `Search for ${LOOKS[look]}...`} aria-label="Search" autoComplete="off"
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') { e.preventDefault(); setAt((n) => Math.min(n + 1, hits.length - 1)); }
              else if (e.key === 'ArrowUp') { e.preventDefault(); setAt((n) => Math.max(n - 1, 0)); }
              else if (e.key === 'Enter') openHit(hits[at]);
              else if (e.key === 'Tab') { e.preventDefault(); setPart(part === 'search' ? 'products' : part === 'products' ? 'explore' : 'search'); }
              else if (e.key === 'Escape') close();
            }}
            className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-ink-gray"
          />
          {query && <button onClick={() => { setQuery(''); field.current?.focus(); }} aria-label="Clear" className="text-ink-gray hover:text-ink"><X size={18} /></button>}
          <MicButton words={query} onWords={setQuery} onWhy={() => {}} />
        </div>
        <div ref={list} className="min-h-0 flex-1 overflow-y-auto px-2 pb-2" role="listbox" aria-label="Results">
          <p className="flex items-center gap-1.5 px-4 pb-1.5 pt-4 text-[11px] font-medium uppercase tracking-[0.06em] text-ink-gray">{part === 'products' ? 'All products' : part === 'explore' ? 'Explore' : q ? 'Results' : <><Clock size={12} />Recently viewed</>}</p>
          {hits.map((hit, i) => (
            <div key={hit.key} role="option" aria-selected={i === at} data-row={i} onMouseEnter={() => setAt(i)} onClick={() => openHit(hit)} className={cx('flex h-[54px] w-full cursor-pointer items-center gap-3 rounded-lg px-4 text-left', i === at && 'bg-[#eff4ff]')}>
              {hit.kind === 'Page' ? <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-surface-sunken text-ink-gray"><LayoutGrid size={15} /></span> : <Avatar name={hit.label} size="sm" />}
              <span className="min-w-0 flex-1"><span className={cx('block truncate text-sm font-semibold', i === at ? 'text-brand-link' : 'text-ink')}>{hit.label}</span><span className="block truncate text-xs text-ink-gray">{hit.sub}</span></span>
              <span className="shrink-0 rounded bg-[#f2f4f7] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wide text-ink-muted">{hit.kind}</span>
              {i === at && <><button type="button" aria-label={`Open ${hit.label} beside this`} title="Open" onClick={(e) => { e.stopPropagation(); openHit(hit); }} className={small}><ExternalLink size={13} /></button><button type="button" aria-label={`Copy ${hit.label}`} title="Copy" onClick={(e) => { e.stopPropagation(); void navigator.clipboard?.writeText(`${hit.label}${hit.kind === 'Contact' ? `, ${hit.sub}` : ''}`).catch(() => {}); useStore.getState().pushToast({ title: 'Copied', variant: 'success' }); }} className={small}><Copy size={13} /></button><span className="shrink-0 rounded-md border border-line bg-surface px-2 py-0.5 text-xs font-medium text-ink-strong">Open ↗</span></>}
            </div>
          ))}
          {hits.length === 0 && <p className="px-4 py-10 text-center text-sm text-ink-gray">Nothing found for "{query.trim()}".</p>}
        </div>
        <div className="flex h-10 shrink-0 items-center gap-4 border-t border-line bg-surface-sunken px-5 text-xs text-ink-gray">
          <span className="flex items-center gap-1"><kbd className={key}>↑</kbd><kbd className={key}>↓</kbd> Navigate</span>
          <span className="flex items-center gap-1"><kbd className={key}>Tab</kbd> Switch tab</span>
          <span className="flex items-center gap-1"><kbd className={key}>↵</kbd> Open</span>
          <span className="flex items-center gap-1"><kbd className={key}>ESC</kbd> Dismiss</span>
          <span className="ml-auto font-medium text-ink-muted">Global Search</span>
        </div>
      </div>
      <div role="tablist" aria-label="Where to look" className="relative hidden shrink-0 gap-[13px] pt-0.5 md:flex">{([['search', 'Search', Search], ['products', 'All products', Shapes], ['explore', 'Explore', Compass]] as const).map(([id, label, Icon]) => <button key={id} type="button" role="tab" aria-selected={part === id} aria-label={label} title={label} onClick={() => { setPart(id); field.current?.focus(); }} className={cx('grid h-[54px] w-[54px] place-items-center rounded-full border shadow-card', part === id ? 'border-[#d1e0ff] bg-[#e0eaff] text-[#1d4ed8]' : 'border-line bg-surface text-ink-strong hover:bg-surface-sunken')}><Icon size={20} /></button>)}</div>
    </div>
  );
}
