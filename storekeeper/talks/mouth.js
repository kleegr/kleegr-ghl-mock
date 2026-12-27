/** His mouth over a film of him. place = the clip's little file, pics = the mouths painted in the clip's light.
 *  each frame: m.draw(ctx, second, {open,wide,round,on}, dt)   ctx is as big as the film (or scaled by k). */
export class Mouth{ constructor(place,pics){ this.p=place; this.i=pics; this.a=0; this.hold=9; }
  draw(g,t,v,dt=1/30,k=1){ const p=this.p, n=p.pts.length, x=Math.max(0,Math.min(n-1.001,t*p.fps)), i=Math.floor(x), f=x-i, A=p.pts[i], B=p.pts[Math.min(n-1,i+1)], q=A.map((a,j)=>(a+(B[j]-a)*f)*k);
    this.hold=v.on?0:this.hold+dt; const want=(this.hold<.7&&p.ok[i])?1:0; if(!p.ok[i]) this.a=Math.min(this.a,.0); this.a+=Math.max(-dt/.22,Math.min(dt/.10,want-this.a)); if(this.a<=.004) return;
    const c=Math.round(Math.max(0,Math.min(1,v.open*1.55))*(p.cols-1)), r=Math.round(Math.max(0,Math.min(p.rows-1,(p.rows-1)/2*(1-Math.max(0,v.wide)*1.15+v.round*1.4)))); 
    g.save(); g.globalAlpha=this.a; const cx=Math.round(p.top[0]);
    for(const [s,d,x0,x1] of [[p.left,4,0,cx],[p.right,6,cx,p.w]]){ // two halves that meet under his nose
      const [ax,ay]=p.top,[bx,by]=p.bottom,[sx,sy]=s, ux=bx-ax,uy=by-ay,wx=sx-ax,wy=sy-ay, D=ux*wy-uy*wx, U=[q[2]-q[0],q[3]-q[1]], V=[q[d]-q[0],q[d+1]-q[1]];
      const a=(U[0]*wy-V[0]*uy)/D, c2=(V[0]*ux-U[0]*wx)/D, b=(U[1]*wy-V[1]*uy)/D, d2=(V[1]*ux-U[1]*wx)/D, e=q[0]-a*ax-c2*ay, f2=q[1]-b*ax-d2*ay;
      g.setTransform(a,b,c2,d2,e,f2); const o=x0?0:.6; g.drawImage(this.i,c*p.w+x0,r*p.h,x1-x0+o,p.h,x0,0,x1-x0+o,p.h); }
    g.restore(); } }
