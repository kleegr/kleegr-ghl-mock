/* Two questions on the whole screen: "Start over?" when somebody presses that button, and "Still there?" when nobody touches or says anything for a while. Nothing else throws away what a visitor built. */
import { Alone, useAlone } from '@/frame/alone';
const CSS = `#kl-sure{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;background:#0f172a80;font-family:Inter,"Segoe UI",system-ui,sans-serif;animation:kl-sure .16s ease-out;-webkit-user-select:none;user-select:none}@keyframes kl-sure{from{opacity:0}}
#kl-sure section{width:min(480px,calc(100vw - 48px));background:#fff;color:#121214;border-radius:16px;padding:32px;text-align:center;box-shadow:0 24px 48px -12px #1018284d}#kl-sure h2{margin:0;font-size:28px;line-height:34px;font-weight:600;letter-spacing:-.012em}#kl-sure p{margin:10px 0 0;font-size:18px;line-height:26px;color:#475467}
#kl-sure div{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-top:26px}#kl-sure div:empty{display:none}#kl-sure button{font:inherit;font-size:18px;font-weight:600;min-height:56px;border-radius:10px;border:1px solid #d0d5dd;background:#fff;color:#344054;cursor:pointer;touch-action:manipulation}#kl-sure button.go{background:#155eef;border-color:#155eef;color:#fff}#kl-sure button:active{filter:brightness(.94)}
html.kl-frame #kl-sure section{zoom:var(--fr-k,1);width:900px;border-radius:44px;padding:72px 56px 56px}html.kl-frame #kl-sure h2{font-size:80px;line-height:88px;letter-spacing:-.04em}html.kl-frame #kl-sure p{margin-top:24px;font-size:40px;line-height:52px}html.kl-frame #kl-sure div{gap:24px;margin-top:56px}html.kl-frame #kl-sure button{min-height:132px;border-radius:66px;font-size:44px}html.kl-frame #kl-sure button.go{background:#6a24d6;border-color:#6a24d6}
@media (prefers-reduced-motion:reduce){#kl-sure{animation:none}}`;
let box: HTMLElement | null = null, tick: ReturnType<typeof setInterval> | undefined;
const shut = () => { clearInterval(tick); box?.remove(); box = null; };
function draw(title: string, line: string) {
  shut(); if (!document.getElementById('kl-sure-css')) { const s = document.createElement('style'); s.id = 'kl-sure-css'; s.textContent = CSS; document.head.append(s); }
  box = document.createElement('div'); box.id = 'kl-sure'; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', title);
  const c = document.createElement('section'), h = document.createElement('h2'), p = document.createElement('p'), b = document.createElement('div'); h.textContent = title; p.textContent = line; c.append(h, p, b); box.append(c); document.documentElement.append(box); return { p, b };
}
/** Only the blue button does it. The other one, or a tap beside it, leaves everything as it is. */
export function startOver(yes: () => void) {
  if (Alone.plain()) { yes(); return; }
  const { b } = draw('Start over?', 'Everything you built goes away.'), add = (t: string, go: boolean, f: () => void) => { const x = document.createElement('button'); x.type = 'button'; x.textContent = t; if (go) x.className = 'go'; x.onclick = (e) => { e.stopPropagation(); shut(); f(); }; b.append(x); return x; };
  const keep = add('Keep it', false, () => undefined); add('Start over', true, yes); box!.onclick = (e) => { if (e.target === box) shut(); }; keep.focus();
}
/** Nobody there for a while. Any touch, and it stays. Without one it's ready for the next visitor. */
export function stillThere(gone: () => void, here: () => void, seconds = 15) {
  if (box || useAlone.getState().mode !== 'off') return; /* the tall screen asks by itself */ let left = seconds; const say = () => `Touch the screen to go on. In ${left} it starts fresh.`, { p } = draw('Still there?', say());
  box!.onpointerdown = (e) => { e.preventDefault(); e.stopPropagation(); setTimeout(shut, 0); here(); }; tick = setInterval(() => { left--; if (left > 0) { p.textContent = say(); return; } shut(); gone(); }, 1000);
}
export const asking = () => !!box;
export const unask = shut;
