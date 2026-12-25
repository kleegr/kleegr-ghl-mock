window.errs=[]; addEventListener('error',e=>errs.push(String(e.message).slice(0,200)));
window.nap=ms=>new Promise(r=>setTimeout(r,ms)); window.till=async(f,ms=20000)=>{const t=Date.now();while(Date.now()-t<ms){if(f())return true;await nap(100)}return false};
window.say_=t=>t.trim().replace(/\u2019/g,"'"); window.btns=()=>[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&b.textContent.trim()).map(b=>say_(b.textContent));
window.pickNow=(t)=>{const b=[...document.querySelectorAll('button')].filter(b=>b.offsetParent&&say_(b.textContent)===t).pop(); b&&b.click(); return !!b};
window.ready=()=>till(()=>!klVisit.busy,25000); window.st=()=>JSON.stringify([klVisit.at().trouble,klVisit.at().place,klVisit.at().n,klVisit.at().picks,errs.length]);
kleegrAlone.end(); klTouch.on(()=>{}); klTouch.empty();
// a whole story by its first pick each time; stops at the end, or before the piece number `to`
window.story=async(want,key,to=99)=>{klTouch.empty(); await klTouch.press(want); void klTouch.begin(key); await nap(700); for(let i=0;i<20;i++){await ready(); await nap(150); const a=klVisit.at(); if(a.place==='end'&&!a.offer||(a.place==='story'&&a.n>=to))break; const p=a.picks.find(x=>x!=='Free demo'); if(!p)break; if(!pickNow(p))await klVisit.pick(p); await nap(500);} await ready(); await nap(900); return st()};
