/**
 * A real-looking man in his place, on video (Chaim, Dec 26, 9:57 PM: "It has to be looking a little bit more real"). Whoever makes him gives the picture, live or as a file, and it stands here without
 * its background, in his place, on every glass:
 *   import { film } from '@/low/who/film';
 *   film.show({ stream, key: '#00ff00' });                   // a live picture (WebRTC) made out of the storekeeper's, green behind him: the green is taken out here
 *   film.show({ src: url });                                 // a file that's already see-through (webm with alpha), or a plain one with `key`
 *   film.show(null);                                         // his place is empty again
 * The next picture takes over only once it runs, so he's never gone for a moment. Its sound plays only with `sound: true`: normally the voice is our own line's (assistant/line.ts).
 */
import { useEffect, useRef, useState } from 'react';
import { create } from 'zustand';
import { begin, talks } from '../shared';
import { enters, PIC, type Room } from './body';
import { mouthOn, type Mouth } from './mouth';

export interface Film {
  stream?: MediaStream; src?: string; loop?: boolean; sound?: boolean;
  /** The colour behind him, taken out. Without it: the picture is see-through by itself, or has no background that disturbs. */ key?: string;
  /** His mouth, laid over the film while he talks (mouth.ts). Works with and without `key`. */ mouth?: Mouth;
  /** How much of that colour goes: 0.1 only the pure one, 0.4 a lot. */ near?: number;
  /** The part of the picture that he stands in, 0 to 1 each. */ part?: { x: number; y: number; w: number; h: number };
  /** Made out of his own picture (1152 x 1728 or the same shape): say nothing, it lies exactly on it, with its own piece of the counter. Another man: 'waist' = cut off there, he stands behind the counter. */ cut?: 'feet' | 'waist';
}
const use = create<{ now: Film | null }>()(() => ({ now: null }));
export const film = { show(f: Film | null): void { use.setState({ now: f }); enters(f ? OnFilm : null); }, get now() { return use.getState().now; } };
if (typeof window !== 'undefined') Object.assign(window, { klFilm: film });

const V = 'attribute vec2 p; varying vec2 u; uniform vec4 part; void main(){ vec2 q=p*.5+.5; u=vec2(part.x+q.x*part.z, part.y+(1.-q.y)*part.w); gl_Position=vec4(p,0.,1.); }';
const FR = `precision mediump float; varying vec2 u; uniform sampler2D t; uniform vec3 key; uniform float near;
vec2 cc(vec3 c){ return vec2(-.169*c.r-.331*c.g+.5*c.b, .5*c.r-.419*c.g-.081*c.b); }
void main(){ vec3 c=texture2D(t,u).rgb; float d=distance(cc(c),cc(key)), a=near>0.?smoothstep(near*.55,near,d):1.; float m=max(c.r,c.b); if(near>0.&&key.g>key.r&&key.g>key.b) c.g=min(c.g,mix(m,c.g,smoothstep(near,near*2.2,d))); gl_FragColor=vec4(c*a,a); }`;
/** Takes the colour out of every new picture of `v` and draws the rest on `c`. Gives back how to stop. */
export function cutOut(v: HTMLVideoElement, c: HTMLCanvasElement, f: Film, first: () => void): () => void {
  const g = c.getContext('webgl', { premultipliedAlpha: true, alpha: true, antialias: false }); if (!g) return () => undefined;
  const make = (k: number, s: string) => { const x = g.createShader(k)!; g.shaderSource(x, s); g.compileShader(x); return x; }, p = g.createProgram()!; g.attachShader(p, make(g.VERTEX_SHADER, V)); g.attachShader(p, make(g.FRAGMENT_SHADER, FR)); g.linkProgram(p); g.useProgram(p);
  g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), g.STATIC_DRAW); g.enableVertexAttribArray(0); g.bindAttribLocation(p, 0, 'p'); g.vertexAttribPointer(g.getAttribLocation(p, 'p'), 2, g.FLOAT, false, 0, 0);
  g.bindTexture(g.TEXTURE_2D, g.createTexture()); for (const [k, x] of [[g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE], [g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE], [g.TEXTURE_MIN_FILTER, g.LINEAR], [g.TEXTURE_MAG_FILTER, g.LINEAR]] as const) g.texParameteri(g.TEXTURE_2D, k, x);
  const n = parseInt((f.key ?? '#00ff00').slice(1), 16), q = f.part ?? { x: 0, y: 0, w: 1, h: 1 }; g.uniform3f(g.getUniformLocation(p, 'key'), (n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); g.uniform1f(g.getUniformLocation(p, 'near'), f.key ? f.near ?? 0.22 : 0); g.uniform4f(g.getUniformLocation(p, 'part'), q.x, q.y, q.w, q.h);
  const lips = f.mouth ? mouthOn(g, f.mouth) : null;
  let on = true, came = false, raf = 0, old = -1; const every = typeof (v as { requestVideoFrameCallback?: unknown }).requestVideoFrameCallback === 'function';
  const draw = (_?: number, frame?: { mediaTime?: number }) => {
    if (!on) return; const W = Math.round(v.videoWidth * q.w), H = Math.round(v.videoHeight * q.h);
    if (W && H && v.readyState >= 2 && (every || v.currentTime !== old)) { old = v.currentTime; if (c.width !== W || c.height !== H) { c.width = W; c.height = H; } g.viewport(0, 0, W, H); g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, v); g.drawArrays(g.TRIANGLE_STRIP, 0, 4); lips?.(frame?.mediaTime ?? v.currentTime, v.videoWidth, v.videoHeight, q); if (!came) { came = true; first(); } }
    next();
  }, next = () => { if (every) (v as unknown as { requestVideoFrameCallback(f: typeof draw): number }).requestVideoFrameCallback(draw); else raf = requestAnimationFrame(() => draw()); };
  next(); return () => { on = false; cancelAnimationFrame(raf); g.getExtension('WEBGL_lose_context')?.loseContext(); };
}

function One({ f, r, ready }: { f: Film; r: Room; ready: () => void }) {
  const v = useRef<HTMLVideoElement>(null), c = useRef<HTMLCanvasElement>(null), [is, set] = useState<{ w: number; h: number } | null>(null), q = f.part ?? { x: 0, y: 0, w: 1, h: 1 };
  useEffect(() => {
    const e = v.current!; if (f.stream) e.srcObject = f.stream; else if (f.src) e.src = f.src; const size = () => { if (e.videoWidth) set({ w: e.videoWidth * q.w, h: e.videoHeight * q.h }); }, own = !!(f.key || f.mouth), plays = () => { if (!own) ready(); };
    e.addEventListener('loadedmetadata', size); e.addEventListener('resize', size); e.addEventListener('playing', plays); void e.play().catch(() => { e.muted = true; void e.play().catch(() => undefined); }); const off = own ? cutOut(e, c.current!, f, ready) : undefined;
    return () => { off?.(); e.pause(); e.srcObject = null; e.removeAttribute('src'); };
  }, [f]); // eslint-disable-line react-hooks/exhaustive-deps
  // a film out of his own picture (the same frame, 2:3) lies exactly where the picture lies; any other stands behind the counter's upper edge, as high as the picture's head
  const p = r.pic, own = f.cut !== 'feet' && !!is && Math.abs(is.w / is.h - PIC.W / PIC.H) < 0.02, high = (PIC.BACK - PIC.HEAD) * p.k * (f.cut === 'waist' ? 1.04 : 1), k = is ? high / is.h : 0, box = own ? { left: p.x, top: p.y, width: PIC.W * p.k, height: PIC.H * p.k } : { left: p.x + PIC.MID * p.k - (is ? is.w * k : 0) / 2, top: p.y + PIC.BACK * p.k + 6 - (is ? is.h * k : 0), width: is ? is.w * k : 0, height: is ? is.h * k : 0 }, seen = is ? undefined : ('hidden' as const);
  return <><video ref={v} playsInline autoPlay muted={!f.sound} loop={f.loop} disablePictureInPicture style={f.key || f.mouth ? { width: 1, height: 1, opacity: 0, position: 'absolute' } : { ...box, visibility: seen, objectFit: 'cover', position: 'absolute' }} />{(f.key || f.mouth) && <canvas ref={c} style={{ ...box, visibility: seen, position: 'absolute' }} />}<button type="button" data-tour="who.him" aria-label="Talk to me" onClick={() => { if (!talks()) begin(); }} style={{ ...box, position: 'absolute', pointerEvents: 'auto', background: 'none', border: 0, padding: 0, cursor: 'pointer' }} /></>;
}
/** The one that runs, and the next one behind it until it has its first picture. */
export function OnFilm(r: Room) {
  const f = use((s) => s.now), [list, set] = useState<Film[]>(f ? [f] : []); useEffect(() => { if (f) set((l) => (l.includes(f) ? l : [...l.slice(-1), f])); }, [f]);
  return <>{list.map((x, i) => <div key={key(x)} style={{ position: 'absolute', inset: 0, opacity: i === list.length - 1 && list.length > 1 ? 0.001 : 1 }}><One f={x} r={r} ready={() => set((l) => (l.indexOf(x) > 0 ? l.slice(l.indexOf(x)) : l))} /></div>)}</>;
}
const keys = new WeakMap<Film, number>(); let last = 0; const key = (f: Film) => { let n = keys.get(f); if (!n) keys.set(f, (n = ++last)); return n; };
