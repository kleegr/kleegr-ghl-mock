#!/usr/bin/env node
/** The camera's eyes, without a camera: (1) a hall with hundreds of made-up people walking, stopping, standing with their backs, in numbers only; (2) drawn people in drawn pictures through the real finder. node scripts/check-see.mjs [walk|film] */
import { load, ok, end } from './lib/load.mjs';
const m = await load(`export { Watch } from '@/see/watch'; import * as M from '@/see/engine/model'; import { bytes, open } from '@/see/engine/net'; export const net = (k) => open({ steps: M.steps, small: bytes(M.small), scale: bytes(M.scale) }, k);`), part = process.argv[2] ?? '';
let seed = 1; const rnd = () => ((seed = (seed * 1103515245 + 12345) & 0x7fffffff) / 0x7fffffff), g = () => (rnd() + rnd() + rnd() + rnd() - 2) * 0.9;
/** Somebody in the hall: where he is in meters (x along the glass, z away from it), which way he looks (0 = at the glass). Out of it the camera's view. */
const F = { wide: 0.055, usual: 0.099, narrow: 0.14 };
function play({ k = F.usual, fps = 4, secs, who, act = () => undefined, miss = 0.08, wobble = 0.12, learned }) {
  const w = new m.Watch(learned ?? 0.095), seen = []; for (let t = 0; t < secs * 1000; t += 1000 / fps * (0.8 + rnd() * 0.4)) {
    const s = t / 1000; act(w, s, t); const faces = []; for (const p of who) { const at = p(s); if (!at) continue; const [x, z, yaw = 0] = at; if (z < 0.3) continue; const f = k / z, px = 0.5 + (x / 0.16) * f, side = Math.abs(yaw); if (px < 0 || px > 1 || f < 0.024) continue; let score = f < 0.03 ? 0.55 : 0.82; if (side > 100) score = f > 0.09 ? 0.15 : 0.42; else if (side > 60) score -= 0.17; if (rnd() < miss) score = 0.2; score = Math.min(0.97, score + g() * 0.08); faces.push({ x: px + g() * f * wobble, y: 0.45 + g() * f * wobble, w: f * (1 + g() * 0.08), h: f * (1 + g() * 0.08), score, yaw: Math.max(-1, Math.min(1, yaw / 45 + g() * 0.15)), roll: 0, ear: 0.4 }); }
    if (rnd() < 0.03) faces.push({ x: rnd(), y: rnd(), w: 0.03, h: 0.03, score: 0.45 + rnd() * 0.15, yaw: g(), roll: 0, ear: 0.4 });
    for (const e of w.look(faces.sort(() => rnd() - 0.5), t, 0.6)) seen.push({ s: +s.toFixed(1), ...e });
  } return { seen, w }; }
const line = (a) => (s) => { for (let i = 1; i < a.length; i++) if (s >= a[i - 1][0] && s <= a[i][0]) { const u = (s - a[i - 1][0]) / (a[i][0] - a[i - 1][0]); return [0, 1].map((j) => a[i - 1][j + 1] + (a[i][j + 1] - a[i - 1][j + 1]) * u).concat(a[i - 1][3] ?? 0); } return null; };
const by = (s, z, v = 1.2, yaw = 85) => line([[s, -5, z, yaw], [s + 10 / v, 5, z]]), n = (r, is) => r.seen.filter((e) => e.is === is).length, txt = (r) => JSON.stringify(r.seen);
let two = 0;
if (part !== 'film') {
  for (const [cam, k] of Object.entries(F)) for (let i = 0; i < 12; i++) { seed = 100 + i * 37; const learned = k; let r;
    r = play({ k, learned, secs: 14, who: [line([[1, 2.5, 4.5, 10], [4, 0.1, 1.3, 0], [9, 0.1, 1.3, 90], [13, -4, 2.2]])] }); ok(`${cam} ${i}: comes, stops, goes`, n(r, 'came') === 1 && r.seen.find((e) => e.is === 'came').s < 6.2 && !r.seen.find((e) => e.is === 'came').many, txt(r));
    r = play({ k, learned, secs: 40, who: [by(1, 2), by(3, 1.6, 1.4), by(6, 3), by(9, 1.2, 1), by(14, 2.4), by(19, 1.8, 0.8), by(26, 2.1, 1.3)] }); ok(`${cam} ${i}: seven walk by, nobody is spoken to`, n(r, 'came') === 0 && n(r, 'passing') >= 1 && n(r, 'passing') <= 4, txt(r));
    r = play({ k, learned, secs: 12, who: [line([[1, -4, 2, 85], [3, -1.6, 2, 0], [5, 0.8, 2, 85], [8, 4.4, 2]])] }); ok(`${cam} ${i}: walks by and looks over`, n(r, 'came') === 0 && (n(r, 'passing') === 1 || (cam === 'wide' && !n(r, 'passing'))), txt(r));
    r = play({ k, learned, secs: 30, who: [line([[0, 0.5, 1.8, 180], [30, 0.5, 1.8]]), line([[0, -0.4, 2.1, 170], [30, -0.4, 2.1]])] }); ok(`${cam} ${i}: two stand with their backs`, n(r, 'came') === 0, txt(r));
    r = play({ k, learned, secs: 30, who: [line([[1, 3, 4, 0], [4, 0.3, 1.5, 0], [16, 0.3, 1.5, 90], [20, 4, 2]]), line([[1.2, 3.4, 4, 0], [4.4, -0.3, 1.6, 0], [16, -0.3, 1.6, 90], [20, 4, 2.1]])] }); ok(`${cam} ${i}: a couple, greeted once, one more small try`, n(r, 'came') === 1 && ((two += r.seen.find((e) => e.is === 'came').many ? 1 : 0), true) && n(r, 'stays') === 1 && n(r, 'left') === 1, txt(r));
    r = play({ k, learned, secs: 54, who: [line([[1, 2, 4, 0], [3, 0, 1.2, 0], [35, 0, 1.2, 90], [38, 4, 2]]), ...[6, 11, 15, 21, 26, 30].map((s) => by(s, 2, 1.2, s % 2 ? 0 : 80))], act: (w, s) => { if (s > 5 && s < 34) w.busy(true); } }); ok(`${cam} ${i}: in a talk nobody else is greeted or waved at`, r.seen.filter((e) => e.s > 5 && e.s < 34).length === 0 && n(r, 'came') === 1 && n(r, 'left') === 1, txt(r));
  }
  ok('a couple is mostly known as two', two > 28, two);
  // an unknown camera: nothing learned yet, then fingers on the glass teach it
  for (const [cam, k] of Object.entries(F)) { seed = 5; const r = play({ k, secs: 40, who: [line([[1, 2, 4, 0], [3, 0, 0.62, 0], [36, 0, 0.62]])], act: (w, s, t) => { if (s > 6 && s < 30 && s % 2 < 0.25) w.touched(t); } }); ok(`${cam}: learns its own distance`, Math.abs(r.w.k / k - 1) < 0.2, r.w.k); }
  // a whole hour of a full hall, a man of the booth beside it all the time
  for (const [cam, k] of Object.entries(F)) { seed = 11; const who = [line([[0, 1, 1.9, 0], [3600, 1, 1.9]])], stops = []; for (let s = 5; s < 3580; s += 1 + rnd() * 5) { const u = rnd(), z = 1.2 + rnd() * 3; if (u < 0.05 && s - (stops.at(-1) ?? -60) > 45) { stops.push(s); const x = -0.9 + rnd() * 1.2; who.push(line([[s, -3.5, 3.4, 20], [s + 3, x, 1.4, 0], [s + 12, x, 1.4, 90], [s + 16, 4, 2.4]])); } else who.push(by(s, z, 0.9 + rnd() * 0.7, u < 0.3 ? 0 : 85)); }
    const r = play({ k, learned: k, secs: 3600, fps: 3, who }), came = r.seen.filter((e) => e.is === 'came').map((e) => e.s), got = stops.filter((s) => came.some((c) => c > s + 2 && c < s + 12)).length, wrong = came.filter((c) => !stops.some((s) => c > s + 2 && c < s + 12)).length;
    console.log(`  an hour, ${cam}: ${who.length - 1 - stops.length} walk by, ${stops.length} stop: ${got} greeted, ${wrong} times nobody had stopped, ${n(r, 'passing')} waves`); ok(`${cam}: an hour of a full hall`, got / stops.length > 0.8 && wrong < 14, `${got} of ${stops.length}, ${wrong}`); }
}
if (part !== 'walk') {
  const { hall, shot, sow, turned } = await import('./see/film.mjs'), net = await m.net(), W = 320, H = 192, k = 0.099;
  const film = (who, secs, opt = {}, fps = 4) => { const w = new m.Watch(k), bg = hall(W, H, opt.hall ?? 3), seen = []; let gain = 1; sow(9); for (let i = 0; i < secs * fps; i++) { const s = i / fps, p = shot(W, H, bg, who.map(([name, at]) => { const q = at(s); return q && { who: name, yaw: q[2] ?? 0, x: 0.5 + (q[0] / 0.16) * (k / q[1]), y: 0.45, face: k / q[1] }; }).filter(Boolean), opt); if (opt.lift) { let sum = 0; for (let j = 0; j < p.length; j += 64) sum += p[j + 1]; gain = Math.min(4, Math.max(1, 105 / Math.max(1, sum / (p.length / 64)))); } for (const e of w.look(net.find(p, W, H, gain, 0.4), s * 1000, H / W)) seen.push({ s, ...e }); } return { seen, w }; };
  const comes = line([[0.5, 2.4, 4, -30], [3, 0.1, 1.4, 0], [9, 0.1, 1.4]]), greets = (r) => n(r, 'came') === 1 && r.seen.find((e) => e.is === 'came').s < 6; let r;
  for (const who of ['plain', 'hat', 'graybeard', 'woman', 'dark', 'glasses', 'boy']) { r = film([[who, comes]], 7); ok(`film: ${who} comes and stops`, greets(r), txt(r)); }
  for (const who of ['hat', 'dark', 'woman']) { r = film([[who, comes]], 7, { light: 0.3, grain: 8, lift: true }); ok(`film, poor light: ${who}`, greets(r), txt(r)); r = film([[who, comes]], 7, { back: 0.7 }); ok(`film, a bright window behind: ${who}`, greets(r), txt(r)); }
  const walks = [['hat', by(0.2, 2.2)], ['woman', by(1.5, 1.7, 1.4)], ['plain', by(3, 3.2, 1)], ['glasses', by(4, 1.5, 1.2)]]; r = film(walks, 14); ok('film: four walk by', n(r, 'came') === 0 && n(r, 'passing') >= 1, txt(r));
  r = film([['dark', line([[0, 0.6, 1.6, 180], [14, 0.6, 1.6]])], ['hat', line([[0, -0.6, 1.9, 180], [14, -0.6, 1.9]])]], 10); ok('film: two backs', n(r, 'came') === 0, txt(r));
  r = film([...walks, ['graybeard', line([[4, -3, 3.5, 30], [6.5, -0.2, 1.3, 0], [13, -0.2, 1.3]])]], 12); ok('film: one stops while others walk by', n(r, 'came') === 1 && r.seen.find((e) => e.is === 'came').s > 6.5, txt(r));
  const p = shot(W, H, hall(W, H), [{ who: 'hat', yaw: 0, x: 0.5, y: 0.45, face: 0.08 }]), sums = [0, 90, 180, 270].map((t) => { const q = t ? turned(p, W, H, t) : p, f = net.find(q, t % 180 ? H : W, t % 180 ? W : H, 1, 0.3); return +(f[0]?.score ?? 0).toFixed(2); }); console.log('  a camera screwed in sideways, 0 90 180 270:', sums.join(' ')); ok('upright is the surest', sums[0] > 0.75 && Math.max(...sums.slice(1)) < sums[0] - 0.12, sums);
}
end('what the camera sees');
