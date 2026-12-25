// Presses everything on our own pages, once each, and writes down what happens. Only for the demo (made-up data), never for the real Kleegr.
const w=window;
if(!w.WT_){ const k=new Worker(URL.createObjectURL(new Blob(['const m={};onmessage=e=>{const [id,n,c]=e.data; if(c){clearTimeout(m[id]);delete m[id];return} m[id]=setTimeout(()=>{delete m[id];postMessage(id)},n)}'],{type:'text/javascript'}))), M=new Map(); let i=9e6; k.onmessage=e=>{const f=M.get(e.data); M.delete(e.data); f?.()}; const ct=w.clearTimeout.bind(w); w.WT_=(f,n=0,...a)=>{ if(typeof f!=='function') return 0; const id=++i; M.set(id,()=>f(...a)); k.postMessage([id,n]); return id}; w.setTimeout=w.WT_; w.clearTimeout=(id)=>{ if(M.has(id)){M.delete(id);k.postMessage([id,0,1])} else ct(id)}; }
const nap=(n)=>new Promise(r=>w.WT_(r,n)); w.nap=nap;
if(!w.kleegrStore||!w.kleegrGo) throw new Error('only in the demo');
w.open=()=>null; w.alert=()=>{}; w.confirm=()=>true; w.prompt=()=>null; w.print=()=>{};
HTMLAnchorElement.prototype.click=((ac)=>function(){ if(this.download||/^(http|tel|mailto|sms)/.test(this.getAttribute('href')||'')&&!this.href.includes(location.host)) {w.FILES=(w.FILES||0)+1;return} return ac.call(this)})(HTMLAnchorElement.prototype.click);
document.addEventListener('click',(e)=>{const a=e.target.closest?.('a[href]'); if(a&&/^(http|tel:|mailto:|sms:)/.test(a.getAttribute('href'))){e.preventDefault();w.OUT=(w.OUT||0)+1}},true);
document.addEventListener('submit',(e)=>e.preventDefault(),true);
try{navigator.mediaDevices.getUserMedia=()=>Promise.reject(new Error('no'))}catch{}
const Fpick=HTMLInputElement.prototype.click; HTMLInputElement.prototype.click=function(){ if(this.type==='file'){w.FILES=(w.FILES||0)+1;return} return Fpick.call(this)};
const SNAP=w.kleegrStore.getState();
const vis=(e)=>{const r=e.getClientRects()[0]; if(!r||r.width<3||r.height<3) return false; const c=getComputedStyle(e); return c.visibility!=='hidden'&&c.display!=='none'};
const lab=(e)=>{const t=(e.getAttribute('aria-label')||e.innerText||e.title||e.placeholder||'').replace(/\s+/g,' ').trim(); return t.slice(0,70)||(e.closest('label')?.innerText||'').slice(0,50)||'?'};
const SEL='button,[role=button],[role=tab],[role=menuitem],[role=option],[role=switch],[role=checkbox],a[href],summary,input,textarea,select';
const shape=(l)=>l.replace(/\d+/g,'#').replace(/ (for|of|with|to) .*/,'').replace(/["“”].*/,'');
const all=(root)=>[...root.querySelectorAll(SEL)].filter(vis);
const main=()=>document.querySelector('main')||document.querySelector('#root')||document.body;
const hash=(s)=>{let h=0;for(let i=0;i<s.length;i+=1)h=(h*31+s.charCodeAt(i))|0;return h};
const look=()=>{const b=document.body; let v='', h=''; for(const c of b.children) if(!/^(SCRIPT|STYLE)$/.test(c.tagName)) h+=c.outerHTML; b.querySelectorAll('input,textarea,select').forEach(x=>v+=x.type==='checkbox'||x.type==='radio'?+x.checked:x.value+','); return hash(h)+':'+hash(v)};
const type=(e,t)=>{const p=e.tagName==='TEXTAREA'?HTMLTextAreaElement:e.tagName==='SELECT'?HTMLSelectElement:HTMLInputElement; Object.getOwnPropertyDescriptor(p.prototype,'value').set.call(e,t); e.dispatchEvent(new Event(e.tagName==='SELECT'?'change':'input',{bubbles:true}));};
const pointer=(e)=>{for(const k of ['pointerdown','mousedown','pointerup','mouseup']) e.dispatchEvent(new (k[0]==='p'?PointerEvent:MouseEvent)(k,{bubbles:true,cancelable:true,button:0,pointerType:'mouse',isPrimary:true})); e.click()};
const T0=w.CRW??=60;
const home=async(p,first)=>{ w.kleegrStore.setState(SNAP,true); w.kleegrGo('/guides'); await nap(40); w.kleegrGo(p); await nap(first?900:T0*2); };
const press=async(e)=>{ const st=w.kleegrStore.getState(), a=look(), at=location.href+(w.history.state?.key||''), had=new Set(all(document.body)), f=w.FILES||0, o=w.OUT||0; const kind=e.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|color|range|file)$/.test(e.type)||e.tagName==='TEXTAREA'?'F':e.tagName==='SELECT'?'D':'B';
  try{ if(kind==='F'){ if(e.readOnly){e.focus();pointer(e)} else {const t=/number/.test(e.type)?'7':/date$/.test(e.type)?'2027-01-05':/time/.test(e.type)?'11:30':/month/.test(e.type)?'2027-02':'Abc'; type(e,t); await nap(T0); const ok=document.contains(e)?e.value!==''&&(e.value===t||look()!==a):true; return {k:'F',ok}} }
    else if(kind==='D'){const n=[...e.options].find(x=>!x.selected&&!x.disabled); if(!n) return {k:'D',ok:e.options.length>0,one:1}; type(e,n.value); await nap(T0); return {k:'D',ok:!document.contains(e)||e.value===n.value}}
    else if(e.type==='file') return {k:'B',ok:true};
    else pointer(e);
  }catch(x){return {k:kind,ok:false,err:String(x).slice(0,80)}}
  await nap(T0); let b=look(); if(b===a){await nap(260); b=look()}
  const s=w.kleegrStore.getState()!==st, fresh=all(document.body).filter(x=>!had.has(x));
  return {k:'B',ok:b!==a||s||(w.FILES||0)>f||(w.OUT||0)>o, s, n:fresh, same:b===a&&!s};
};
const todo=(l)=>{const seen=new Map(),out=[]; for(const e of l){const t=lab(e), row=e.closest('tr,li,[role=row],article'), k=(e.tagName+'|'+shape(t)+(row?'|r':'')), c=seen.get(k)||0; seen.set(k,c+1); if(c<(row?1:2)) out.push([e,t,l.indexOf(e)]);} return out};
w.CR={i:0,out:w.CR?.out||{},done:w.CR?.done||0,on:true,log:[]};
w.crawl=async(paths,{deep=true,cap=70,cap2=16}={})=>{ for(const p of paths){ if(!CR.on) break; if(CR.out[p]) continue; const r={n:0,dead:[],d2:0,dead2:[],labs:new Set(),opens:0,err:[]}; 
  try{ await home(p,true); let L=todo(all(main())).slice(0,cap); all(main()).forEach(e=>r.labs.add(lab(e))); const names=L.map(x=>[x[1],x[2]]), done2=new Set();
    for(let j=0;j<names.length;j++){ if(!CR.on) break; const [t,ix]=names[j]; let l=all(main()), e=l[ix]; if(!e||lab(e)!==t) e=l.find(x=>lab(x)===t); if(!e){await home(p); l=all(main()); e=l[ix]&&lab(l[ix])===t?l[ix]:l.find(x=>lab(x)===t); if(!e) continue}
      if(e.disabled||e.getAttribute('aria-disabled')==='true'){r.n++; r.off=(r.off||0)+1; continue}
      const on=e.getAttribute('aria-selected')==='true'||e.getAttribute('aria-current')||e.getAttribute('aria-pressed')==='true';
      const q=await press(e); r.n++; if(!q.ok&&!on) r.dead.push(t+(q.err?' !'+q.err:'')); (q.n||[]).forEach(x=>r.labs.add(lab(x)));
      if(q.n?.length) r.opens++;
      if(deep&&q.n?.length&&q.n.length<120&&document.contains(e)){ const N=todo(q.n).map(x=>[x[1],shape(x[1])+'|'+x[0].tagName+x[0].className]).filter(([a,k])=>!done2.has(k)&&(done2.add(k),1)).map(x=>x[0]).slice(0,cap2); let fresh=true; for(const t2 of N){ if(!CR.on) break; const again=async()=>{await home(p); const m=all(main()), e1=m[ix]&&lab(m[ix])===t?m[ix]:m.find(x=>lab(x)===t); if(!e1) return null; const h=new Set(all(document.body)); pointer(e1); await nap(T0*1.6); return all(document.body).filter(x=>!h.has(x))}; const nn=fresh?q.n.filter(x=>document.contains(x)):await again(); fresh=false; const e2=nn?.find(x=>lab(x)===t2&&vis(x)); if(!e2) continue; if(e2.disabled) {r.d2++;continue} const on2=e2.getAttribute('aria-selected')==='true'||e2.getAttribute('aria-current')||e2.getAttribute('aria-checked')==='true'&&/radio|option/.test(e2.getAttribute('role')||''); const q2=await press(e2); r.d2++; (q2.n||[]).forEach(x=>r.labs.add(lab(x))); if(!q2.ok&&!on2) r.dead2.push(t+' > '+t2+(q2.err?' !'+q2.err:'')); if(!q2.s&&q2.k!=='B'&&document.contains(nn[0])) fresh=true; if(fresh) q.n=nn; } }
      if(q.k==='B'||deep) await home(p);
      CR.at=p+' '+j+'/'+names.length;
    } }catch(x){r.err.push(String(x).slice(0,120))}
  r.labs=[...r.labs]; CR.out[p]=r; CR.done++; } CR.end=true; };
return 'ready';
