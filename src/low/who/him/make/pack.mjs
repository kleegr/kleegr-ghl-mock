/* One look = one string: all its shapes and light studies, small. node make/pack.mjs <folder with the .bin files> <folder with the .webp studies>
   Shapes: triangles walked from neighbour to neighbour, corners numbered as they come, places in 4096 steps, only differences written, high and low bytes apart, then gzip. figure/kit.js `open` reads it. */
import fs from 'node:fs'; import path from 'node:path'; import { gzipSync } from 'node:zlib';
const [, , BIN, CAP = path.join(import.meta.dirname, 'cap')] = process.argv, OUT = path.join(import.meta.dirname, '..');
const read = (f) => { const b = fs.readFileSync(path.join(BIN, f + '.bin')), n = b.readUInt32LE(0), head = JSON.parse(b.subarray(4, 4 + n)), out = {}; for (const k in head) { const h = head[k]; let o = 4 + n + h.o; const u16 = (c) => { const a = new Uint16Array(c); for (let i = 0; i < c; i++) a[i] = b.readUInt16LE(o + i * 2); o += c * 2; return a; }; const q = u16(h.nv * 3), t = u16(h.nt * 3), nn = new Int8Array(b.subarray(o, o + h.nv * 3)); o += h.nv * 3; out[k] = { lo: h.lo, s: h.s, nv: h.nv, nt: h.nt, q, t, n: nn, a: new Uint8Array(b.subarray(o, o + h.nv)) }; } return out; };
function walk(m) { // neighbours first
  const { t, nv, nt } = m, at = Array.from({ length: nv }, () => []); for (let i = 0; i < nt; i++) for (let j = 0; j < 3; j++) at[t[i * 3 + j]].push(i); const used = new Uint8Array(nt), num = new Int32Array(nv).fill(-1), order = [], T = []; let next = 0, seed = 0; const q = [];
  const take = (i) => { used[i] = 1; const v = [t[i * 3], t[i * 3 + 1], t[i * 3 + 2]]; let r = 0; const nums = v.map((x) => num[x]); if (nums.some((x) => x < 0)) r = [0, 1, 2].find((k) => nums[k] >= 0 && nums[(k + 2) % 3] < 0) ?? 0; for (let k = 0; k < 3; k++) { const x = v[(r + k) % 3]; if (num[x] < 0) { num[x] = next++; order.push(x); } T.push(num[x]); } q.push(i); };
  for (;;) { while (seed < nt && used[seed]) seed++; if (seed >= nt) break; take(seed); while (q.length) { const i = q.shift(); for (let j = 0; j < 3; j++) { const a = t[i * 3 + j], b = t[i * 3 + ((j + 1) % 3)]; for (const x of at[a]) if (!used[x] && at[b].includes(x)) take(x); } } }
  for (let v = 0; v < nv; v++) if (num[v] < 0) { num[v] = next++; order.push(v); }
  return { T, order };
}
const zig = (d) => { d = (d << 16) >> 16; return ((d << 1) ^ (d >> 15)) & 0xffff; }, zig8 = (d) => { d = (d << 24) >> 24; return ((d << 1) ^ (d >> 7)) & 0xff; };
function small(m) {
  const { T, order } = walk(m), { nv, nt } = m, W = nt * 3 + nv * 3, wide = new Uint16Array(W), low = new Uint8Array(nv * 4); let top = 0; T.forEach((x, i) => { wide[i] = top - x; if (x === top) top++; }); // 0 = a new corner
  for (let c = 0; c < 3; c++) { let p = 0; for (let i = 0; i < nv; i++) { const v = Math.round((m.q[order[i] * 3 + c] / 65535) * 4095); wide[nt * 3 + c * nv + i] = zig(v - p); p = v; } } for (let c = 0; c < 4; c++) { let p = 0; for (let i = 0; i < nv; i++) { const v = c < 3 ? Math.round(m.n[order[i] * 3 + c] / 3) : m.a[order[i]] >> 3; low[c * nv + i] = zig8(v - p); p = v; } }
  const b = new Uint8Array(W * 2 + nv * 4); for (let i = 0; i < W; i++) { b[i] = wide[i] & 255; b[W + i] = wide[i] >> 8; } b.set(low, W * 2); return { b, head: [m.nv, m.nt, m.s, ...m.lo] };
}
function look(name, parts, caps, more) { const head = { geo: {}, cap: {}, ...more }, bytes = []; let at = 0; const put = (b) => { bytes.push(Buffer.from(b)); const o = at; at += b.length; return [o, b.length]; };
  for (const g in parts) { head.geo[g] = {}; for (const k in parts[g]) { const s = small(parts[g][k]); head.geo[g][k] = [put(s.b)[0], ...s.head]; } } for (const c of caps) head.cap[c] = put(fs.readFileSync(path.join(CAP, c + '.webp')));
  const j = Buffer.from(JSON.stringify(head)), n = Buffer.alloc(4); n.writeUInt32LE(j.length); const z = gzipSync(Buffer.concat([n, j, ...bytes]), { level: 9 }); fs.writeFileSync(path.join(OUT, name + '.js'), `/* made by make/pack.mjs: the shapes of this look, sculpted in make/*.py. Our own design. */\nexport default '${z.toString('base64')}';\n`); console.log(name, 'gzip', z.length, 'as text', Math.round(z.length * 4 / 3)); }
const patch = JSON.parse(fs.readFileSync(path.join(import.meta.dirname, 'patch.json'))), light = read('light');
look('man', { man: read('man'), hands: read('hands'), light: { hat: light.hat } }, ['black', 'dark', 'gloss', 'gold', 'hair', 'purple', 'skin', 'velvet', 'white'], { patch: { man: patch.man } });
look('light', { light, gloves: read('gloves') }, ['black', 'dark', 'gloss', 'glove', 'gold', 'purple', 'soft', 'white'], { patch: { light: patch.light } });
