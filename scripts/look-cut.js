// Page after page in a look at a build (look-help.js first): what's cut off, what lies over something else, what sticks out. `cuts_(paths)` runs beside; `CUT` = what it found so far, `CUT.done` when it's through.
window.CUT = { done: false, n: 0, l: {} };
window.cut_ = () => {
  const root = document.querySelector('[data-shell]'), Z = root.getBoundingClientRect(), out = new Set(), vis = (e) => { const s = getComputedStyle(e); return s.visibility !== 'hidden' && +s.opacity > .05 && s.display !== 'none'; }, w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), texts = [];
  for (let n; (n = w.nextNode());) { const t = n.nodeValue.trim(); if (t.length < 2 || !n.parentElement || !vis(n.parentElement) || n.parentElement.closest('svg,[aria-hidden=true],.sr-only')) continue; const r = document.createRange(); r.selectNodeContents(n); const b = r.getBoundingClientRect(); if (b.width < 2 || b.height < 2 || b.bottom < Z.top || b.top > Z.bottom || b.left > Z.right) continue; texts.push({ t, b, e: n.parentElement }); }
  for (const { t, b, e } of texts) {
    let dots = false, scrolls = false, cut = ''; for (let p = e; p && p !== root.parentElement; p = p.parentElement) { const s = getComputedStyle(p); if (s.textOverflow === 'ellipsis' || s.webkitLineClamp !== 'none') dots = true; if (/auto|scroll/.test(s.overflowX)) scrolls = true; if (/hidden|clip/.test(s.overflowX + s.overflowY) && !scrolls && !dots) { const q = p.getBoundingClientRect(); if (b.right > q.right + 3 && b.left < q.right) cut = 'right'; else if (b.bottom > q.bottom + 5 && b.top < q.bottom - 2 && p.scrollHeight - p.clientHeight < 40) cut = 'below'; } }
    if (!cut && !scrolls && b.right > Z.right + 3) cut = 'out of Kleegr'; if (cut) out.add(`cut ${cut}: ${t.slice(0, 32)}`);
    if (dots) { const p = e.closest('button,[role=tab],h1,h2,h3,th,label'); if (p && e.scrollWidth > e.clientWidth + 2 && !e.closest('[data-id],tr td')) out.add(`dots: ${t.slice(0, 40)}`); }
  }
  // two texts on top of each other
  for (let i = 0; i < texts.length; i++) for (let j = i + 1; j < Math.min(texts.length, i + 60); j++) { const a = texts[i], c = texts[j], x = Math.min(a.b.right, c.b.right) - Math.max(a.b.left, c.b.left), y = Math.min(a.b.bottom, c.b.bottom) - Math.max(a.b.top, c.b.top); if (x > 4 && y > 5 && !a.e.contains(c.e) && !c.e.contains(a.e)) { const m = document.elementFromPoint(Math.max(a.b.left, c.b.left) + x / 2, Math.max(a.b.top, c.b.top) + y / 2); if (m && (m === a.e || m === c.e || a.e.contains(m) || c.e.contains(m)) && !a.e.closest('[class*=sticky]') && !c.e.closest('[class*=sticky]')) out.add(`over: ${a.t.slice(0, 18)} / ${c.t.slice(0, 18)}`); } }
  return [...out].slice(0, 12);
};
window.cuts_ = async (paths) => { CUT.done = false; for (const p of paths) { kleegrAlone.here(); kleegrGo(p); await nap(900); const l = cut_(); CUT.n++; if (l.length) CUT.l[p] = l; } CUT.done = true; };
