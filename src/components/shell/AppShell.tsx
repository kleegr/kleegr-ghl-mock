import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { useAnew } from './anew';
import { HisMenu } from './HisMenu';
import { Sidebar } from './Sidebar';
import { SmallFoot, SmallMenu } from './SmallMenu';
import { Turn } from '@/agents/home/Turn';
import { atHome } from '@/modules/mine';
import { isSmall, useSmall } from '@/agents/small';
import { TopBar } from './TopBar';
import { Bar, useBar } from './Bar';
import { HomeBar, HomeFoot } from '@/modules/mine/Mine';
import { useStore } from '@/store/useStore';
import { useShell } from './useShell';
import { OwnFiles } from '@/components/ui/OwnFiles';
import { Toaster } from '@/components/ui/Modal';
import { one } from '@/one';
import { TutorialOverlay } from '@/components/tutorial/TutorialOverlay';
import { HelpProvider } from '@/components/help';
import { GlobalDialer } from './GlobalDialer';
import { CallInside } from '@/people/CallWindow';
import { Notice } from '@/channels/Notice';
import { PartsLayer } from '@/parts/Layer';
import { Changer } from '@/parts/Changer';
import { OwnTop } from '@/parts/Own';
import { AfterBar } from '@/modules/whatsapp/app/after';
import { cx } from '@/utils';
import { Safe } from '@/utils/Safe';
import { useWay } from '@/agents/home/ways';
import { MIND } from '@/mind/on';
import { Canvas } from '@/canvas/Canvas';
import { Light } from '@/canvas/Light';
import { Words } from '@/power/Words';
import { Quiet, useOwnPage } from '@/canvas/Whole';
import { hisOwn, nav, useCanvas } from '@/canvas/state';
import { Home, OPEN } from '@/canvas/home';
import { useSystem } from '@/canvas/system';
import { pressed } from '@/canvas/Over';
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
  const full = useShell((s) => s.full), own = useShell((s) => s.own && !s.tiny), foot = useShell((s) => s.tiny) && atHome();
  // the empty middle: Kleegr itself waits below it, without its page, until it grows out of his pieces
  const fresh = useAnew((s) => s.n), { pathname } = useLocation(), go = useNavigate(); nav.go = go; nav.path = () => pathname; // also when the empty middle is gone and all of Kleegr stands there
  const changing = useShell((s) => s.changing), inApp = useBar(), bar = !full && !own ? inApp : null;
  const canvas = useCanvas((s) => s.on), sys = useSystem(), waits = useCanvas((s) => s.on && !s.whole) && !sys, [layer, setLayer] = useState<HTMLDivElement | null>(null), his = useCanvas(hisOwn), ownPage = useOwnPage(pathname), small = useSmall((s) => !!s.lines && !s.whole), way = useWay().menu, top = useSmall((s) => !!s.own) && way === 'top';

  // How wide is the page really? The assistant's card can stand beside it, so the
  // window's width doesn't say it.
  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    // his own Kleegr is drawn as if the computer were small, but it keeps its menu
    /* at home on a phone it's a phone: the menu goes to the foot */ const tell = () => setWidth((his || isSmall()) && !(atHome() && el.offsetWidth < 768) ? Math.max(1000, el.offsetWidth) : el.offsetWidth), watch = new ResizeObserver(tell);
    watch.observe(el);
    tell();
    return () => watch.disconnect();
  }, [setWidth, !!his]);
  useEffect(() => setColumn(null), [pathname, setColumn]);

  // the show of whole pages rests while it's built in front of him, and in his own Kleegr after it
  const rests = useCanvas((s) => s.on || !!s.mine); useEffect(() => { Show.allow(!rests); }, [rests]);

  return (<>
    {canvas && <Safe name="canvas"><Canvas /></Safe>}
    <Home.Provider value={sys ? layer : null}><div data-stage>{/* the glass it stands on: canvas/camera.ts brings a part of it closer */}<div ref={frame} data-shell data-top={(small && !foot && !full && top) || undefined} data-his={his ? true : undefined} data-cut={sys ? 'system' : undefined} onPointerDownCapture={sys ? pressed : undefined} className="relative flex h-full overflow-clip bg-sidebar">{/* clip, not hidden: nothing that brings a card into sight can push the whole app up */}
      <Safe small name="his own"><Turn /></Safe>
      {!full && <Safe name="menu">{small ? !foot && <SmallMenu /> : his ? <HisMenu /> : <Sidebar />}</Safe>}
      <div className="flex min-h-0 min-w-0 flex-1 flex-col">{/* never taller than the glass: where the menu stands on top this one grew with the page, and the calendar's hours with it, without an end */}
        <HomeBar />
        {!full && !own && !his && <Safe name="top bar"><TopBar /></Safe>}
        <SeenAs />
        <Safe small name="after a voice note"><AfterBar /></Safe>
        {bar && <Safe small name="productivity"><Bar group={bar.group} page={bar.page} /></Safe>}
        <main className={cx('min-h-0 flex-1 overflow-y-auto border-l border-t border-line bg-surface', !bar && 'rounded-tl-xl', !his && !full && 'ml-1')}>{/* the white sheet starts four points after the menu */}
          <Safe small name="own top"><OwnTop path={pathname} /></Safe>
          <Quiet path={pathname} />
          {!waits && (sys ? layer && <Outlet key={fresh} /> : ownPage ?? <Outlet key={fresh} />)}
        </main>
        <HomeFoot />
        {small && foot && !full && <Safe small name="menu at the foot"><SmallFoot /></Safe>}
      </div>
      {changing && <Safe small name="changer"><Changer /></Safe>}
      <Safe small name="parts"><PartsLayer /></Safe>
      {/* in what is built in front of him nothing comes that nobody announced; on the one page it's his own press that brings it, as in the real one */(one || (!canvas && !his)) && <Safe small name="windows"><Toaster /></Safe>}
      {one && <Safe small name="files"><OwnFiles /></Safe>}
      <Safe small name="tour"><TutorialOverlay /></Safe>
      <Safe small name="help"><HelpProvider /></Safe>
      <Safe small name="dialer"><GlobalDialer /></Safe>
      {sys && <Safe small name="call"><CallInside /></Safe>}{sys && <Safe small name="notice"><Notice /></Safe>}
      {sys && <div ref={setLayer} className="sy-layer" {...{ [OPEN]: '' }} />}
    </div>{sys && <Safe small name="light"><Light /></Safe>}{sys && !MIND /* no word flies over the page any more */ && <Safe small name="words"><Words /></Safe>}</div></Home.Provider>
  </>);
}
