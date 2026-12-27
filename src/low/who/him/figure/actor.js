import * as T from 'three';
import {V,clamp,mix,ease,Spring,Limb,cloth,eyeMat,flat,mirror,withAO} from './kit.js';
const UP=V(0,1,0), bump=(t,a,b,c,d)=>ease((t-a)/(b-a))*(1-ease((t-c)/(d-c))), tmp=V();
const quat=(F,N)=>{ const y=F.clone().normalize(), z=N.clone().addScaledVector(y,-N.dot(y)).normalize(), x=V().crossVectors(y,z); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(x,y,z)); };
/** One figure. A look (man.js, light.js, robot.js) hangs its parts on it, everything he does is here and the same for all. */
export class Actor{
  constructor(env,look){ this.env=env; this.look=look; this.root=new T.Group(); this.time=0; this.acts=[]; this.vis={open:0,wide:0,round:0}; this.target=null; this.toolOn=0; this.walkTo=null; this.phase=0; this.seen={x:0,y:.25}; this.nextBlink=1.6; this.blink=0; this.speaking=0; this.beat=0; this.beatAt=0; this.was=0; this.pull=0; this.dt=0; /* the long part of the stick is drawn outside (index.js) */ this.far=false; this.wand=null;
    const S=(x,k,z)=>new Spring(x,k,z);
    this.s={x:S(0,60,1),y:S(0,90,.7),yaw:S(0,70,.85),lean:S(0,60,.6),bow:S(0,70,.7),sq:S(1,220,.42),hip:S(0,160,.7),hy:S(0,95,.72),hp:S(0,95,.7),hr:S(0,70,.6),gx:S(0,500,1),gy:S(0,500,1),lid:S(1,700,.9),low:S(0,200,1),bl:S(0,170,.6),br:S(0,170,.6),ba:S(0,170,.7),open:S(0,900,.85),wide:S(0,420,.9),round:S(0,420,.9),smile:S(.5,120,.9),size:S(1,60,1),stick:S(0,95,.72),fade:S(1,80,1),hat:S(0,130,.45)};
    this.torso=new T.Group(); this.head=new T.Group(); this.root.add(this.torso); this.torso.add(this.head);
    this.hands=[-1,1].map(side=>{ const g=new T.Group(), h={side,g,shape:'open',meshes:{},p:[0,1,2].map(()=>S(0,95,.62)),q:new T.Quaternion(),tq:new T.Quaternion(),tp:V(),stiff:95}; this.root.add(g); return h; });
    look.build(this); this.props(); this.idle(this.zero()); for(const k in this.s) this.s[k].set(this.t[k]??this.s[k].x); for(const h of this.hands){ h.tp.toArray().forEach((v,i)=>h.p[i].set(v)); h.q.copy(h.tq); } }
  handMeshes(mats,geos,k=1){ for(const h of this.hands){ for(const n in geos){ const m=new T.Mesh(h.side<0?geos[n]:mirror(geos[n]),mats); m.scale.setScalar(k); m.visible=false; h.g.add(m); h.meshes[n]=m; } } this.handK=k; }
  props(){ const e=this.env, c=e.caps, g=this.stick=new T.Group(); this.env.scene.add(g); g.visible=false; // the little white stick that grows
    const seg=(r,mat)=>{ const m=new T.Mesh(withAO(new T.CylinderGeometry(r*.93,r,1,14,1)),mat); m.geometry.translate(0,.5,0); g.add(m); return m; };
    this.segs=[seg(.0185,cloth(c.gold,{tint:[1.05,.86,.62]})),seg(.0185,cloth(c.gloss,{lift:.06})),seg(.0125,cloth(c.gloss)),seg(.0102,cloth(c.white)),seg(.0082,cloth(c.gloss))];
    this.tip=new T.Mesh(withAO(new T.SphereGeometry(.026,18,12)),cloth(c.purple,{lift:.1})); g.add(this.tip); this.halo=new T.Mesh(new T.CircleGeometry(1,32),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{a:{value:0}},vertexShader:'varying vec2 u; void main(){u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u; uniform float a; void main(){float r=length(u); gl_FragColor=vec4(.58,.25,.98,a*(pow(max(0.,1.-r),2.)*.75));}'})); g.add(this.halo);
    // the phone
    const p=this.phone=new T.Group(); this.env.scene.add(p); p.visible=false; const sh=new T.Shape(), w=.105,hh=.21,r=.028; sh.moveTo(-w+r,-hh); sh.lineTo(w-r,-hh); sh.quadraticCurveTo(w,-hh,w,-hh+r); sh.lineTo(w,hh-r); sh.quadraticCurveTo(w,hh,w-r,hh); sh.lineTo(-w+r,hh); sh.quadraticCurveTo(-w,hh,-w,hh-r); sh.lineTo(-w,-hh+r); sh.quadraticCurveTo(-w,-hh,-w+r,-hh);
    const eg=new T.ExtrudeGeometry(sh,{depth:.012,bevelEnabled:true,bevelThickness:.007,bevelSize:.007,bevelSegments:4,curveSegments:10}); eg.translate(0,0,-.006); p.add(new T.Mesh(withAO(eg),cloth(c.purple,{tint:[.62,.55,.80]})));
    const pic=this.screen=new T.Mesh(new T.PlaneGeometry(.19,.396),new T.ShaderMaterial({uniforms:{map:{value:e.blank},on:{value:0}},vertexShader:'varying vec2 u; void main(){u=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u; uniform sampler2D map; uniform float on; void main(){ vec2 q=abs(u-.5)*vec2(.19,.396); vec2 d=q-vec2(.095,.198)+.022; if(length(max(d,0.))>.022) discard; vec3 k=mix(vec3(.07,.05,.13),texture2D(map,u).rgb,on); gl_FragColor=vec4(k,1.);}'})); pic.position.z=.0145; p.add(pic);
    const bump_=new T.Mesh(withAO(new T.CylinderGeometry(.038,.040,.012,28)),cloth(c.dark)); bump_.rotation.x=Math.PI/2; bump_.position.set(.045,.145,-.018); p.add(bump_); const lens=new T.Mesh(withAO(new T.SphereGeometry(.02,16,10)),cloth(c.dark,{tint:[1.4,1.2,2.2]})); lens.scale.z=.35; lens.position.set(.045,.145,-.025); p.add(lens);
    this.flash=new T.Mesh(new T.CircleGeometry(1,32),this.halo.material.clone()); this.flash.material.fragmentShader='varying vec2 u; uniform float a; void main(){float r=length(u); gl_FragColor=vec4(1.,.99,1.,a*pow(max(0.,1.-r),1.6));}'; this.flash.position.set(-.03,.15,-.05); p.add(this.flash);
    // shadow on the ground
    this.shade=new T.Mesh(new T.CircleGeometry(1,40),this.halo.material.clone()); this.shade.material.fragmentShader='varying vec2 u; uniform float a; void main(){float r=length(u); gl_FragColor=vec4(.16,.08,.34,a*pow(max(0.,1.-r),1.7));}'; this.shade.renderOrder=-5; this.root.add(this.shade); }
  zero(){ return this.t={yaw:0,lean:0,bow:0,sq:1,hip:0,hy:0,hp:0,hr:0,gx:0,gy:0,lid:1,low:0,bl:0,br:0,ba:0,open:0,wide:0,round:0,smile:.55,stick:0,y:0,size:1,hat:this.dressed?1:0}; }
  hand(i,p,F,N,shape,stiff=95){ const h=this.hands[i]; h.tp.copy(p); h.tq.copy(quat(F,N)); h.want=shape; h.stiff=stiff; }
  /** what he does when he does nothing: breathes, looks around, stands on one leg and the other */
  idle(t){ const w=this.time, L=this.look, b=Math.sin(w*1.9), sw=Math.sin(w*.55); L.idle(this,t,w,b,sw);
    t.hy+=this.seen.x*.55+Math.sin(w*.37)*.05; t.hp+=-this.seen.y*.22; t.gx+=this.seen.x*.5+(Math.sin(w*.83)>.93?.35:0); t.gy+=this.seen.y*.35; t.hr+=sw*.03;
    if(this.speaking){ const q=w*5.1; t.hp+=Math.sin(q*.9)*.045+this.vis.open*.05; t.hy+=Math.sin(q*.43)*.07; t.hr+=Math.sin(q*.31)*.06; t.bl+=.012+.02*Math.max(0,Math.sin(q*.37)); t.br+=.012+.02*Math.max(0,Math.sin(q*.37+.5)); } }
  do(name,arg={}){ const f=ACTS[name]; if(!f) return; const a={name,f,arg,t:0}; if(!arg.over) this.acts=this.acts.filter(x=>x.arg.stay); this.acts.push(a); return a; }
  /** one of them, or all he's doing. What stays (talking, listening) goes on by itself */
  stop(name){ this.acts=this.acts.filter(a=>name?a.name!==name:a.arg.stay); }
  is(name){ return this.acts.some(a=>a.name===name); }
  local(p){ this.root.updateMatrixWorld(); return this.root.worldToLocal(p.clone()); }
  step(dt){ dt=Math.min(dt,.05); this.dt=dt; this.time+=dt; const t=this.zero(), s=this.s; this.toolHand=null; this.pull=0;
    // the weight of a word: his hands fall on it
    const o=this.vis.open; this.beat=Math.max(0,this.beat-dt*3.6); if(this.speaking&&o>this.was+.05&&o>.32&&this.time-this.beatAt>.24){ this.beat=1; this.beatAt=this.time; } this.was=mix(this.was,o,1-Math.exp(-dt*14)); this.idle(t);
    // walking
    let speed=0; if(this.walkTo!=null){ const d=this.walkTo-s.x.x, far=Math.abs(d); if(far<.02){ this.walkTo=null; } else { speed=Math.min(this.look.speed,far*3+.12)*Math.sign(d); s.x.x+=speed*dt; s.x.t=s.x.x; s.x.v=0; if(Math.abs(d)<Math.abs(speed*dt)*1.5) this.walkTo=null; } }
    this.speed=mix(this.speed??0,speed,1-Math.exp(-dt*9)); this.look.walk(this,t,this.speed,dt);
    for(const a of [...this.acts]){ a.t+=dt; if(a.f(this,t,a.t,a.arg)===false) this.acts=this.acts.filter(x=>x!==a); }
    // eyes shut now and then
    this.nextBlink-=dt; if(this.nextBlink<0){ this.nextBlink=1.4+((this.time*7.13)%1)*3.6; this.blink=.17; } if(this.blink>0){ this.blink-=dt; t.lid=Math.min(t.lid,this.blink>.05?0:.6); }
    t.open+=this.vis.open; t.wide+=this.vis.wide; t.round+=this.vis.round;
    for(const k in t) if(s[k]){ s[k].t=t[k]; } for(const k in s) if(k!=='x') s[k].step(dt);
    const sz=s.size.x; this.root.position.set(s.x.x,s.y.x,0); this.root.scale.setScalar(sz); this.root.rotation.y=s.yaw.x;
    const q=s.sq.x; this.torso.position.y=s.hip.x; this.torso.rotation.set(s.bow.x,0,s.lean.x); this.torso.scale.set(1/Math.sqrt(q),q,1/Math.sqrt(q)); this.head.rotation.set(s.hp.x,s.hy.x,s.hr.x);
    for(const h of this.hands){ for(let i=0;i<3;i++){ h.p[i].k=h.stiff; h.p[i].t=h.tp.getComponent(i); h.p[i].step(dt); } h.g.position.set(h.p[0].x,h.p[1].x,h.p[2].x); h.q.slerp(h.tq,1-Math.exp(-dt*Math.sqrt(h.stiff)*1.25)); h.g.quaternion.copy(h.q); if(h.want!==h.shape){ h.shape=h.want; } for(const n in h.meshes) h.meshes[n].visible=n===h.shape; }
    this.look.pose(this,s,dt); this.root.updateMatrixWorld(true); this.tools(t,dt); const sh=this.shade; sh.position.set(0,.004-s.y.x/sz,.0); sh.rotation.x=-Math.PI/2; const w=this.look.shadow(this); sh.scale.set(w[0],w[1],1); sh.material.uniforms.a.value=w[2]; }
  gripAt(h,kind){ const k=this.handK, c=kind==='pinch'?V(.066*-h.side,.172,.098):V(0,.125,.052); return h.g.localToWorld(c.multiplyScalar(k)); }
  tools(t,dt){ const S=this.stick, h=this.toolHand; S.visible=false; this.wand=null; if(h&&h.kind!=='phone'){ S.visible=true; const g=h.at?h.at.clone():this.gripAt(this.hands[h.i],h.kind); if(this.pass&&h.kind==='grip'){ const u=ease((this.time-this.pass)/.34); if(u<1) g.lerpVectors(this.gripAt(this.hands[1-h.i],'grip'),g.clone(),u); else this.pass=0; } const sz=this.root.scale.x, full=this.tipAt?this.tipAt.distanceTo(g)/sz:.2, grow=clamp(this.s.stick.x,0,1.15), L=mix(.20,Math.max(.2,full),grow), dir=(h.dir||V().subVectors(this.tipAt,g)).clone(); dir.lerp(V().subVectors(this.tipAt||g.clone().add(dir),g).normalize(),clamp(grow*2)).normalize(); S.position.copy(g).addScaledVector(dir,(h.at?0:-.045)*sz); S.quaternion.setFromUnitVectors(UP,dir); S.scale.setScalar(sz); const tot=Math.max(.1,L+.045-this.pull*clamp(grow)), small=.058, rest=tot-small, n=[1,mix(1,.28,clamp(grow*3)),clamp(grow*3)*.26,clamp(grow*3-.3)*.24,clamp(grow*3-.6)*.22], sum=n[1]+n[2]+n[3]+n[4], len=n.map((v,i)=>i?rest*v/sum:small); let y=0;
      if(this.far&&n[2]>.004){ len[1]=Math.min(len[1],.30); this.segs.forEach((m,i)=>{ m.visible=i<2; m.scale.y=len[i]; m.position.y=i?small:0; }); this.tip.visible=this.halo.visible=false; const j=small+len[1], q=n[2]+n[3]+n[4]; S.updateWorldMatrix(true,false); this.wand={a:S.localToWorld(V(0,j-.012,0)),b:S.localToWorld(V(0,tot,0)),cut:[n[2]/q,(n[2]+n[3])/q],tip:clamp(grow*1.5),light:clamp(grow*2-1)}; y=tot; }
      else { this.segs.forEach((m,i)=>{ const l=len[i]; m.visible=l>.003; m.scale.set(1,Math.max(l,.001),1); m.position.y=y; y+=l; }); this.tip.visible=grow>.15; this.tip.scale.setScalar(clamp(grow*1.5)); this.tip.position.y=y; this.halo.visible=grow>.5; this.halo.position.y=y; this.halo.quaternion.copy(S.quaternion).invert(); this.halo.scale.setScalar(.13+.03*Math.sin(this.time*6)); this.halo.material.uniforms.a.value=clamp(grow*2-1); }
      this.tipNow=S.localToWorld(V(0,y,0)); }
    const P=this.phone; P.visible=!!(h&&h.kind==='phone'&&h.show>0); if(P.visible){ const H=this.hands[h.i], k=this.handK; H.g.updateWorldMatrix(true,false); const on=h.on||0; P.position.copy(H.g.localToWorld(V(.012*-H.side,mix(.185,.21,on),mix(.062,.17,on)).multiplyScalar(k))); P.quaternion.copy(this.root.quaternion).multiply(H.g.quaternion); P.scale.setScalar(this.root.scale.x*k*mix(.98,1.75,on)); this.flash.material.uniforms.a.value=h.flash||0; this.flash.scale.setScalar(.12+.9*(h.flash||0)); this.flash.rotation.y=Math.PI; this.screen.material.uniforms.on.value=h.on||0; } }
}
/** every single thing he can do. t = where he should be, k = seconds since it began */
const say=(a,t,k,i=1)=>{};
export const ACTS={
  /** waves to somebody */
  wave(a,t,k,{n=3,i=0}){ const L=a.look, e=bump(k,0,.25,.35+n*.42,.75+n*.42), sd=i?1:-1, sw=Math.sin((k-.3)*Math.PI*2/.46); if(k>1+n*.42) return false; if(k<.7+n*.42){ const p=L.high(sd); a.hand(i,p.add(V(sw*.07*e,.0,0)),V(sd*.15+sw*.34,1,.06),V(0,0,1),'wave',190); } t.hr+=-sd*.10*e; t.lean+=sd*-.05*e; t.smile+=.45*e; t.bl+=.045*e; t.br+=.045*e; t.low+=.35*e; t.sq+=.03*Math.sin(k*13)*e; t.hip+=.012*Math.sin(k*13)*e; if(k<.18) t.sq-=.08; },
  /** asks: hands open, eyebrows up, head to the side */
  ask(a,t,k,{len=2}){ const e=bump(k,0,.3,len-.35,len); if(k>len) return false; const L=a.look; if(k<len-.3) for(const i of[0,1]){ const sd=i?1:-1, p=L.front(sd); p.x+=sd*.10; p.y+=Math.sin(k*4.2+i)*.02; a.hand(i,p,V(sd*.75,.25,.75),V(sd*-.15,.95,.35),'open',85); } t.bl+=.06*e; t.br+=.06*e; t.hr+=.13*e; t.bow+=.07*e; t.hp+=.04*e; t.smile+=.2*e; },
  /** takes the little white stick out of his pocket, holds it like... a wink, a flick, and it's a pointer */
  stick(a,t,k,A){ const joke=A.joke??true; if(A.i==null||A.auto) A.auto=1, A.i=k<.05&&a.target&&a.target.x-a.root.position.x>.1?1:(A.i??0); const i=A.i, L=a.look, sd=i?1:-1, H=a.hands[i]; const J=joke?2.1:.55;
    if(k<.38) a.hand(i,L.pocket(sd),V(-sd*.6,.55,-.5),V(0,.2,-1),'pinch',150);
    else if(k<J){ const p=L.lipsAt(sd), inn=joke&&k>.78&&k<J-.22; if(!inn) a.hand(i,p,V(-sd*.45,.8,.35),V(-sd*.35,.1,-1),'pinch',150); else a.hand(i,L.front(sd).add(V(sd*.06,-.02,-.04)),V(sd*.5,.4,.8),V(-sd*.3,.9,.35),'open',90);
      const c=L.corner(sd), base=a.head.localToWorld(c[0].clone()), dr=c[1].clone().applyQuaternion(a.head.getWorldQuaternion(new T.Quaternion())); dr.y+=.28+.10*Math.sin(k*9); a.toolHand=inn||k>.62&&joke?{i,kind:'lips',at:base,dir:dr}:{i,kind:'pinch',dir:V(sd*.35,.10,.93)}; const e=bump(k,.7,.95,J-.25,J); t.hr+=sd*.10*e; t.bl+=(sd<0?.07:-.01)*e; t.br+=(sd<0?-.01:.07)*e; t.smile+=.35*e; if(k>1.15&&k<1.5) a.winkS=sd<0?2:1; t.hp+=-.04*e; }
    else if(k<J+.55){ const u=(k-J)/.55, sw=ease(u); a.hand(i,L.high(sd).add(V(sd*(.05+.10*sw),-.1-.12*Math.sin(u*3.14),.12)),V(sd*.3,.6,.75),V(-sd*.2,-.6,.75),'grip',200); a.toolHand={i,kind:'grip',dir:V(sd*(1-sw)*.8,1,.25)}; t.stick=u>.45?.42:0; t.sq+=u<.4?-.06:.07; a.tipAt=a.tipAt||null; if(!a.target) a.tipAt=a.root.localToWorld(L.high(sd).add(V(sd*.35,.75,.1))); }
    else { a.stickOut=i; a.stickAt=a.time; if(a.target){ ACTS.point(a,t,1,{i}); a.do('point',{i}); } return false; } },
  /** points at one spot of the glass and stays there, eyes going from the spot to the person */
  point(a,t,k,A){ const {len=1e9,quiet}=A; if(!a.target||k>len) return false; const dx=a.target.x-a.root.position.x, now=A.i??(dx>0?1:0), i=A.i=dx>.10?1:dx<-.10?0:now; if(i!==now){ a.pass=a.time; a.passFrom=now; } const L=a.look, sd=i?1:-1, w=a.root.scale.x, T_=a.target.clone(), l=a.local(T_), sho=L.shoulder(sd), d=V().subVectors(l,sho); d.z=Math.max(d.z,.12); d.normalize(); const pk=Math.sin(a.time*2.3)*.012, reach=L.reach*(.86+pk), p=sho.clone().addScaledVector(d,reach); p.z=Math.max(p.z,.20); if(p.y>L.clear[1]) p.x=sd*Math.max(sd*p.x,L.clear[0]);
    a.tipAt=a.tipAt&&a.tipAt.distanceTo(T_)<9?a.tipAt.lerp(T_,1-Math.exp(-a.dt*11)):T_.clone(); { const q=(a.time-(a.tapped??-9))/.30; if(q<1){ const u=Math.sin(Math.min(1,q*1.25)*3.14); a.pull=u*.12; p.addScaledVector(d,-.05*u); } } a.hand(i,p,V(d.x*.35+sd*.35,d.y*.25,.95),d.clone().multiplyScalar(1).cross(V(d.x*.35+sd*.35,d.y*.25,.95)).multiplyScalar(-sd),'grip',150); a.toolHand={i,kind:'grip',dir:d}; a.lastHand=i; t.stick=1;
    const look=(a.time*.62)%1, at=k<.9||look<.42?1:0, yx=clamp(d.x,-1,1); t.hy+=yx*(at?.55:.12); t.hp+=-(at?.36*clamp(d.y+.1):.02); t.gx+=at?yx*.7:0; t.gy+=at?.55*d.y:0; t.lean+=-yx*.05; t.bl+=at?.03:.01; t.br+=at?.03:.01; t.smile+=.1; const o=1-i, os=-sd; if(!quiet&&!at){ const q=L.front(os); q.y+=Math.sin(a.time*4)*.03; a.hand(o,q,V(os*.55,.35,.8),V(-os*.3,.9,.4),'open',80); } },
  /** puts the stick back */
  away(a,t,k,A){ if(A.i==null){ A.i=a.lastHand??0; } const i=A.i, sd=i?1:-1, L=a.look; if(k<.35){ a.hand(i,L.high(sd).add(V(0,-.25,.12)),V(sd*.3,.6,.75),V(-sd*.2,-.6,.75),'grip',170); a.toolHand={i,kind:'grip',dir:V(sd*.2,1,.2)}; t.stick=0; } else if(k<.75) a.hand(i,L.pocket(sd),V(-sd*.6,.55,-.5),V(0,.2,-1),'grip',150); else return false; },
  /** takes out his phone. ask: holds it up and waits for the yes. shoot: three, two, one, and shows the picture */
  phone(a,t,k,S){ const i=S.i??1, L=a.look, sd=i?1:-1; if(k<.35){ a.hand(i,L.pants(sd),V(-sd*.1,-1,.2),V(-sd,0,.1),'grip',150); return; }
    if(S.shoot&&!S.t0) S.t0=k; let q=S.t0?k-S.t0:0; if(S.led){ q=Math.min(q,1.85); if(S.snap!=null) q=Math.min(2.3,2+a.time-S.snap); if(S.show!=null) q=2.35+a.time-S.show; } const fl=S.t0?Math.max(0,1-Math.abs(q-2.0)/.13):0; if(fl>.6&&!S.did){ S.did=1; S.now&&S.now(); }
    if(!S.t0||q<2.35){ const p=L.selfie(sd); p.y+=Math.sin(a.time*1.6)*.008; a.hand(i,p,V(-sd*.10,1,-.10),V(sd*.06,-.05,-1),'grip',110); a.toolHand={i,kind:'phone',show:k>.42?1:0,flash:fl}; t.hr+=-sd*.09; t.hy+=sd*.16; t.gx+=sd*.18; t.smile+=S.t0?.45:.25; if(S.t0&&q<1.9){ (sd>0?(t.br-=.03):(t.bl-=.03)); if(!S.led) a.winkS=sd>0?2:1; const o=1-i, c=L.high(-sd); a.hand(o,c.add(V(0,-.12,.1)),V(-sd*-.05,1,.1),V(0,0,1),k-S.t0<.65?'wave':'point',130); } if(fl>0) t.sq+=.05*fl; }
    else { const e=ease((q-2.35)/.35), p=L.front(sd).lerp(L.high(sd),.45); p.x+=sd*.10; p.z+=.16; a.hand(i,p,V(-sd*.10,1,-.06),V(0,.02,1),'grip',110); a.toolHand={i,kind:'phone',show:1,on:e}; t.hy+=sd*.34*(q<4?1:.3); t.gx+=sd*.5*(q<4?1:0); t.gy-=.1; t.smile+=.5; t.low+=.3; t.hr+=sd*.08; const o=1-i; if(q>2.9&&(!S.led||q<5)){ const u=L.front(-sd); u.y+=.06; a.hand(o,u,V(-sd*-.2,.2,.9),V(sd*.95,.1,.1),'thumb',130); } if(!S.led&&q>(S.hold??5.2)) return false; } },
  /** a nod, a laugh, thinking, a shrug, a thumbs up */
  nod(a,t,k){ t.hp+=.18*Math.sin(k*11)*bump(k,0,.1,.5,.8); t.smile+=.15; return k<.8?undefined:false; },
  laugh(a,t,k){ const e=bump(k,0,.15,1.1,1.5); t.smile+=.6*e; t.low+=.7*e; t.open+=.55*e*(.7+.3*Math.sin(k*26)); t.hp+=-.16*e; t.sq+=.035*Math.sin(k*26)*e; t.lid=Math.min(t.lid,1-.55*e); t.bl+=.03*e; t.br+=.03*e; return k<1.5?undefined:false; },
  think(a,t,k,{len=1e9}){ const e=bump(k,0,.3,len-.3,len), L=a.look, p=L.chin(1); if(k>len) return false; a.hand(1,p,V(-.45,.9,.1),V(-.3,.2,-.9),'point',110); a.hand(0,L.belly(-1),V(1,.1,.15),V(0,.1,-1),'open',90); t.gx+=.55*e; t.gy+=.7*e; t.hr+=-.12*e; t.hy+=.12*e; t.bl+=.05*e; t.br+=-.015*e; t.smile-=.25*e; t.wide-=.2*e; },
  shrug(a,t,k){ const e=bump(k,0,.22,.9,1.3); if(k<1.1) for(const i of[0,1]){ const sd=i?1:-1,p=a.look.front(sd); p.x+=sd*.20;p.y+=.12; a.hand(i,p,V(sd,.35,.25),V(0,.9,.4),'open',120); } t.hip+=.03*e; t.hr+=.12*e; t.bl+=.07*e; t.br+=.07*e; t.smile-=.15*e; return k<1.3?undefined:false; },
  thumb(a,t,k,{i=1}){ const sd=i?1:-1,e=bump(k,0,.2,1.1,1.5), p=a.look.front(sd); p.y+=.10; p.z+=.05; if(k<1.3) a.hand(i,p,V(-sd*.35,.15,.9),V(-sd*.95,.05,-.1),'thumb',170); t.smile+=.4*e; t.hp+=.05*e; if(k>.35&&k<.65) a.winkS=sd>0?2:1; return k<1.5?undefined:false; },
  /** both hands to the glass above: look at this */
  show(a,t,k,{len=2.2}){ const e=bump(k,0,.3,len-.4,len); if(k>len) return false; if(k<len-.35) for(const i of[0,1]){ const sd=i?1:-1; a.hand(i,a.look.high(sd).add(V(sd*.10,-.02,.05)),V(sd*.65,.9,.25),V(-sd*.55,.35,.85),'wave',100); } t.hp+=-.22*e; t.gy+=.6*e; t.smile+=.35*e; t.bl+=.05*e; t.br+=.05*e; t.low+=.2*e; },
  /** as long as he talks: his hands talk too, and fall on the words that weigh. Stays */
  talk(a,t,k,A){ A.on=clamp((A.on||0)+(a.speaking?a.dt*5:-a.dt*1.6)); if(!A.on){ A.g=null; return; } if(a.is('point')||a.is('stick')||a.is('phone')||a.is('away')) return; const b=a.beat;
    if(a.speaking&&(!A.g||a.time>A.till)){ const all=Object.keys(SAYS); let g=A.hint; A.hint=null; if(!g||!SAYS[g]) do g=all[(Math.random()*all.length)|0]; while(g===A.g); A.g=g; A.t0=a.time; A.till=a.time+1.25+Math.random()*1.5; A.i=Math.random()<.5?0:1; } if(A.g) SAYS[A.g](a,t,b,A.i,A.i?1:-1,a.look); },
  /** as long as he listens: a little forward, his hands together, a nod now and then. Stays */
  listen(a,t,k,A){ const want=a.listening&&!a.speaking?1:0; A.on=clamp((A.on||0)+(want?a.dt*2.6:-a.dt*4)); const e=ease(A.on); if(!e) return; const L=a.look; t.bow+=.05*e; t.hr+=.075*Math.sin(a.time*.43+.6)*e; t.bl+=.022*e; t.br+=.022*e; t.smile+=.06*e; if(a.acts.every(x=>x.arg.stay)&&A.on>.3) fold(a,L);
    if(a.listening>1&&a.time>(A.nod??0)){ A.nod=a.time+1.5+Math.random()*2.2; A.n0=a.time; } const q=a.time-(A.n0??-9); if(q<.75) t.hp+=.12*Math.sin(q*12.5)*(1-q/.75)*e; },
  /** hands folded before him, as one stands who has time */
  fold(a,t,k,{len=5}){ if(k>len) return false; fold(a,a.look); },
  /** puts his glasses right (the light: its headset) */
  specs(a,t,k){ if(k<.95){ const L=a.look, [p,F,N,s]=L.fix(1); a.hand(1,p.add(V(0,k>.45?.02:0,0)),F,N,s,130); } const e=bump(k,.25,.5,.8,1.1); t.hp+=-.06*e; t.lid-=.25*e; t.bl+=.03*e; t.br+=.03*e; return k<1.2?undefined:false; },
  /** leans over to see who's there */
  peek(a,t,k,{side=1,len=2}){ const e=bump(k,0,.45,len-.5,len); t.lean+=-side*.13*e; t.hr+=-side*.16*e; t.hy+=side*.22*e; t.gx+=side*.5*e; t.bl+=.05*e; t.br+=.05*e; t.smile+=.2*e; return k<len?undefined:false; },
  /** looks up at Kleegr and back at you */
  up(a,t,k,{len=2.4}){ const e=bump(k,0,.35,len-.6,len-.1), L=a.look; t.hp+=-.26*e; t.gy+=.6*e; t.bl+=.03*e; t.br+=.03*e; if(k<len-.4) a.hand(0,L.high(-1).add(V(-.02,-.05,.02)),V(-.35,.95,.15),V(.35,.1,.9),'open',90); return k<len?undefined:false; },
  /** jumps a little: something good */
  yes(a,t,k){ const u=k/.5, e=bump(k,0,.12,.9,1.3); if(u<1) t.y+=.10*4*u*(1-u); t.sq+=k<.1?-.08:0; t.smile+=.55*e; t.low+=.5*e; if(k<1) for(const i of[0,1]){ const sd=i?1:-1; a.hand(i,a.look.high(sd).add(V(-sd*.12,-.10,.05)),V(sd*.12,1,.05),V(0,0,1),'thumb',170); } return k<1.3?undefined:false; },
};
const fold=(a,L)=>{ for(const i of[0,1]){ const sd=i?1:-1, p=L.belly(sd); p.x-=sd*.015; p.y+=-.05+(i?.012:0)+Math.sin(a.time*1.9)*.004; p.z+=i?.035:0; a.hand(i,p,V(-sd*.92,-.20,.16),V(0,.10,-1),'open',75); } };
/** what hands say. b = the weight of the word right now, sd = which side */
const SAYS={
  one(a,t,b,i,sd,L){ const p=L.front(sd); p.x+=sd*.09; p.y+=-.03+.05*b; a.hand(i,p,V(sd*.55,.42-.25*b,.75),V(-sd*.25,.88,.42),'open',120); t.hr+=-sd*.04; t.lean+=-sd*.02; },
  both(a,t,b,i,sd,L){ for(const j of[0,1]){ const s=j?1:-1, p=L.front(s); p.x+=s*(.05+.06*b); p.y+=.02+.03*b; a.hand(j,p,V(s*.45,.35,.85),V(-s*.35,.85,.40),'open',120); } t.bow+=.03; },
  me(a,t,b,i,sd,L){ const p=L.belly(sd); p.y+=L.me; p.x+=sd*.01; p.z+=-.02*b; a.hand(i,p,V(-sd*.88,.36,.12),V(0,.05,-1),'open',110); t.hr+=sd*.07; t.smile+=.1; },
  up(a,t,b,i,sd,L){ const p=L.high(sd); p.x-=sd*.04; p.y+=-.06+.05*b; a.hand(i,p,V(sd*.30,.95,.20),V(-sd*.45,.15,.88),'open',110); t.hp+=-.12; t.gy+=.35*(Math.sin(a.time*1.7)>.2?1:0); },
  count(a,t,b,i,sd,L){ const p=L.front(sd); p.x+=sd*.10; p.y+=.24-.05*b; a.hand(i,p,V(sd*.10,1,.18-.3*b),V(-sd*.25,.05,.95),'point',150); t.br+=.02; t.bl+=.02; },
  fine(a,t,b,i,sd,L){ const p=L.front(sd); p.x+=sd*.05; p.y+=.13-.07*b; p.z+=.04; a.hand(i,p,V(sd*.12,.80,.60),V(-sd*.55,-.15,.80),'pinch',150); t.lid-=.06; },
  still(a,t,b,i,sd,L){ fold(a,L); t.hp+=.03*b; },
};
