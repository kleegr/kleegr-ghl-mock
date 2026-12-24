import { real } from '@/frame/eyes';

/* The moment the whole screen becomes his: the color of the voice runs over the page, his name stands there, and behind it everything is his. A good second, and nothing waits for it. */
const CSS = `#kl-turn{position:fixed;left:0;top:0;width:var(--kl-w,100vw);height:var(--kl-h,100vh);z-index:2147480000;pointer-events:none;display:grid;place-items:center;overflow:hidden;color:#fff;font-family:Inter,"Segoe UI",system-ui,sans-serif;background:radial-gradient(120% 90% at var(--x) var(--y),#6ee7f9 0,#5b8cff 26%,#5a2ff0 58%,#1b1464 100%);clip-path:circle(0 at var(--x) var(--y))}
#kl-turn div{text-align:center;padding:0 6%;opacity:0;transform:translateY(14px)}#kl-turn b{display:block;font-weight:650;font-size:clamp(38px,6vw,84px);line-height:1.08;letter-spacing:-.025em;text-wrap:balance}#kl-turn span{display:block;margin-top:14px;font-size:clamp(17px,2vw,28px);opacity:.85}`;
const nap = (ms: number) => new Promise((r) => setTimeout(r, ms));
let box: HTMLElement | null = null;
export const turn = {
  /** Where the voice stands: the color comes from there. */ from: () => new DOMRect(innerWidth / 2, innerHeight, 0, 0),
  /** Covers the page, changes it, and opens it again with his name. */
  async run(change: () => void, words: () => [string, string]): Promise<void> {
    if (box || !document.documentElement.classList.contains('kl-on') || matchMedia('(prefers-reduced-motion:reduce)').matches || document.hidden) { change(); return; }
    if (!document.getElementById('kl-turn-css')) { const s = document.createElement('style'); s.id = 'kl-turn-css'; s.textContent = CSS; document.head.append(s); }
    const r = this.from(), x = r.x + r.width / 2, y = r.y + r.height / 2 - (document.documentElement.classList.contains('kl-frame') ? real.rect(document.body).top : 0), el = (box = document.createElement('div')); el.id = 'kl-turn'; el.style.setProperty('--x', `${x}px`); el.style.setProperty('--y', `${y}px`); el.innerHTML = '<div><b></b><span></span></div>'; document.documentElement.append(el);
    const R = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y)) + 40, at = `at ${x}px ${y}px`; const grow = el.animate([{ clipPath: `circle(0px ${at})` }, { clipPath: `circle(${R}px ${at})` }], { duration: 420, easing: 'cubic-bezier(.3,.1,.3,1)', fill: 'forwards' });
    await Promise.race([grow.finished, nap(600)]); change(); const [big, small] = words(); el.querySelector('b')!.textContent = big; el.querySelector('span')!.textContent = small;
    void (async () => { const w = el.querySelector('div')!; w.animate([{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }], { duration: 260, easing: 'ease-out', fill: 'forwards' }); await nap(1050); w.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' }); const away = el.animate([{ clipPath: `circle(${R}px ${at})`, opacity: 1 }, { clipPath: `circle(${R}px ${at})`, opacity: 0 }], { duration: 420, delay: 60, easing: 'ease-in-out', fill: 'forwards' }); await Promise.race([away.finished, nap(700)]); el.remove(); box = null; })();
  },
};
