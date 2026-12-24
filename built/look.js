// Lane 7: puts the built demo into an empty page. window.LOOK = { sha, day: '2026-12-30T10:00', trade: 'staffing', at: '/special' }
window.lookGo = async ({ sha, day, trade, at = '/special' }) => {
  const B = `https://raw.githubusercontent.com/kleegr/kleegr-ghl-mock/${sha}/built/`, [js, css] = await Promise.all(['app.js', 'app.css'].map((f) => fetch(B + f).then((r) => r.text())));
  if (day) { const R = window.Date, off = +new R(day) - R.now(); window.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; }
  window.kleegrStart = at; document.head.innerHTML = '<title>look</title>'; document.body.innerHTML = '<div id="root"></div>'; document.body.removeAttribute('style');
  const put = (id, t) => { const s = document.createElement('style'); s.id = id; s.textContent = t; document.head.append(s); return s; }; put('st', css);
  const t = put('tall', ' body{width:1080px!important;height:1920px!important;transform:scale(.42);transform-origin:0 0;margin:0!important} #root{height:1920px!important}'); t.media = 'not all';
  const R1 = [innerWidth, innerHeight]; put('talls', '#kl-row{transform:scale(var(--lk,1));transform-origin:0 0}'); window.tall = (on) => { Object.defineProperty(window, 'innerWidth', { get: () => (on ? 1080 : R1[0]), configurable: true }); Object.defineProperty(window, 'innerHeight', { get: () => (on ? 1920 : R1[1]), configurable: true }); document.documentElement.style.setProperty('--lk', on ? '.42' : '1'); document.documentElement.style.setProperty('--kl-w', on ? '1080px' : '100vw'); t.media = on ? 'all' : 'not all'; window.dispatchEvent(new Event('resize')); return on; };
  const j = document.createElement('script'); j.textContent = js; document.body.append(j); await new Promise((r) => setTimeout(r, 900));
  window.fit = async (k, tl) => { if (tl !== undefined) window.tall(tl); window.kleegrTrade(k); await new Promise((r) => setTimeout(r, 1300)); return k; };
  window.hit = (w, n = 0) => { const l = [...document.querySelectorAll('button,a,[role=tab]')].filter((x) => x.offsetParent && (x.textContent.trim().startsWith(w) || x.getAttribute('aria-label') === w)); l[n]?.click(); return `${l.length} ${l[n]?.textContent || l[n]?.getAttribute('aria-label')}`; };
  window.type = (label, v) => { const p = document.querySelector(`[aria-label="${label}"]`); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(p, v); p.dispatchEvent(new Event('input', { bubbles: true })); };
  window.who = (n) => kleegrStore.getState().contacts.find((c) => c.firstName === n).id; window.says = (n, w, channel = 'whatsapp') => kleegrStore.getState().hear(who(n), w, { channel });
  if (trade) await fit(trade); return String(new Date());
};
