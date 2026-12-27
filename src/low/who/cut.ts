/**
 * Takes what's behind him out of a film or a live picture, on the graphics chip, picture by picture. Two ways:
 *  - `matte: 'right'`: the film is twice as wide as he needs: at the left he, at the right the same in black and white, white where he is. Clean to the last hair, for our own clips (made by
 *    demo-system/character/clip.py out of any film of him).
 *  - `key`: one colour is behind him (green) and it's taken out here. For a live picture, where nobody can prepare anything.
 */
export interface Cut {
  /** The colour behind him. */ key?: string; /** How much of it goes: 0.1 only the pure one, 0.4 a lot. */ near?: number;
  /** His outline stands in the right half of the picture, in black and white. */ matte?: 'right';
  /** The part of the picture that he's in, 0 to 1 each. */ part?: { x: number; y: number; w: number; h: number };
}
/** How much of the film is he, across: half of it when the other half is his outline. */
export const wideOf = (f: Cut): number => (f.matte ? 0.5 : 1);

const V = 'attribute vec2 p; varying vec2 u; uniform vec4 part; void main(){ vec2 q=p*.5+.5; u=vec2(part.x+q.x*part.z, part.y+(1.-q.y)*part.w); gl_Position=vec4(p,0.,1.); }';
const MATTE = 'precision mediump float; varying vec2 u; uniform sampler2D t; void main(){ float a=smoothstep(.06,.94,texture2D(t,vec2(u.x*.5+.5,u.y)).g); gl_FragColor=vec4(texture2D(t,vec2(u.x*.5,u.y)).rgb*a,a); }';
const KEY = `precision mediump float; varying vec2 u; uniform sampler2D t; uniform vec3 key; uniform float near; uniform vec2 px;
vec2 cc(vec3 c){ return vec2(-.169*c.r-.331*c.g+.5*c.b, .5*c.r-.419*c.g-.081*c.b); }
float is(vec2 q){ return smoothstep(near*.7,near*1.2,distance(cc(texture2D(t,q).rgb),cc(key))); }
void main(){ vec3 c=texture2D(t,u).rgb; float a=is(u), b=min(min(is(u+vec2(px.x,0.)),is(u-vec2(px.x,0.))),min(is(u+vec2(0.,px.y)),is(u-vec2(0.,px.y)))); a=min(a,mix(.35,1.,b));
  if(key.g>key.r&&key.g>key.b){ /* the green that shines on his edges goes, his own small green lights stay: nothing green is beside them */ float m=max(c.r,c.b); c.g=min(c.g,mix(m,c.g,b*smoothstep(.34,.6,dot(c,vec3(.299,.587,.114))))); }
  gl_FragColor=vec4(c*a,a); }`;
/** Draws every new picture of `v` on `c`, only him. `drew` hears which second of the film that was. Gives back how to stop. */
export function cutOut(v: HTMLVideoElement, c: HTMLCanvasElement, f: Cut, first: () => void, drew: (t: number) => void = () => undefined): () => void {
  const g = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); if (!g) return () => undefined;
  const make = (k: number, s: string) => { const x = g.createShader(k)!; g.shaderSource(x, s); g.compileShader(x); return x; }, p = g.createProgram()!, at = (n: string) => g.getUniformLocation(p, n); g.attachShader(p, make(g.VERTEX_SHADER, V)); g.attachShader(p, make(g.FRAGMENT_SHADER, f.matte ? MATTE : KEY)); g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]] as const) g.texParameteri(g.TEXTURE_2D, k, x);
  const n = parseInt((f.key ?? '#00ff00').slice(1), 16), q = f.part ?? { x: 0, y: 0, w: 1, h: 1 }; g.uniform4f(at('part'), q.x, q.y, q.w, q.h); if (!f.matte) { g.uniform3f(at('key'), (n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); g.uniform1f(at('near'), f.near ?? 0.22); }
  let on = true, came = false, raf = 0, old = -1; const every = typeof (v as { requestVideoFrameCallback?: unknown }).requestVideoFrameCallback === 'function';
  const draw = (_?: number, m?: { mediaTime: number }) => {
    if (!on) return; const W = Math.round(v.videoWidth * wideOf(f) * q.w), H = Math.round(v.videoHeight * q.h);
    if (W && H && v.readyState >= 2 && (every || v.currentTime !== old)) { old = v.currentTime; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; g.uniform2f(at('px'), 1.5 / v.videoWidth, 1.5 / v.videoHeight); } g.viewport(0, 0, W, H); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); drew(m?.mediaTime ?? v.currentTime); if (!came) { came = true; first(); } }
    next();
  }, next = () => { if (every) (v as unknown as { requestVideoFrameCallback(f: typeof draw): number }).requestVideoFrameCallback(draw); else raf = requestAnimationFrame(() => draw()); };
  next(); return () => { on = false; cancelAnimationFrame(raf); g.getExtension('WEBGL_lose_context')?.loseContext(); };
}
