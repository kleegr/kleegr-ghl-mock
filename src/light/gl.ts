/** Draws the light. Knows nothing about what it does: it gets the points, the ball, the eyes and the pictures of things, and paints them on a see-through canvas. */
import type { Cut } from './shapes';
const QUAD = `attribute vec2 p; uniform vec4 at; uniform vec2 view; varying vec2 v; void main(){ v=p*at.zw; vec2 s=at.xy+p*at.zw; gl_Position=vec4(s.x/view.x*2.-1.,1.-s.y/view.y*2.,0.,1.); }`;
const HEAD = `#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec2 v;`;
/** The ball's inside: glass with slow colors in it, a glow around it, and rings that go out when it talks and come in when it hears. */
const ORB = `${HEAD} uniform float R,t,on,talk,hear,hot,ear,mind; uniform vec4 squash;
void main(){ vec2 p=v/R; p-=squash.xy*dot(p,squash.xy)*squash.z; float d=length(p); if(d>2.5) discard;
 vec3 A=vec3(.47,.17,.95),B=vec3(.19,.42,.97),C=vec3(.12,.70,.97),D=vec3(.90,.30,.80);
 vec2 q=p+.28*vec2(sin(p.y*2.6+t*.63),cos(p.x*2.9-t*.51)); float m=.5+.5*sin(q.x*2.1+q.y*1.5+t*.43), n=pow(.5+.5*sin(q.y*2.7-q.x*1.9+t*.71),3.), w=pow(.5+.5*sin(q.x*3.1+q.y*2.2-t*.57),5.);
 A=mix(A,vec3(.10,.50,.95),ear*.75); D=mix(D,C,ear); A=mix(A,vec3(.40,.16,.92),mind); vec3 c=mix(mix(mix(A,B,m),C,n*.62),D,w*.42);
 float in_=smoothstep(1.02,.93,d), z=sqrt(max(0.,1.-d*d)), rim=pow(1.-z,1.6);
 float body=in_*(.52+.36*rim); c=mix(c,vec3(1.),in_*(.42*pow(max(0.,dot(normalize(vec3(p,z+.001)),normalize(vec3(-.45,-.62,.64)))),7.)+.10*z));
 float glow=(1.-in_)*exp(-max(d-.96,0.)*3.1)*(.30+.30*hot+.12*ear)*smoothstep(2.5,1.3,d); vec3 g=mix(A,B,.5+.5*sin(p.x*1.3+p.y*.8+t*.3)); g=mix(g,C,ear*.55);
 float r=0.; if(talk+hear>.01&&d>1.){ float k=(d-1.)/1.35; r=talk*pow(.5+.5*sin((k*3.-t*1.5)*6.283),9.)*(1.-k)*(1.-k)*.30+hear*pow(.5+.5*sin((k*3.+t*1.2)*6.283),9.)*(1.-k)*k*.42; r*=step(k,1.); }
 float a=(body+glow+max(0.,r))*on; gl_FragColor=vec4(mix(mix(g,c,in_),mix(B,C,.4),r/(r+glow+body+.001))*a,a); }`;
/** One eye. All in halves of its own height. */
const EYE = `${HEAD} uniform vec2 half_,look; uniform float one,on,lid,low,arc,pupil,turn; uniform vec3 ink;
float el(vec2 p,vec2 r){ float k=length(p/r), m=length(p/(r*r)); return k*(k-1.)/max(m,.0001); }
void main(){ float s=sin(turn),k=cos(turn); vec2 p=mat2(k,-s,s,k)*v; float px=1.1/one; vec2 h=half_; float d=el(p,h);
 // cheeks push the lower lid up, tired or thinking pulls the upper one down, both are round
 float bow=p.x*p.x/(h.x*h.x); float top=(-h.y+2.*h.y*lid)-p.y+bow*h.y*.10, bot=p.y-(h.y-2.*h.y*low)-bow*h.y*.22*step(.001,low); float e=max(d,max(top,bot));
 float a=smoothstep(px,-px,e), sh=smoothstep(h.x*.6,0.,e)*(1.-a)*.34*smoothstep(.25,1.,h.y/h.x);
 vec2 c=look*vec2(h.x*.34,h.y*.32); vec2 q=p-c; vec2 pr=vec2(h.x*.66,h.y*.66)*pupil; float pd=el(q,pr), pa=smoothstep(px,-px,pd);
 vec3 w=mix(vec3(1.),vec3(.87,.85,1.),smoothstep(-.1,1.1,p.y/h.y)); w=mix(w,vec3(.74,.70,.98),smoothstep(h.y*.34,0.,-top)*step(.02,lid)*.8); vec3 i=mix(ink,vec3(.45,.25,.96),smoothstep(-.05,1.1,q.y/pr.y)*.9);
 vec3 o=mix(w,i,pa); float g1=smoothstep(px,-px,el(q-pr*vec2(-.32,-.40),pr*.36)), g2=smoothstep(px,-px,el(q-pr*vec2(.36,.40),pr*.17)); o=mix(o,vec3(1.),max(g1,g2*.85));
 vec3 sc=vec3(.17,.07,.48); vec4 open=vec4(o*a+sc*sh,a+sh);
 // glad: the eyes are two bows. Shut (below 0): the same bows upside down
 vec2 b=vec2(p.x,p.y*(arc<0.?-1.:1.))-vec2(0.,h.y*(arc<0.?.34:.52)); float bd=abs(length(b/vec2(1.,1.12))-h.x*.98); float ang=smoothstep(.10,-.10,b.y/h.x+.12); vec2 l=vec2(abs(b.x)-h.x*.975,b.y+h.x*.12); float str=mix(length(l),bd,step(b.y,-h.x*.12))-h.x*.27; float ba=smoothstep(px,-px,str), bs=smoothstep(h.x*.5,0.,str)*(1.-ba)*.34; vec4 bow_=vec4(vec3(1.)*ba+sc*bs,ba+bs);
 gl_FragColor=mix(open,bow_,abs(arc))*on; }`;
/** The mouth: a line of light that smiles, and opens as loud as it talks. `bow`: how much it smiles, `open`: how far it stands open, both in halves of its width. */
const MOUTH = `${HEAD} uniform float w,open,bow,one,on,turn; uniform vec3 ink;
void main(){ float s=sin(turn),k=cos(turn); vec2 p=mat2(k,-s,s,k)*v; float px=1.1/one, u=clamp(p.x/w,-1.,1.), c=1.-u*u, m=bow*w*.62*c, up=m-open*w*.30*c, lo=m+open*w*.86*sqrt(max(c,0.)), t=w*.115;
 float n=1./sqrt(1.+pow(bow*1.24*u,2.)); float d=max((up-p.y),(p.y-lo))*n; d=max(d,(abs(p.x)-w)); float cap=length(vec2(max(abs(p.x)-w,0.),p.y)); float o=(abs(p.x)>w?cap:max(d,0.)+min(d,0.))-t;
 float a=smoothstep(px,-px,o), i=smoothstep(px,-px,o+t*1.55)*smoothstep(.06,.26,open); vec3 in_=mix(ink,vec3(.62,.36,.98),smoothstep(.30,.95,(p.y-up)/max(lo-up,.001))*.95);
 float sh=smoothstep(w*.34,0.,o)*(1.-a)*.30; vec3 sc=vec3(.17,.07,.48); gl_FragColor=vec4(mix(vec3(1.),in_,i)*a+sc*sh,a+sh)*on; }`;
/** A rounded frame that glows softly, with a brighter spot running around it. */
const FRAME = `${HEAD} uniform vec2 half_; uniform float r,on,run; void main(){ vec2 q=abs(v)-half_+r; float d=length(max(q,0.))+min(max(q.x,q.y),0.)-r; float a=exp(-abs(d)*.16)*.30+smoothstep(1.8,.6,abs(d))*.75; a*=smoothstep(26.,10.,abs(d));
 float an=atan(v.y/half_.y,v.x/half_.x)/6.2832; float h=pow(1.-fract(an-run),6.)+pow(1.-fract(an-run+.5),6.); vec3 c=mix(vec3(.545,.24,.94),vec3(.25,.55,.93),.5+.5*sin(an*12.566+1.)); a*=on*(.42+.8*h); a=min(a,1.); gl_FragColor=vec4(c*a,a); }`;
/** p = x, y, how far, which corner */
const PIC_V = `attribute vec4 p; uniform vec2 view; uniform vec4 cell; varying vec2 v; void main(){ v=cell.xy+vec2(mod(p.w,2.),floor(p.w*.5+.01))*cell.zw; gl_Position=vec4((p.x/view.x*2.-1.)*p.z,(1.-p.y/view.y*2.)*p.z,0.,p.z); }`;
const PIC = `${HEAD} uniform sampler2D s; uniform float on,wipe,shine; uniform vec4 cell; void main(){ vec2 u=(v-cell.xy)/cell.zw; vec4 c=texture2D(s,v); float k=on*smoothstep(wipe+.08,wipe-.02,u.x); float g=smoothstep(.13,.0,abs(u.x+u.y*.35-shine))*.42; c.rgb+=g*c.a*(1.-c.rgb/max(c.a,.001)); gl_FragColor=c*k; }`;
/** A point: a small light, white in its middle. Fast ones become a line, as long as they are fast. */
const DOT_V = `attribute vec4 a; attribute vec2 b; attribute vec4 c; uniform vec2 view; uniform float px,most; varying vec4 col; varying vec3 w; varying float r;
void main(){ float l=length(b), len=min(l*1.5,46.), full=a.z*2.+len+2.; float ps=min(full*px,most); gl_PointSize=ps; r=a.z; w=vec3(l>.01?b/l:vec2(1.,0.),len); col=vec4(c.rgb,a.w/(1.+len*.022/max(a.z,.6))); gl_Position=vec4(a.x/view.x*2.-1.-(l>.01?b.x/l*len*.5/view.x*2.:0.),1.-a.y/view.y*2.+(l>.01?b.y/l*len*.5/view.y*2.:0.),0.,1.); if(a.w<.004) gl_Position=vec4(9.); }`;
const DOT = `#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\nvarying vec4 col; varying vec3 w; varying float r;
void main(){ float full=r*2.+w.z+2.; vec2 q=(gl_PointCoord-.5)*full; float s=clamp(dot(q,w.xy),-w.z*.5,w.z*.5); float d=length(q-w.xy*s); float tail=w.z>.5?.12+.88*(s/w.z+.5):1.; float a=smoothstep(r+.6,r*.35,d)*tail*col.a; float core=smoothstep(r*.62,0.,d)*.55*tail; gl_FragColor=vec4(mix(col.rgb,vec3(1.),core)*a,a); }`;

export interface Ball { x: number; y: number; r: number; on: number; talk: number; hear: number; hot: number; /** It listens, it thinks: 0 to 1 */ ear: number; mind: number; /** where it stretches to, and how much */ sx: number; sy: number; sk: number }
export interface Eye { x: number; y: number; w: number; h: number; on: number; lid: number; low: number; arc: number; pupil: number; turn: number; lx: number; ly: number }
export interface Mouth { x: number; y: number; w: number; open: number; bow: number; on: number; turn: number }
export interface Frame { x: number; y: number; w: number; h: number; r: number; on: number; run: number }
export interface Pic { cut: Cut; /** Four corners a part: x, y, how far away */ corners: Float32Array; alphas: Float32Array; on: number; wipe: number; shine: number }
export interface Paint { readonly soft: boolean; readonly name: string; size(w: number, h: number, px: number): void; clear(): void; ball(b: Ball, t: number): void; eye(e: Eye): void; mouth?(m: Mouth): void; frame(f: Frame): void; pic(p: Pic): void; dots(at: Float32Array, rgb: Uint8Array, from: number, n: number): void; end(): void }

type GL = WebGLRenderingContext;
export function paintGL(canvas: HTMLCanvasElement, given?: GL): Paint | null {
  const o = { alpha: true, antialias: false, depth: false, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: false, powerPreference: 'high-performance' } as const;
  const g = given ?? (canvas.getContext('webgl', o) as GL | null); if (!g) return null;
  const fw = g.getExtension('OES_standard_derivatives');
  const prog = (vs: string, fs: string) => {
    const mk = (k: number, s: string) => { const x = g.createShader(k)!; g.shaderSource(x, s); g.compileShader(x); if (!g.getShaderParameter(x, g.COMPILE_STATUS) && !g.isContextLost()) throw new Error(g.getShaderInfoLog(x) ?? 'shader'); return x; };
    const p = g.createProgram()!; g.attachShader(p, mk(g.VERTEX_SHADER, vs)); g.attachShader(p, mk(g.FRAGMENT_SHADER, fs)); g.bindAttribLocation(p, 0, vs.includes('attribute vec4 a;') ? 'a' : 'p'); g.linkProgram(p); const u: Record<string, WebGLUniformLocation | null> = {};
    return { p, u: (n: string) => (n in u ? u[n] : (u[n] = g.getUniformLocation(p, n))) };
  };
  type P = ReturnType<typeof prog>; let P!: { orb: P; eye: P; mouth: P; frame: P; pic: P; dot: P }, quad: WebGLBuffer, free: WebGLBuffer, bAt: WebGLBuffer, bRgb: WebGLBuffer, most = 64, tex = new Map<Cut, WebGLTexture>(), W = 1, H = 1, px = 1, room = 0;
  void fw;
  const start = () => {
    P = { orb: prog(QUAD, ORB), eye: prog(QUAD, EYE), mouth: prog(QUAD, MOUTH), frame: prog(QUAD, FRAME), pic: prog(PIC_V, PIC), dot: prog(DOT_V, DOT) };
    quad = g.createBuffer()!; g.bindBuffer(g.ARRAY_BUFFER, quad); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); free = g.createBuffer()!; bAt = g.createBuffer()!; bRgb = g.createBuffer()!; room = 0; tex = new Map();
    most = (g.getParameter(g.ALIASED_POINT_SIZE_RANGE) as Float32Array)[1]; g.disable(g.DEPTH_TEST); g.enable(g.BLEND); g.blendFunc(g.ONE, g.ONE_MINUS_SRC_ALPHA); g.clearColor(0, 0, 0, 0);
  };
  start(); canvas.addEventListener?.('webglcontextlost', (e) => e.preventDefault()); canvas.addEventListener?.('webglcontextrestored', start);
  const info = g.getExtension('WEBGL_debug_renderer_info'), name = String(g.getParameter(info ? info.UNMASKED_RENDERER_WEBGL : g.RENDERER) ?? '');
  const on = (q: P, x: number, y: number, w: number, h: number) => { g.useProgram(q.p); g.bindBuffer(g.ARRAY_BUFFER, quad); g.enableVertexAttribArray(0); g.disableVertexAttribArray(1); g.disableVertexAttribArray(2); g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0); g.uniform4f(q.u('at'), x, y, w, h); g.uniform2f(q.u('view'), W, H); };
  const strip = () => g.drawArrays(g.TRIANGLE_STRIP, 0, 4);
  const picture = (c: Cut) => {
    let t = tex.get(c); if (t) { g.bindTexture(g.TEXTURE_2D, t); return; } t = g.createTexture()!; tex.set(c, t); if (tex.size > 14) { const [k, v] = tex.entries().next().value!; g.deleteTexture(v); tex.delete(k); }
    g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, 1); g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, c.sheet); for (const [k, v] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]]) g.texParameteri(g.TEXTURE_2D, k, v);
  };
  const four = new Float32Array(16);
  return {
    soft: /swiftshader|llvmpipe|software|basic render/i.test(name), name,
    size(w, h, p) { W = w; H = h; px = p; const a = Math.max(1, Math.round(w * p)), b = Math.max(1, Math.round(h * p)); if (canvas.width !== a || canvas.height !== b) { canvas.width = a; canvas.height = b; } g.viewport(0, 0, a, b); },
    clear() { g.clear(g.COLOR_BUFFER_BIT); },
    ball(b, t) { const k = 2.5; on(P.orb, b.x, b.y, b.r * k, b.r * k); g.uniform1f(P.orb.u('R'), b.r); g.uniform1f(P.orb.u('t'), t); g.uniform1f(P.orb.u('on'), b.on); g.uniform1f(P.orb.u('talk'), b.talk); g.uniform1f(P.orb.u('hear'), b.hear); g.uniform1f(P.orb.u('hot'), b.hot); g.uniform1f(P.orb.u('ear'), b.ear); g.uniform1f(P.orb.u('mind'), b.mind); g.uniform4f(P.orb.u('squash'), b.sx, b.sy, b.sk, 0); strip(); },
    eye(e) { const q = P.eye, k = Math.max(e.w, e.h) * 1.75; on(q, e.x, e.y, k, k); g.uniform2f(q.u('half_'), e.w, e.h); g.uniform2f(q.u('look'), e.lx, e.ly); g.uniform1f(q.u('one'), px); g.uniform1f(q.u('on'), e.on); g.uniform1f(q.u('lid'), e.lid); g.uniform1f(q.u('low'), e.low); g.uniform1f(q.u('arc'), e.arc); g.uniform1f(q.u('pupil'), e.pupil); g.uniform1f(q.u('turn'), e.turn); g.uniform3f(q.u('ink'), .085, .05, .27); strip(); },
    mouth(m) { const q = P.mouth, k = m.w * 1.9; on(q, m.x, m.y, k, k); g.uniform1f(q.u('w'), m.w); g.uniform1f(q.u('open'), m.open); g.uniform1f(q.u('bow'), m.bow); g.uniform1f(q.u('one'), px); g.uniform1f(q.u('on'), m.on); g.uniform1f(q.u('turn'), m.turn); g.uniform3f(q.u('ink'), .085, .05, .27); strip(); },
    frame(f) { const q = P.frame; on(q, f.x + f.w / 2, f.y + f.h / 2, f.w / 2 + 28, f.h / 2 + 28); g.uniform2f(q.u('half_'), f.w / 2, f.h / 2); g.uniform1f(q.u('r'), Math.min(f.r, f.w / 2, f.h / 2)); g.uniform1f(q.u('on'), f.on); g.uniform1f(q.u('run'), f.run); strip(); },
    pic(p) {
      const q = P.pic, c = p.cut, n = c.thing.parts.length; g.useProgram(q.p); picture(c); g.uniform1i(q.u('s'), 0); g.uniform2f(q.u('view'), W, H); g.uniform1f(q.u('wipe'), p.wipe); g.uniform1f(q.u('shine'), p.shine); g.bindBuffer(g.ARRAY_BUFFER, free); g.enableVertexAttribArray(0); g.disableVertexAttribArray(1); g.disableVertexAttribArray(2);
      for (let i = 0; i < n; i++) { const a = p.alphas[i] * p.on; if (a < .004) continue; const u = (i % c.cols) / c.cols, v = Math.floor(i / c.cols) / c.rows, du = 1 / c.cols, dv = 1 / c.rows; for (let k = 0; k < 4; k++) { four[k * 4] = p.corners[i * 12 + k * 3]; four[k * 4 + 1] = p.corners[i * 12 + k * 3 + 1]; four[k * 4 + 2] = p.corners[i * 12 + k * 3 + 2]; four[k * 4 + 3] = k; } g.bufferData(g.ARRAY_BUFFER, four, g.STREAM_DRAW); g.vertexAttribPointer(0, 4, g.FLOAT, false, 0, 0); g.uniform4f(q.u('cell'), u, v, du, dv); g.uniform1f(q.u('on'), a); strip(); }
    },
    dots(at, rgb, from, n) {
      if (n <= 0) return; const q = P.dot; g.useProgram(q.p); g.uniform2f(q.u('view'), W, H); g.uniform1f(q.u('px'), px); g.uniform1f(q.u('most'), most);
      if (room !== at.length) { room = at.length; g.bindBuffer(g.ARRAY_BUFFER, bAt); g.bufferData(g.ARRAY_BUFFER, at.byteLength, g.DYNAMIC_DRAW); g.bindBuffer(g.ARRAY_BUFFER, bRgb); g.bufferData(g.ARRAY_BUFFER, rgb.byteLength, g.DYNAMIC_DRAW); }
      const la = 0, lb = g.getAttribLocation(q.p, 'b'), lc = g.getAttribLocation(q.p, 'c'); g.bindBuffer(g.ARRAY_BUFFER, bAt); g.bufferSubData(g.ARRAY_BUFFER, 0, at.subarray(from * 6, (from + n) * 6)); g.enableVertexAttribArray(la); g.enableVertexAttribArray(lb); g.enableVertexAttribArray(lc); g.vertexAttribPointer(la, 4, g.FLOAT, false, 24, 0); g.vertexAttribPointer(lb, 2, g.FLOAT, false, 24, 16);
      g.bindBuffer(g.ARRAY_BUFFER, bRgb); g.bufferSubData(g.ARRAY_BUFFER, 0, rgb.subarray(from * 4, (from + n) * 4)); g.vertexAttribPointer(lc, 4, g.UNSIGNED_BYTE, true, 0, 0); g.drawArrays(g.POINTS, 0, n);
    },
    end() { g.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

/** The same on a screen without WebGL: fewer points, no glass, but it lives. */
export function paint2D(canvas: HTMLCanvasElement): Paint {
  const c = canvas.getContext?.('2d') as CanvasRenderingContext2D; if (!c?.createRadialGradient) { const no = () => undefined; return { soft: true, name: 'none', size: no, clear: no, ball: no, eye: no, frame: no, pic: no, dots: no, end: no }; } let px = 1, W = 1, H = 1;
  const oval = (x: number, y: number, a: number, b: number, t: number, f: string) => { c.fillStyle = f; c.beginPath(); c.ellipse(x, y, Math.max(.1, a), Math.max(.1, b), t, 0, 7); c.fill(); };
  return {
    soft: true, name: '2d', size(w, h, p) { W = w; H = h; px = p; const a = Math.round(w * p), b = Math.round(h * p); if (canvas.width !== a || canvas.height !== b) { canvas.width = a; canvas.height = b; } }, clear() { c.setTransform(px, 0, 0, px, 0, 0); c.globalAlpha = 1; c.clearRect(0, 0, W, H); },
    ball(b) { const g = c.createRadialGradient(b.x - b.r * .3, b.y - b.r * .4, b.r * .1, b.x, b.y, b.r * 1.5); g.addColorStop(0, 'rgba(170,150,255,.45)'); g.addColorStop(.62, 'rgba(110,90,245,.5)'); g.addColorStop(1, 'rgba(110,90,245,0)'); c.globalAlpha = b.on; oval(b.x, b.y, b.r * 1.5, b.r * 1.5, 0, g as unknown as string); },
    eye(e) { c.globalAlpha = e.on; if (Math.abs(e.arc) > .5) { const up = e.arc > 0 ? 1 : -1; c.strokeStyle = '#fff'; c.lineWidth = e.w * .5; c.lineCap = 'round'; c.beginPath(); c.arc(e.x, e.y + e.h * .4 * up, e.w, Math.PI * (up > 0 ? 1.04 : .04), Math.PI * (up > 0 ? 1.96 : .96)); c.stroke(); return; } const k = Math.max(.06, 1 - e.lid - e.low * .7), y = e.y + e.h * (e.lid - e.low * .7); oval(e.x, y, e.w, e.h * k, e.turn, '#fff'); oval(e.x + e.lx * e.w * .36, y + e.ly * e.h * .34 * k, e.w * .6 * e.pupil, e.h * .6 * k * e.pupil, e.turn, '#1c1552'); if (k > .5) oval(e.x + e.lx * e.w * .36 - e.w * .2, y + e.ly * e.h * .34 - e.h * .24, e.w * .2, e.h * .2, 0, '#fff'); },
    mouth(m) { c.globalAlpha = m.on; const w = m.w, b = m.bow * w * .62; c.beginPath(); c.moveTo(m.x - w, m.y); c.quadraticCurveTo(m.x, m.y + 2 * (b - m.open * w * .3), m.x + w, m.y); c.quadraticCurveTo(m.x, m.y + 2 * (b + m.open * w * .86), m.x - w, m.y); if (m.open > .1) { c.fillStyle = '#1c1552'; c.fill(); } c.strokeStyle = '#fff'; c.lineWidth = w * .23; c.lineCap = c.lineJoin = 'round'; c.stroke(); },
    frame(f) { c.globalAlpha = f.on * .8; c.strokeStyle = '#7a4df2'; c.lineWidth = 2.5; c.strokeRect(f.x, f.y, f.w, f.h); },
    pic(p) { const t = p.cut, w = t.sheet.width / t.cols, h = t.sheet.height / t.rows; t.thing.parts.forEach((_, i) => { const a = p.alphas[i] * p.on, k = p.corners, o = i * 12; if (a < .01) return; c.save(); c.globalAlpha = a; c.transform((k[o + 3] - k[o]) / w, (k[o + 4] - k[o + 1]) / w, (k[o + 6] - k[o]) / h, (k[o + 7] - k[o + 1]) / h, k[o], k[o + 1]); const q = Math.max(0, Math.min(1, p.wipe + .05)); if (q > 0) c.drawImage(t.sheet, (i % t.cols) * w, Math.floor(i / t.cols) * h, w * q, h, 0, 0, w * q, h); c.restore(); }); },
    dots(at, rgb, from, n) { for (let i = from; i < from + n; i++) { const o = i * 6, a = at[o + 3]; if (a < .02) continue; c.globalAlpha = a; c.fillStyle = `rgb(${rgb[i * 4]},${rgb[i * 4 + 1]},${rgb[i * 4 + 2]})`; const s = at[o + 2]; c.fillRect(at[o] - s, at[o + 1] - s, s * 2, s * 2); } }, end() { /* nothing to give back */ },
  };
}
