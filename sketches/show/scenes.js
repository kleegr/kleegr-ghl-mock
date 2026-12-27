(function(){
var me=document.currentScript&&document.currentScript.src||'',BASE=me.replace(/[^\/]*$/,'');
var GLASS='https://cdn.jsdelivr.net/gh/kleegr/kleegr-ghl-mock@99b03ca8733a68de46c2fa725eb290dea197cffe/character/glass.webp';
var CSS=`
.ks{position:relative;width:100%;font-family:Inter,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-user-select:none;user-select:none}
.ks-tabs{display:flex;gap:6px;margin:0 0 8px}
.ks-tabs button{flex:1;min-width:0;height:44px;padding:0 6px;font-size:13px;line-height:1.15;border-radius:10px;cursor:pointer;color:var(--text-primary);background:transparent;border:.5px solid var(--border-strong,#bbb)}
.ks-tabs button[aria-pressed=true]{background:var(--bg-accent,#e6f0fd);color:var(--text-accent,#0c447c);border-color:transparent}
.ks-wrap{position:relative;width:100%;overflow:hidden;border-radius:14px;background:#17161d}
.ks-f{position:absolute;left:0;top:0;width:380px;height:668px;transform-origin:0 0;overflow:hidden;background:#fff;color:#14131a;text-align:left}
.ks-f *{box-sizing:border-box}
.ks-f img{display:block;-webkit-user-drag:none;pointer-events:none}
.k-top{position:absolute;left:0;top:0;width:380px;height:298px;overflow:hidden}
.k-st{position:absolute;left:0;top:298px;width:380px;height:370px;overflow:hidden;background-size:cover;background-position:50% 40%}
.k-pan{position:absolute;left:73px;top:80px;width:301px;height:212px;background:#fff;border-radius:10px;border:1px solid #e4e7ee;opacity:0;transform:translateY(14px);transition:opacity .35s,transform .45s cubic-bezier(.2,.9,.3,1.1);overflow:hidden}
.k-pan.on{opacity:1;transform:none}
.k-h{font-size:14px;font-weight:700;padding:9px 12px 7px;display:flex;justify-content:space-between;align-items:baseline}
.k-h b{font-size:18px;color:#12805c;font-variant-numeric:tabular-nums}
.k-r{position:absolute;left:8px;width:139px;height:29px;border-radius:7px;font-size:11.5px;line-height:1.15;padding:3px 7px;background:#e4effd;color:#0c3f78;border-left:3px solid #2f86e8;border-radius:0 7px 7px 0;opacity:0;transform:translateY(120px) scale(1.5);transition:transform .55s cubic-bezier(.2,.9,.25,1.12),opacity .18s;white-space:nowrap;overflow:hidden}
.k-r.on{opacity:1;transform:none}.k-r b{font-weight:700}
.k-m{position:absolute;transform-origin:50% 100%;transition:left .7s cubic-bezier(.2,.85,.25,1.08),top .7s cubic-bezier(.2,.85,.25,1.08),transform .7s cubic-bezier(.2,.85,.25,1.08),opacity .25s,filter .5s}
.k-m i{display:block;transform-origin:50% 100%;animation:kSw var(--d,4s) ease-in-out infinite;animation-delay:var(--w,0s)}
.k-m img{width:100%}
@keyframes kSw{0%,100%{transform:rotate(-.9deg) translateX(-1.5px)}50%{transform:rotate(1deg) translateX(1.5px)}}
.k-m.talk i{animation:kTk var(--d,1s) ease-in-out infinite}
@keyframes kTk{0%,100%{transform:rotate(-1.2deg)}30%{transform:rotate(.8deg) scaleY(1.008)}60%{transform:rotate(1.6deg)}80%{transform:rotate(-.3deg) scaleY(1.006)}}
.k-ro{position:absolute;transform-origin:50% 100%;transition:left .7s,top .7s,width .7s}
.k-ro i{display:block;transform-origin:48% 100%;animation:kRo 2.6s ease-in-out infinite}
.k-ro img{width:100%}
@keyframes kRo{0%,100%{transform:rotate(-1.4deg)}50%{transform:rotate(1.8deg) translateY(-3px)}}
.k-ro.hop{animation:kHop .5s ease-out}
@keyframes kHop{0%,100%{transform:none}40%{transform:translateY(-16px) rotate(2deg)}}
.k-b{position:absolute;max-width:210px;background:#fff;color:#14131a;border-radius:16px;padding:9px 13px;font-size:16px;line-height:1.22;font-weight:600;opacity:0;transform:scale(.7);transition:opacity .16s,transform .32s cubic-bezier(.2,.9,.3,1.35);z-index:60}
.k-b.on{opacity:1;transform:none}
.k-b.r{background:#c9682f;background:#a9501d;color:#fff}
.k-b.g{background:#0d7a4f;color:#fff}
.k-b.p{background:#2563b8;color:#fff}
.k-c{position:absolute;height:24px;border-radius:12px;background:#0d7a4f;color:#fff;font-size:12px;font-weight:600;padding:0 9px 0 7px;display:flex;align-items:center;gap:5px;white-space:nowrap;opacity:0;transform:translateX(-50%) scale(.5);transition:opacity .15s,transform .3s cubic-bezier(.2,.9,.3,1.4)}
.k-c.on{opacity:1;transform:translateX(-50%)}
.k-w{display:inline-flex;gap:2px;align-items:center;height:12px}
.k-w s{width:2.5px;height:4px;background:currentColor;border-radius:2px;animation:kW .55s ease-in-out infinite alternate}
.k-w s:nth-child(2){animation-delay:-.2s}.k-w s:nth-child(3){animation-delay:-.4s}.k-w s:nth-child(4){animation-delay:-.1s}
@keyframes kW{to{height:12px}}
.k-p{position:absolute;width:70px;height:134px;border-radius:13px;background:#0b0b0f;padding:4px;transform:translateY(170px) rotate(var(--r,0deg));transition:transform .45s cubic-bezier(.2,.9,.3,1.15);z-index:40}
.k-p.on{transform:translateY(0) rotate(var(--r,0deg))}
.k-p>div{height:100%;border-radius:10px;background:#1c2b3c;color:#fff;font-size:11px;font-weight:600;line-height:1.2;text-align:center;padding:15px 3px 0;transition:background .3s}
.k-p.ring{animation:kRg .09s linear infinite}
@keyframes kRg{0%{margin-left:-2px}100%{margin-left:2px}}
.k-p.ok>div{background:#0d7a4f}.k-p.no>div{background:#4a4a55}
.k-p u{display:block;text-decoration:none;font-weight:500;font-size:11px;margin-top:5px;opacity:.95}
.k-n{position:absolute;left:50%;margin-left:-136px;width:272px;padding:9px 0 10px;border-radius:14px;background:#14131a;text-align:center;font-weight:800;letter-spacing:-.5px;color:#fff;font-size:35px;line-height:1;opacity:0;transform:scale(.6);transition:opacity .15s,transform .35s cubic-bezier(.2,.9,.3,1.3);font-variant-numeric:tabular-nums;z-index:30}
.k-n.on{opacity:1;transform:none}
.k-e{position:absolute;left:0;right:0;bottom:0;padding:44px 16px 18px;text-align:center;color:#fff;font-size:25px;line-height:1.14;font-weight:800;letter-spacing:-.3px;background:linear-gradient(rgba(12,11,18,0),rgba(12,11,18,.86) 45%);opacity:0;transform:translateY(20px);transition:opacity .4s,transform .4s;z-index:70}
.k-e.on{opacity:1;transform:none}
.k-ring{position:absolute;border:3px solid #35d08c;border-radius:50%;opacity:0;pointer-events:none}
.k-ring.go{animation:kRi .8s ease-out}
@keyframes kRi{0%{opacity:.9;transform:scale(.3)}100%{opacity:0;transform:scale(1.7)}}
.k-btn{position:absolute;left:50%;top:50%;width:236px;height:236px;margin:-118px 0 0 -118px;border-radius:50%;background:#8f1414;transform:scale(0);transition:transform .55s cubic-bezier(.2,.9,.25,1.25)}
.k-btn.on{transform:scale(1)}
.k-btn div{position:absolute;left:0;top:0;width:236px;height:220px;border-radius:50%;background:#e02424;color:#fff;display:flex;align-items:center;justify-content:center;text-align:center;font-weight:800;font-size:35px;line-height:1.02;letter-spacing:-.8px;transition:top .09s,background .09s;box-shadow:inset 0 7px 0 rgba(255,255,255,.22)}
.k-btn.dn div{top:15px;background:#c21717}
.k-sh{position:absolute;left:0;right:0;bottom:0;height:200px;background:linear-gradient(rgba(16,15,22,0),rgba(16,15,22,.95) 62%);opacity:0;transition:opacity 1s;z-index:22}.k-sh.on{opacity:1}
.k-fl{position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;z-index:80}
.k-fl.go{animation:kFl .5s ease-out}
@keyframes kFl{0%{opacity:.95}100%{opacity:0}}
.ks-f.sh{animation:kSh .32s linear}
@keyframes kSh{0%,100%{margin:0}20%{margin:-7px 0 0 5px}45%{margin:6px 0 0 -5px}70%{margin:-3px 0 0 3px}}
.k-big{position:absolute;font-weight:800;letter-spacing:-2px;color:#14131a;font-variant-numeric:tabular-nums;opacity:0;transform:scale(.4);transition:opacity .15s,transform .32s cubic-bezier(.2,.9,.3,1.4),left .4s,top .4s,font-size .4s,color .3s;white-space:nowrap;line-height:1}
.k-big.on{opacity:1;transform:none}
.k-hd{position:absolute;width:118px;height:150px;display:flex;align-items:center;justify-content:center;color:#fff;font-size:112px;opacity:.55;transition:color .25s,opacity .25s,transform .25s;z-index:20}
.k-hd:before{content:"";position:absolute;left:-6px;top:2px;width:130px;height:146px;border-radius:50%;background:currentColor;opacity:.16;animation:kPu 1.3s ease-in-out infinite alternate}
.k-hd.on{opacity:1;transform:scale(.94)}
.k-hd.on:before{opacity:.42}
@keyframes kPu{to{transform:scale(1.14)}}
.k-pp{position:absolute;width:92px;height:98px;background:#fff;border-radius:6px;border:1px solid #d9dde6;font-size:11px;line-height:1.25;padding:7px 8px;color:#444a58;opacity:0;transition:transform .6s cubic-bezier(.2,.9,.25,1.1),opacity .15s;transform:translate(0,190px) rotate(24deg) scale(1.4)}
.k-pp.on{opacity:1;transform:none}
.k-pp b{display:block;font-size:14px;color:#14131a;margin-bottom:5px}.k-pp em{display:block;font-style:normal;font-weight:700;color:#12805c;font-size:14px;margin-top:6px}
.ks-bar{display:flex;gap:8px;margin:8px 0 0}
.ks-bar button{flex:1;height:44px;border-radius:10px;border:.5px solid var(--border-strong,#bbb);background:transparent;color:var(--text-primary);font-size:15px;display:flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;padding:0}.ks-bar i{font-size:18px}
.ks-play{position:absolute;left:0;top:0;width:100%;height:100%;border:0;padding:0;background:rgba(12,11,18,.28);z-index:95;cursor:pointer}
.ks-play span{display:inline-flex;align-items:center;gap:8px;background:#fff;color:#14131a;border-radius:26px;height:52px;padding:0 24px 0 18px;font-size:19px;font-weight:700}.ks-play i{font-size:24px}
`;
function el(p,c,h,s){var e=document.createElement('div');e.className=c;if(h!=null)e.innerHTML=h;if(s)e.style.cssText=s;p.appendChild(e);return e}
var WV='<span class="k-w"><s></s><s></s><s></s><s></s></span>';
var ac=null,snd=false;
function tone(f,d,g,t,ty){if(!snd||!ac)return;t=ac.currentTime+(t||0);var o=ac.createOscillator(),v=ac.createGain();o.type=ty||'sine';o.frequency.setValueAtTime(f,t);v.gain.setValueAtTime(0,t);v.gain.linearRampToValueAtTime(g||.08,t+.012);v.gain.setValueAtTime(g||.08,t+d*.7);v.gain.linearRampToValueAtTime(0,t+d);o.connect(v);v.connect(ac.destination);o.start(t);o.stop(t+d+.03);return o}
function ring(k){var a=[[659,784],[587,880],[698,1046],[784,988],[523,659]][k%5];for(var i=0;i<4;i++)tone(a[i%2],.09,.07,i*.1,'triangle')}
function thump(){if(!snd||!ac)return;var o=tone(150,.35,.5);if(o)o.frequency.exponentialRampToValueAtTime(38,ac.currentTime+.3);tone(90,.12,.25,0,'square')}
function tick(){tone(1250,.05,.05,0,'triangle')}

function stage(f){
  var S={};
  S.top=el(f,'k-top','<img alt="" src="'+GLASS+'" style="width:380px;height:298px">');
  S.st=el(f,'k-st');S.st.style.backgroundImage='url('+BASE+'hall.webp)';
  S.fl=el(f,'k-fl');S.f=f;
  S.robot=function(x,y,w){var r=el(S.st,'k-ro','<i><img alt="" src="'+BASE+'robot.webp"></i>','left:'+x+'px;top:'+y+'px;width:'+w+'px;z-index:25');return r};
  S.man=function(x,y,w,z){return el(S.st,'k-m','<i><img alt="" src="'+BASE+'man.webp"></i>','left:'+(x-w/2)+'px;top:'+y+'px;width:'+w+'px;z-index:'+z)};
  S.hop=function(r){r.classList.remove('hop');void r.offsetWidth;r.classList.add('hop')};
  S.hit=function(){S.fl.classList.remove('go');f.classList.remove('sh');void f.offsetWidth;S.fl.classList.add('go');f.classList.add('sh');thump()};
  S.say=function(c,h,s){return el(S.st,'k-b '+c,h,s)};
  return S}
function on(e){e.classList.add('on')}function off(e){e.classList.remove('on')}

function ten(f,at){
  var S=stage(f),st=S.st;
  var r=S.robot(-14,132,146),m=S.man(214,92,186,24);
  var b1=S.say('','Goldberg Plumbing. A visit is $120.','left:150px;top:14px'),
      b2=S.say('r','I have your voice now.<br>Everybody, call him!','left:10px;top:66px'),
      n=el(st,'k-n','845 555 0142','top:14px');
  var pan=el(S.top,'k-pan','<div class="k-h"><span>Goldberg Plumbing, Thursday</span><b>$0</b></div>'),sum=pan.querySelector('b'),tot=0;
  var R=[['9:00','Klein, a leak',120],['10:00','Weiss, boiler',340],['11:00','Stern, no heat',280],['12:00','Fried, a drain',120],['1:00','Roth, new sink',460],['2:00','Lax, a leak',120],['3:00','Katz, a pipe',190],['4:00','Green, shower',520],['5:00','Hirsch, a pump',610],['6:00','Berger, a leak',120]];
  var row=R.map(function(a,i){return el(pan,'k-r','<b>'+a[0]+'</b> '+a[1]+'<br>$'+a[2],'top:'+(36+(i%5)*34)+'px;left:'+(8+(i>4?146:0))+'px')});
  function book(i){on(row[i]);tot+=R[i][2];sum.textContent='$'+tot.toLocaleString('en-US');tick()}
  var C=[[322,88,136,20,'Goldberg Plumbing!',4],[104,72,122,19,'Thursday at 10?',4],[268,48,96,17,'A visit is $120.',1],[352,44,92,16,'',2],[178,46,92,15,'',3],[38,50,92,14,'',0],[312,24,72,12,'',1],[224,22,72,11,'',2],[134,24,72,10,'',3],[72,22,70,9,'',0]];
  var ph=[[8,-7],[92,3],[214,-3],[300,6]].map(function(p,i){return el(st,'k-p','<div>Calling Moishe'+'<u>'+['Klein','Weiss','Stern','Fried'][i]+'</u></div>','left:'+p[0]+'px;top:'+(250+(i%2)*10)+'px;--r:'+p[1]+'deg')});
  var pills=[],sh=el(st,'k-sh');
  function copy(i){var c=C[i],e=S.man(214,92,186,c[3]);e.style.opacity=.2;e.style.setProperty('--d',(.85+((i*7)%5)*.13)+'s');e.style.setProperty('--w',(-i*.37)+'s');void e.offsetWidth;
    e.classList.add('talk');e.style.opacity=1;e.style.width='186px';var k=c[2]/186;
    e.style.left=(c[0]-93)+'px';e.style.top=(c[1]-(293-293*k)+0)+'px';e.style.transform='scale('+k+')'+(i%2?' scaleX(-1)':'');
    e.style.filter='brightness('+(1-Math.min(.22,c[3]<18?(18-c[3])*.025:0))+')';
    if(i<3){var pl=el(st,'k-c',WV+c[4],'left:'+[306,72,314][i]+'px;top:'+[200,176,140][i]+'px;z-index:'+(34-i));pills.push(pl);at.now(.45,function(){on(pl)})}
    else{var g=el(st,'k-c',WV,'left:'+(c[0]+(c[0]>300?-20:20))+'px;top:'+(c[1]+2)+'px;z-index:'+(c[3]+1)+';height:18px;padding:0 5px');pills.push(g);at.now(.45,function(){on(g)})}}
  function call(i){if(ph[i]){on(ph[i]);ph[i].classList.add('ring')}ring(i)}
  function pick(i){if(ph[i]){ph[i].classList.remove('ring');ph[i].classList.add('ok');ph[i].firstChild.firstChild.textContent='Moishe'}copy(i);S.hop(r)}
  at(.5,function(){on(b1);m.classList.add('talk');m.style.setProperty('--d','.9s')});
  at(2.7,function(){off(b1);m.classList.remove('talk')});
  at(2.9,function(){on(b2);S.hop(r)});at(3.7,function(){on(n)});
  at(4.7,function(){off(b2);call(0)});
  at(5.5,function(){off(n);pick(0);on(pan);on(sh)});at(6.6,function(){book(0);call(1)});
  at(7.1,function(){pick(1);call(2)});at(7.8,function(){book(1);pick(2);call(3)});
  at(8.4,function(){book(2);pick(3)});
  [4,5,6,7,8,9].forEach(function(i,k){at(8.8+k*.32,function(){ring(i);copy(i);if(k<7)book(i-1)})});
  at(10.9,function(){book(9);ph.forEach(off)});
  var b3=S.say('r','Moishe, go eat.<br>We\'ll take the phones.','left:12px;top:276px;max-width:200px');
  at(11.5,function(){on(b3);S.hop(r)});
  var e=el(st,'k-e','There\'s one of you.<br>How many do you need?');
  at(13.6,function(){off(b3);on(e)});return 15}

function ladder(f,at){
  var S=stage(f),st=S.st,r=S.robot(-8,72,182),m=S.man(278,92,186,24);
  var b1=S.say('r','What drives you crazy?','left:18px;top:14px'),b2=S.say('','Who took my ladder!','left:178px;top:40px;font-size:19px');
  var cov=el(S.top,'k-pan','','background:#f4f6fa'),btn=el(cov,'k-btn','<div>Who took<br>my ladder?</div>');
  btn.style.transformOrigin='50% 50%';var cs=.84;btn.style.marginTop='-118px';
  var hit=el(S.top,'k-ring',null,'left:124px;top:86px;width:200px;height:200px;border-color:#e02424');
  var N=['Yoeli','Shmily','Burech','Duvid'],A=['Not me','In my truck, Boro Park','Not me','Not me'];
  var ph=[[14,-6],[104,2],[196,-2],[290,6]].map(function(p,i){return el(st,'k-p','<div>'+N[i]+'<u>Moishe\'s ladder. You have it?</u></div>','left:'+p[0]+'px;top:'+(i==1?206:226)+'px;--r:'+p[1]+'deg;width:78px;height:'+(i==1?150:140)+'px')});
  var ans=el(S.top,'k-pan','<div class="k-h"><span>Your ladder</span><span style="font-size:12px;font-weight:600;color:#12805c">Found in 9 seconds</span></div><div style="padding:6px 12px;font-size:33px;line-height:1.04;font-weight:800;letter-spacing:-1px">Shmily\'s truck,<br>Boro Park</div><div style="margin:14px 12px;padding:11px 12px;border-radius:9px;background:#e3f4ec;color:#0a5d3c;font-size:15px;font-weight:600">He\'s bringing it back at 5:00.</div>');
  var W=['Who took my ladder?','Who didn\'t pay me?','Where\'s my driver?','Is the job done?'],cl=['#c81e1e','#2563b8','#0d7a4f','#a9501d'];
  var more=W.map(function(w,i){return el(S.top,'k-big',w,'left:'+(116+(i%2)*116)+'px;top:'+(86+(i>1?102:0))+'px;width:98px;height:98px;border-radius:49px;background:'+cl[i]+';color:#fff;font-size:15px;letter-spacing:-.2px;white-space:normal;display:flex;align-items:center;justify-content:center;text-align:center;line-height:1.1;padding:8px')});
  var pan2=el(S.top,'k-pan','');
  S.top.insertBefore(pan2,more[0]);
  at(.4,function(){on(b1);S.hop(r)});
  at(1.7,function(){off(b1);on(b2);m.classList.add('talk');m.style.setProperty('--d','.45s')});
  at(3.1,function(){off(b2);m.classList.remove('talk');on(cov);S.hop(r)});
  at(3.3,function(){btn.style.transform='scale('+cs+')';tick()});
  var b3=S.say('r','Hit it.','left:118px;top:24px;font-size:20px');
  at(4.1,function(){on(b3)});
  at(5,function(){off(b3);btn.classList.add('dn');hit.classList.add('go');S.hit()});
  at(5.25,function(){btn.classList.remove('dn')});
  ph.forEach(function(p,i){at(5.35+i*.12,function(){on(p);p.classList.add('ring');ring(i)})});
  at(6.2,function(){ring(1)});
  [0,2,3].forEach(function(i,k){at(6.9+k*.3,function(){ph[i].classList.remove('ring');ph[i].classList.add('no');ph[i].querySelector('u').textContent=A[i]})});
  at(8,function(){ph[1].classList.remove('ring');ph[1].classList.add('ok');ph[1].querySelector('u').innerHTML='<b style="font-size:13px">In my truck, Boro Park</b>';ph[1].style.zIndex=45;ph[1].style.transform='translateY(-26px) scale(1.18)';tick()});
  at(9,function(){off(cov);on(ans);S.hop(r)});
  at(10.2,function(){[0,1,2,3].forEach(function(i){ph[i].style.transform='';off(ph[i])})});
  var b4=S.say('r','A minute ago this button didn\'t exist.<br>What else drives you crazy?','left:86px;top:8px;max-width:286px;font-size:15px');
  at(10.6,function(){on(b4);S.hop(r)});
  at(12.2,function(){off(ans);on(pan2)});
  more.forEach(function(e,i){at(12.3+i*.25,function(){on(e);tick()})});
  var e=el(st,'k-e','Say what drives you crazy.<br>Get a button for it.');
  at(14,function(){off(b4);on(e)});return 15.5}

function deal(f,at){
  var S=stage(f),st=S.st,r=S.robot(114,54,152);
  var L=el(st,'k-hd','<i class="ti ti-hand-stop" aria-hidden="true"></i>','left:8px;top:196px'),Q=el(st,'k-hd','<i class="ti ti-hand-stop" aria-hidden="true"></i>','right:8px;top:196px');
  Q.firstChild.style.transform='scaleX(-1)';
  var b0=S.say('r','Hands on the glass.<br>Now fight about the price.','left:78px;top:6px;max-width:240px');
  var p=el(S.top,'k-pan',''),q=el(S.top,'k-big','40 doors','left:90px;top:104px;font-size:44px'),
   a=el(S.top,'k-big','$42','left:90px;top:158px;font-size:64px;color:#0d7a4f'),b=el(S.top,'k-big','$38','left:232px;top:158px;font-size:64px;color:#2563b8'),
   d=el(S.top,'k-big','Thursday','left:90px;top:234px;font-size:40px'),x=el(S.top,'k-big','','left:86px;top:188px;width:112px;height:7px;background:#e02424;border-radius:4px');
  function T(side,t){return S.say(side,t,(side=='g'?'left:10px':'right:10px')+';top:128px;font-size:18px;max-width:150px')}
  var l1=T('g','40 doors, 42 dollars.'),r1=T('p','38.'),l2=T('g','For you? Fine.'),r2=T('p','Thursday.');
  at(.4,function(){on(b0);S.hop(r)});
  at(2,function(){L.style.color='#4be3a0';on(L);tick()});at(2.4,function(){Q.style.color='#86b9ff';on(Q);tick();on(p)});
  at(2.8,function(){off(b0);on(l1)});at(3.3,function(){on(q)});at(3.9,function(){on(a);tick()});
  at(4.7,function(){off(l1);on(r1);on(b);tick()});
  at(5.6,function(){off(r1);on(l2);on(x)});
  at(6.5,function(){off(l2);on(r2);on(d);tick()});
  var tot=el(S.top,'k-pan','<div style="padding:12px 14px 0;font-size:17px;font-weight:600;color:#444a58">40 doors x $38, Thursday</div><div style="padding:2px 12px;font-size:60px;font-weight:800;letter-spacing:-3px;line-height:1.08">$1,520</div>');
  at(7.5,function(){off(r2);off(L);off(Q);L.style.color=Q.style.color='';[q,a,b,d,x].forEach(off);off(p);on(tot);S.hit();S.hop(r)});
  var P=[['Order','40 doors, white, 36 inch','Sent'],['Bill','40 x $38','$1,520'],['Delivery','Thursday, 9 to 11','Booked']].map(function(z,i){return el(S.top,'k-pp','<b>'+z[0]+'</b>'+z[1]+'<em>'+z[2]+'</em>','left:'+(80+i*98)+'px;top:190px')});
  P.forEach(function(z,i){at(8.4+i*.28,function(){on(z);tick()})});
  var b1=S.say('r','And who pays the delivery?','left:96px;top:6px;max-width:200px'),l3=T('g','He does!'),r3=T('p','Me?!');
  at(9.6,function(){on(b1);S.hop(r)});at(10.8,function(){on(l3)});at(11.4,function(){on(r3)});
  var e=el(st,'k-e','You make the deal.<br>Everything else is done.');
  at(13,function(){off(b1);off(l3);off(r3);on(e)});return 14.5}

var SC=[['Ten of him',ten],['His own button',ladder],['Hands on the glass',deal]];
window.KleegrShow={mount:function(root,o){o=o||{};
  if(!document.getElementById('ks-css')){var s=document.createElement('style');s.id='ks-css';s.textContent=CSS;document.head.appendChild(s)}
  ['man.webp','robot.webp','hall.webp'].forEach(function(n){new Image().src=BASE+n});
  root.className='ks';root.innerHTML='';
  var cur=(o.only||1)-1,T=[],tabs=null;
  if(!o.only){tabs=el(root,'ks-tabs');SC.forEach(function(s,i){var b=document.createElement('button');b.type='button';b.textContent=(i+1)+'. '+s[0];b.onclick=function(){cur=i;play()};tabs.appendChild(b)})}
  var w=el(root,'ks-wrap'),bar=el(root,'ks-bar'),f=null;
  function bt(ic,l,fn){var b=document.createElement('button');b.type='button';b.innerHTML='<i class="ti ti-'+ic+'" aria-hidden="true"></i>'+l;b.onclick=fn;bar.appendChild(b);return b}
  var sb=bt('volume-off','With sound',function(){snd=!snd;if(snd){ac=ac||new (window.AudioContext||window.webkitAudioContext)();ac.resume()}sb.innerHTML='<i class="ti ti-'+(snd?'volume':'volume-off')+'" aria-hidden="true"></i>'+(snd?'Sound on':'With sound');sb.setAttribute('aria-pressed',snd);if(snd)play()});
  bt('refresh','Again',function(){play()});bar.insertBefore(bar.lastChild,sb);
  function fit(){var k=w.clientWidth/380;w.style.height=Math.round(668*k)+'px';if(f)f.style.transform='scale('+k+')'}
  function play(still){T.forEach(clearTimeout);T=[];if(f)f.remove();var pb=w.querySelector('.ks-play');if(pb)pb.remove();
    f=el(w,'ks-f');fit();
    if(tabs)[].forEach.call(tabs.children,function(b,i){b.setAttribute('aria-pressed',i==cur)});
    var ev=[],now=0;
    function at(t,fn){if(still)ev.push([now+t,fn]);else T.push(setTimeout(fn,t*1000))}at.now=at;
    SC[cur][1](f,at);
    if(still){for(;;){ev.sort(function(x,y){return x[0]-y[0]});if(!ev.length||ev[0][0]>still)break;var e=ev.shift();now=e[0];e[1]()}
      pb=document.createElement('button');pb.type='button';pb.className='ks-play';pb.innerHTML='<span><i class="ti ti-player-play" aria-hidden="true"></i>Play</span>';pb.onclick=function(){play()};w.appendChild(pb)}}
  root.ksPlay=function(i){cur=i;play()};
  if(window.ResizeObserver)new ResizeObserver(fit).observe(w);
  var calm=document.documentElement.hasAttribute('data-reduce-motion')||matchMedia('(prefers-reduced-motion: reduce)').matches;
  play(cur==2?9.4:11.4);
  if(!calm){var went=0,go=function(){if(!went){went=1;if(w.querySelector('.ks-play'))play()}};
    if(window.IntersectionObserver){var io=new IntersectionObserver(function(x){if(x[0].intersectionRatio>.35){io.disconnect();setTimeout(go,500)}},{threshold:[0,.35,.6]});io.observe(w)}else setTimeout(go,900)}
}};
})();
