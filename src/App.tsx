import { useEffect } from 'react';
import { BrowserRouter, MemoryRouter, Routes, Route, Navigate, useNavigate } from 'react-router-dom';
import { AppShell } from '@/components/shell/AppShell';
import { Close, CloseDoor } from '@/modules/close/Close';
import { Assistant } from '@/assistant/Assistant';
import { OpenMine } from '@/modules/mine/Mine';
import { atHome } from '@/modules/mine';
import { People } from '@/people';
import { ShowLayer } from '@/show/Show';
import { Row } from '@/templates/Row';
import { Frame } from '@/frame/Frame';
import { noFrame } from '@/frame/parts';
import { PAGES } from '@/pages';
import { Booth, Door } from '@/booth';
import { Safe, SafePage } from '@/utils/Safe';
import '@/visit/touch';
import { useStore } from '@/store/useStore';
import { Gate } from '@/mind/gate';

/** Inside another page the address can't change, so the router keeps it to itself there. */
const Router = import.meta.env.VITE_PAGE ? MemoryRouter : BrowserRouter;
/** There a page can be opened by name: put `kleegrStart = '/contacts?tab=companies'` on the window first. */
const start = () => {
  const first = (window as { kleegrStart?: string }).kleegrStart;
  return import.meta.env.VITE_PAGE && first ? { initialEntries: [first] } : {};
};

/** There all of the glass is Kleegr, on a phone too: the tall screen's three parts are for the booth. */
if (atHome()) noFrame(true);

/** Another visitor, or another business: every page starts fresh, with no half written word, no open window and no filter of the one before. */
function Anew() { const who = useStore((s) => s.visitor); return <AppShell key={who} />; }

/** The page build is the one we look at: any address can be opened there with kleegrGo('/contacts'). */
function Reach() { const go = useNavigate(); useEffect(() => { Object.assign(window, { kleegrGo: go }); }, [go]); return null; }

export default function App() {
  return (
    <Door>
    <Router {...start()}>
      <Gate>
      <Routes>
        {/* His own free demo with Kleegr: outside the menu, and the only page that really sends something. */}
        <Route path="/free-demo" element={<Safe name="free demo"><Close /></Safe>} />
        {/* His link: his own demonstration, as he left it. */}
        <Route path="/my" element={<Safe name="his own Kleegr"><OpenMine /></Safe>} />
        <Route element={<Safe name="screen" giveUp={() => useStore.getState().resetDemo()}><Anew /></Safe>}>
        <Route element={<SafePage />}>
          {PAGES}
        </Route>
        </Route>
      </Routes>
      {import.meta.env.VITE_PAGE && <Reach />}
      <div id="kl-people"><Safe small name="people"><People /></Safe></div>
      {/* at home, on his own phone, nobody talks and nothing plays: only his Kleegr */}
      {!atHome() && <>
      <Safe small name="free demo door"><CloseDoor /></Safe>
      <Safe small name="templates"><Row /></Safe>
      <Safe small name="frame"><Frame /></Safe>
      <Safe small name="assistant"><Assistant /></Safe>
      <Safe small name="the show"><ShowLayer /></Safe>
      <Safe small name="booth"><Booth /></Safe>
      </>}
      </Gate>
    </Router>
    </Door>
  );
}
