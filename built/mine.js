window.nap=ms=>new Promise(r=>setTimeout(r,ms)); window.line_=()=>[...document.querySelectorAll('.q-line p')].map(e=>e.textContent).join(' / ');
window.rec=()=>{window.LL=[];const t0=performance.now();let w='';clearInterval(window.rt);window.rt=setInterval(()=>{const l=line_(),b=[...document.querySelectorAll('.q-answers button')].map(e=>e.textContent).join('|');const v=klVisitor.get();const k=v.step+(v.held?' HELD':'')+' | '+l+' | '+b;if(k!==w){w=k;LL.push(((performance.now()-t0)/1000).toFixed(1)+' '+k)}},100)};
window.till=async(re,ms=40000)=>{const t=performance.now();while(performance.now()-t<ms){if(re.test(line_()))return 'yes '+((performance.now()-t)/1000).toFixed(1);await nap(60);}return 'no'};
window.fresh_=async()=>{klVisit1.ends();klVisitor.fresh();klVisitor.step('asks');await nap(400)};
window.scene_=()=>document.querySelector('[data-shell]')?'':'' ;
window.go_=async(w)=>{klVisit1.ends();klVisitor.fresh();klVisitor.step('asks');await nap(300);rec();await say_(w)};
window.O_=async(d,s,m)=>{klVisit1.ends();klVisitor.fresh();klVisitor.step('asks');await nap(500);const l=klVisit1.plays_(d,s,m);klVisitor.step('builds');await nap(300);window.PL=l;return l};
window.s_=async(i)=>klVisit1.shot(i);
window.start_=async(sha,w,h)=>{};
