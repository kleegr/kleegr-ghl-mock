/** The close: a free demo with Kleegr itself. This file: the door to it from anywhere, and the same page on a glass that isn't the tall one. */
import { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { X } from 'lucide-react';
import { shut } from '@/booth/Typing';
import { HOME_PLAN } from '@/data/business';
import { realNow } from '@/data/clock';
import { framed, useFrame } from '@/frame/parts';
import { useShow } from '@/show/player';
import { useStore } from '@/store/useStore';
import { takeHome } from '../mine';
import { Words } from './Here';
import { PATH } from './index';
import { keepsLooking, real } from './real';
import { done, GONE, LOOKS, typed, useClose } from './state';

real.keep.use(async (forget) => (await takeHome(forget))?.code);

/** Opens the page when somebody asks for it from anywhere, and leaves it when it's closed from there. */
export function CloseDoor() { const wanted = useClose((s) => s.wanted), go = useNavigate(), at = useLocation(), seen = useRef(0); useEffect(() => { if (wanted && wanted !== seen.current) { seen.current = wanted; if (framed()) useFrame.setState({ signs: wanted > 0 }); else if (wanted < 0) { if (at.pathname === PATH) go('/', { replace: true }); } else if (at.pathname !== PATH) go(PATH); } }, [wanted, at.pathname, go]); useEffect(stays, []); return null; }
/** Nothing of him stays: not when the screen starts over or plays by itself, and not longer than GONE seconds after the last touch, whatever stands there. Then the page is there again with nothing on it. */
function stays() {
  const forget = () => useClose.getState().clear(), holds = () => { const s = useClose.getState(); return typed() || done(s.step) || s.step === 'when'; }, touch = (e: Event) => { if (e.isTrusted && holds()) useClose.getState().put({}); }, on = ['pointerdown', 'keydown'] as const; on.forEach((n) => addEventListener(n, touch, true));
  const a = useStore.subscribe((s, was) => { if (s.demoRevision !== was.demoRevision && s.plan === HOME_PLAN) forget(); }), b = useShow.subscribe((s, was) => { if (s.mode === 'plays' && was.mode !== 'plays') forget(); });
  const t = setInterval(() => { const s = useClose.getState(), n = (realNow() - s.touched) / 1000; if (!s.busy && holds() && n > (typed() || done(s.step) ? GONE : LOOKS)) { shut(); forget(); } }, 500);
  const c = keepsLooking(); return () => { on.forEach((n) => removeEventListener(n, touch, true)); a(); b(); c(); clearInterval(t); };
}
/** A page of its own, beside the tall screen: the code, the address, the offer, our team. */
export function Close() {
  const go = useNavigate(), at = useLocation();
  return <div data-tour="close.page" className="ak h-full overflow-y-auto bg-[#f8f5fe] py-6" style={{ pointerEvents: 'auto' }}><div className="ak-stack" style={{ zoom: 0.62 }}><section data-tour="close.card" className="ak-card ak-here"><button type="button" data-tour="close.x" aria-label="Close" className="ak-x" onClick={() => { useClose.getState().clear(); if (at.key === 'default') go('/'); else go(-1); }}><X size={48} strokeWidth={1.8} /></button><Words size={420} /></section></div></div>;
}
