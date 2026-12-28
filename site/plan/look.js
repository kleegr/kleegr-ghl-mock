/* Our own look at the plan (lane DEMONSTRATION). One line each: write: ... | wait 9 | ready 30 (waits until a piece is ready) | bring [id] | plan | dump. Not for visitors. */
const $ = (x) => document.getElementById(x), wait = (ms) => new Promise((r) => setTimeout(r, ms)); let k, t0 = 0, rows = [], seen = 0;
const box = document.createElement('div'); $('b').append(box); const sh = box.attachShadow({ mode: 'closed' }); sh.innerHTML = '<style>iframe{width:1080px;height:1920px;border:0;transform:scale(.516);transform-origin:0 0}</style><iframe allow="microphone; autoplay"></iframe>'; const f = sh.querySelector('iframe');
const out = (w, x) => { rows.push(`${((performance.now() - t0) / 1000).toFixed(1).padStart(5)} ${w} ${x}`); $('log').textContent = rows.join('\n'); };
const middle = async () => { for (let i = 0; i < 300; i++) { const m = f.contentDocument?.querySelector('iframe')?.contentWindow; if (m?.klMind && m.kleegrStore && m.klPath) return m; await wait(100); } return null; };
const show = (all) => { for (const p of k.klPlan?.all ?? []) { out('PLAN', `[${p.id}] ${p.state} seen ${p.seen}/${p.beats.length} mends ${p.mends} | ${p.what} | why: ${p.why}`); if (all) { p.back.forEach((x, i) => out('    ', `back ${x.do} ${JSON.stringify(x.with)} -> ${p.tried?.back[i]?.did ?? '?'}`)); let n = 0; p.beats.forEach((x) => out('    ', `beat ${x.page ?? ''} ${x.do ?? ''} ${x.with ? JSON.stringify(x.with) : ''} at "${x.at ?? ''}" | ${x.point}${x.open ? ` open ${x.open}` : ''} -> ${p.tried?.live[n++]?.did ?? '?'}`)); (p.points ?? []).forEach((x) => out('    ', `point "${x.at}" ${x.why}`)); } } };
$('go').onclick = async () => {
  rows = []; seen = 0; $('st').textContent = 'loading'; t0 = performance.now(); f.src = `./index.html?test&${$('opt').value}`; k = await middle(); if (!k) { $('st').textContent = 'NOT there'; return; } await wait(1500); $('st').textContent = 'runs'; t0 = performance.now(); const l0 = performance.now() - k.performance.now();
  const iv = setInterval(() => { const l = k.klLog ?? []; for (; seen < l.length; seen++) { const x = l[seen], w = JSON.stringify(x); if (!/item\.create|minds tells/.test(w) && /minds|"do |tool broke|error|held|"AI"/.test(w)) out('LOG ', w.slice(0, x[1].startsWith('minds') ? 420 : 260)); } }, 300);
  for (const line of $('s').value.split('\n').map((x) => x.trim()).filter(Boolean)) {
    const m = /^(\w+):?\s*(.*)$/.exec(line), [, w, x] = m; if (w === 'wait') { await wait(Number(x) * 1000); continue; }
    if (w === 'write') { out('HE  ', x); await k.klMind.write(x); } else if (w === 'does') { out('HE  ', `(does) ${x}`); k.klMind.visit.talk.push({ who: 'he', text: `I have a ${x}`, at: Date.now() }); await k.klTool('business', { does: x }); }
    else if (w === 'ready') { const e = performance.now() + Number(x || 30) * 1000; while (performance.now() < e && !k.klPlan?.ready().length) await wait(150); out('    ', k.klPlan?.ready().length ? 'something is ready' : 'NOTHING ready'); }
    else if (w === 'house') { const e = performance.now() + Number(x || 40) * 1000; while (performance.now() < e && k.klPlan?.all.find((p) => p.house)?.state !== 'ready') await wait(200); out('    ', k.klPlan?.all.find((p) => p.house)?.state === 'ready' ? 'his business is ready' : 'his business is NOT ready'); }
    else if (w === 'go') { k.klGo?.(x); }
    else if (w === 'guide') out('GUID', JSON.stringify(k.klMinds.get().guide));
    else if (w === 'bring') { const r = await k.klTool('his_demo', x ? { which: x } : {}); out('UP  ', JSON.stringify(r).slice(0, 1400)); } else if (w === 'more') { const r = await k.klTool('his_demo', { more: true }); out('UP  ', JSON.stringify(r).slice(0, 1200)); }
    else if (w === 'try') { const a = performance.now(), p = await k.klPlan.try(JSON.parse(x)); out('TRY ', `${p.state} in ${Math.round(performance.now() - a)} ms ${JSON.stringify(p.tried ? { back: p.tried.back, live: p.tried.live, lines: Object.fromEntries(Object.entries(p.tried.patch.lines).map(([q, v]) => [q, [v.first.length, v.last.length, v.set.length, v.gone.length]])), whole: Object.keys(p.tried.patch.whole) } : null).slice(0, 1500)}`); }
    else if (w === 'plan') show(false); else if (w === 'dump') show(true); else if (w === 'brief') out('    ', k.klMinds.brief());
  }
  await wait(500); clearInterval(iv); $('st').textContent = 'done';
};
