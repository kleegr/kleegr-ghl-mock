import * as T from 'three';
import {V,clamp,mix,ease,cloth,withAO} from './kit.js';
import {Eyes,Mouth,lips} from './face.js';
const HY=.92,R=.62;
const glow=(cap)=>new T.ShaderMaterial({uniforms:{cap:{value:cap},t:{value:0},v:{value:0},lid:{value:0},mood:{value:0}},vertexShader:'varying vec3 vN; varying vec3 vP; varying vec3 vL; void main(){vL=position; vec4 p=modelViewMatrix*vec4(position,1.); vP=p.xyz; vN=normalMatrix*normal; gl_Position=projectionMatrix*p;}',
 fragmentShader:`uniform sampler2D cap; uniform float t; uniform float v; uniform float lid; uniform float mood; varying vec3 vN; varying vec3 vP; varying vec3 vL;
 void main(){ vec3 n=normalize(vN), e=normalize(-vP); vec3 X=normalize(vec3(e.z,0.,-e.x)), Y=cross(e,X); vec2 q=vec2(dot(X,n),dot(Y,n)); float f=1.-max(0.,dot(n,e)); vec3 p=vL*2.1; float s=t*.55;
 p+=.62*sin(p.yzx*1.7+vec3(s,s*1.3,-s*.8)); p+=.42*sin(p.zxy*2.3+vec3(-s*.7,s,s*1.1)); float a=.5+.5*sin(p.x*1.5+s), b=.5+.5*sin(p.y*1.7-s*1.2+1.), c=.5+.5*sin(p.z*1.6+s*.9+2.);
 vec3 violet=vec3(.50,.22,.98), blue=vec3(.33,.45,.99), pink=vec3(1.,.50,.86), cyan=vec3(.50,.92,1.); vec3 k=mix(violet,blue,smoothstep(.2,.9,a)); k=mix(k,pink,smoothstep(.52,1.,b)*.82); k=mix(k,cyan,smoothstep(.58,1.,c)*.72);
 float core=pow(max(0.,1.-length(q-vec2(-.08,.10))*.92),1.5); k=mix(k,vec3(1.,.97,1.),core*(.36+.34*v)); k*=.90+.16*q.y; k=mix(k,violet*.72,smoothstep(.45,.95,f)*.62); k+=vec3(.75,.62,1.)*smoothstep(.70,1.,f)*.55; k=mix(k,violet*.80,lid*.75);
 vec3 h=texture2D(cap,q*.485+.5).rgb; k+=smoothstep(.32,.95,h)*.42*(1.-lid*.8); gl_FragColor=vec4(k,1.); }`});
/** Look 2: the light that listens (the ball he likes at the bottom of version 2) gets a face, gloves, a headset and sneakers. Quick, curious, a little cheeky. */
export const light={ key:'light', height:1.62, speed:1.5, reach:.50, clear:[.80,1.1], scale:1.24,
  build(a){ const {caps:c,geo}=a.env, g=geo.light, m={glow:glow(c.soft),lid:glow(c.soft),white:cloth(c.gloss),glove:cloth(c.glove,{ao:[.55,.48,.75]}),pur:cloth(c.purple),dark:cloth(c.black),shine:cloth(c.dark),ink:cloth(c.purple,{tint:[.42,.38,.62]}),gold:cloth(c.gold)}; m.lid.uniforms.lid.value=1; this.m=m;
    const h=a.head; h.position.set(0,HY,0); const add=(p,k,mt,dy=0)=>{ const x=new T.Mesh(g[k],mt); x.position.y=dy; p.add(x); return x; };
    const b=new T.Mesh(new T.SphereGeometry(R,64,48),m.glow); b.scale.set(1,.965,.97); h.add(b); this.ball=b;
    add(h,'band',m.white,-HY); add(h,'cups',m.white,-HY); add(h,'pads',m.dark,-HY); add(h,'ring',m.pur,-HY); add(h,'boom',m.dark,-HY); add(h,'mic',m.dark,-HY);
    this.eyes=new Eyes(h,{x:.200,y:.125,z:.468,r:.165,sc:[.90,1.18,.80],iris:[.30,.13,.62],size:.70,lid:m.lid,tilt:.30});
    this.brows=[-1,1].map(sd=>{ const x=new T.Mesh(g.brow,m.ink); x.scale.set(sd*1.12,1.15,1); x.position.set(sd*.215,.375,.485); x.rotation.y=sd*.30; h.add(x); return x; });
    this.cheeks=[-1,1].map(sd=>{ const q=new T.Mesh(new T.CircleGeometry(.085,28),new T.ShaderMaterial({transparent:true,depthWrite:false,vertexShader:'varying vec2 u; void main(){u=uv*2.-1.; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'varying vec2 u; void main(){ gl_FragColor=vec4(1.,.42,.70,.55*pow(max(0.,1.-length(u)),1.2)); }'})); q.position.set(sd*.375,-.095,.500); q.rotation.set(.10,sd*.62,0); q.renderOrder=2; h.add(q); return q; });
    this.mouth=new Mouth(a.env,h,a.env.patch.light,{z:.008,draw:(x,w,hh,s)=>lips(x,w,hh,{...s,open:s.open},{lip:'#3b1a8f',inside:'#2a0f5e',tongue:'#ff7ab8',scale:.86,cy:.40})}); this.mouth.mesh.position.y=-HY;
    const bow=new T.Mesh(g.bow,m.pur); bow.position.set(0,-.515,.395); bow.rotation.x=.80; bow.scale.setScalar(1.05); h.add(bow);
    this.hat=new T.Mesh(g.hat,cloth(c.gloss,{tint:[1.28,.93,.22],ao:[.62,.42,.18]})); this.hat.position.set(0,.50,-.05); this.hat.rotation.x=-.10; h.add(this.hat);
    this.feet=[-1,1].map(sd=>{ const f=new T.Group(); f.add(new T.Mesh(g.upper,m.pur),new T.Mesh(g.rub,m.white),new T.Mesh(g.toe,m.white),new T.Mesh(g.lace,m.white)); a.root.add(f); return f; });
    a.handMeshes(m.glove,geo.gloves,1.05); for(const hd of a.hands){ const cu=new T.Mesh(withAO(new T.TorusGeometry(.066,.034,14,30)),m.glove); cu.rotation.x=Math.PI/2; cu.position.y=-.040; hd.g.add(cu); const r=new T.Mesh(withAO(new T.TorusGeometry(.076,.014,8,30)),m.pur); r.rotation.x=Math.PI/2; r.position.y=-.004; hd.g.add(r); } },
  shoulder:sd=>V(sd*.60,.95,.20), high:sd=>V(sd*.86,1.27,.30), front:sd=>V(sd*.60,.58,.66), pocket:sd=>V(sd*.66,1.02,.16), pants:sd=>V(sd*.62,.62,-.35), lipsAt:sd=>V(sd*.46,.56,.80), corner:sd=>[V(sd*.12,-.205,.585),V(sd*.60,.05,.80)], selfie:sd=>V(sd*.74,1.00,.66), chin:sd=>V(sd*.20,.36,.72), belly:sd=>V(sd*.42,.46,.60),
  idle(a,t,w,b,sw){ t.y=.05+.030*Math.sin(w*2.3); t.sq=1+.018*Math.sin(w*2.3+1.2); t.lean=sw*.05; for(const i of[0,1]){ const sd=i?1:-1; a.hand(i,V(sd*(.80+.015*b),.62+.035*Math.sin(w*2.3-.7+i*.5),.24),V(sd*.16,-1,.30),V(-sd,-.1,.45),'open',60); } },
  walk(a,t,v,dt){ const sp=Math.abs(v), w=clamp(sp/.5); this.w=w; if(w>.03) a.phase+=dt*2.05*mix(.7,1,w); const u=(a.phase%1), sg=Math.sign(v); if(w>.03){ const air=u<.68, k=u/.68; t.y=air?.34*4*k*(1-k)*w:0; t.sq=air?1+.10*Math.sin(k*Math.PI)*w:1-.20*Math.sin((u-.68)/.32*Math.PI)*w; t.yaw+=sg*.62*w; t.hy-=sg*.30*w; t.lean+=-sg*.14*w; for(const i of[0,1]){ const sd=i?1:-1; a.hand(i,V(sd*.84,.72+.22*Math.cos(u*6.28)*w,.20),V(sd*.75,-.2,.35),V(-sd*.2,-.9,.3),'wave',110); } } this.air=w; },
  pose(a,s,dt){ const y=Math.max(0,s.y.x), m=this.m; m.glow.uniforms.t.value=m.lid.uniforms.t.value=a.time; m.glow.uniforms.v.value=mix(m.glow.uniforms.v.value,clamp(s.open.x*1.6),.3); const q=s.sq.x; for(const i of[0,1]){ const sd=i?1:-1, f=this.feet[i], up=this.w>.1; f.position.set(sd*.215,up?.06+Math.min(0,(q-1)*.2):-y*.55+.10,.05); f.position.y+=up?.0:0; f.rotation.set(up?clamp(y*1.6,0,.6)*(i?1:.55):-.0,sd*.34,0); }
    a.torso.position.y+= (q-1)*.55; const wk=a.winkS||0; a.winkS=0; this.eyes.set(s.gx.x,s.gy.x,s.lid.x,s.low.x,wk); this.brows.forEach((b,i)=>{ const sd=i?1:-1, v=i?s.br.x:s.bl.x; const y=Math.min(.50,.375+v*.9); b.position.set(sd*.215,y,Math.sqrt(R*R*.95-y*y-.046)+.028); b.rotation.x=-(y-.375)*1.4; b.rotation.z=-sd*(s.ba.x-.14+v*1.4); });
    const hk=s.hat.x; this.hat.visible=hk>.02; this.hat.scale.setScalar(1.0*Math.max(.01,hk)); this.hat.position.y=.50+(1-Math.min(1,hk))*.6;
    this.mouth.set({open:clamp(s.open.x),wide:s.wide.x,round:s.round.x,smile:s.smile.x*1.15}); },
  shadow:a=>{ const y=Math.max(0,a.s.y.x); return [.72-.25*y,.30-.1*y,clamp(.52-.5*y,.12,1)]; } };
