import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useStore } from '@/store/useStore';
import { useShell } from './useShell';
import { Toaster } from '@/components/ui/Modal';
import { TutorialOverlay } from '@/components/tutorial/TutorialOverlay';
import { HelpProvider } from '@/components/help';
import { GlobalDialer } from './GlobalDialer';
import { PartsLayer } from '@/parts/Layer';
import { Changer } from '@/parts/Changer';
import { OwnTop } from '@/parts/Own';

/** The system through the eyes of one of his people: a quiet line on top, and the way back. */
function SeenAs() {
  const who = useStore((s) => (s.viewAs ? s.users.find((u) => u.id === s.viewAs)?.name : undefined)), back = useStore((s) => s.setViewAs);
  return who ? <div className="flex h-9 shrink-0 items-center justify-center gap-3 rounded-tl-xl bg-brand text-13 font-medium text-white">This is what {who} sees<button onClick={() => back('')} className="rounded-full bg-white/20 px-3 py-0.5 hover:bg-white/30">Back to your own</button></div> : null;
}

export function AppShell() {
  const frame = useRef<HTMLDivElement>(null);
  const setWidth = useShell((s) => s.setWidth);
  const setColumn = useShell((s) => s.setColumn);
  const full = useShell((s) => s.full), own = useShell((s) => s.own && !s.tiny);
  const { pathname } = useLocation();
  const changing = useShell((s) => s.changing);

  // How wide is the page really? The assistant's card can stand beside it, so the
  // window's width doesn't say it.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    const watch = new ResizeObserver(() => setWidth(el.offsetWidth));
    watch.observe(el);
    setWidth(el.offsetWidth);
    return () => watch.disconnect();
  }, [setWidth]);
  useEffect(() => setColumn(null), [pathname, setColumn]);

  return (
    <div ref={frame} className="relative flex h-full overflow-hidden bg-sidebar">
      {!full && <Sidebar />}
      <div className="flex min-w-0 flex-1 flex-col">
        {!full && !own && <TopBar />}
        <SeenAs />
        <main className="min-h-0 flex-1 overflow-y-auto rounded-tl-xl border-l border-t border-line bg-surface">
          <OwnTop path={pathname} />
          <Outlet />
        </main>
      </div>
      {changing && <Changer />}
      <PartsLayer />
      <Toaster />
      <TutorialOverlay />
      <HelpProvider />
      <GlobalDialer />
    </div>
  );
}
