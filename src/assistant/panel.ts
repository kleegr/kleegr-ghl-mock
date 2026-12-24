import type { Talk, View } from './talk';
import { Orb } from './orb';
import { CODE } from './code';

/* The assistant stands where the real Kleegr has its own Ask AI: a white card beside the page on a computer, below the page on the tall screen. Same colors, same shape. It's put outside of the page, so nothing in there can cover it, and the page keeps its windows to itself. */
const SIDE = 468, BELOW = 448;
const CSS = `
html.kl-on{overflow:hidden;background:#f9fafb}html.kl-on body{position:absolute;left:0;top:0;margin:0;overflow:hidden;transform:scale(var(--kl-zoom,1));transform-origin:0 0;width:calc(var(--kl-w) / var(--kl-zoom,1));height:calc(var(--kl-h) / var(--kl-zoom,1));--vh:calc(var(--kl-h) / var(--kl-zoom,1) / 100)}html.kl-on #root{height:100%}html.kl-on .h-screen{height:100%!important}html.kl-on .min-h-screen{min-height:100%!important}
html.kl-on.kl-side{--kl-w:calc(100vw - ${SIDE}px);--kl-h:100vh}html.kl-on.kl-below{--kl-w:100vw;--kl-h:calc(100vh - ${BELOW}px)}
#kl-ai{position:fixed;z-index:2147482000;box-sizing:border-box;display:none;background:#fff;color:#121214;border:1px solid #eaecf0;border-radius:12px;box-shadow:0 12px 16px -4px #10182814;font-family:Inter,"Segoe UI",system-ui,sans-serif;font-size:14px;line-height:20px;-webkit-user-select:none;user-select:none;overflow:hidden}#kl-ai *{box-sizing:border-box}html.kl-on #kl-ai{display:grid}
#kl-ai button{font:inherit;color:inherit;border:0;background:none;padding:0;cursor:pointer;touch-action:manipulation}#kl-ai svg{display:block}#kl-ai .orb{display:block;touch-action:none}#kl-ai .orb canvas{display:block;width:100%;height:100%}
#kl-ai .he{color:#667085;display:-webkit-box;-webkit-box-orient:vertical;overflow:hidden;cursor:text}#kl-ai .me{font-weight:600;letter-spacing:-.012em;text-wrap:balance}#kl-ai .me.new{animation:kl-in .28s ease-out}@keyframes kl-in{from{opacity:0;transform:translateY(8px)}}
#kl-ai .did{color:#344054}#kl-ai .did span{display:flex;align-items:center;gap:8px;min-width:0}#kl-ai .did svg{flex:none;color:#12b76a}#kl-ai .did b{font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}#kl-ai .did span:not(:first-child){color:#667085}
#kl-ai .box{display:flex;align-items:center;border:1px solid #d0d5dd;background:#fff;box-shadow:0 4px 14px #1018280f}#kl-ai .box:focus-within{border-color:#155eef;box-shadow:0 0 0 2px #155eef26}#kl-ai input{flex:1;min-width:0;border:0;outline:0;background:none;font:inherit;color:#121214;-webkit-user-select:text;user-select:text}#kl-ai input::placeholder{color:#667085}
#kl-ai .wave{flex:none;display:grid;place-items:center;border-radius:50%;background:#155eef;color:#fff}#kl-ai .wave:active{background:#004eeb}#kl-ai .wave i{display:flex;gap:2.500px;align-items:center;height:50%}#kl-ai .wave i u{width:2.500px;border-radius:2px;background:#fff;height:40%}#kl-ai .wave i u:nth-child(2),#kl-ai .wave i u:nth-child(4){height:75%}#kl-ai .wave i u:nth-child(3){height:100%}#kl-ai[data-ears="1"] .wave i u{animation:kl-w 1s ease-in-out infinite alternate}#kl-ai .wave i u:nth-child(even){animation-delay:-.45s!important}@keyframes kl-w{to{height:30%}}
#kl-ai .head{display:flex;align-items:center}#kl-ai .head .stars{color:#7e22ce}#kl-ai .head .btn{display:grid;place-items:center;border-radius:6px;color:#344054}#kl-ai .head .btn:hover{background:#f2f4f7}#kl-ai .foot{color:#69696e}#kl-ai .code{display:none;text-align:center;font-weight:600}#kl-ai.code-on .code{display:block;animation:kl-in .3s ease-out}
html.kl-side #kl-ai{top:8px;right:8px;bottom:8px;width:${SIDE - 8}px;grid-template-rows:52px 1fr auto}html.kl-side #kl-ai .head{padding:0 12px 0 14px;border-bottom:1px solid #eaecf0}html.kl-side #kl-ai .head .btn{width:32px;height:32px}html.kl-side #kl-ai .head .stars{margin-right:auto}
html.kl-side #kl-ai .mid{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:12px 32px;min-height:0}html.kl-side #kl-ai .orb{width:210px;height:210px}html.kl-side #kl-ai .he{font-size:15px;line-height:21px;-webkit-line-clamp:3;min-height:21px;margin-top:6px}html.kl-side #kl-ai .me{font-size:24px;line-height:31px;margin-top:10px;min-height:62px}html.kl-side #kl-ai .me.long{font-size:20px;line-height:27px}
html.kl-side #kl-ai .did{margin-top:20px;width:100%;display:grid;gap:7px;min-height:74px;align-content:start;font-size:13px}html.kl-side #kl-ai .did span{justify-content:center}html.kl-side #kl-ai .code{width:150px;margin-top:12px;font-size:13px}html.kl-side #kl-ai.code-on .orb{width:120px;height:120px}
html.kl-side #kl-ai .low{padding:0 32px 14px}html.kl-side #kl-ai .box{height:56px;border-radius:24px;padding:0 9px 0 18px;font-size:16px}html.kl-side #kl-ai .wave{width:36px;height:36px}html.kl-side #kl-ai .foot{text-align:center;font-size:12px;margin-top:10px}
html.kl-below #kl-ai{left:8px;right:8px;bottom:8px;height:${BELOW - 8}px;grid-template-columns:270px 1fr;grid-template-rows:1fr auto;column-gap:8px}html.kl-below #kl-ai .head{position:absolute;right:16px;top:14px;gap:6px;z-index:1}html.kl-below #kl-ai .head .stars,html.kl-below #kl-ai .head .x{display:none}html.kl-below #kl-ai .head .btn{width:48px;height:48px}html.kl-below #kl-ai .head .btn svg{width:24px;height:24px}
html.kl-below #kl-ai .mid{display:contents}html.kl-below #kl-ai .orb{grid-row:1/3;width:270px;height:270px;align-self:center;margin-left:8px}html.kl-below #kl-ai .say{padding:34px 84px 0 0;min-width:0}html.kl-below #kl-ai .he{font-size:23px;line-height:30px;-webkit-line-clamp:2;min-height:30px}html.kl-below #kl-ai .me{font-size:38px;line-height:47px;margin-top:10px;min-height:94px}html.kl-below #kl-ai .me.long{font-size:32px;line-height:41px}html.kl-below #kl-ai .did{margin-top:16px;display:grid;gap:7px;font-size:18px;line-height:25px}html.kl-below #kl-ai .did span:nth-child(3){display:none}
html.kl-below #kl-ai .low{grid-column:2;padding:0 26px 16px 0}html.kl-below #kl-ai .box{height:68px;border-radius:34px;padding:0 9px 0 26px;font-size:20px}html.kl-below #kl-ai .wave{width:50px;height:50px}html.kl-below #kl-ai .foot{font-size:15px;margin-top:8px;padding-left:26px}html.kl-below #kl-ai .code{position:absolute;right:26px;top:70px;width:176px;font-size:17px;line-height:26px;background:#fff}html.kl-below #kl-ai.code-on .say{padding-right:226px}
#kl-tab{position:fixed;z-index:2147481000;right:0;top:50%;width:28px;height:36px;border:0;border-radius:8px 0 0 8px;background:#7c32f5;color:#fff;display:grid;place-items:center;cursor:pointer}html.kl-on #kl-tab{display:none}
@media (prefers-reduced-motion:reduce){#kl-ai .me.new,#kl-ai .wave i u{animation:none!important}}`;
const icon = (d: string, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const STARS = '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor"><path d="M10 3.500c.6 4.700 2.800 6.900 7.500 7.500-4.700.6-6.900 2.800-7.500 7.500-.6-4.700-2.800-6.900-7.500-7.500 4.700-.6 6.900-2.800 7.500-7.500zM18.500 2c.25 2 1.250 3 3.250 3.250-2 .25-3 1.250-3.250 3.250-.25-2-1.250-3-3.250-3.250 2-.25 3-1.250 3.250-3.250zM18.500 15.500c.25 2 1.250 3 3.250 3.250-2 .25-3 1.250-3.250 3.250-.25-2-1.250-3-3.250-3.250 2-.25 3-1.250 3.250-3.250z"/></svg>';
const TICK = icon('<path d="M20 6 9 17l-5-5"/>', 16);
const REST = 'So, what do you do?';

export interface PanelOptions { /** opens or closes beside the page; the menu folds with it */ onOpen?: (open: boolean) => void; open?: boolean }
export class Panel {
  el = document.createElement('div'); private tab = document.createElement('button'); private t: Talk; private orb: Orb; private did: string[] = []; private last: View | null = null; private code = false; private o: PanelOptions; private open = false;
  constructor(t: Talk, o: PanelOptions = {}) {
    this.t = t; this.o = o; const st = document.createElement('style'); st.id = 'kl-css'; st.textContent = CSS; document.head.append(st);
    this.el.id = 'kl-ai'; this.el.setAttribute('role', 'complementary'); this.el.setAttribute('aria-label', 'Ask AI');
    this.el.innerHTML = `<div class="head"><span class="stars">${STARS}</span><button class="btn over" type="button" aria-label="Start over" title="Start over">${icon('<path d="M3 12a9 9 0 1 0 3-6.700L3 8"/><path d="M3 3v5h5"/>')}</button><button class="btn x" type="button" aria-label="Close">${icon('<path d="M18 6 6 18M6 6l12 12"/>')}</button></div>
<div class="mid"><button class="orb" type="button" aria-label="Talk"><canvas></canvas></button><div class="say"><div class="he"></div><div class="me" aria-live="polite"></div><div class="did"></div></div><div class="code"><svg viewBox="0 0 25 25" shape-rendering="crispEdges" role="img" aria-label="Code to kleegr.com/show"><path stroke="#121214" d="${CODE}"/></svg>kleegr.com/show</div></div>
<div class="low"><form class="box"><input aria-label="Type it" placeholder="Talk to it, or type here" autocomplete="off" spellcheck="false"><button class="wave" type="button" aria-label="Talk"><i><u></u><u></u><u></u><u></u><u></u></i></button></form></div>`;
    this.tab.id = 'kl-tab'; this.tab.setAttribute('aria-label', 'Ask AI'); this.tab.innerHTML = STARS; document.documentElement.append(this.el, this.tab);
    const $ = (s: string) => this.el.querySelector<HTMLElement>(s)!, input = this.el.querySelector('input')!; this.orb = new Orb(this.el.querySelector('canvas')!);
    this.el.querySelector('form')!.onsubmit = (e) => { e.preventDefault(); const v = input.value.trim(); input.value = ''; if (v) void this.t.type(v); };
    $('.he').onclick = () => { const h = this.t.get().heard; if (h && this.t.get().state !== 'rest') { input.value = h; input.focus(); } };      // heard wrong: fix the words
    $('.over').onclick = () => { input.value = ''; this.t.next(); }; $('.x').onclick = () => { this.t.next(); this.show(false); }; this.tab.onclick = () => { this.show(true); void this.t.start(); };
    for (const s of ['.orb', '.wave']) this.presses($(s));
    $('.say').addEventListener('click', () => { if (this.t.get().state === 'rest') void this.t.start(); });
    document.body.addEventListener('pointerdown', (e) => { if (e.isTrusted) this.t.touched(); }, true); this.orb.level = () => t.line.level(); addEventListener('resize', () => this.size()); addEventListener('ask-ai', () => { this.show(true); void this.t.start(); });
    t.subscribe(() => this.draw()); this.show(o.open !== false); this.draw();
  }
  /** One press starts it, or stops its voice. Held down where it's loud: it listens until he lets go. */
  private presses(b: HTMLElement) {
    let held = 0, down = false;
    b.onpointerdown = (e) => { down = true; try { b.setPointerCapture(e.pointerId); } catch { /* a press made by hand */ } if (this.t.get().state === 'rest') return; held = window.setTimeout(() => { if (!down) return; held = -1; this.orb.big = true; this.t.hold(true); }, 260); if (this.t.get().loud) { clearTimeout(held); held = window.setTimeout(() => { held = -1; }, 260); this.orb.big = true; this.t.hold(true); } };
    b.onpointerup = b.onpointercancel = () => { if (!down) return; const long = held === -1; if (!long) clearTimeout(held); down = false; held = 0; this.orb.big = false; if (long) { this.t.hold(false); return; } if (this.t.get().loud) { this.t.open(); return; } if (this.t.get().state === 'talking') this.t.cut(); else void this.t.start(); };
    b.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); void this.t.start(); } };
  }
  show(open: boolean) { this.open = open; this.size(); this.o.onOpen?.(open); }
  size() { const tall = innerHeight > innerWidth * 1.3, c = document.documentElement.classList; c.toggle('kl-on', this.open || tall); c.toggle('kl-below', tall); c.toggle('kl-side', !tall); this.orb.size(); }
  private draw() {
    const v = this.t.get(), l = this.last, rest = v.state === 'rest', me = v.call ? (v.note ? `${v.call} is on the phone` : `On the phone with ${v.call}`) : rest ? (v.paused && this.t.memory.turns.length > 1 ? 'Press to go on.' : REST) : v.line, $ = (s: string) => this.el.querySelector<HTMLElement>(s)!; if (rest && !v.paused) this.did = [];
    if (v.doing && v.doing !== l?.doing && !rest) this.did = [v.doing, ...this.did.filter((x) => x !== v.doing)].slice(0, 3);
    const he = $('.he'), w = v.call ? v.note || "Talk, I'm quiet until you hang up" : v.note || (rest ? (v.paused && this.t.memory.turns.length > 1 ? 'Everything you two made still stands there' : 'Press here and talk') : v.loud && v.state === 'listening' ? 'Hold the button while you talk' : v.heard); if (he.textContent !== w) he.textContent = w;
    const m = $('.me'); if (m.textContent !== me) { m.textContent = me; m.classList.toggle('long', me.length > 78); m.classList.remove('new'); void m.offsetWidth; m.classList.add('new'); }
    const d = $('.did'), key = this.did.join('|'); if (d.dataset.key !== key) { d.dataset.key = key; d.replaceChildren(...this.did.map((x) => { const s = document.createElement('span'), b = document.createElement('b'); s.innerHTML = TICK; b.textContent = x; s.append(b); return s; })); }
    const code = !rest && /kleegr\.com\/show/i.test(me); this.el.classList.toggle('code-on', code); if (code !== this.code) { this.code = code; this.orb.size(); } this.el.dataset.ears = v.ears && !rest ? '1' : '0';
    if (v.heard !== l?.heard && v.state === 'hearing') this.orb.kick(); this.orb.state = v.state; this.last = v;
  }
}
