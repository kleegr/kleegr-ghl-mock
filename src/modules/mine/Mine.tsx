/** What opens when somebody taps the link in his text: his own Kleegr. On a phone the first thing there is his name and his page. */
import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Loader2 } from 'lucide-react';
import logo from '@/assets/kleegr-logo.svg';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { openVersion } from '@/store/version';
import { Show } from '@/show/player';
import { open, type Why } from './keep';
import { useHome } from './index';

const SHOW = 'https://kleegr.com/show', BOOK = 'inline-flex items-center justify-center gap-2 rounded-xl bg-[#7a2ff0] font-semibold text-white active:bg-[#6420cf]';
/** His own page when his trade has one, otherwise the first screen. */
const first = () => (nowIndustry() ? '/special' : '/');

export function OpenMine() {
  const at = useLocation(), go = useNavigate(), [why, setWhy] = useState<Why>(), begun = useRef(false), set = useHome((s) => s.set);
  useEffect(() => {
    if (begun.current) return; begun.current = true;
    void open(at.hash.replace(/^#/, '')).then((r) => { if (r.v && openVersion(r.v)) { set(r.v); Show.allow(false); useStore.setState({ sidebarCollapsed: true }); go(first(), { replace: true }); } else setWhy(r.why ?? 'gone'); }).catch(() => setWhy('gone'));
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <main data-tour="mine.open" className="grid h-screen place-items-center bg-[#f8f5fe] p-6 text-center text-[#1b1230]">
      <div className="max-w-[440px]"><img src={logo} alt="Kleegr" className="mx-auto h-11" />
        {!why ? <p className="mt-8 flex items-center justify-center gap-3 text-lg text-[#6a5f80]"><Loader2 className="animate-spin" size={20} />Your Kleegr is opening</p>
          : <><h1 className="mt-8 text-2xl font-bold tracking-tight">{why === 'off' ? 'Your Kleegr is resting for a moment.' : 'Your Kleegr was put away.'}</h1><p className="mt-3 text-lg text-[#6a5f80]">{why === 'off' ? 'Try the link again a little later, or let us show it to you ourselves.' : 'We keep each one for 60 days. At your free demo we build it again together, in a few minutes.'}</p><a href={SHOW} className={`${BOOK} mt-7 h-14 px-7 text-lg`}>Book your free demo<ArrowRight size={20} /></a></>}
      </div>
    </main>
  );
}

/** On top, as long as he's at home: whose Kleegr it is, and the way to the free demo. "Start over" there means: his version again. */
export function HomeBar() {
  const version = useHome((s) => s.version), name = useStore((s) => s.account.name), visitor = useStore((s) => s.visitor), was = useRef(0);
  useEffect(() => { if (!version) { was.current = 0; return; } if (!was.current) { was.current = visitor; return; } if (visitor !== was.current) { openVersion(version); was.current = useStore.getState().visitor; } }, [visitor, version]);
  if (!version) return null;
  return (
    <div data-tour="mine.bar" className="flex shrink-0 items-center gap-3 bg-[#7a2ff0] px-4 py-2 text-white">
      <p className="min-w-0 flex-1 truncate text-sm"><b className="font-semibold">{name}</b><span className="hidden sm:inline">, your own Kleegr. At your free demo you talk to it yourself.</span></p>
      <a href={SHOW} className="inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg bg-white px-3 text-sm font-semibold text-[#6420cf]">Book your free demo<ArrowRight size={15} /></a>
    </div>
  );
}
