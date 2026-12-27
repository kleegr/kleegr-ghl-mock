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
import { Asked } from './Asked';
import { CallDock, SayPlace, usePlaces } from './CallDock';
import { Corner } from './Corner';
import { useSeen } from './beside';
import { Phone } from './Phone';
import { lent, askMany, be, busy, guest, start, useLive } from './live';
import { useOnPage } from './onpage';
import { usePhonesOff } from './phones';
import { useFrame } from '@/frame/parts';
import { callVoice } from './voice';
import { startStatuses } from './status';
import { startPosts } from '@/channels/life';
import { startUnder } from '@/channels/under';
import { NEEDS_CSS, startNeeds } from '@/channels/needs';
import { people } from './think';
import { openIndustry } from '@/store/industry';
import { OwnPhone } from '@/modules/whatsapp/app/OwnPhone';

const CSS = `@keyframes kl-in{0%{opacity:0;transform:translateY(8px) scale(.98)}100%{opacity:1;transform:none}}.kl-in{animation:kl-in .32s cubic-bezier(.2,.8,.3,1) both}@keyframes kl-dot{0%,60%,100%{opacity:.35;transform:none}30%{opacity:1;transform:translateY(-3px)}}.kl-dot{animation:kl-dot 1.1s ease-in-out infinite}@keyframes kl-lit{0%{background:rgb(21 94 239/.16)}100%{background:transparent}}.kl-lit{animation:kl-lit 1.8s ease-out both;pointer-events:none}@keyframes kl-lit-yes{0%{background:rgb(23 178 106/.26)}100%{background:transparent}}.kl-lit-yes{animation:kl-lit-yes 2s ease-out both;pointer-events:none}@keyframes kl-star{0%{opacity:0;transform:scale(.3)}70%{transform:scale(1.2)}100%{opacity:1;transform:none}}.kl-star{animation:kl-star .3s ease-out both}@keyframes kl-shake{0%,60%,100%{transform:none}10%,30%,50%{transform:rotate(-13deg)}20%,40%{transform:rotate(13deg)}}.kl-shake{animation:kl-shake 1.3s ease-in-out infinite}.kl-says{display:grid;grid-template-columns:1fr 220px;align-content:start;column-gap:28px;row-gap:16px;padding:24px 40px;background:#f6f2fe;border-top:1px solid #e3d9f8;animation:kl-in .3s ease-out}.kl-says p{grid-column:1/3;margin:0;font-size:26px;line-height:34px;color:#475467}.kl-says p b{color:#121214;font-weight:650}.kl-says>div{display:flex;flex-direction:column;gap:12px;min-height:252px}.kl-says>div>span{margin:auto 0;font-size:28px;color:#667085}.kl-says .say{height:76px;overflow:hidden;padding:10px 26px;border:2px solid #cdbcf2;border-radius:20px;background:#fff;color:#3b2a63;font:600 25px/32px Inter,"Segoe UI",system-ui,sans-serif;text-align:left;animation:kl-card .25s ease-out}.kl-says .say.small{font-size:20px;line-height:25px}.kl-says .say:active{background:#ece2fd}.kl-says form{grid-column:1/3;display:flex;align-items:center;height:72px;margin-top:6px;padding:0 10px 0 28px;border:2px solid #cdbcf2;border-radius:999px;background:#fff}.kl-says form:focus-within{border-color:#7a2ff0}.kl-says input{flex:1;min-width:0;border:0;outline:0;background:none;color:#121214;font:500 24px/30px Inter,"Segoe UI",system-ui,sans-serif;-webkit-user-select:text;user-select:text}.kl-says input::placeholder{color:#667085}.kl-says form button{display:grid;place-items:center;width:54px;height:54px;border:0;border-radius:50%;background:#7a2ff0;color:#fff}.kl-says .hang{align-self:end;display:flex;align-items:center;justify-content:center;gap:12px;height:76px;border:2px solid #fda29b;border-radius:20px;background:#fff;color:#d92d20;font:650 23px/28px Inter,"Segoe UI",system-ui,sans-serif}.kl-says .hang:active{background:#fef3f2}#root{box-sizing:border-box;padding-right:var(--kl-right,0px);padding-bottom:var(--kl-below,0px);transition:padding .25s ease-out;background:#eef1f5}@keyframes kl-bar{from{width:0}to{width:100%}}@keyframes kl-buzz{0%,100%{transform:none}20%{transform:translateX(-2px) rotate(-.4deg)}40%{transform:translateX(2px) rotate(.4deg)}60%{transform:translateX(-1px)}80%{transform:translateX(1px)}}.kl-buzz{animation:kl-buzz .32s linear}@keyframes kl-ring{0%{box-shadow:0 0 0 0 rgb(23 163 74/.45)}100%{box-shadow:0 0 0 18px rgb(23 163 74/0)}}.kl-ring{animation:kl-ring 1.2s ease-out infinite}@keyframes kl-come{0%{transform:translateY(-14px) scale(.94);opacity:0;box-shadow:0 0 0 0 rgb(21 94 239/.5)}45%{transform:none;opacity:1;box-shadow:0 0 0 7px rgb(21 94 239/.28)}100%{box-shadow:inset 0 0 0 2px rgb(21 94 239)}}.kl-come{animation:kl-come .9s ease-out both}@keyframes kl-offer{0%{opacity:0;transform:scale(.92)}100%{opacity:1;transform:none}}.kl-offer{animation:kl-offer .35s ease-out both,kl-offer-on 1.3s ease-in-out .4s infinite alternate}@keyframes kl-offer-on{to{background-color:#d1e0ff}}@keyframes kl-fill{0%{transform:scaleY(.1);transform-origin:top;box-shadow:0 0 0 0 rgb(21 94 239/.6)}55%{transform:none;box-shadow:0 0 0 9px rgb(21 94 239/.25)}100%{transform:none;box-shadow:0 0 0 3px rgb(21 94 239/.55)}}.kl-fill{transform-origin:top;animation:kl-fill .8s cubic-bezier(.2,.8,.2,1) both}@media (prefers-reduced-motion:reduce){.kl-come,.kl-offer,.kl-fill{animation-duration:.01s}}@keyframes kl-drop{0%{transform:translateY(-120%);opacity:.4}60%{transform:translateY(5px);opacity:1}100%{transform:none}}.kl-drop{animation:kl-drop .45s cubic-bezier(.2,.8,.2,1) both}@keyframes kl-card{from{opacity:0;transform:translateY(6px)}}.kl-card{animation:kl-card .25s ease-out}.kl-draw{stroke-dasharray:640;stroke-dashoffset:640;animation:kl-draw .9s ease-out forwards}@keyframes kl-draw{to{stroke-dashoffset:0}}`;
// The page build is the one we try things on.
if (import.meta.env.VITE_PAGE) Object.assign(window, { kleegrPeople: { lent, useLive, useCall, askMany, be, guest, callIn, callOut, start, startStatuses, people, openIndustry, callVoice } });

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

/** The page gets smaller where something of ours stands, and never while his finger is on the way to a button. */
function useRoom(right: number, below: number) {
  const moved = useRef(-1e4); useEffect(() => { const f = () => { moved.current = performance.now(); }, on = ['pointermove', 'pointerdown', 'wheel', 'keydown'] as const; on.forEach((e) => window.addEventListener(e, f, { passive: true })); return () => on.forEach((e) => window.removeEventListener(e, f)); }, []);
  useLayoutEffect(() => { const r = document.getElementById('root'); if (!r) return; let t: ReturnType<typeof setTimeout>, n = 0; const put = () => { if (performance.now() - moved.current < 350 && n++ < 10) { t = setTimeout(put, 120); return; } r.style.setProperty('--kl-right', `${right}px`); r.style.setProperty('--kl-below', `${below}px`); }; put(); return () => clearTimeout(t); }, [right, below]);
  return moved;
}
/**
 * No customer's phone on the screen. A call and the ones who were asked get a place beside the page or below it, and the
 * page makes room, so nothing is covered. An answer comes into his talk; is another page open, it shows in the corner.
 */
function Inside() {
  const { W, H } = usePage(), { pathname } = useLocation(), call = useCall((s) => s.call), live = useLive(), many = live.stage ? null : live.crowd, dialer = useStore((s) => s.dialerOpen), talk = useSeen((s) => s.talk), who = useStore((s) => s.contacts.find((c) => c.id === live.phone?.contactId)), [aside, setAside] = useState(false), over = useRef(false), onPage = useOnPage((s) => s.ids), stands = !!many && many.ids.every((x) => onPage.includes(x)); // their answers stand on the page itself
  const calls = !!call && !(call.wa && pathname === '/whatsapp'), asks = !calls && !!many && !stands && !aside, flat = W < 1300, tiny = W < 700, edge = Math.max(live.beside, dialer && !flat ? 336 : 0), wide = calls ? 404 : 420, docked = (calls || asks) && !tiny, framed = useFrame((x) => x.on), big = framed && !flat ? 1.3 : 1 /* the whole computer screen stands small in the middle of the tall one: what just happens is read from two steps away */, low = usePlaces((x) => x.n > 0) || (!!call?.voice && !!call.guest && document.documentElement.classList.contains('kl-on')) /* the AI's own place has the words and the red button */, top = 'var(--kl-top, 0px)';
  const laptop = !framed && H < 900, high = Math.round(calls ? (laptop ? (low ? 236 : 292) : low ? 336 : Math.min(500, Math.max(400, H * 0.4))) : Math.min(64 + 38 + 76 * Math.ceil((many?.ids.length ?? 0) / 2) + 2, H * 0.48)), moved = useRoom(docked && !flat && !edge ? Math.round(wide * big) + 28 : 0, docked && flat ? high + 24 : 0);
  // he goes to another page: what was here before steps aside, what came with the page stays
  const came = useRef({ corner: 0, crowd: 0 }); useEffect(() => { came.current.corner = performance.now(); }, [live.phone?.n, live.phone?.contactId]); useEffect(() => { came.current.crowd = performance.now(); setAside(false); }, [many?.ids]);
  useEffect(() => { const t = performance.now(), l = useLive.getState(); if (many && t - came.current.crowd > 2500) setAside(true); if (l.phone && !l.small && !useCall.getState().call && t - came.current.corner > 2500) l.fold(true); }, [pathname]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (call) setAside(true); }, [!!call]); // eslint-disable-line react-hooks/exhaustive-deps
  // one of them has it, the others know: a moment to look at it, then it goes
  useEffect(() => { if (!many?.taken) return; const t = setTimeout(() => { if (useLive.getState().crowd?.taken === many.taken) useLive.getState().closeCrowd(); }, 7000); return () => clearTimeout(t); }, [many?.taken]);
  // read, and nothing more is coming: the corner is empty again
  const { phone, mine, small, stage, typing, sheet } = live, answered = useStore((s) => { const ids = new Set(s.conversations.filter((c) => c.contactId === phone?.contactId).map((c) => c.id)); for (let i = s.messages.length - 1; i >= Math.max(0, s.messages.length - 40); i--) { const m = s.messages[i]; if (!m.event && !m.draft && ids.has(m.conversationId)) return m.direction === 'inbound'; } return false; });
  const there = !!who && (talk === who.id || pathname === '/conversations' || (pathname === '/whatsapp' && phone?.app === 'whatsapp')), corner = !!phone && !!who && !small && !stage && !calls && !asks && !there && !onPage.includes(who.id);
  useEffect(() => { if (!phone || mine || small || call || stage) return; let t = setTimeout(function look() { if (over.current || busy(phone.contactId) || performance.now() - moved.current < 2500) t = setTimeout(look, 1200); else useLive.getState().fold(true); }, answered ? 9000 : 12_000); return () => clearTimeout(t); }, [phone, mine, small, !!call, stage, typing, sheet, answered]); // eslint-disable-line react-hooks/exhaustive-deps
  const place = tiny ? { left: 8, right: 8, bottom: 8, maxHeight: `calc(100 * var(--vh, 1vh) - ${top} - 16px)` } : flat ? { left: 12, right: 12 + live.beside, bottom: 12, height: high } : { right: edge ? edge + 12 : 14, width: Math.round(wide * big), bottom: 14, top: `calc(${top} + 14px)` };
  return (
    <>
      {calls && <div className="pointer-events-none fixed z-40 flex flex-col" style={place}><div className="flex min-h-0 flex-1 flex-col" style={big === 1 ? undefined : { zoom: big }}><Safe small name="call"><CallDock flat={flat && !tiny} low={low} full={framed && !flat} short={laptop} /></Safe></div></div>}
      <Safe small name="say"><SayPlace /></Safe>
      {asks && <div className="pointer-events-none fixed z-40 flex flex-col" style={flat && !tiny ? { ...place, height: undefined, maxHeight: high } : place}><div className="flex min-h-0 flex-1 flex-col" style={big === 1 ? undefined : { zoom: big }}><Safe small name="asked"><Asked flat={flat && !tiny} /></Safe></div></div>}
      {(corner || (many && !stands && aside && !calls)) && <div className="pointer-events-none fixed z-40 flex max-w-[calc(100%-24px)] flex-col items-end gap-2" style={{ right: edge + 14, bottom: 14 }}>
        {many && !stands && aside && !calls && <button type="button" data-tour="people.asked" onClick={() => setAside(false)} className={`pointer-events-auto flex items-center gap-2 rounded-full border border-line bg-surface px-4 font-medium text-ink-strong shadow-pop ${flat ? 'h-12 text-[15px]' : 'h-10 text-13'}`}><Users size={16} className="text-brand" />{many.ids.length} asked, {Object.keys(many.said).length} answered</button>}
        {corner && <div className="flex max-w-full" onPointerEnter={() => { over.current = true; }} onPointerLeave={() => { over.current = false; }}><Safe small name="corner" at={`${who.id} ${phone.n}`}><Corner key={who.id} contactId={who.id} zoom={framed && !flat ? 1.45 : flat && !tiny ? 1.22 : 1} /></Safe></div>}
      </div>}
    </>
  );
}

/** Makes the people answer, turns the pages along with a call, and shows what comes back. */
export function People() {
  const off = usePhonesOff(); useEffect(() => { const a = start(), b = startStatuses(), d = startPosts(), e = startUnder(), f = startNeeds(); return () => { a(); b(); d(); e(); f(); }; }, []);
  return <><style>{CSS + NEEDS_CSS}</style><Follow />{off ? <Inside /> : <PhonesOut />}</>;
}

/**
 * Where the phone stands. Is there room, the page moves over and the phone stands beside it; on a tall screen it stands
 * below the page. Then nothing is covered. Is there no room, it stands where nothing is happening, a little smaller, and
 * steps aside as soon as its message is read.
 */
function PhonesOut() {
  const phone = useLive((s) => s.phone), mine = useLive((s) => s.mine), small = useLive((s) => s.small), stage = useLive((s) => s.stage), many = useLive((s) => (s.stage ? null : s.crowd)), [aside, setAside] = useState(false), crowd = aside ? null : many, dialer = useStore((s) => s.dialerOpen), panel = useLive((s) => s.beside), typing = useLive((s) => s.typing), sheet = useLive((s) => s.sheet), call = useCall((s) => s.call), who = useStore((s) => s.contacts.find((c) => c.id === phone?.contactId));
  const { W, H } = usePage(), box = useRef<HTMLDivElement>(null), over = useRef(false), called = useRef(-1), [high, setHigh] = useState(0), [at, setAt] = useState({ right: 12, over: 0 }), [under, setUnder] = useState(false), { pathname } = useLocation();
  // the owner's own phone and a customer's stand side by side when there's room, otherwise the customer's waits as a small button
  const own = useLive((s) => s.own) && !stage && !crowd, tall = H > W * 1.2 && H > 1100, two = own && !!phone && !!who && !small && !stage && (tall || W >= 1660), out = !!phone && !!who && !small && !stage && (!own || two), edge = Math.max(panel, dialer && !tall ? 336 : 0), room = (out || own) && !crowd && !tall && !edge && (own || !under) && W >= (own ? 1180 : 1410);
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
