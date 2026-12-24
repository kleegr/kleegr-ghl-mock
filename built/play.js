// arguments: SHA, W, H, DAY, TALL, AT. You play the visitor and the AI's brain; everything between is the real thing. No voice, no cost.
const base = `https://raw.githubusercontent.com/kleegr/kleegr-ghl-mock/${SHA}/built/`, [js, css] = await Promise.all(['app.js', 'app.css'].map((f) => fetch(base + f).then((r) => r.text())));
// A picture of the tab never shows what's inside a frame, so the page itself is made to believe it's that big.
const size = (t) => t.replace(/100vw/g, W + 'px').replace(/100d?vh/g, H + 'px').replace(/\b1vh\b/g, H / 100 + 'px');
const REALW = innerWidth, REALH = innerHeight, w = window, d = document, z = Math.min(innerHeight / H, innerWidth / W); for (const [k, v] of [['innerWidth', W], ['innerHeight', H]]) Object.defineProperty(w, k, { get: () => v, configurable: true });
d.head.innerHTML = '<title>demo look</title>'; d.body.innerHTML = '<div id="root"></div>'; d.body.removeAttribute('style');
if (DAY) { const R = w.Date, off = +new R(DAY) - R.now(); w.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; }
w.kleegrTall = TALL; w.kleegrStart = AT || '/special';
/* one photo of the whole tall page: it lies on its side so that it fills the window, the file gets turned upright afterwards */
w.photo = (on = true) => { d.documentElement.classList.toggle('photo', on); const k = innerScale; st.textContent = st.textContent.replace(/transform:[^;]*;transform-origin:0 0;overflow:hidden!important}$/, on ? `transform:translateX(${H * k}px) rotate(90deg) scale(${k});transform-origin:0 0;overflow:hidden!important}` : `transform:scale(${z});transform-origin:0 0;overflow:hidden!important}`); return [H * k, W * k]; };
const innerScale = Math.min(REALW / H, REALH / W);
const st = d.createElement('style'); st.textContent = size(css) + `html{width:${W}px!important;height:${H}px!important;transform:scale(${z});transform-origin:0 0;overflow:hidden!important}`; d.head.append(st); const nohand = d.createElement('style'); nohand.textContent = 'html.photo #kl-hand{display:none!important}'; d.head.append(nohand);
w.errs = []; w.addEventListener('error', (e) => w.errs.push(String(e.message))); w.klLog = []; w.P = { next: 'NOTHING' };
const made = (which) => { const l = { on: false, max: 600, async open(b, e) { w.P[which] = e; l.on = true; return ''; }, tell(t) { w.klLog.push(['tell', t]); }, know(t) { w.klLog.push(['know', t.slice(0, 200)]); }, rule(t) { w.klLog.push(['rule', t.slice(0, 300)]); }, hush() {}, mic() {}, level: () => 0, async close() { l.on = false; } }; return l; };
const line = made('ev'), phone = made('them');   // w.P.them: the one who picks up. them('Hello?') he says something, me('Hi Moshe') the visitor does
w.them = async (words) => { for (const x of words.split(/(?<= )/)) { w.P.them.spoken(x); await new Promise((r) => setTimeout(r, 60)); } await new Promise((r) => setTimeout(r, 1500)); }; w.me = async (words) => { for (const x of words.split(/(?<= )/)) { w.P.them.heard(x); await new Promise((r) => setTimeout(r, 60)); } await new Promise((r) => setTimeout(r, 1500)); };
w.klStand = { line, phone, think: async (now, o) => { if (o.kind && o.kind !== 'do') throw { code: 'off', text: '' }; w.P.now = now; const t = w.P.next; w.P.next = 'NOTHING'; o.onText?.(t); return t; }, log: (what, data) => w.klLog.push([what, data]) };
const s = d.createElement('script'); s.textContent = size(js); d.body.append(s);
const nap = w.nap = (ms) => new Promise((r) => setTimeout(r, ms)), told = (n) => w.klLog.slice(n).filter((x) => /^(do|tell|brain failed|twice|untold)$/.test(x[0])).map((x) => JSON.stringify(x).slice(0, 420));
/** he says something, and the brain answers with these lines; gives back what was done */
w.he = async (words, brain, ms = 2500) => { const n = w.klLog.length; w.P.next = brain || 'NOTHING'; for (const x of words.split(/(?<= )/)) { w.P.ev.heard(x); await nap(45); } await nap(300); if (brain) w.P.ev.hand('h' + n); await nap(ms); return told(n); };
/** the AI says something */
w.ai = async (words, ms = 600) => { for (const x of words.split(/(?<= )/)) { w.P.ev.spoken(x); await nap(35); } await nap(1000 + ms); };
/** press something by its words, its aria-label, its data-tour or its data-id; a pattern works too */
w.press = async (x, ms = 800) => { const hit = (b) => { const a = b.getAttribute('aria-label') || '', t = b.textContent.trim(); return x instanceof RegExp ? x.test(a) || x.test(t) : t === x || a === x; }, seen = (b) => { const r = b.getBoundingClientRect(); return r.width > 0 && r.height > 0; }; const l = [...(typeof x === 'string' ? d.querySelectorAll(`[data-tour="${x}"],[data-id="${x}"]`) : []), ...[...d.querySelectorAll('button,a,[role=button],[role=tab],[role=menuitem]')].filter(hit)].filter(seen); if (!l.length) return 'no ' + x; l[0].click(); await nap(ms); return 'pressed ' + (l[0].getAttribute('aria-label') || l[0].textContent.trim()).slice(0, 60); };
await nap(1800); return [w.errs, w.innerWidth, w.innerHeight];
