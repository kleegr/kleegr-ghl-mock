/**
 * The points of light, drawn by the graphics chip. Where a point is, is only worked out from the time and a few numbers, never from where it was a moment ago: so thousands of them cost the computer
 * nothing, and it looks the same with sixty pictures a second and with twenty. All in pixels of the glass.
 */
export const VERTEX = `
precision highp float;
attribute vec3 aS; attribute vec4 aR; attribute vec2 aI;
uniform vec2 uRes, uC, uLook; uniform float uR, uT, uSpin, uTalk, uHear, uThink, uLag, uFlyers, uBurst, uTap, uDot, uFade; uniform vec4 uBox[4]; uniform float uAt[4];
varying vec4 vC;
const float PI = 3.14159265;
vec2 turn(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(p.x * c - p.y * s, p.x * s + p.y * c); }
/* once around a box, rounded a little by the jitter */
vec2 edge(vec4 b, float u) { float l = 2. * (b.z + b.w), d = fract(u) * l; if (d < b.z) return b.xy + vec2(d, 0.); d -= b.z; if (d < b.w) return b.xy + vec2(b.z, d); d -= b.w; if (d < b.z) return b.xy + vec2(b.z - d, b.w); return b.xy + vec2(0., b.w - (d - b.z)); }
float ease(float p) { return p < .5 ? 4. * p * p * p : 1. - pow(-2. * p + 2., 3.) / 2.; }
void main() {
  float t = uT - uLag, ring = step(.5, aI.y), depth, a;
  /* at home: a ball that breathes. It talks: its skin moves with the voice. It listens: ripples run into it. It thinks: it becomes a fast flat whirl */
  vec3 s = aS; s.xz = turn(s.xz, uSpin + aR.y * .35 * uThink); s.yz = turn(s.yz, .28 + .1 * sin(t * .5));
  float inner = aR.x < .22 ? .35 + .6 * aR.y : 1., r = 1. + .022 * sin(t * 1.7 + aS.y * 3.) + .014 * sin(t * 2.6 + aS.x * 5.);
  r += uTalk * (.17 * sin(t * 9. + aS.y * 5. + aS.x * 2.) + .11 * sin(t * 17. - aS.x * 7. + aS.z * 4.) + .1);
  r += uHear * .13 * sin(t * 8. + (1. - abs(s.z)) * 11.);
  float o = uBurst < 4. ? min(uBurst * 7., 1.) * exp(-uBurst * 2.3) * (.35 + 2.1 * aR.y * aR.y) : 0.; r += o;
  vec3 h = s * r * inner; h.y *= 1. - .72 * uThink; h.xz *= 1. + .22 * uThink; h.xy = turn(h.xy, o * (aR.z - .3) * 1.6 - .32 * uThink);
  depth = (s.z + 1.) * .5; a = .22 + .72 * depth;
  if (ring > .5) { float g = aR.z * 2. * PI + t * (.75 + .5 * aR.w) * (1. + 1.6 * uThink), w = 1.3 + .2 * aR.x + o * .8; vec2 q = turn(vec2(cos(g), sin(g) * .3) * w, -.38 + .07 * sin(t * .4)); h = vec3(q, sin(g)); depth = (sin(g) + 1.) * .5; a = sin(g) > 0. ? .9 : .2; }
  vec2 home = uC + h.xy * uR + uLook * uR * .06 * (.4 + depth), at = home; float air = 0., there = 0.;
  if (aI.x < uFlyers) for (int k = 0; k < 4; k++) {
    if (uAt[k] < 0.) continue; float p = clamp((t - uAt[k] - aR.z * .2) / (.34 + .3 * aR.w), 0., 1.); if (p <= 0.) continue; float e = ease(p); vec2 to = home; float on = 0.;
    if (uBox[k].z > 0.) { float dir = aR.y > .5 ? 1. : -1.; to = edge(uBox[k], aI.x / uFlyers + dir * t * (.035 + .05 * aR.x)) + (aR.xw - .5) * uDot * (2.2 + 5. * step(.86, aR.z) * (.5 + .5 * sin(t * 5. + aR.y * 40.))); on = 1.; }
    vec2 d = to - at; float l = length(d), up = sin(PI * e); at = mix(at, to, e) + vec2(-d.y, d.x) * up * (.05 + .22 * (aR.x - .35)) + turn(vec2(up * min(l, uR * 2.) * .09, 0.), e * 9. + aR.y * 6.28); air = max(air * (1. - e), up); there = mix(there, on, e);
  }
  float tap = uTap < .5 ? (1. - uTap * 2.) * there : 0.;
  /* the colours flow over it: violet and blue, light blue at the edge while it listens, pink while it talks */
  float f = .5 + .5 * sin(aS.y * 2.4 + t * .5 + aS.x * 1.4), z = fract(aR.w * 7.); vec3 c = mix(vec3(.43, .24, .96), vec3(.28, .45, .98), smoothstep(.25, .85, f + (aR.x - .5) * .5));
  c = mix(c, vec3(.13, .72, .95), clamp(step(.8, z) + uHear * .75 * step(.35, z), 0., 1.) * .9); c = mix(c, vec3(.93, .29, .62), clamp(step(z, .07) + uTalk * 1.3 * step(z, .22), 0., 1.) * .95); c = mix(c, vec3(.62, .36, .98), step(.3, z) * step(z, .42) * .8);
  c = mix(c, vec3(.55, .2, 1.), there * .55); a = mix(a, .95, max(there, air)); a *= uLag > 0. ? air * (.5 - uLag * 3.2) : 1.;
  vec2 clip = (at / uRes) * 2. - 1.; gl_Position = vec4(clip.x, -clip.y, 0., 1.);
  gl_PointSize = max(1.2, uDot * (.62 + .75 * aR.w) * mix(.55 + .75 * depth, 1.05, there) * (1. + .5 * air + .9 * tap) * (ring > .5 ? .85 : 1.)); vC = vec4(c, clamp(a, 0., 1.) * uFade);
}`;
export const FRAGMENT = `
precision mediump float; varying vec4 vC;
void main() { float d = length(gl_PointCoord - .5) * 2.; float a = smoothstep(1., .5, d) * vC.a; gl_FragColor = vec4(mix(vC.rgb, vec3(1.), .22 * smoothstep(.6, 0., d)) * a, a); }`;

/** aS: where on the ball. aR: four numbers of its own. aI: its place in the row (0 to the end), and whether it runs in the ring around it. The first ones fly, spread over the whole ball. */
export function points(n: number, ring: number): Float32Array {
  const l = new Float32Array(n * 9); let seed = 7; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; let step = Math.max(3, Math.round(n * 0.618)); const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a); while (gcd(step, n) > 1) step++;
  for (let i = 0; i < n; i++) { const j = (i * step) % n, y = 1 - (2 * (j + 0.5)) / n, r = Math.sqrt(1 - y * y), a = j * 2.399963; l.set([Math.cos(a) * r, y, Math.sin(a) * r, rnd(), rnd(), rnd(), rnd(), i, i >= n - ring ? 1 : 0], i * 9); } return l;
}
