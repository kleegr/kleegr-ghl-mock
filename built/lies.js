// Does anything lie on anything? Every piece once, alone, on the empty canvas, at the size this page has: the invitation, the answers, her question, the ball, the dots, the piece. await lies(from, to) in parts of about 20
(() => {
  const w = window, d = document, fr = d.createElement('iframe'); fr.style.cssText = 'position:fixed;width:1px;height:1px;left:-9px;top:-9px;border:0'; d.documentElement.append(fr);
  const G = fr.contentWindow.Element.prototype.getBoundingClientRect, r = (e) => G.call(e), z = () => r(d.documentElement).width / 1080, at = (q) => [...d.querySelectorAll(q)].filter((e) => { const x = r(e); return x.width > 2 && x.height > 2 && getComputedStyle(e).opacity !== '0'; });
  const hit = (a, b) => { const x = Math.min(a.right, b.right) - Math.max(a.left, b.left), y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top); return x > 3 && y > 3 ? Math.round(y / z()) : 0; };
  const words = (e) => { const m = d.createRange(); m.selectNodeContents(e); return m.getBoundingClientRect ? fr.contentWindow.Range.prototype.getBoundingClientRect.call(m) : r(e); };
  const H = () => (w.klSize ? w.klSize[1] * (r(d.documentElement).width / w.klSize[0]) : w.innerHeight);
  const pairs = (name, l) => { const out = []; for (let i = 0; i < l.length; i++) for (let j = i + 1; j < l.length; j++) for (const a of l[i][1]) for (const b of l[j][1]) { const n = hit(a, b); if (n) out.push(`${l[i][0]} on ${l[j][0]} ${n}`); } for (const [k, x] of l) for (const a of x) if (a.bottom > H() + 2) out.push(`${k} below the edge ${Math.round((a.bottom - H()) / z())}`); return [...new Set(out)]; };
  const see = () => { const win = at('.cv-win').sort((a, b) => r(b).height - r(a).height)[0]; return [['piece', win ? [r(win)] : []], ['it\'s real', at('.cv-invite b, .cv-invite .pen-hand').map(words)], ['answers', at('.fr-picks .cv-pick').map(r)], ['question', at('.fr-asks').map(words)], ['ball', at('#kl-ai .orb').map((e) => { const x = r(e), n = x.width * 0.15; return { left: x.left + n, right: x.right - n, top: x.top + n, bottom: x.bottom - n, width: x.width, height: x.height }; })], ['dots', at('.fr-dots').map(r)]]; };
  w.lies = async (from = 0, to = 20, only) => {
    const C = w.klCanvas, all = only ?? (C.all ? C.all() : w.PIECES ?? []), bad = []; w.kleegrAlone.end?.(); C.on();
    for (const n of all.slice(from, to)) { try { C.clear(); await w.nap(60); await Promise.race([C.show(n, {}), w.nap(4000)]); await w.nap(420); const a = pairs(n, see()); C.ask('', ['Show me more', 'Something else', 'Free demo'], 'Do they ask you more by phone, or on WhatsApp?'); await w.nap(1500); while (d.querySelector('.cv-invite')) await w.nap(100); await w.nap(150); const b = pairs(n, see()); if (a.length || b.length) bad.push(`${n}: ${[...a, ...b.map((x) => `then ${x}`)].join(', ')}`); } catch (e) { bad.push(`${n}: ${String(e.message || e).slice(0, 80)}`); } }
    C.clear(); return `${from} to ${Math.min(to, all.length)} of ${all.length}\n${bad.join('\n')}`;
  };
})();
