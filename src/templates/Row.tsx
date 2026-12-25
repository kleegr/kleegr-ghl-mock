/**
 * The row on top of the screen: the 16 businesses, one tap and the whole system is that one. It isn't a part of Kleegr's
 * page and doesn't look like one: a dark violet strip with plain words on it (no drawings, he doesn't like them), and it
 * stands outside of the page (on <html>), so nothing in there can cover it and the page below stays exactly the real one.
 * On the tall screen all of them stand there at once, in two lines; on a wide one it's one line that moves with the finger.
 * What stands in it: data/industries/templates.ts. Whoever isn't in it presses "Another business?" and tells the AI.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation, useNavigate } from 'react-router-dom';
import { industryOf } from '@/data/industries';
import { templates } from '@/data/industries/templates';
import { atOnce } from '@/utils/atOnce';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { Talk } from '@/assistant/talk';
import { PATH, useHome } from '@/modules/mine';
import { noFrame, useFrame } from '@/frame/parts';

const CSS = `
html.kl-row{--kl-top:60px}html.kl-row.kl-tall{--kl-top:122px}
html.kl-row #root{height:100%;box-sizing:border-box;padding-top:var(--kl-top)}html.kl-row body{height:100%}html.kl-row:not(.kl-on):not(.kl-frame) body{height:100vh;overflow:hidden}html.kl-row .h-screen{height:100%!important}html.kl-row .min-h-screen{min-height:100%!important}
html.kl-row body .fixed.inset-0,html.kl-row body .fixed.inset-y-0,html.kl-row body .fixed.inset-2{top:var(--kl-top)}html.kl-row body .fixed.top-4{top:calc(1rem + var(--kl-top))}html.kl-row body .fixed.top-\\[52px\\]{top:calc(52px + var(--kl-top))}
#kl-row{position:fixed;left:0;top:0;z-index:2147480500;box-sizing:border-box;width:var(--kl-w,100vw);height:var(--kl-top);display:flex;align-items:center;gap:8px;padding:0 10px;background:linear-gradient(100deg,#2a1266,#1b1145 60%,#16204f);font-family:Inter,"Segoe UI",system-ui,sans-serif;-webkit-user-select:none;user-select:none}
#kl-row .run{flex:1;min-width:0;display:flex;align-items:center;gap:6px;height:100%;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior:contain}#kl-row .run::-webkit-scrollbar{display:none}
#kl-row button{flex:none;height:40px;padding:0 14px;border:0;border-radius:999px;background:#ffffff1a;color:#fff;font:500 14px/20px Inter,"Segoe UI",system-ui,sans-serif;white-space:nowrap;cursor:pointer;touch-action:pan-x;-webkit-tap-highlight-color:transparent;transition:background .15s,color .15s}#kl-row button:hover{background:#ffffff2e}#kl-row button:active{background:#ffffff47}
#kl-row button[aria-pressed=true]{background:#fff;color:#4c1fb3;font-weight:650}
#kl-row .else{display:flex;align-items:center;gap:8px;background:none;box-shadow:inset 0 0 0 1.5px #ffffff8c}#kl-row .else svg{flex:none}
html.kl-tall #kl-row{padding:0 10px}html.kl-tall #kl-row .run{flex-wrap:wrap;align-content:center;justify-content:center;gap:8px 7px}html.kl-tall #kl-row button{height:46px;padding:0 13px;font-size:16px}html.kl-tall #kl-row .else{background:none}
#kl-row .two{position:fixed;display:flex;gap:6px;padding:7px;border-radius:999px;background:#1b1145;box-shadow:0 14px 34px #0c0e2266}
@media (prefers-reduced-motion:reduce){#kl-row button{transition:none}}`;

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk;
/** One tap: his business. When the assistant is there it knows it and says a word, without it the page just turns. */
let way: ((path: string) => void) | undefined;
export function pickBusiness(key: string): void {
  const x = industryOf(key); if (!x) return; dispatchEvent(new CustomEvent('kl-template', { detail: { key } }));
  const t = talk(); if (t) void t.pick(x.label); else atOnce(() => { openIndustry(key); way?.('/special'); }); // it opens on its own first page, whatever stood there before
}

// a phone is tall too, but there one row to push along is enough
const isTall = () => innerWidth >= 600 && innerHeight > innerWidth * 1.3;
export function Row() {
  const go = useNavigate(); useEffect(() => { way = go; }, [go]);
  const { pathname } = useLocation(), low = useFrame((s) => s.on), now = useStore((s) => s.plan.kit), visitor = useStore((s) => s.visitor), [tall, setTall] = useState(isTall), [two, setTwo] = useState<{ key: string; x: number }>(), [ai, setAi] = useState(false), run = useRef<HTMLDivElement>(null), touched = useRef(-1e9);
  const list = templates(), home = useHome((s) => !!s.version), off = home || (pathname === '/free-demo' && !low) || pathname === PATH,      // at home it's his own business, not a choice of sixteen
    on = list.find((t) => t.key === now || t.also?.some((a) => a.key === now))?.key;
  useLayoutEffect(() => {
    if (!document.getElementById('kl-row-css')) { const s = document.createElement('style'); s.id = 'kl-row-css'; s.textContent = CSS; document.head.append(s); }
    const size = () => { const t = isTall(); setTall(t); document.documentElement.classList.toggle('kl-tall', t); }; size(); addEventListener('resize', size); return () => removeEventListener('resize', size);
  }, []);
  useLayoutEffect(() => { const c = document.documentElement.classList; c.toggle('kl-row', !off); dispatchEvent(new Event('resize')); return () => { c.remove('kl-row'); }; }, [off]);
  useLayoutEffect(() => { noFrame(home || pathname === PATH); }, [home, pathname]);
  // the assistant comes a moment later than the page; without it nobody is there to tell another business to
  useEffect(() => { let n = 0; const t = setInterval(() => { if (talk()) setAi(true); if (talk() || ++n > 40) clearInterval(t); }, 400); return () => clearInterval(t); }, []);
  // the one that's open stands where one sees it; a new visitor finds the row from the start
  useEffect(() => { const r = run.current, b = on && r?.querySelector<HTMLElement>(`[data-key="${on}"]`); if (r) r.scrollTo({ left: b ? b.offsetLeft - r.clientWidth / 2 + b.offsetWidth / 2 : 0, behavior: 'smooth' }); touched.current = performance.now(); setTwo((x) => (x && x.key === on ? x : undefined)); }, [on, visitor, tall]);
  useEffect(() => { if (!two) return; const away = (e: Event) => { if (!(e.target as HTMLElement).closest?.('#kl-row')) setTwo(undefined); }, t = setTimeout(() => setTwo(undefined), 9000); addEventListener('pointerdown', away, true); return () => { clearTimeout(t); removeEventListener('pointerdown', away, true); }; }, [two]);
  // nobody's there: it moves along slowly, so whoever walks by sees that there are more
  useEffect(() => {
    if (off || matchMedia('(prefers-reduced-motion:reduce)').matches) return; let way = 1; const seen = () => { touched.current = performance.now(); }; addEventListener('pointerdown', seen, true); addEventListener('keydown', seen, true);
    const t = setInterval(() => { const r = run.current, k = talk()?.get(); if (!r || document.hidden || performance.now() - touched.current < 25_000 || (k && (k.state !== 'rest' || k.call))) return; const most = r.scrollWidth - r.clientWidth; if (most < 8) return; if (r.scrollLeft >= most - 1) way = -1; if (r.scrollLeft <= 0) way = 1; r.scrollLeft += way; }, 45);
    return () => { clearInterval(t); removeEventListener('pointerdown', seen, true); removeEventListener('keydown', seen, true); };
  }, [off]);
  if (off || low || !list.length) return null; // on the tall screen they're a wheel: frame/Low.tsx
  const faces = (list.find((t) => t.key === two?.key)?.also ?? []).filter((a) => industryOf(a.key));
  const other = ai && (
    <button type="button" className="else" onClick={() => { setTwo(undefined); dispatchEvent(new CustomEvent('kl-template', { detail: { key: '' } })); void talk()?.pick(''); }}>
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 10v4M9 6v12M13 9v6M17 5v14M21 10v4" /></svg>Another business?
    </button>);
  return createPortal(
    <nav id="kl-row" className={low ? 'kl-row-low' : undefined} aria-label="Pick a business" data-tour="templates">
      <div className="run" ref={run} onScroll={() => setTwo(undefined)}>
        {list.map((t) => (
          <button key={t.key} type="button" data-key={t.key} aria-pressed={t.key === on} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); if (t.key !== on) pickBusiness(t.key); setTwo(t.also && t.also.filter((a) => industryOf(a.key)).length > 1 ? { key: t.key, x: r.left } : undefined); }}>
            {t.short}
          </button>))}
        {tall && other}
      </div>
      {!tall && other}
      {two && faces.length > 1 && <div className="two" style={{ left: Math.max(8, two.x), top: tall ? 126 : 64 }}>{faces.map((a) => <button key={a.key} type="button" aria-pressed={a.key === now} onClick={() => { if (a.key !== now) pickBusiness(a.key); setTwo(undefined); }}>{a.short}</button>)}</div>}
    </nav>, document.documentElement);
}
