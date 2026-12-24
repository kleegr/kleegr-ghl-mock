/**
 * The row on top of the screen: the 16 businesses, one tap and the whole system is that one. It isn't a part of Kleegr's
 * page and doesn't look like one: it's the dark strip with the glowing drawings out of the show's videos, and it stands
 * outside of the page (on <html>), so nothing in there can cover it and the page below stays exactly the real one.
 * What stands in it: data/industries/templates.ts. Whoever isn't in it presses "Another business?" and tells the AI.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLocation } from 'react-router-dom';
import { industryOf } from '@/data/industries';
import { templates } from '@/data/industries/templates';
import { openIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import type { Talk } from '@/assistant/talk';

const DRAWN = import.meta.glob('../assets/trades/*.webp', { eager: true, import: 'default', query: '?url' }) as Record<string, string>;
const OTHER: Record<string, string> = { house: 'stair' };
const drawing = (sign: string) => DRAWN[`../assets/trades/${sign}.webp`] ?? DRAWN[`../assets/trades/${OTHER[sign]}.webp`];

const CSS = `
html.kl-row{--kl-top:104px}html.kl-row.kl-tall{--kl-top:140px}
html.kl-row #root{height:100%;box-sizing:border-box;padding-top:var(--kl-top)}html.kl-row body{height:100%}html.kl-row:not(.kl-on) body{height:100vh;overflow:hidden}html.kl-row .h-screen{height:100%!important}html.kl-row .min-h-screen{min-height:100%!important}
html.kl-row body .fixed.inset-0,html.kl-row body .fixed.inset-y-0,html.kl-row body .fixed.inset-2{top:var(--kl-top)}html.kl-row body .fixed.top-4{top:calc(1rem + var(--kl-top))}html.kl-row body .fixed.top-\\[52px\\]{top:calc(52px + var(--kl-top))}
#kl-row{position:fixed;left:0;top:0;z-index:2147480500;width:var(--kl-w,100vw);height:104px;display:flex;background:#0c0e22;color:#c8cdea;font-family:Inter,"Segoe UI",system-ui,sans-serif;-webkit-user-select:none;user-select:none;overflow:hidden}
html.kl-tall #kl-row{height:140px}
#kl-row .run{flex:1;min-width:0;display:flex;gap:4px;padding:0 6px;overflow-x:auto;overflow-y:hidden;scrollbar-width:none;overscroll-behavior:contain;-webkit-mask-image:linear-gradient(90deg,#000 calc(100% - 44px),transparent)}#kl-row .run::-webkit-scrollbar{display:none}
#kl-row button{flex:none;position:relative;display:flex;flex-direction:column;align-items:center;justify-content:flex-end;width:102px;height:100%;padding:0 2px 9px;border:0;background:none;color:inherit;font:500 12.5px/16px Inter,"Segoe UI",system-ui,sans-serif;cursor:pointer;touch-action:pan-x;-webkit-tap-highlight-color:transparent}
#kl-row button img{width:92px;height:69px;object-fit:contain;margin-bottom:3px;opacity:.82;transition:opacity .2s,transform .2s;pointer-events:none}#kl-row button:hover img{opacity:1}#kl-row button:active img{transform:scale(.94)}
#kl-row button span{white-space:nowrap}
#kl-row button[aria-pressed=true]{color:#fff;font-weight:650}#kl-row button[aria-pressed=true] img{opacity:1;transform:scale(1.06)}
#kl-row button[aria-pressed=true]::before{content:"";position:absolute;inset:5px 0 4px;border-radius:14px;background:radial-gradient(90% 80% at 50% 40%,#7c3aed66,#7c3aed14);box-shadow:inset 0 0 0 1.5px #a78bfa}
#kl-row button>*{position:relative}
html.kl-tall #kl-row button{width:146px;padding-bottom:12px;font-size:16px;line-height:20px}html.kl-tall #kl-row button img{width:124px;height:93px;margin-bottom:4px}
#kl-row .else{width:118px;background:linear-gradient(180deg,#15183a,#0c0e22);box-shadow:-1px 0 0 #ffffff14}html.kl-tall #kl-row .else{width:166px}
#kl-row .else i{display:grid;place-items:center;width:46px;height:46px;margin-bottom:12px;border-radius:50%;color:#fff;background:radial-gradient(circle at 32% 26%,#9ee7ff,#6f8bff 34%,#6d35f0 66%,#2a1a86)}html.kl-tall #kl-row .else i{width:62px;height:62px;margin-bottom:15px}
#kl-row .two{position:fixed;display:flex;gap:6px;padding:6px;border-radius:16px;background:#15183a;box-shadow:0 14px 34px #0c0e2280,inset 0 0 0 1px #ffffff1f}
html #kl-row .two button{width:auto;height:52px;padding:0 20px;border-radius:12px;justify-content:center;font-size:16px;background:#ffffff14}html #kl-row .two button[aria-pressed=true]::before{inset:0;border-radius:12px}
@media (prefers-reduced-motion:reduce){#kl-row button img{transition:none}}`;

const talk = () => (window as unknown as { klTalk?: Talk }).klTalk;
/** One tap: his business. When the assistant is there it knows it and says a word, without it the page just turns. */
export function pickBusiness(key: string): void {
  const x = industryOf(key); if (!x) return; dispatchEvent(new CustomEvent('kl-template', { detail: { key } }));
  const t = talk(); if (t) void t.pick(x.label); else openIndustry(key);
}

const isTall = () => innerHeight > innerWidth * 1.3;
export function Row() {
  const { pathname } = useLocation(), now = useStore((s) => s.plan.kit), visitor = useStore((s) => s.visitor), [tall, setTall] = useState(isTall), [two, setTwo] = useState<{ key: string; x: number }>(), [ai, setAi] = useState(false), run = useRef<HTMLDivElement>(null), touched = useRef(-1e9);
  const list = templates(), off = pathname === '/free-demo', on = list.find((t) => t.key === now || t.also?.some((a) => a.key === now))?.key;
  useLayoutEffect(() => {
    if (!document.getElementById('kl-row-css')) { const s = document.createElement('style'); s.id = 'kl-row-css'; s.textContent = CSS; document.head.append(s); }
    const size = () => { const t = isTall(); setTall(t); document.documentElement.classList.toggle('kl-tall', t); }; size(); addEventListener('resize', size); return () => removeEventListener('resize', size);
  }, []);
  useLayoutEffect(() => { const c = document.documentElement.classList; c.toggle('kl-row', !off); dispatchEvent(new Event('resize')); return () => { c.remove('kl-row'); }; }, [off]);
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
  if (off || !list.length) return null;
  const faces = (list.find((t) => t.key === two?.key)?.also ?? []).filter((a) => industryOf(a.key));
  return createPortal(
    <nav id="kl-row" aria-label="Pick a business" data-tour="templates">
      <div className="run" ref={run} onScroll={() => setTwo(undefined)}>
        {list.map((t) => (
          <button key={t.key} type="button" data-key={t.key} aria-pressed={t.key === on} onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); if (t.key !== on) pickBusiness(t.key); setTwo(t.also && t.also.filter((a) => industryOf(a.key)).length > 1 ? { key: t.key, x: r.left } : undefined); }}>
            <img src={drawing(t.sign)} alt="" draggable={false} /><span>{t.short}</span>
          </button>))}
      </div>
      {ai && <button type="button" className="else" onClick={() => { setTwo(undefined); dispatchEvent(new CustomEvent('kl-template', { detail: { key: '' } })); void talk()?.pick(''); }}>
        <i><svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round"><path d="M5 10v4M9 6v12M13 9v6M17 5v14M21 10v4" /></svg></i><span>Another business?</span>
      </button>}
      {two && faces.length > 1 && <div className="two" style={{ left: Math.max(8, two.x), top: tall ? 146 : 110 }}>{faces.map((a) => <button key={a.key} type="button" aria-pressed={a.key === now} onClick={() => { if (a.key !== now) pickBusiness(a.key); setTwo(undefined); }}><span>{a.short}</span></button>)}</div>}
    </nav>, document.documentElement);
}
