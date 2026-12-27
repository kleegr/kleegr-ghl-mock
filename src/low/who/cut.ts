/** Takes one colour (the green behind him) out of a film or a live picture, on the graphics chip, picture by picture. */
export interface Cut { /** The colour behind him. */ key?: string; /** How much of it goes: 0.1 only the pure one, 0.4 a lot. */ near?: number; /** The part of the picture that he's in, 0 to 1 each. */ part?: { x: number; y: number; w: number; h: number } }
const V = 'attribute vec2 p; varying vec2 u; uniform vec4 part; void main(){ vec2 q=p*.5+.5; u=vec2(part.x+q.x*part.z, part.y+(1.-q.y)*part.w); gl_Position=vec4(p,0.,1.); }';
const FR = `precision mediump float; varying vec2 u; uniform sampler2D t; uniform vec3 key; uniform float near;
vec2 cc(vec3 c){ return vec2(-.169*c.r-.331*c.g+.5*c.b, .5*c.r-.419*c.g-.081*c.b); }
void main(){ vec3 c=texture2D(t,u).rgb; float d=distance(cc(c),cc(key)), a=smoothstep(near*.7,near*1.2,d);
  if(key.g>key.r&&key.g>key.b){ /* the green that shines on his edges goes, his own small green lights stay: they're bright, and far from the green behind him */ float m=max(c.r,c.b), l=dot(c,vec3(.299,.587,.114)); c.g=min(c.g,m+max(0.,c.g-m)*smoothstep(near*1.1,near*1.9,d)*smoothstep(.34,.6,l)); }
  gl_FragColor=vec4(c*a,a); }`;
/** Takes the colour out of every new picture of `v` and draws the rest on `c`. Gives back how to stop. */
export function cutOut(v: HTMLVideoElement, c: HTMLCanvasElement, f: Cut, first: () => void): () => void {
  const g = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); if (!g) return () => undefined;
  const make = (k: number, s: string) => { const x = g.createShader(k)!; g.shaderSource(x, s); g.compileShader(x); return x; }, p = g.createProgram()!; g.attachShader(p, make(g.VERTEX_SHADER, V)); g.attachShader(p, make(g.FRAGMENT_SHADER, FR)); g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]] as const) g.texParameteri(g.TEXTURE_2D, k, x);
  const n = parseInt((f.key ?? '#00ff00').slice(1), 16), q = f.part ?? { x: 0, y: 0, w: 1, h: 1 }; g.uniform3f(g.getUniformLocation(p, 'key'), (n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); g.uniform1f(g.getUniformLocation(p, 'near'), f.near ?? 0.22); g.uniform4f(g.getUniformLocation(p, 'part'), q.x, q.y, q.w, q.h);
  let on = true, came = false, raf = 0, old = -1; const every = typeof (v as { requestVideoFrameCallback?: unknown }).requestVideoFrameCallback === 'function';
  const draw = () => {
    if (!on) return; const W = Math.round(v.videoWidth * q.w), H = Math.round(v.videoHeight * q.h);
    if (W && H && v.readyState >= 2 && (every || v.currentTime !== old)) { old = v.currentTime; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } g.viewport(0, 0, W, H); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); if (!came) { came = true; first(); } }
    next();
  }, next = () => { if (every) (v as unknown as { requestVideoFrameCallback(f: () => void): number }).requestVideoFrameCallback(draw); else raf = requestAnimationFrame(draw); };
  next(); return () => { on = false; cancelAnimationFrame(raf); g.getExtension('WEBGL_lose_context')?.loseContext(); };
}
