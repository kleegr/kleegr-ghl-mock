// In a look (after look-help.js + look()): the small helpers every play needs.  LOG = every step and line with its second
window.press_ = (e) => { for (const n of ['pointerdown', 'mousedown', 'pointerup', 'mouseup', 'click']) e.dispatchEvent(new (n.startsWith('p') ? PointerEvent : MouseEvent)(n, { bubbles: true, cancelable: true, composed: true, button: 0, detail: 0 })); };
window.lineIs = () => (document.querySelector('.q-line')?.innerText || '-').replace(/\n/g, ' | ').slice(0, 170);
window.pressed_ = (w) => { const b = [...document.querySelectorAll('.q-in button')].find((x) => x.innerText.trim() === w); if (b) press_(b); return b ? `[${w}]` : `NO ${w}`; };
window.LOG = []; window.out_ = (n = 1100) => { const t = JSON.stringify([LOG, errs.slice(0, 3)]).replace(/=/g, '-').replace(/\?/g, '¿').replace(/&/g, '+').slice(0, n); LOG.length = 0; return t; };
void (async () => { let was = ''; for (;;) { const s = [klVisitor.get().step, lineIs()].join(' ~ '); if (s !== was) { LOG.push([(performance.now() / 1000) | 0, s]); was = s; } await nap(80); } })();
setInterval(() => kleegrAlone.here(), 15000);
