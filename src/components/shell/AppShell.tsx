import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { HisMenu } from './HisMenu';
import { Sidebar } from './Sidebar';
import { TopBar } from './TopBar';
import { HomeBar, HomeFoot } from '@/modules/mine/Mine';
import { useStore } from '@/store/useStore';
import { useShell } from './useShell';
import { Toaster } from '@/components/ui/Modal';
import { TutorialOverlay } from '@/components/tutorial/TutorialOverlay';
import { HelpProvider } from '@/components/help';
import { GlobalDialer } from './GlobalDialer';
import { PartsLayer } from '@/parts/Layer';
import { Changer } from '@/parts/Changer';
import { OwnTop } from '@/parts/Own';
import { AfterBar } from '@/modules/whatsapp/app/after';
import { cx } from '@/utils';
import { Safe } from '@/utils/Safe';
import { Canvas } from '@/canvas/Canvas';
import { Quiet, useOwnPage } from '@/canvas/Whole';
import { hisOwn, nav, useCanvas } from '@/canvas/state';
import { Home, OPEN } from '@/canvas/home';
import { BuiltLine } from '@/canvas/Foot';
import { useSystem } from '@/canvas/system';
import { AllPages, SysMenu, SysTabs, SysTop, SysPage, pressed } from '@/canvas/SysShell';
import { SYS } from '@/frame/parts';
import { Show } from '@/show/player';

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
  // the empty middle: Kleegr itself waits below it, without its page, until it grows out of his pieces
  const { pathname } = useLocation(), go = useNavigate(); nav.go = go; nav.path = () => pathname; // also when the empty middle is gone and all of Kleegr stands there
  const changing = useShell((s) => s.changing);
  const canvas = useCanvas((s) => s.on), sys = useSystem(), waits = useCanvas((s) => s.on && !s.whole) && !sys, [layer, setLayer] = useState<HTMLDivElement | null>(null), his = useCanvas(hisOwn), ownPage = useOwnPage(pathname);

  // How wide is the page really? The assistant's card can stand beside it, so the
  // window's width doesn't say it.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    // his own Kleegr is drawn as if the computer were small, but it keeps its menu
    const tell = () => setWidth(his ? Math.max(1000, el.offsetWidth) : el.offsetWidth), watch = new ResizeObserver(tell);
    watch.observe(el);
    tell();
    return () => watch.disconnect();
  }, [setWidth, !!his]);
  useEffect(() => setColumn(null), [pathname, setColumn]);

  // the show of whole pages rests while it's built in front of him, and in his own Kleegr after it
  const rests = useCanvas((s) => s.on || !!s.mine); useEffect(() => { Show.allow(!rests); }, [rests]);

  return (<>
    {canvas && <Safe name="canvas"><Canvas /></Safe>}
    <Home.Provider value={sys ? layer : null}><div ref={frame} data-shell data-his={his ? true : undefined} data-cut={sys ? 'system' : undefined} onPointerDownCapture={sys ? pressed : undefined} className="relative flex h-full overflow-clip bg-sidebar">{/* clip, not hidden: nothing that brings a card into sight can push the whole app up */}
      {!full && <Safe name="menu">{sys ? !SYS.phone && <SysMenu /> : his ? <HisMenu /> : <Sidebar />}</Safe>}
      <div className="flex min-w-0 flex-1 flex-col">
        {sys && !full && !own && <Safe small name="where he is"><SysTop /></Safe>}
        <HomeBar />
        {!full && !own && !his && !sys && <Safe name="top bar"><TopBar /></Safe>}
        <SeenAs />
        <Safe small name="after a voice note"><AfterBar /></Safe>
        <main className={cx('min-h-0 flex-1 overflow-y-auto rounded-tl-xl border-l border-t border-line bg-surface', !sys && !his && !full && 'ml-1')}>{/* the white sheet starts four points after the menu */}
          <Safe small name="own top"><OwnTop path={pathname} /></Safe>
          <Quiet path={pathname} />
          {!waits && (sys ? layer && <SysPage path={pathname}><Outlet /></SysPage> : ownPage ?? <Outlet />)}
        </main>
        {sys && !full && <Safe small name="what was built"><BuiltLine /></Safe>}
        {sys && SYS.phone && !full && <Safe small name="his pages"><SysTabs /></Safe>}
        <HomeFoot />
      </div>
      {changing && <Safe small name="changer"><Changer /></Safe>}
      <Safe small name="parts"><PartsLayer /></Safe>
      {/* in what is built in front of him nothing comes that nobody announced */!canvas && !his && <Safe small name="windows"><Toaster /></Safe>}
      <Safe small name="tour"><TutorialOverlay /></Safe>
      <Safe small name="help"><HelpProvider /></Safe>
      <Safe small name="dialer"><GlobalDialer /></Safe>
      {sys && <div ref={setLayer} className="sy-layer" {...{ [OPEN]: '' }} />}
    </div></Home.Provider>
  </>);
}
