import * as T from 'three';
import {V,clamp,mix,open} from './kit.js';
import {Stage} from './stage.js';
import {Lips} from './voice.js';
import {man} from './man.js';
import {light} from './light.js';
/** what of him one has to see: how wide and high his window is, how deep his feet stand in it, how tall he is and how wide when he rests. In his own units */
const LOOKS={ man:{look:man,w:2.36,h:2.70,ground:.17,tall:2.13,wide:1.08}, light:{look:light,w:2.62,h:2.24,ground:.17,tall:1.66,wide:1.86} };
const el=(tag,css,into)=>{ const e=document.createElement(tag); e.style.cssText='position:absolute;left:0;top:0;pointer-events:none;'+css; into?.append(e); return e; };
/** The one who's drawn. Everything in the box's own units (1080 = the whole width of the glass). He knows nothing about Kleegr, voices or cameras: life.ts tells him. */
export class Figure{
  static async make(box,name,text){ const d=await open(text), caps={}; await Promise.all(Object.keys(d.cap).map(async n=>{ const i=new Image(), u=URL.createObjectURL(new Blob([d.cap[n]],{type:'image/webp'})); i.src=u; await i.decode(); URL.revokeObjectURL(u); const t=new T.Texture(i); t.needsUpdate=true; caps[n]=t; })); return new Figure(box,name,{...d,caps}); }
  constructor(box,name,{geo,caps,patch}){ this.box=box; this.name=name; const L=this.L=LOOKS[name];
    this.canvas=el('canvas','will-change:transform',box); const R=this.R=new T.WebGLRenderer({canvas:this.canvas,alpha:true,antialias:true,stencil:false,powerPreference:'high-performance'}); R.outputColorSpace=T.LinearSRGBColorSpace; R.setClearColor(0,0); R.setPixelRatio(1);
    const blank=new T.DataTexture(new Uint8Array([222,205,255,255]),1,1); blank.needsUpdate=true; this.blank=blank;
    this.stage=new Stage({caps,geo,patch,blank,canvasTexture(w,h){ const c=document.createElement('canvas'); c.width=w; c.height=h; const x=c.getContext('2d',{willReadFrequently:true}), t=new T.CanvasTexture(c); t.generateMipmaps=false; t.minFilter=T.LinearFilter; return {texture:t,ctx:x,upload(){ t.needsUpdate=true; }}; }},L.look,{W:L.w*400,H:L.h*400,ground:L.ground*400,unit:400,follow:true});
    const a=this.actor=this.stage.actor; a.far=true; this.lips=new Lips(); this.q=1; this.live=true; this.slow=1; this.took=[]; this.gaps=[]; this.at=0; this.cool=0; this.raises=2; this.ms=0; this.gap=0;
    // the long part of the stick: three thin strips and the tip, moved by the screen itself
    const w=this.stick=el('div','display:none;width:0;height:0;transform-origin:0 0;will-change:transform',box); this.cuts=[.0122,.0100,.0080].map((r,i)=>{ const e=el('i','height:100px;transform-origin:50% 0;will-change:transform;background:linear-gradient(90deg,#a99bd0,#efe9fb 26%,#fff 46%,#f6f2ff 62%,#b4a6da)',w); e.dataset.r=r; return e; });
    this.halo=el('i','border-radius:50%;will-change:transform,opacity;background:radial-gradient(closest-side,rgb(148 64 250/.75),rgb(148 64 250/.22) 55%,transparent)',w); this.ball=el('i','border-radius:50%;background:radial-gradient(circle at 36% 30%,#e3b8ff 0,#9d45fb 38%,#6a24d8 100%)',w); this.ring=el('i','border-radius:50%;opacity:0;box-shadow:0 0 0 5px #8b2ff0',w); }
  /** his room: home and floor = where his feet rest, tall = how high he may be, k = one unit in pixels */
  fit({home,floor,tall,k}){ const L=this.L, unit=Math.min(tall/L.tall,2*home/L.wide); if(this.unit===unit&&this.home===home&&this.floor===floor&&this.k===k) return; Object.assign(this,{home,floor,k,unit}); this.sharp(true); }
  /** as sharp as this screen can bear */
  sharp(fresh){ const L=this.L,u=this.unit, w=L.w*u, h=L.h*u, d=Math.min(globalThis.devicePixelRatio||1,2.5)*this.k, most=1.35e6; if(fresh){ this.stage.fit(w,h,L.ground*u,u); this.canvas.style.width=w+'px'; this.canvas.style.height=h+'px'; this.top=this.floor-h+L.ground*u; for(const c of this.cuts){ const x=2.12*c.dataset.r*u; c.style.width=x+'px'; c.style.left=-x/2+'px'; } const b=.054*u, g=.30*u; for(const [e,x] of[[this.ball,b],[this.halo,g],[this.ring,b*1.5]]){ e.style.width=e.style.height=x+'px'; e.style.left=e.style.top=-x/2+'px'; } }
    const s=Math.min(d,Math.sqrt(most/(w*h)))*this.q; this.R.setSize(Math.round(w*s),Math.round(h*s),false); this.px=this.canvas.width*this.canvas.height; }
  /** where he stands, in units */
  get x(){ return this.home+this.actor.s.x.x*this.unit; } set x(v){ this.actor.s.x.set((v-this.home)/this.unit); }
  walk(x){ const to=(x-this.home)/this.unit; if(Math.abs(to-this.actor.s.x.x)>.06) this.actor.walkTo=to; }
  get walks(){ return this.actor.walkTo!=null; }
  get left(){ return this.x-this.L.w*this.unit/2; }
  /** f gives the spot {x, y} he points at, asked in every picture. null = nothing */
  aim(f){ this.spot=f; if(!f) this.actor.target=null; else this.look_(); }
  look_(){ const p=this.spot?.(); if(p){ this.stage.pointAt(p.x-this.left,p.y-this.top); this.goal=p; } return p; }
  /** where the tip is now, or null */
  get tip(){ const a=this.actor; if(!a.tipNow||!(a.is('point')||a.is('stick'))) return null; const q=this.stage.px(a.tipNow); return {x:q[0]+this.left,y:q[1]+this.top}; }
  /** how far the tip still is from what he points at */
  get off(){ const t=this.tip; return t&&this.goal&&this.actor.s.stick.x>.7?Math.hypot(t.x-this.goal.x,t.y-this.goal.y):1e9; }
  tap(){ this.actor.tapped=this.actor.time; this.ring.animate?.([{transform:`translate3d(0,${this.long}px,0) scale(.4)`,opacity:1},{transform:`translate3d(0,${this.long}px,0) scale(3.4)`,opacity:0}],{duration:420,easing:'ease-out'}); }
  /** his mouth out of the sound itself: the newest samples */
  hears(x,rate,dt){ this.mouth(this.lips.hear(x,rate,dt)); }
  /** only how loud it is, 0 to 1: then he makes the rest up */
  loud(v,dt){ const m=this.m||={o:0,w:0,r:0,W:.2,Q:.1,p:0,q:9}; if(v>m.p+.05&&m.o<.3){ m.W=Math.random()*.9-.2; m.Q=Math.random()*.6-.15; } m.p=mix(m.p,v,.4); const to=v>.03?clamp(Math.pow(v,.65)*1.05):0; m.o=mix(m.o,to,1-Math.exp(-dt/(to>m.o?.03:.06))); m.w=mix(m.w,v>.03?m.W:0,1-Math.exp(-dt*14)); m.r=mix(m.r,v>.03?Math.max(0,m.Q):0,1-Math.exp(-dt*14)); m.q=v>.03?0:m.q+dt; this.mouth({open:m.o,wide:m.w,round:m.r,on:m.q<.25}); }
  mouth(v){ const a=this.actor; a.vis=v; a.speaking=v.on?1:0; }
  shut(){ this.lips=new Lips(); this.m=null; this.mouth({open:0,wide:0,round:0,on:false}); }
  /** a picture (canvas, video, image) on his phone's glass */
  picture(c){ const u=this.actor.screen.material.uniforms; if(u.map.value!==this.blank) u.map.value.dispose(); if(!c){ u.map.value=this.blank; return; } const t=new T.CanvasTexture(c); t.generateMipmaps=false; t.minFilter=T.LinearFilter; u.map.value=t; }
  start(each){ this.each=each; const f=t=>{ this.raf=requestAnimationFrame(f); const gap=t-this.at, least=this.live?(this.slow>1?26:11):52; if(gap<least) return; this.at=t; if(this.live&&gap<400) this.watch(gap); this.frame(Math.min(.05,Math.max(.001,gap/1000))); }; this.raf=requestAnimationFrame(f); }
  frame(dt){ const t0=performance.now(); this.each?.(dt); if(this.spot) this.look_(); this.stage.step(dt); this.R.render(this.stage.scene,this.stage.cam); this.place(); this.ms+=(performance.now()-t0-this.ms)*.06; }
  place(){ const l=this.left; this.canvas.style.transform=`translate3d(${l.toFixed(1)}px,${this.top.toFixed(1)}px,0)`; this.moved?.(this.x,this.floor,this.unit); const w=this.actor.wand, S=this.stick; if(!w){ if(this.shown){ S.style.display='none'; this.shown=false; } return; } if(!this.shown){ S.style.display=''; this.shown=true; }
    const a=this.stage.px(w.a), b=this.stage.px(w.b), dx=b[0]-a[0], dy=b[1]-a[1], len=this.long=Math.hypot(dx,dy); S.style.transform=`translate3d(${(a[0]+l).toFixed(2)}px,${(a[1]+this.top).toFixed(2)}px,0) rotate(${(Math.atan2(dy,dx)-Math.PI/2).toFixed(5)}rad)`; const c=[0,...w.cut,1]; this.cuts.forEach((e,i)=>{ const h=(c[i+1]-c[i])*len; e.style.transform=`translate3d(0,${(c[i]*len).toFixed(1)}px,0) scaleY(${(Math.max(0,h+.6)/100).toFixed(4)})`; }); this.ball.style.transform=`translate3d(0,${len.toFixed(1)}px,0) scale(${w.tip.toFixed(3)})`; this.halo.style.transform=`translate3d(0,${len.toFixed(1)}px,0) scale(${(.9+.16*Math.sin(this.actor.time*6)).toFixed(3)})`; this.halo.style.opacity=w.light.toFixed(2); }
  /** too much for this screen: a little less sharp first, then every second picture, evenly. Never the other way round in a hurry */
  watch(gap){ const g=this.gaps; g.push(gap); if(g.length<40) return; const m=[...g].sort((p,q)=>p-q)[20]; g.length=0; this.gap=m; if(this.cool-->0) return; const least=this.slow>1?33.4:16.7; if(m>least*1.35){ if(this.q>.52){ this.q*=.82; this.sharp(); this.cool=1; } else if(this.slow===1){ this.slow=2; this.cool=2; } } else if(m<least*1.08&&this.q<1&&this.raises>0&&this.slow===1){ if((this.good=(this.good||0)+1)>8){ this.good=0; this.raises--; this.q=Math.min(1,this.q*1.12); this.sharp(); this.cool=2; } } else this.good=0; }
  end(){ cancelAnimationFrame(this.raf); this.each=null; this.R.dispose(); this.R.forceContextLoss?.(); for(const e of[this.canvas,this.stick]) e.remove(); } }
export {Lips};
