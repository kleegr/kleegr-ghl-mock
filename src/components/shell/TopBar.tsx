import { useEffect, useRef, useState, type ReactNode } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, CalendarDays, Check, ChevronDown, ChevronRight, CircleHelp, CircleUserRound, DollarSign, Menu, MessageSquareText, Phone, PhoneMissed, QrCode, Rocket, RotateCcw, Smartphone, Star, Ticket, Wrench, X, type LucideIcon, Search } from 'lucide-react';
import { REAL } from '@/data/real';
import type { Notification } from '@/types';
import { useStore } from '@/store/useStore';
import { useSmall } from '@/agents/small';
import { cx, initials, relativeTime } from '@/utils';
import { findPlace, isInBar, type NavPage } from './nav';
import { SearchWindow } from './SearchWindow';
import { useGo } from './useGo';
import { useMenu } from './useMenu';
import { useShell } from './useShell';

function useClickOutside(ref: React.RefObject<HTMLElement | null>, cb: () => void) {
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) cb(); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, [ref, cb]);
}

/** The round sign of each kind of notification. */
const SIGNS: Record<Notification['type'], [LucideIcon, string]> = { task: [Check, '#7fb8b3'], appointment: [CalendarDays, '#7388ba'], new_lead: [MessageSquareText, '#7a74b8'], payment: [DollarSign, '#7fb8b3'], review: [Star, '#c79a4b'], ticket: [Ticket, '#7a74b8'], job: [Wrench, '#7388ba'], missed_call: [PhoneMissed, '#c77b7b'] };
const ICON = 'relative grid h-8 w-8 place-items-center rounded-full text-ink-gray hover:bg-line';

export const Stars = ({ size = 18, className }: { size?: number; className?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden>
    <path d="M10 4c.6 4.600 2.700 6.700 7.300 7.300-4.600.6-6.700 2.700-7.300 7.300-.6-4.600-2.700-6.700-7.300-7.300C7.300 10.700 9.400 8.600 10 4zM18.500 2.500c.25 1.900 1.100 2.750 3 3-1.900.25-2.750 1.100-3 3-.25-1.900-1.100-2.750-3-3 1.900-.25 2.750-1.100 3-3zM18.500 15.500c.25 1.900 1.100 2.750 3 3-1.900.25-2.750 1.100-3 3-.25-1.900-1.100-2.750-3-3 1.900-.25 2.750-1.100 3-3z" />
  </svg>
);

/** One step of the path: its name, and a list of the places beside it. */
function Step({ label, last, items }: { label: string; last?: boolean; items: { label: string; on?: boolean; go: () => void }[] }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useClickOutside(ref, () => setOpen(false));
  return (
    <div ref={ref} className={cx('relative min-w-0', !last && 'shrink-0')}>
      <button
        onClick={() => items.length > 0 && setOpen((v) => !v)}
        aria-haspopup={items.length > 0 ? 'menu' : undefined}
        aria-expanded={items.length > 0 ? open : undefined}
        aria-current={last ? 'page' : undefined}
        className={cx('flex max-w-full items-center gap-1 rounded-md px-1 py-1 text-sm hover:bg-line', last ? 'font-medium text-ink' : 'text-ink-muted')}
      >
        <span className="truncate">{label}</span>
        {items.length > 0 && <ChevronDown size={12} strokeWidth={2.4} className="shrink-0 text-ink-subtle" />}
      </button>
      {open && (
        <div role="menu" className="animate-in absolute left-0 top-full z-50 mt-1 max-h-[min(70vh,560px)] w-60 overflow-y-auto rounded-lg border border-line bg-surface p-1 shadow-pop">
          {items.map((item) => (
            <button key={item.label} role="menuitem" onClick={() => { setOpen(false); item.go(); }} className={cx('flex h-[34px] w-full items-center gap-2 rounded-md px-2.5 text-left text-sm text-ink-strong hover:bg-surface-sunken', item.on && 'bg-brand-soft')}>
              <span className="min-w-0 flex-1 truncate">{item.label}</span>{item.on && <Check size={15} className="shrink-0 text-brand" />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/** CRM > Contacts > Smart Lists. It says where you are and is the way to the places beside it. */
function Path() {
  const { pathname, search } = useLocation(), part = new URLSearchParams(search).get('part'), app = isInBar(search);
  const page = useShell((s) => s.page), tiny = useShell((s) => s.tiny);
  const { groups, settings } = useMenu();
  const go = useGo();
  const all = [...groups, settings];
  const place = findPlace(pathname, page?.active ?? null, all, part, app) ?? findPlace(pathname, page?.active ?? null, undefined, part, app);
  const group = place && all.find((g) => g.id === place.group.id);
  const mine = place?.page && (group?.pages.find((p) => p.path === place.page?.path) ?? place.page);
  const child = place?.child && (mine?.children?.find((c) => c.path === place.child?.path) ?? place.child);
  const first = (g: (typeof all)[number]) => g.path ?? g.pages[0]?.path ?? '/';
  const beside = (list: NavPage[] | undefined, on?: NavPage) => (list ?? []).map((p) => ({ label: p.label, on: p.path === on?.path, go: () => go(p.path) }));

  const steps: ReactNode[] = [];
  if (group) {
    steps.push(<Step key="g" label={group.label} last={!mine} items={all.map((g) => ({ label: g.label, on: g.id === group.id, go: () => go(first(g)) }))} />);
    if (mine) steps.push(<Step key="p" label={mine.label} last={!child} items={beside(group.pages, mine)} />);
    if (child) steps.push(<Step key="c" label={child.label} last items={beside(mine?.children, child)} />);
  } else {
    steps.push(<Step key="x" label={page?.title ?? (pathname === '/launchpad' ? 'Launchpad' : 'Kleegr')} last items={[]} />);
  }

  return (
    <nav aria-label="Where you are" className="flex min-w-0 items-center gap-1.5">
      {(tiny ? steps.slice(-1) : steps).map((step, i) => (
        <span key={i} className={cx('flex items-center gap-1.5', tiny || i === steps.length - 1 ? 'min-w-0' : 'shrink-0')}>
          {i > 0 && <ChevronRight size={13} className="shrink-0 text-ink-subtle" />}{step}
        </span>
      ))}
    </nav>
  );
}

export function TopBar() {
  const { tiny, menuOver, setMenuOver } = useShell();
  const mode = useStore((s) => s.mode);
  const setMode = useStore((s) => s.setMode);
  const resetDemo = useStore((s) => s.resetDemo), small = useSmall((s) => !!s.lines && !s.whole); // the small, clean Kleegr: only search, the phone and the bell
  const setSearchOpen = useStore((s) => s.setSearchOpen);
  const searchOpen = useStore((s) => s.searchOpen);
  const openDialer = useStore((s) => s.openDialer);
  const notifications = useStore((s) => s.notifications);
  const markAllRead = useStore((s) => s.markAllNotificationsRead);
  const users = useStore((s) => s.users), account = useStore((s) => s.account);
  const navigate = useNavigate();
  const me = users.find((u) => u.isCurrentUser) ?? users[0];
  const unread = notifications.filter((n) => !n.read).length;

  const [open, setOpen] = useState<'bell' | 'me' | 'new' | 'help' | null>(null);
  const [bellTab, setBellTab] = useState<'system' | 'alert'>('system');
  const cluster = useRef<HTMLDivElement>(null);
  useClickOutside(cluster, () => setOpen((was) => (was === 'bell' ? was : null)));
  const flip = (what: typeof open) => { useStore.getState().closeDialer(); setOpen((was) => (was === what ? null : what)); };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSearchOpen(true); }
      if (e.key === 'Escape') setOpen(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [setSearchOpen]);

  // The assistant's card listens for this. Without the assistant: the Ask AI page.
  const askAi = () => {
    if (document.getElementById('kl-ai')) window.dispatchEvent(new Event('ask-ai'));
    else navigate('/ask-ai');
  };

  const card = 'animate-in absolute right-0 top-full z-50 mt-1.5 rounded-xl border border-line bg-surface shadow-pop';
  const row = 'flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm text-ink-strong hover:bg-surface-sunken';

  return (
    <>
      <header className={cx('relative z-20 flex h-12 shrink-0 items-center gap-3 bg-sidebar pr-3', tiny ? 'pl-3' : 'pl-[3px]')} data-tour="topbar">
        {tiny && (
          <button onClick={() => setMenuOver(!menuOver)} aria-label="Open navigation" data-tour="topbar.mobileNav" className={ICON}><Menu size={18} /></button>
        )}
        <Path />

        <div ref={cluster} className="ml-auto flex shrink-0 items-center gap-1">
          <button onClick={askAi} data-tour="topbar.askAi" className={cx(small && 'hidden', "mr-1 flex h-8 items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 text-[13px] font-medium text-ai hover:bg-ai-soft")}>
            <Stars />Ask AI
          </button>
          <button onClick={() => { if (useStore.getState().dialerOpen) useStore.getState().closeDialer(); else { setOpen(null); openDialer(); } }} data-tour="topbar.dialer" aria-label="Phone" title="Phone" className={ICON}><Phone size={18} strokeWidth={1.6} /></button>
          {small && <button onClick={() => setSearchOpen(true)} aria-label="Search" title="Search" className={ICON}><Search size={18} strokeWidth={1.6} /></button>}
          <div className={small ? 'hidden' : 'relative hidden sm:block'}>
            <button onClick={() => flip('new')} aria-label="What's new" title="What's new" className={ICON}><Rocket size={18} strokeWidth={1.6} /></button>
            {open === 'new' && (
              <div className={cx(card, 'w-80 p-4')}>
                <p className="text-sm font-semibold text-ink">New in Kleegr</p>
                {[['Field Services', 'Jobs, crews, the schedule and the map in one place.'], ['Ask AI', 'Ask about your own customers, jobs and money, typed or out loud.'], ['Agents you build by talking', 'Say what it should do, it asks back and builds it.']].map(([a, b]) => (
                  <div key={a} className="mt-3"><p className="text-sm font-medium text-ink-strong">{a}</p><p className="text-[13px] leading-[18px] text-ink-gray">{b}</p></div>
                ))}
              </div>
            )}
          </div>
          <button onClick={() => flip('bell')} data-tour="topbar.notifications" aria-label={`Notifications${unread ? ` (${unread} new)` : ''}`} title="Notifications" aria-expanded={open === 'bell'} className={ICON}>
            <Bell size={18} strokeWidth={1.6} />
            {unread > 0 && <span className="absolute right-[7px] top-[6px] h-1.5 w-1.5 rounded-full bg-[#f04438]" />}
          </button>
          <div className={small ? 'hidden' : 'relative hidden sm:block'}>
            <button onClick={() => flip('help')} data-tour="topbar.guides" aria-label="Help" title="Help" className={ICON}><CircleHelp size={18} strokeWidth={1.6} /></button>
            {open === 'help' && (
              <div className={cx(card, 'w-72 p-2')}>
                <p className="px-3 pb-1 pt-2 text-sm font-semibold text-ink">Your Kleegr team</p>
                <p className="px-3 pb-2 text-[13px] leading-[18px] text-ink-gray">Questions about your account go to people you know by name.</p>
                <button className={row} onClick={() => { setOpen(null); navigate('/guides'); }}>Show me around</button>
                <a className={row} href="https://kleegr.com/book-demo" target="_blank" rel="noopener noreferrer">Book a free demo</a>
              </div>
            )}
          </div>
          <div className={small ? 'hidden' : 'relative'}>
            <button onClick={() => flip('me')} data-tour="topbar.userMenu" aria-label="Your account" aria-expanded={open === 'me'} className="ml-1 grid h-[26px] w-[26px] place-items-center rounded-full bg-[#eceef2] text-[11px] font-semibold text-ink-strong">
              {me ? initials(me.name.split(' ')[0], me.name.split(' ')[1]) : '?'}
            </button>
            {open === 'me' && (
              <div className={cx(card, 'w-[316px] p-2')} role="menu">
                <div className="flex items-center gap-3 px-3 py-3">
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-[#eceef2] text-sm font-semibold text-ink-strong">{me ? initials(me.name.split(' ')[0], me.name.split(' ')[1]) : '?'}</span>
                  <span className="min-w-0"><span className="block truncate text-sm font-semibold text-ink">{me?.name}</span><span className="block truncate text-xs text-ink-gray">{me?.email}</span></span><button type="button" aria-label="The app on your phone" title="The app on your phone" onClick={() => { setOpen(null); navigate('/mobile-app'); }} className="ml-auto grid h-8 w-8 shrink-0 place-items-center rounded-md text-ink-strong hover:bg-surface-sunken"><QrCode size={18} /></button>
                </div>
                <div className="my-1 h-px bg-line" />
                <button role="menuitem" className={row} onClick={() => { setOpen(null); navigate('/settings/profile'); }}><CircleUserRound size={16} className="text-ink-gray" />My Profile</button>
                <button role="menuitem" className={row} onClick={() => { setOpen(null); navigate('/mobile-app'); }}><Smartphone size={16} className="text-ink-gray" />Download mobile apps</button>
                {!REAL && <>
                <button role="menuitem" data-tour="topbar.modeToggle" className={row} onClick={() => { setMode(mode === 'demo' ? 'tutorial' : 'demo'); setOpen(null); if (mode === 'demo') navigate('/guides'); }}><CircleHelp size={16} className="text-ink-gray" />{mode === 'demo' ? 'Guided tour' : 'Leave the guided tour'}</button>
                <button role="menuitem" data-tour="topbar.resetDemo" className={row} onClick={() => { resetDemo(); setOpen(null); navigate('/'); }}><RotateCcw size={16} className="text-ink-gray" />Start over</button>
                </>}
                <div className="my-1 h-px bg-line" />
                <button role="menuitem" className={row} onClick={() => { resetDemo(); setOpen(null); navigate('/'); }}>Sign out</button>
              </div>
            )}
          </div>
        </div>
      </header>

      {open === 'bell' && (
        <div className="fixed inset-0 z-50">
          <button aria-label="Close notifications" tabIndex={-1} className="absolute inset-0 cursor-default bg-ink/50" onClick={() => setOpen(null)} />
          <section role="dialog" aria-label="Notifications" className="animate-side absolute inset-y-0 right-0 flex w-[416px] max-w-full flex-col bg-surface shadow-pop">
            <div className="flex items-center justify-between px-4 pb-2 pt-3.5">
              <h2 className="text-lg font-semibold text-ink">Notifications</h2>
              <button onClick={() => setOpen(null)} aria-label="Close" className={ICON}><X size={18} /></button>
            </div>
            <div role="tablist" aria-label="Which ones" className="flex items-center gap-6 border-b border-line px-4">
              {(['system', 'alert'] as const).map((t) => (
                <button key={t} type="button" role="tab" aria-selected={bellTab === t} onClick={() => setBellTab(t)} className={cx('-mb-px border-b-2 pb-2 pt-1 text-13 font-semibold capitalize', bellTab === t ? 'border-brand text-brand-link' : 'border-transparent text-ink-muted hover:text-ink')}>{t}</button>
              ))}
            </div>
            <div className="flex h-[38px] shrink-0 items-center justify-between border-b border-line pl-4 pr-2"><button type="button" disabled={!unread} onClick={markAllRead} className="text-13 font-semibold text-ink underline disabled:text-ink-subtle">Mark all as read</button></div>
            <ul className="min-h-0 flex-1 divide-y divide-line overflow-y-auto">
              {notifications.filter((n) => (bellTab === 'alert') === (n.type === 'missed_call')).map((n) => { const [Icon, color] = SIGNS[n.type]; return (
                <li key={n.id} className={cx('relative', !n.read && 'bg-[#eff6ff]')}>
                  <button type="button" data-id={n.id} disabled={!n.link} onClick={() => { useStore.setState((x) => ({ notifications: x.notifications.map((y) => (y.id === n.id ? { ...y, read: true } : y)) })); setOpen(null); navigate(n.link!); }} className="flex min-h-[108px] w-full items-start gap-4 py-3 pl-5 pr-3 text-left">
                    {!n.read && <span className="absolute left-2 top-[50px] h-2 w-2 rounded-full bg-brand" />}
                    <span className="mt-4 grid h-12 w-12 shrink-0 place-items-center rounded-full text-white" style={{ background: color }}><Icon size={19} /></span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-baseline justify-between gap-2 text-xs"><span className="text-[#067647]">System Notification</span><span className="shrink-0 text-ink-gray">{relativeTime(n.createdAt)}</span></span>
                      <span className="mt-1.5 block truncate text-sm font-semibold text-ink">{n.title}</span>
                      <span className="mt-1 line-clamp-1 text-xs text-ink-strong">{n.body}</span>
                      <span className="mt-1.5 block truncate text-xs text-ink-gray">Sub-account {account.name}</span>
                    </span>
                  </button>
                </li>
              ); })}
              {!notifications.some((n) => (bellTab === 'alert') === (n.type === 'missed_call')) && <li className="px-5 py-10 text-center text-sm text-ink-gray">Nothing new here.</li>}
            </ul>
          </section>
        </div>
      )}

      {searchOpen && <SearchWindow />}
    </>
  );
}
