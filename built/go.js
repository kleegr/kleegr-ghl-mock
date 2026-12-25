// boots the demo as at the show (Dec 30, 10:20 AM) on the tall screen, ready for a finger. Called with SHA
const w = window; w.SHA = SHA;
{ const R = Date, off = +new R('2026-12-30T10:20:00-05:00') - R.now(); w.Date = class extends R { constructor(...a) { if (a.length) super(...a); else super(R.now() + off); } static now() { return R.now() + off; } }; }
const F = Object.getPrototypeOf(async function () {}).constructor, play1 = await fetch(`https://raw.githubusercontent.com/kleegr/kleegr-ghl-mock/${SHA}/built/play.js`).then((r) => r.text());
await new F('SHA', 'W', 'H', play1)(SHA, 1080, 1920); await w.nap(2500); w.klStand.phone.open = async () => 'off'; w.demoAsked = 0; w.klTouch.on(() => { w.demoAsked++; }); await w.nap(600);
const l = () => [...document.querySelectorAll('.cv-pick')];
w.pickIt = (x) => { const b = l().find((y) => y.innerText.trim() === x); if (!b) return `NO ${x} in ${l().map((y) => y.innerText).join('|')} `; b.click(); return `${x} · `; };
w.till = async (f, ms = 15000) => { const t = performance.now(); while (performance.now() - t < ms && !f()) await w.nap(60); return Math.round(performance.now() - t); };
w.st = () => JSON.stringify({ p: l().map((x) => x.innerText), s: w.klCanvas.standing().map((x) => `${x.piece} ${x.where}`), at: [w.klVisit.at().place, w.klVisit.at().n, w.klVisit.at().his] }) + w.errs;
w.pickNow = async (x, ms = 30000) => { await w.till(() => l().some((y) => y.innerText.trim() === x), ms); return w.pickIt(x); };
w.ready = async (ms = 40000) => { const t = await w.till(() => l().length > 0 && !w.klVisit.busy, ms); await w.nap(500); return t + w.st(); };
return w.errs;
