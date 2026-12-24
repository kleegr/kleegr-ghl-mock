import { useEffect, useRef } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { useShell } from './useShell';
import { Toaster } from '@/components/ui/Modal';
import { TutorialOverlay } from '@/components/tutorial/TutorialOverlay';
import { HelpProvider } from '@/components/help';
import { GlobalDialer } from './GlobalDialer';

export function AppShell() {
  const frame = useRef<HTMLDivElement>(null);
  const setWidth = useShell((s) => s.setWidth);
  const setColumn = useShell((s) => s.setColumn);
  const full = useShell((s) => s.full);
  const { pathname } = useLocation();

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
        {!full && <TopBar />}
        <main className="min-h-0 flex-1 overflow-y-auto rounded-tl-xl border-l border-t border-line bg-surface">
          <Outlet />
        </main>
      </div>
      <Toaster />
      <TutorialOverlay />
      <HelpProvider />
      <GlobalDialer />
    </div>
  );
}
