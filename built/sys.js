// after at.js: his Kleegr at this size, for a trade
const w=window; w.sys = async (trade) => { kleegrAlone.here(); if (trade) kleegrTrade(trade); else klSystem.comes(); await nap(1800); return document.documentElement.className; };
w.pg = async (p, ms=1200) => { klSystem.open(p); await nap(ms); const m=document.querySelector('[data-shell] main'); return [p, m.scrollWidth+'/'+m.clientWidth, m.scrollHeight+'/'+m.clientHeight, document.querySelector('.sy-top b')?.innerText].join(' '); };
w.pc = async (n, a={}, ms=1400) => { let r; klCanvas.show(n,a).then(x=>r=x.ok,e=>r=String(e)); await nap(ms); return n+' '+r+' '+klCanvas.standing().filter(x=>x.where==='big').map(x=>x.piece); };
return 'ok';
