/**
 * The top navigation of Productivity, Kleegr's own part of the system: Tasks, Help desk, Kleegr Mail, WhatsApp and WhatsApp Status stand side by side on top of the page
 * (Chaim, Dec 26, 9:23 PM), and the menu on the left holds one line for all of them. Its pages stand in nav.ts, so "Edit" in the menu and the assistant hide, name and move them too.
 */
import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { LayoutGrid } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cx } from '@/utils';
import { findPlace, isInBar, type NavGroup, type NavPage } from './nav';
import { useGo } from './useGo';
import { useMenu } from './useMenu';
import { useShell } from './useShell';

/** Does the open page stand in Productivity? Then its group and the tab that's on. */
export function useBar(): { group: NavGroup; page?: NavPage } | null {
  const { pathname, search } = useLocation(), { groups } = useMenu(), at = findPlace(pathname, null, groups, null, isInBar(search));
  return at?.group.bar && at.group.pages.length > 1 ? at : null;
}

export function Bar({ group, page }: { group: NavGroup; page?: NavPage }) {
  const go = useGo(), tiny = useShell((s) => s.tiny), Sign = group.icon, on = useRef<HTMLButtonElement>(null);
  const waits = useStore((s) => s.conversations.filter((c) => c.channel === 'whatsapp' && c.unread).length);
  // on a phone the row is longer than the screen: the open one comes into sight by itself
  useEffect(() => { const b = on.current, r = b?.parentElement; if (b && r && r.scrollWidth > r.clientWidth) r.scrollLeft = b.offsetLeft - (r.clientWidth - b.offsetWidth) / 2; }, [page?.path]);
  return (
    <nav aria-label={group.label} data-app-bar data-tour="productivity.bar" className={cx('no-bar relative flex h-12 shrink-0 items-center gap-1 overflow-x-auto overflow-y-hidden rounded-tl-xl border-l border-t border-line bg-surface pr-3', tiny ? 'pl-2' : 'ml-1 pl-4')}>
      {!tiny && <span className="mr-2 flex shrink-0 items-center gap-2 border-r border-line pr-4 text-[15px] font-semibold text-ink"><span className="grid h-7 w-7 place-items-center rounded-lg bg-[linear-gradient(135deg,#2563EB,#1E40AF)] text-white"><Sign size={16} strokeWidth={2} /></span>{group.label}</span>}
      {group.pages.map((p) => { const I = p.icon ?? LayoutGrid, here = p.path === page?.path, n = p.path === '/whatsapp' ? waits : 0; return (
        <button key={p.path} ref={here ? on : undefined} type="button" data-part={`menu.${group.id}/${p.path}`} data-tour={p.tour} aria-current={here ? 'page' : undefined} onClick={() => go(p.path)} className={cx('flex h-9 shrink-0 items-center gap-2 whitespace-nowrap rounded-lg px-3 text-sm', here ? 'bg-[#DBEAFE] font-semibold text-[#1E40AF]' : 'font-medium text-ink-muted hover:bg-surface-sunken hover:text-ink')}>
          <I size={16} strokeWidth={1.8} />{p.label}{n > 0 && <span className="rounded-full bg-[#1fa855] px-1.5 text-[11px] font-bold leading-[18px] text-white">{n}</span>}
        </button>); })}
    </nav>
  );
}
