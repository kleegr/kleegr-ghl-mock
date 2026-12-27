/* The arithmetic for finding faces, nothing else: seven small loops, no library. Three builds out of it (make.sh): plain, with SIMD (Chrome 91 on), with relaxed SIMD (Chrome 114 on).
   Everything is height x width x channels, 32 bit floats. */
typedef float f4 __attribute__((vector_size(16), aligned(4)));
#define E(n) __attribute__((export_name(#n)))
#ifdef __wasm_relaxed_simd__
#include <wasm_simd128.h>
#define MAC(a, x, y) ((f4)wasm_f32x4_relaxed_madd((v128_t)(x), (v128_t)(y), (v128_t)(a)))
#else
#define MAC(a, x, y) ((a) + (x) * (y))
#endif
#ifdef __wasm_simd128__
#include <wasm_simd128.h>
static inline f4 pos(f4 x) { return (f4)wasm_f32x4_pmax(wasm_f32x4_const_splat(0), (v128_t)x); }
#else
static inline f4 pos(f4 x) { for (int i = 0; i < 4; i++) if (x[i] < 0) x[i] = 0; return x; }
#endif
#define S(x) ((f4){(x), (x), (x), (x)})
#define L(p) (*(const f4 *)(p))

/* 1 x 1: n points, ci channels in, co out. w: blocks of four outs, [co/4][ci][4]; b padded to fours. */
E(pw) void pw(const float *in, float *out, const float *w, const float *b, int n, int ci, int co, int act) {
  int full = co & ~3;
  for (int c = 0; c < co; c += 8) {
    const float *w0 = w + c * ci, *w1 = w0 + 4 * ci; int two = c + 4 < co, r0 = co - c < 4 ? co - c : 4, r1 = two ? (co - c - 4 < 4 ? co - c - 4 : 4) : 0;
    f4 b0 = L(b + c), b1 = two ? L(b + c + 4) : S(0); int p = 0;
    if (r0 == 4 && (r1 == 4 || !two)) for (; p + 4 <= n; p += 4) {
      const float *x0 = in + p * ci, *x1 = x0 + ci, *x2 = x1 + ci, *x3 = x2 + ci; float *o = out + p * co + c;
      if (two) {
        f4 a0 = b0, a1 = b1, c0 = b0, c1 = b1, d0 = b0, d1 = b1, e0 = b0, e1 = b1;
        for (int i = 0; i < ci; i++) { f4 u = L(w0 + 4 * i), v = L(w1 + 4 * i), s = S(x0[i]); a0 = MAC(a0, s, u); a1 = MAC(a1, s, v); s = S(x1[i]); c0 = MAC(c0, s, u); c1 = MAC(c1, s, v); s = S(x2[i]); d0 = MAC(d0, s, u); d1 = MAC(d1, s, v); s = S(x3[i]); e0 = MAC(e0, s, u); e1 = MAC(e1, s, v); }
        if (act) { a0 = pos(a0); a1 = pos(a1); c0 = pos(c0); c1 = pos(c1); d0 = pos(d0); d1 = pos(d1); e0 = pos(e0); e1 = pos(e1); }
        *(f4 *)o = a0; *(f4 *)(o + 4) = a1; o += co; *(f4 *)o = c0; *(f4 *)(o + 4) = c1; o += co; *(f4 *)o = d0; *(f4 *)(o + 4) = d1; o += co; *(f4 *)o = e0; *(f4 *)(o + 4) = e1;
      } else {
        f4 a0 = b0, c0 = b0, d0 = b0, e0 = b0;
        for (int i = 0; i < ci; i++) { f4 u = L(w0 + 4 * i); a0 = MAC(a0, S(x0[i]), u); c0 = MAC(c0, S(x1[i]), u); d0 = MAC(d0, S(x2[i]), u); e0 = MAC(e0, S(x3[i]), u); }
        if (act) { a0 = pos(a0); c0 = pos(c0); d0 = pos(d0); e0 = pos(e0); }
        *(f4 *)o = a0; o += co; *(f4 *)o = c0; o += co; *(f4 *)o = d0; o += co; *(f4 *)o = e0;
      }
    }
    for (; p < n; p++) {
      const float *x = in + p * ci; float *o = out + p * co + c; f4 a0 = b0, a1 = b1;
      for (int i = 0; i < ci; i++) { f4 s = S(x[i]); a0 = MAC(a0, s, L(w0 + 4 * i)); if (two) a1 = MAC(a1, s, L(w1 + 4 * i)); }
      if (act) { a0 = pos(a0); a1 = pos(a1); }
      for (int i = 0; i < r0; i++) o[i] = a0[i];
      for (int i = 0; i < r1; i++) o[4 + i] = a1[i];
    }
  }
}
/* 3 x 3, each channel for itself, c a multiple of four. zero: a row of zeros, long enough. */
E(dw) void dw(const float *in, float *out, const float *w, const float *b, int h, int wi, int c, int s, const float *zero) {
  int oh = (h + s - 1) / s, ow = (wi + s - 1) / s, pt = s == 1 ? 1 : 0, pl = pt;
  for (int y = 0; y < oh; y++) for (int x = 0; x < ow; x++) {
    const float *p[9]; int X = x * s - pl, Y = y * s - pt; float *o = out + (y * ow + x) * c;
    for (int j = 0; j < 3; j++) for (int i = 0; i < 3; i++) { int u = X + i, v = Y + j; p[j * 3 + i] = u < 0 || v < 0 || u >= wi || v >= h ? zero : in + (v * wi + u) * c; }
    for (int k = 0; k < c; k += 4) { f4 a = L(b + k); const float *q = w + k; for (int i = 0; i < 9; i++) a = MAC(a, L(p[i] + k), L(q + i * c)); *(f4 *)(o + k) = a; }
  }
}
/* The first one: 3 x 3 over the three colors, every second point. w [co/4][27][4] */
E(c3) void c3(const float *in, float *out, const float *w, const float *b, int h, int wi, int co, const float *zero) {
  int oh = h / 2, ow = wi / 2;
  for (int y = 0; y < oh; y++) for (int x = 0; x < ow; x++) {
    const float *p[9]; float *o = out + (y * ow + x) * co;
    for (int j = 0; j < 3; j++) for (int i = 0; i < 3; i++) { int u = x * 2 + i, v = y * 2 + j; p[j * 3 + i] = u >= wi || v >= h ? zero : in + (v * wi + u) * 3; }
    for (int k = 0; k < co; k += 4) { f4 a = L(b + k); const float *q = w + k * 27; for (int i = 0; i < 27; i++) a = MAC(a, S(p[i / 3][i % 3]), L(q + 4 * i)); *(f4 *)(o + k) = pos(a); }
  }
}
/* a + b, then never under zero. a may have fewer channels than b: then only the first ones get it. */
E(add) void add(const float *a, int ca, const float *b, int cb, float *out, int n) {
  for (int i = 0; i < n; i++, a += ca, b += cb, out += cb) { int k = 0; for (; k < ca; k += 4) *(f4 *)(out + k) = pos(L(a + k) + L(b + k)); for (; k < cb; k += 4) *(f4 *)(out + k) = pos(L(b + k)); }
}
E(pool) void pool(const float *in, float *out, int h, int w, int c) {
  for (int y = 0; y < h / 2; y++) for (int x = 0; x < w / 2; x++, out += c) { const float *p = in + (y * 2 * w + x * 2) * c, *q = p + w * c; for (int k = 0; k < c; k++) { float a = p[k] > p[k + c] ? p[k] : p[k + c], d = q[k] > q[k + c] ? q[k] : q[k + c]; out[k] = a > d ? a : d; } }
}
/* Twice as big, smooth, the middles of the points count. */
E(up) void up(const float *in, float *out, int h, int w, int c) {
  for (int y = 0; y < h * 2; y++) { int Y = (y - 1) >> 1, y0 = Y < 0 ? 0 : Y, y1 = Y + 1 >= h ? h - 1 : Y + 1; float fy = y & 1 ? .25f : .75f; if (Y < 0) fy = 0;
    for (int x = 0; x < w * 2; x++, out += c) { int X = (x - 1) >> 1, x0 = X < 0 ? 0 : X, x1 = X + 1 >= w ? w - 1 : X + 1; float fx = x & 1 ? .25f : .75f; if (X < 0) fx = 0;
      f4 a = S((1 - fy) * (1 - fx)), b = S((1 - fy) * fx), d = S(fy * (1 - fx)), e = S(fy * fx); const float *p = in + (y0 * w + x0) * c, *q = in + (y0 * w + x1) * c, *r = in + (y1 * w + x0) * c, *t = in + (y1 * w + x1) * c;
      for (int k = 0; k < c; k += 4) *(f4 *)(out + k) = L(p + k) * a + L(q + k) * b + L(r + k) * d + L(t + k) * e; } }
}
/* The picture (four bytes a point) into -1..1, three colors, lifted by gain. */
E(take) void take(const unsigned char *in, float *out, int n, float gain) {
  for (int i = 0; i < n; i++, in += 4, out += 3) for (int k = 0; k < 3; k++) { float v = in[k] * gain; out[k] = (v > 255.f ? 255.f : v) / 127.5f - 1.f; }
}
