/** Stands once in the app: the phone beside the page, the call window, and what makes the people answer. */
import { Safe } from '@/utils/Safe';
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Smartphone, Users, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { CallBar, CallWindow } from './CallWindow';
import { callIn, callOut, useCall } from './call';
import { Crowd } from './Crowd';
import { Follow } from './Follow';
import { Phone } from './Phone';
import { askMany, be, busy, guest, start, useLive } from './live';
import { usePhonesOff } from './phones';
import { startStatuses } from './status';
import { people } from './think';
import { openIndustry } from '@/store/industry';
import { OwnPhone } from '@/modules/whatsapp/app/OwnPhone';

const CSS = `#root{box-sizing:border-box;padding-right:var(--kl-right,0px);padding-bottom:var(--kl-below,0px);transition:padding .25s ease-out;background:#eef1f5}@keyframes kl-bar{from{width:0}to{width:100%}}@keyframes kl-buzz{0%,100%{transform:none}20%{transform:translateX(-2px) rotate(-.4deg)}40%{transform:translateX(2px) rotate(.4deg)}60%{transform:translateX(-1px)}80%{transform:translateX(1px)}}.kl-buzz{animation:kl-buzz .32s linear}@keyframes kl-ring{0%{box-shadow:0 0 0 0 rgb(23 163 74/.45)}100%{box-shadow:0 0 0 18px rgb(23 163 74/0)}}.kl-ring{animation:kl-ring 1.2s ease-out infinite}@keyframes kl-come{0%{transform:translateY(-14px) scale(.94);opacity:0;box-shadow:0 0 0 0 rgb(21 94 239/.5)}45%{transform:none;opacity:1;box-shadow:0 0 0 7px rgb(21 94 239/.28)}100%{box-shadow:inset 0 0 0 2px rgb(21 94 239)}}.kl-come{animation:kl-come .9s ease-out both}@keyframes kl-offer{0%{opacity:0;transform:scale(.92)}100%{opacity:1;transform:none}}.kl-offer{animation:kl-offer .35s ease-out both,kl-offer-on 1.3s ease-in-out .4s infinite alternate}@keyframes kl-offer-on{to{background-color:#d1e0ff}}@keyframes kl-fill{0%{transform:scaleY(.1);transform-origin:top;box-shadow:0 0 0 0 rgb(21 94 239/.6)}55%{transform:none;box-shadow:0 0 0 9px rgb(21 94 239/.25)}100%{transform:none;box-shadow:0 0 0 3px rgb(21 94 239/.55)}}.kl-fill{transform-origin:top;animation:kl-fill .8s cubic-bezier(.2,.8,.2,1) both}@media (prefers-reduced-motion:reduce){.kl-come,.kl-offer,.kl-fill{animation-duration:.01s}}@keyframes kl-drop{0%{transform:translateY(-120%);opacity:.4}60%{transform:translateY(5px);opacity:1}100%{transform:none}}.kl-drop{animation:kl-drop .45s cubic-bezier(.2,.8,.2,1) both}@keyframes kl-card{from{opacity:0;transform:translateY(6px)}}.kl-card{animation:kl-card .25s ease-out}.kl-draw{stroke-dasharray:640;stroke-dashoffset:640;animation:kl-draw .9s ease-out forwards}@keyframes kl-draw{to{stroke-dashoffset:0}}`;
// The page build is the one we try things on.
if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrPeople: { useLive, useCall, askMany, be, guest, callIn, callOut, start, startStatuses, people, openIndustry } });

/** How big the page is right now. The assistant beside it or below it takes a part of the screen, so the window's own size says nothing. */
export function usePage() {
  const read = () => ({ W: document.body?.clientWidth || (typeof innerWidth === 'number' ? innerWidth : 1400), H: document.body?.clientHeight || (typeof innerHeight === 'number' ? innerHeight : 800) }), [size, set] = useState(read);
  useEffect(() => { if (typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(() => set((x) => { const n = read(); return n.W === x.W && n.H === x.H ? x : n; })); o.observe(document.body); return () => o.disconnect(); }, []);
  return size;
}
/** What mustn't be covered: a page marks it with data-keep. */
const KEEP = '[data-keep],[data-tour="special.beside"]';
/** A side column that the phone may stand on: the talk beside it is what counts, and keeps its width. */
const UNDER = '[data-under],[data-tour="conversations.contactContext"]';
const hasUnder = () => [...document.querySelectorAll(UNDER)].some((e) => e.getBoundingClientRect().width > 270);
/** The spot at the bottom where the phone covers the least of it. right = from the right edge, over = how much it still covers. */
function spot(W: number, H: number, w: number, h: number, edge: number): { right: number; over: number } {
  const zoom = (document.body.getBoundingClientRect().width || W) / W, keep = [...document.querySelectorAll(KEEP)].map((e) => e.getBoundingClientRect()).filter((r) => r.width && r.height).map((r) => ({ l: r.left / zoom, r: r.right / zoom, t: r.top / zoom, b: r.bottom / zoom }));
  const at = [edge, ...keep.map((r) => W - r.l + 12), W - w - 12].filter((x) => x >= edge && x + w + 8 <= W), over = (right: number) => keep.reduce((n, r) => n + Math.max(0, Math.min(r.r, W - right) - Math.max(r.l, W - right - w)) * Math.max(0, Math.min(r.b, H - 12) - Math.max(r.t, H - 12 - h)), 0);
  return at.map((right) => ({ right, over: over(right) })).sort((x, y) => x.over - y.over || x.right - y.right)[0] ?? { right: edge, over: 0 };
}

/**
 * Where the phone stands. Is there room, the page moves over and the phone stands beside it; on a tall screen it stands
 * below the page. Then nothing is covered. Is there no room, it stands where nothing is happening, a little smaller, and
 * steps aside as soon as its message is read.
 */
export function People() {
  const away = usePhonesOff(), phone = useLive((s) => (away ? null : s.phone)), mine = useLive((s) => s.mine), small = useLive((s) => s.small), stage = useLive((s) => s.stage), many = useLive((s) => (s.stage || away ? null : s.crowd)), [aside, setAside] = useState(false), crowd = aside ? null : many, dialer = useStore((s) => s.dialerOpen), panel = useLive((s) => s.beside), typing = useLive((s) => s.typing), sheet = useLive((s) => s.sheet), call = useCall((s) => s.call), who = useStore((s) => s.contacts.find((c) => c.id === phone?.contactId));
  const { W, H } = usePage(), box = useRef<HTMLDivElement>(null), over = useRef(false), called = useRef(-1), [high, setHigh] = useState(0), [at, setAt] = useState({ right: 12, over: 0 }), [under, setUnder] = useState(false), { pathname } = useLocation();
  useEffect(() => { const a = start(), b = startStatuses(); return () => { a(); b(); }; }, []);
  // the owner's own phone and a customer's stand side by side when there's room, otherwise the customer's waits as a small button
  const own = useLive((s) => s.own) && !away && !stage && !crowd, tall = H > W * 1.2 && H > 1100, two = own && !!phone && !!who && !small && !stage && (tall || W >= 1660), out = !!phone && !!who && !small && !stage && (!own || two), edge = Math.max(panel, dialer && !tall ? 336 : 0), room = (out || own) && !crowd && !tall && !edge && (own || !under) && W >= (own ? 1180 : 1410);
  const size = tall ? Math.min(1.2, (0.5 * H - 64) / 620) : room ? 1 : Math.min(1, W < 1300 ? 0.86 : 1), w = Math.round(306 * size), below = tall && !stage && (!!crowd || out || own || !!call), wideBy = room ? (Number(out) + Number(own)) * (w + 32) : 0;
  useLayoutEffect(() => { if (out) setUnder(hasUnder()); }, [out, pathname, phone?.n, W]);
  // he goes to another page: what was here before steps aside, what came with the page stays
  const came = useRef({ phone: 0, crowd: 0 });
  useEffect(() => { came.current.phone = performance.now(); }, [phone?.n, phone?.contactId]); useEffect(() => { came.current.crowd = performance.now(); setAside(false); }, [many?.ids]);
  useEffect(() => { const t = performance.now(); if (many && t - came.current.crowd > 2500) setAside(true); const l = useLive.getState(); if (l.phone && !l.mine && !l.small && !useCall.getState().call && t - came.current.phone > 2500) l.fold(true); }, [pathname]);
  // one of them has it, the others know: a moment to look at it, then they go
  // a call goes first: the eight phones make room, and wait behind their button
  useEffect(() => { if (call) setAside(true); }, [!!call]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (!many?.taken) return; const t = setTimeout(() => { if (useLive.getState().crowd?.taken === many.taken) useLive.getState().closeCrowd(); }, 7000); return () => clearTimeout(t); }, [many?.taken]);
  // the page changes its size when a phone comes or goes: never while his finger is on the way to a button
  const moved = useRef(-1e4); useEffect(() => { const f = () => { moved.current = performance.now(); }, on = ['pointermove', 'pointerdown', 'wheel', 'keydown'] as const; on.forEach((e) => window.addEventListener(e, f, { passive: true })); return () => on.forEach((e) => window.removeEventListener(e, f)); }, []);
  // the page makes room
  useLayoutEffect(() => { const e = box.current; if (!e || !below) { setHigh(0); return; } const read = () => setHigh(e.offsetHeight); read(); if (typeof ResizeObserver === 'undefined') return; const o = new ResizeObserver(read); o.observe(e); return () => o.disconnect(); }, [below, !crowd]);
  useLayoutEffect(() => { const r = document.getElementById('root'); if (!r) return; let t: ReturnType<typeof setTimeout>, n = 0; const put = () => { if (performance.now() - moved.current < 350 && n++ < 10) { t = setTimeout(put, 120); return; } r.style.setProperty('--kl-right', room ? `${wideBy}px` : '0px'); r.style.setProperty('--kl-below', below && high ? `${high + 24}px` : '0px'); }; put(); return () => clearTimeout(t); }, [room, wideBy, below, high]);
  useLayoutEffect(() => { if (out && !crowd && !tall && !room) setAt(spot(W, H, w + (call ? 340 : 0), 620 * size + 40, edge && edge + w + (call ? 340 : 0) + 24 < W ? edge + 12 : 12)); }, [out, !crowd, tall, room, W, H, edge, !call, phone?.n, pathname]);
  // read, and nothing more is coming: it steps aside. Has it a place of its own, it covers nothing and stays: it goes with the page, or when nobody has touched anything for a while
  if (call && phone) called.current = phone.n; const place = tall || room, wait = place ? 20_000 : called.current === phone?.n ? 3500 : at.over ? 5000 : 7000;
  useEffect(() => { if (!phone || mine || small || call || crowd || stage) return; let t = setTimeout(function look() { if (over.current || busy(phone.contactId) || performance.now() - moved.current < (place ? 40_000 : 3000)) t = setTimeout(look, 1500); else useLive.getState().fold(true); }, wait); return () => clearTimeout(t); }, [phone, mine, small, call, crowd, stage, typing, sheet, wait]);
  const name = who ? `${who.firstName} ${who.lastName}`.trim() : '', wrap = below ? { left: 0, right: panel, bottom: 12, justifyContent: 'center' } : room ? { right: 16, bottom: 0, top: /* under the row of trades, when it's there */ 'var(--kl-top, 0px)', maxHeight: 'calc(100 * var(--vh, 1vh) - var(--kl-top, 0px))', alignItems: 'center' } : { right: out && !own ? at.right : edge + 12, bottom: !out && !own && pathname === '/whatsapp' ? 84 : 12 };
  return (
    <>
      <style>{CSS}</style>
      <Follow />
      {call?.guest && call.by === 'ai' && !tall && <Safe small name="call"><CallBar /></Safe>}
      {crowd && <div ref={box} className="fixed inset-x-3 bottom-3 z-40 flex justify-center"><Crowd size={tall ? Math.min(1.25, (0.56 * H - 70) / 676) : undefined} className="max-h-[calc(94*var(--vh,1vh))] max-w-full overflow-y-auto" /></div>}
      {!crowd && (call || own || (many && aside) || (phone && who && !stage)) && (
        <div ref={box} className="pointer-events-none fixed z-40 flex max-h-[calc(97*var(--vh,1vh))] items-end gap-3" style={wrap}>
          {call?.guest && call.by === 'ai' && tall && <Safe small name="call"><CallBar beside /></Safe>}
          {call && !(call.guest && call.by === 'ai') && !(call.wa && pathname === '/whatsapp') && <Safe small name="call"><CallWindow className="pointer-events-auto mb-2" /></Safe>}
          {own && <div style={size === 1 ? undefined : { zoom: size }} className="flex max-h-full min-h-0"><Safe small name="phone"><OwnPhone /></Safe></div>}
          {out && (
            <div className="animate-side pointer-events-auto relative flex max-h-full flex-col items-center" onPointerEnter={() => { over.current = true; }} onPointerLeave={() => { over.current = false; }}>
              <div className="mb-2 flex h-8 items-center gap-2 rounded-full border border-line bg-surface py-1 pl-3 pr-1 text-13 shadow-card"><span className="font-medium text-ink-strong">{mine === who.id ? `${name}, that's you` : `${name}'s phone`}</span><button type="button" data-tour="people.close" aria-label="Put the phone away" onClick={() => (mine ? useLive.getState().hide() : useLive.getState().fold(true))} className="grid h-6 w-6 place-items-center rounded-full text-ink-gray hover:bg-surface-sunken"><X size={14} /></button></div>
              <div style={size === 1 ? undefined : { zoom: size }} className="flex min-h-0"><Safe small name="phone" at={`${who.id} ${phone.n}`}><Phone contactId={who.id} /></Safe></div>
            </div>
          )}
          {many && aside && !call && <button type="button" data-tour="people.asked" onClick={() => setAside(false)} className="pointer-events-auto flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-13 font-medium text-ink-strong shadow-pop"><Users size={16} className="text-brand" />{many.ids.length} asked, {Object.keys(many.said).length} answered</button>}
          {phone && who && small && !stage && !own && <button type="button" data-tour="people.open" onClick={() => useLive.getState().fold(false)} className="pointer-events-auto flex h-10 items-center gap-2 rounded-full border border-line bg-surface px-4 text-13 font-medium text-ink-strong shadow-pop"><Smartphone size={16} className="text-brand" />{name}&apos;s phone</button>}
        </div>
      )}
    </>
  );
}
