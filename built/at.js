// SHA, W, H: the real page at W x H (a phone 412x816, the tall screen 1080x1920), painted as big as this window lets it. No voice, no cost.
const w = window, d = document; w.SHA = SHA;
{ const R = Date, off = +new R('2026-12-30T10:20:00-05:00') - R.now(); w.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; }
const F = Object.getPrototypeOf(async function () {}).constructor, play1 = await fetch(`https://raw.githubusercontent.com/kleegr/kleegr-ghl-mock/${SHA}/built/play.js`).then((r) => r.text());
await new F('SHA', 'W', 'H', play1)(SHA, W, H); await w.nap(1200); w.klStand.phone.open = async () => 'off'; w.demoAsked = 0;
const l = () => [...document.querySelectorAll('.cv-pick')];
w.pickIt = (x) => { const b = l().find((y) => y.innerText.trim() === x); if (!b) return `NO ${x} in ${l().map((y) => y.innerText).join('|')} `; b.click(); return `${x} · `; };
w.till = async (f, ms = 15000) => { const t = performance.now(); while (performance.now() - t < ms && !f()) await w.nap(60); return Math.round(performance.now() - t); };
w.st = () => JSON.stringify({ p: l().map((x) => x.innerText), s: w.klCanvas.standing().map((x) => `${x.piece} ${x.where}`), at: [w.klVisit.at().place, w.klVisit.at().n, w.klVisit.at().his] }) + w.errs;
w.pickNow = async (x, ms = 30000) => { await w.till(() => l().some((y) => y.innerText.trim() === x), ms); return w.pickIt(x); };
w.ready = async (ms = 38000) => { const t = await w.till(() => l().length > 0 && !w.klVisit.busy, ms); await w.nap(500); return t + w.st(); };
setInterval(() => w.kleegrAlone?.here(), 5000);
/** What stands on what: every headline, question, button, ball and piece as a box in 1080 points, and who lies on whom */
w.view = (q, y = 0) => { d.documentElement.style.transform = `scale(${q}) translateY(${-y * (parseFloat(d.documentElement.style.getPropertyValue('--fr-k')) || 1)}px)`; return 1; };
w.over = () => { const k = W / 1080 * (Math.min(innerHeight / H, 1) ? 1 : 1), z = d.documentElement.getBoundingClientRect().width / W, V = (n) => parseFloat(d.documentElement.style.getPropertyValue('--fr-' + n)) || 0, box = (e) => { const r = e.getBoundingClientRect(); if (d.body.contains(e)) { const q = V('z'), x = V('free'), y = V('page-y'); return [r.left * q + x, r.top * q + y, r.right * q + x, r.bottom * q + y].map(Math.round); } const g = z * V('k'); return [r.left / g - V('x'), r.top / g, r.right / g - V('x'), r.bottom / g].map(Math.round); }, seen = (e) => { const r = e.getBoundingClientRect(), c = getComputedStyle(e); return r.width > 2 && r.height > 2 && c.visibility !== 'hidden' && +c.opacity > 0.05; };
  const L = []; for (const [n, q] of [['piece', '.cv-win:not(.cv-ghost)'], ['invite', '.cv-invite'], ['asks', '.fr-asks'], ['play', '.fr-play'], ['note', '.fr-note'], ['soft', '.fr-soft'], ['pick', '.cv-pick'], ['dots', '.fr-dots'], ['act', '.fr-act'], ['h1', '.cv-ask h1'], ['tap', '.cv-tap'], ['card', '.ak-card'], ['keys', '.ak-keys'], ['edge', '.cv-edge'], ['top', '.fr-top img,.fr-top svg']]) d.querySelectorAll(q).forEach((e) => { if (seen(e)) L.push([n, box(e), (e.innerText || '').replace(/\s+/g, ' ').slice(0, 40)]); });
  const B = d.querySelector('#kl-ai .orb'); if (B && seen(B)) { const [a, b, c, e] = box(B), m = (c - a) * 0.15; L.push(['ball', [a + m, b + m, c - m, e - m].map(Math.round), '']); }
  const bad = []; L.forEach((p, i) => L.slice(i + 1).forEach((q) => { const x = Math.min(p[1][2], q[1][2]) - Math.max(p[1][0], q[1][0]), y = Math.min(p[1][3], q[1][3]) - Math.max(p[1][1], q[1][1]); if (x > 3 && y > 3 && !/edge/.test(p[0] + q[0])) bad.push(`${p[0]} "${p[2]}" / ${q[0]} "${q[2]}" ${x}x${y}`); })); return { boxes: L.map((x) => x.join(' ')), bad }; };
return w.errs.join() + ' there';
