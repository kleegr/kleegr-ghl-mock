const clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
/** What his mouth does, out of the sound alone. Works on any sound: the live voice (its stream), a saved line, a call. Nothing has to be known about the words.
 *  hear(samples, rate) -> {open, wide, round, on}. About 25 times a second is enough, 60 is nicer. */
const N=512, cos=new Float32Array(N), sin=new Float32Array(N), win=new Float32Array(N), rev=new Uint16Array(N); for(let i=0;i<N;i++){ cos[i]=Math.cos(2*Math.PI*i/N); sin[i]=Math.sin(2*Math.PI*i/N); win[i]=.5-.5*Math.cos(2*Math.PI*i/(N-1)); let r=0; for(let b=0;b<9;b++) if(i>>b&1) r|=1<<(8-b); rev[i]=r; }
const re=new Float32Array(N), im=new Float32Array(N);
function fft(x){ for(let i=0;i<N;i++){ re[rev[i]]=x[i]*win[i]; im[rev[i]]=0; } for(let s=2;s<=N;s<<=1){ const h=s>>1, st=N/s; for(let i=0;i<N;i+=s) for(let j=0;j<h;j++){ const c=cos[j*st], d=-sin[j*st], a=i+j, b=a+h, tr=re[b]*c-im[b]*d, ti=re[b]*d+im[b]*c; re[b]=re[a]-tr; im[b]=im[a]-ti; re[a]+=tr; im[a]+=ti; } } }
export class Lips{ constructor(){ this.top=.02; this.o=this.w=this.r=0; this.on=false; this.quiet=1; }
  hear(x,rate,dt=1/60){ // the newest 1024 samples or so; at 48000 every second one is enough
    const step=rate>30000?2:1, sr=rate/step, buf=this.buf||=new Float32Array(N), off=Math.max(0,x.length-N*step); for(let i=0;i<N;i++) buf[i]=x[off+i*step]||0; fft(buf); const hz=sr/N, E=(a,b)=>{ let s=0; for(let i=Math.max(1,Math.round(a/hz));i<=Math.min(N/2-1,Math.round(b/hz));i++) s+=re[i]*re[i]+im[i]*im[i]; return Math.sqrt(s)/N*2; };
    const f1l=E(180,420), f1h=E(420,1000), f2l=E(1000,1700), f2h=E(1700,3200), s=E(4200,8200), v=f1l+f1h+f2l+f2h; this.top=Math.max(this.top*Math.exp(-dt/6),v,.012); const l=clamp(v/this.top), on=v>.0035&&l>.07; this.quiet=on?0:this.quiet+dt; this.on=this.quiet<.22;
    let o=0,w=0,r=0; if(on){ const jaw=f1h/(f1l+f1h+.0001), front=f2h/(f2l+f2h+.0001); o=clamp(Math.pow(l,.62)*(.30+.95*jaw)); w=clamp((front-.42)*2.2,-.3,1)*(1-.3*jaw); r=clamp((.55-jaw)*1.5)*clamp((.50-front)*2.4)*1.3; if(s>v*.55){ o=Math.min(o,.20); w=Math.max(w,.55); r=0; } }
    const k=(a,b,u,d)=>a+(b-a)*(1-Math.exp(-dt/(b>a?u:d))); this.o=k(this.o,o,.030,.065); this.w=k(this.w,w,.05,.08); this.r=k(this.r,clamp(r),.05,.08); return {open:this.o,wide:this.w,round:this.r,on:this.on}; } }
