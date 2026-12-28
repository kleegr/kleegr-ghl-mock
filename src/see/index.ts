/**
 * SEE: its eyes. It notices that somebody is there and looks at him, all of it in this page, and nobody is recognized. And from his first sentence or touch until he goes it takes a few pictures of whoever talks with it, for the
 * one email to our team (snaps.ts, take.ts, snap-talk.ts; the sign for it hangs at the camera). No camera, or nobody allowed it: everything goes on as if there were none.
 *   see.on((e) => …)      passing (wave, no sound), came (greet once), stays, left, camera
 *   see.eyes()            where it looks, good for every frame; null = it sees nobody
 *   see.camera            'off' nobody asked for it · 'on' · 'dark' covered or no light · 'none' refused or missing. Only with 'on' it may say that it sees somebody
 *   see.busy(true)        in a talk: no waving, no greeting
 *   see.start()           opens the camera. A visitor never sees the browser's question: only our team is asked, once, with #camera behind the address on the screen at the show (`allows`). #nocamera switches it off there
 * How it's told apart: watch.ts. The finder: engine/net.ts. Checks: scripts/check-see.mjs, scripts/check-snaps.mjs
 */
import { lead } from '@/agents/mind';
import { booth } from '@/booth/flag';
import { ALL, light, open, paint, sizeFor, Upright, type Camera, type Part, type Turn } from './camera';
import { Deep } from './deep';
import { finder, type Finder, type Look } from './finder';
import type { Face } from './engine/net';
import { badge, last as lastTry, take, wipes, type From } from './take';
import { Snaps, type Packet } from './snaps';
import { Watch, type Eyes, type Sight } from './watch';

export type SeeEvent = Sight | { is: 'camera'; now: Seeing };
export type Seeing = 'off' | 'on' | 'dark' | 'none';
const KEY = { /** '1' our team allowed it here, '0' switched off. */ on: 'kl.see', /** '0' = it looks, but takes no pictures. */ snap: 'kl.snap', turn: 'kl.see.turn', k: 'kl.see.far', id: 'kl.see.id' };
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, keep = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* then until the page is closed */ } };

const ears = new Set<(e: SeeEvent) => void>(), draws = new Set<() => void>();
const tell = (e: SeeEvent) => { log.push({ t: Math.round(performance.now()), ...e }); if (log.length > 200) log.shift(); ears.forEach((f) => { try { f(e); } catch (x) { console.error(x); } }); }, changed = () => { draws.forEach((f) => f()); };
const log: ({ t: number } & SeeEvent)[] = [], sums = { looks: 0, ms: 0, kind: '', mean: 0, why: '' };
let cam: Camera | null = null, find: Finder | null = null, up = new Upright(typeof localStorage === 'undefined' ? null : read(KEY.turn)), state: Seeing = 'off', loop: ReturnType<typeof setTimeout> | undefined, starting: Promise<boolean> | null = null, tries = 0, busy = false, walked = false, dim = 0, same = 0, last = 0, n = 0;
const watch = new Watch(Number(typeof localStorage === 'undefined' ? 0 : read(KEY.k)) || undefined);
const set = (s: Seeing) => { if (s === state) return; state = s; if (s !== 'on') watch.all = []; tell({ is: 'camera', now: s }); changed(); };

const small = () => { const c = document.createElement('canvas'); return { c, x: c.getContext('2d', { willReadFrequently: true })! }; };
let pad: ReturnType<typeof small> | undefined;
/** One small picture out of the camera, upright by `turn`, ready for the finder. */
function glance(turn: Turn, part: Part): Look & { mean: number; spread: number; sum: number } {
  const [u, v] = cam!.u(turn), [w, h] = sizeFor(u * part.w, v * part.h); pad ??= small(); if (pad.c.width !== w || pad.c.height !== h) { pad.c.width = w; pad.c.height = h; }
  paint(pad.x, cam!.video, cam!.video.videoWidth, cam!.video.videoHeight, turn, part, w, h); const p = pad.x.getImageData(0, 0, w, h).data, l = light(p); return { p: p.buffer as ArrayBuffer, w, h, gain: l.lift, mean: l.mean, spread: l.spread, sum: l.sum };
}
/** The middle, twice as near: only for a camera that sees very wide, there a face two meters away is ten points small. */
const MIDDLE: Part = { x: 0.22, y: 0.1, w: 0.56, h: 0.7 };
async function look(): Promise<void> {
  if (!cam || !find) return; const t = performance.now(), wide = watch.k < 0.075 && n++ % 2 === 1, part = wide ? MIDDLE : ALL, turns: Turn[] = up.sure ? [up.turn] : [0, 90, 180, 270], l = turns.map((x) => glance(x, part));
  const g = l[0]; sums.mean = Math.round(g.mean); dim = g.spread < 6 || g.mean < 7 ? dim + 1 : 0; same = g.sum === last ? same + 1 : 0; last = g.sum;
  if (dim * 0.4 > 3 && state === 'on') set('dark'); else if (!dim && state === 'dark') set('on');
  if (same > 40) { same = 0; again('the picture stands still'); return; }
  const r = await find.find(l.map(({ p, w, h, gain }) => ({ p, w, h, gain }))); if (!cam) return; sums.looks++; sums.ms = sums.ms ? sums.ms * 0.9 + (r.ms / l.length) * 0.1 : r.ms / l.length;
  let faces: Face[]; if (up.sure) faces = r.faces[0]; else { const best = r.faces.map((f) => Math.max(0, ...f.filter((x) => Math.abs(x.roll) < 40 && x.w > 0.04).map((x) => x.score))); if (up.tell(best)) keep(KEY.turn, String(up.turn)); faces = r.faces[up.turn / 90]; }
  if (state !== 'on') return; if (wide) faces = faces.map((f) => ({ ...f, x: part.x + f.x * part.w, y: part.y + f.y * part.h, w: f.w * part.w, h: f.h * part.h }));
  const [u, v] = cam.u(up.turn); for (const e of watch.look(faces, t, v / u)) { if (e.is === 'came') watch.counts(); if (e.is === 'came' || e.is === 'left') walked = e.is === 'left'; tell(e); }
}
const beat = () => { clearTimeout(loop); if (!cam) return; const rest = () => (busy ? 700 : find?.inPage ? 900 : Math.max(220, sums.ms * 2.2)); loop = setTimeout(() => { if (document.hidden) { beat(); return; } look().catch((x) => { sums.why = String(x); }).finally(beat); }, rest()); };
/** Pulled out, stuck, taken by somebody else: it tries again by itself, after 3, 10, 30 seconds, then every minute. */
function again(why: string) { sums.why = why; cam?.close(); cam = null; clearTimeout(loop); set('none'); const wait = [3, 10, 30, 60][Math.min(3, tries++)] * 1000; setTimeout(() => { if (!cam && state !== 'off') void start(); }, wait); }
function start(): Promise<boolean> {
  return (starting ??= (async () => {
    if (cam) return true;
    try { cam = await open(read(KEY.id) ?? undefined); find ??= await finder(); sums.kind = find.kind + (find.inPage ? ', in the page' : ''); const me = cam; me.track.addEventListener('ended', () => { if (cam === me) again('it was pulled out'); }); tries = 0; dim = same = 0; sums.why = ''; set('on'); beat(); /* the two bigger tools come when the page has settled */ if (takes_()) setTimeout(() => void Deep.wakes(), 8000); return true; }
    catch (x) { const name = (x as DOMException)?.name ?? '', refused = name === 'NotAllowedError' || name === 'SecurityError'; sums.why = `${name} ${(x as Error)?.message ?? x}`.trim(); if (refused) { cam?.close(); cam = null; set('none'); } else again(sums.why); return false; }
  })().finally(() => { starting = null; }));
}
function stop() { clearTimeout(loop); cam?.close(); cam = null; watch.all = []; set('off'); }

/** Switched on, unless somebody of ours switched it off on this device. */
const takes_ = () => read(KEY.snap) !== '0';
/** Hears him right now: snap-talk.ts knows the microphone. */ let speaks = () => false, best: (p: Packet) => void = () => undefined;
const from = (): From | null => (cam && find && state === 'on' ? { video: cam.video, turn: up.turn, size: cam.u(up.turn), find: (l) => find!.find(l).then((r) => r.faces), sides: () => watch.sides(), speaks: () => speaks() } : null);
/** The pictures of whoever stands here. What starts and ends them: snap-talk.ts. */
const snaps = new Snaps({ now: () => performance.now(), ready: () => state === 'on' && takes_() && !document.hidden, marks: () => watch.marks(), clears: () => { watch.clears(); wipes(); }, snap: async (had) => { const f = from(); return f && take(f, had); }, badge: async () => { const f = from(); return f && badge(f); }, changed: (p) => best(p) });
/** What the one who talks knows about the camera. */ export const TELLS = {
  off: '[camera] No camera is on here now. He asks: that\'s the truth.',
  sees: '[camera] A camera is on here. It tells you only that somebody stands in front of you. You don\'t see how anybody looks, so never say it. It takes no pictures. Never bring it up yourself. He asks: say so, plainly.',
  takes: '[camera] A camera is on here. It tells you only that somebody stands in front of you. You don\'t see how anybody looks, so never say it. While somebody talks with you it takes a few pictures of him, only for our own team, never for anybody else. Never bring it up yourself. He asks whether there\'s a camera, or whether he\'s recorded: say so, plainly, in one friendly sentence. He doesn\'t want it: it stops, and what was taken is gone.',
};
const may = async (): Promise<PermissionStatus | null> => (await navigator.permissions?.query({ name: 'camera' as PermissionName }).catch(() => null)) ?? null;
/** Somebody of ours stands at the screen and says yes to the browser's question. From then on it opens by itself. */
async function allows(): Promise<boolean> { keep(KEY.on, '1'); return start(); }

export const see = {
  on(f: (e: SeeEvent) => void): () => void { ears.add(f); return () => { ears.delete(f); }; }, draws(f: () => void): () => void { draws.add(f); return () => { draws.delete(f); }; },
  get camera(): Seeing { return state; }, /** A camera runs here, also when it's covered or sees nothing: then "no camera" would be a lie. */ get lens(): boolean { return state === 'on' || state === 'dark'; }, /** Somebody stands in front, as far as it knows. */ get here(): boolean { return state === 'on' && watch.here; }, /** Whoever talked with it was there, and isn't any more: nobody hears what it would say now (mind/mind.ts). Never true without a camera, or when it never saw him. */ get left(): boolean { return state === 'on' && walked && !watch.here; }, get many(): boolean { return watch.group().length > 1; },
  eyes: (): Eyes | null => (state === 'on' ? watch.eyes() : null), /** `mind`: the one mind says so (mind.ts). While it leads nobody else is asked. */ busy(on: boolean, mind = false) { if (mind !== !!lead()) return; busy = on; watch.busy(on); },
  start, stop, snaps, /** Pictures may be taken here right now: then it says so when somebody asks. */ get takes(): boolean { return state === 'on' && takes_() && snaps.is !== 'no'; }, /** For the one who talks: when his line opens (him.ts), and when it changes in the middle of a talk (snap-talk.ts). */ tells: (): string => TELLS[!see.lens ? 'off' : state === 'on' && takes_() && snaps.is !== 'no' ? 'takes' : 'sees'],
  /** From snap-talk.ts: does he speak right now, and where the best ones go. */ wires(o: { speaks(): boolean; best(p: Packet): void }) { ({ speaks, best } = o); },
  /** For our own people: allow it on this device, or not; pictures on or off; turn it by hand, take another camera. */
  allows, keeps(on: boolean) { if (on) void allows(); else { keep(KEY.on, '0'); snaps.ends(); stop(); } }, pictures(on: boolean) { keep(KEY.snap, on ? null : '0'); if (on) void Deep.wakes(); else snaps.ends(); }, turns(t: Turn | null) { keep(KEY.turn, t === null ? null : String(t)); up = new Upright(t === null ? null : String(t)); }, async uses(id: string | null) { keep(KEY.id, id); if (cam) { stop(); await start(); } },
  /** How it's doing, for the checks and the morning page. */ get now() { return { camera: state, turn: up.turn, sure: up.sure, far: +watch.k.toFixed(3), ...sums, ms: Math.round(sums.ms), size: cam ? `${cam.video.videoWidth} x ${cam.video.videoHeight}` : '', people: watch.all.map((p) => ({ x: +p.x.toFixed(2), m: +p.m.toFixed(1), stands: !!p.stood, looks: +p.front.toFixed(1), sure: +p.score.toFixed(2), his: !!p.his, low: watch.low(p) })), here: watch.here, takes: takes_(), snaps: { is: snaps.is, has: snaps.shots.map((x) => `${x.kind} ${x.good.toFixed(2)}`), badge: snaps.badge && { name: snaps.badge.name, company: snaps.badge.company, sure: +snaps.badge.sure.toFixed(2), up: snaps.badge.up }, last: { ...lastTry } }, tools: Deep.now }; }, log, watch,
};
export type See = typeof see;
/** On the screen at the show (or a device our team allowed) the camera opens by itself, as soon as the browser has its yes. It never asks a visitor. */
export function wakes(): () => void {
  const touch = () => { watch.touched(performance.now()); if (watch.k !== Number(read(KEY.k))) keep(KEY.k, String(watch.k)); }; addEventListener('pointerdown', touch, true); let off = false;
  /** The page may stand inside another one of ours. */ const said = () => { try { return `${location.hash} ${window.top?.location.hash ?? ''}`; } catch { return location.hash; } }, word = () => { const h = said(); if (/\bnocamera\b/.test(h)) see.keeps(false); else if (/\bcamera\b/.test(h) && state !== 'on') void allows(); }; word(); addEventListener('hashchange', word);
  void (async () => { const fake = !!(globalThis as { klCamera?: unknown }).klCamera, kept = read(KEY.on); if (kept === '0' || !(kept === '1' || booth() || fake)) return; if (fake) { void start(); return; } const p = await may(), go = () => { if (!off && p?.state === 'granted') void start(); }; if (!p) { sums.why = 'nobody knows whether it may'; return; } if (p.state !== 'granted') sums.why = `not allowed here yet (${p.state})`; p.onchange = go; go(); })();
  return () => { off = true; removeEventListener('pointerdown', touch, true); removeEventListener('hashchange', word); };
}
if (typeof window !== 'undefined') Object.assign(window, { klSee: see });
