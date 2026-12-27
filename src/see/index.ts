/**
 * SEE: the character's eyes. He notices that somebody is there, all of it in this page, and nobody is recognized. He takes real pictures, and only one that somebody said yes to, with their email, is kept
 * for Kleegr (picture.ts, keep.ts). Whoever only walks by or talks to him is never kept or sent.
 *   see.on((e) => …)      passing (wave, no sound), came (greet once), stays, left; for the picture asks, phone, count, snap, shows, who, kept, putaway, each with what he says (`e.say`)
 *   see.eyes()            where he looks, good for every frame; null = he sees nobody
 *   see.camera            'off' nobody asked for it · 'on' · 'dark' covered or no light · 'none' refused or missing. Only with 'on' he may say that he sees somebody
 *   see.busy(true)        he's in a talk: no waving, no greeting
 *   see.picture           ask(), yes(), no(), again(), away(), then who({ name, email }), save('all' | 'parent'). Without a yes there's no picture, without an email nothing is kept
 *   see.start()           opens the camera (the browser asks once). On the screen at the show it starts by itself; on a visitor's own computer only when a picture is wanted
 * How it's told apart: watch.ts. The finder: engine/net.ts. More: demo-system/SEE.md. Checks: scripts/check-see.mjs
 */
import { booth } from '@/booth/flag';
import { useStore } from '@/store/useStore';
import { ALL, light, open, paint, sizeFor, Upright, type Camera, type Part, type Turn } from './camera';
import { finder, type Finder, type Look } from './finder';
import type { Face } from './engine/net';
import { box, Keep } from './keep';
import { frame, gather, NEAR, Picture, strangers, type Shot, type Told } from './picture';
import { Watch, type Eyes, type Sight } from './watch';

export type SeeEvent = Sight | Told | { is: 'camera'; now: Seeing };
export type Seeing = 'off' | 'on' | 'dark' | 'none';
const KEY = { on: 'kl.see', turn: 'kl.see.turn', k: 'kl.see.far', id: 'kl.see.id' };
const read = (k: string) => { try { return localStorage.getItem(k); } catch { return null; } }, keep = (k: string, v: string | null) => { try { if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch { /* then until the page is closed */ } };

const ears = new Set<(e: SeeEvent) => void>(), draws = new Set<() => void>();
const tell = (e: SeeEvent) => { log.push({ t: Math.round(performance.now()), ...e }); if (log.length > 200) log.shift(); ears.forEach((f) => { try { f(e); } catch (x) { console.error(x); } }); }, changed = () => { draws.forEach((f) => f()); };
const log: ({ t: number } & SeeEvent)[] = [], sums = { looks: 0, ms: 0, kind: '', mean: 0, why: '' };
let cam: Camera | null = null, find: Finder | null = null, up = new Upright(typeof localStorage === 'undefined' ? null : read(KEY.turn)), state: Seeing = 'off', loop: ReturnType<typeof setTimeout> | undefined, starting: Promise<boolean> | null = null, tries = 0, busy = false, dim = 0, same = 0, last = 0, n = 0;
const watch = new Watch(Number(typeof localStorage === 'undefined' ? 0 : read(KEY.k)) || undefined);
const set = (s: Seeing) => { if (s === state) return; state = s; if (s !== 'on') { watch.all = []; picture.blind(); } tell({ is: 'camera', now: s }); changed(); };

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
  const [u, v] = cam.u(up.turn); for (const e of watch.look(faces, t, v / u)) { if (e.is === 'left') picture.left(); tell(e); }
}
const beat = () => { clearTimeout(loop); if (!cam) return; const rest = () => (busy && picture.at.is === 'rest' ? 700 : find?.inPage ? 900 : Math.max(220, sums.ms * 2.2)); loop = setTimeout(() => { if (document.hidden) { beat(); return; } look().catch((x) => { sums.why = String(x); }).finally(beat); }, rest()); };
/** Pulled out, stuck, taken by somebody else: it tries again by itself, after 3, 10, 30 seconds, then every minute. */
function again(why: string) { sums.why = why; cam?.close(); cam = null; clearTimeout(loop); set('none'); const wait = [3, 10, 30, 60][Math.min(3, tries++)] * 1000; setTimeout(() => { if (!cam && state !== 'off') void start(); }, wait); }
function start(): Promise<boolean> {
  return (starting ??= (async () => {
    if (cam) return true;
    try { cam = await open(read(KEY.id) ?? undefined); find ??= await finder(); sums.kind = find.kind + (find.inPage ? ', in the page' : ''); const me = cam; me.track.addEventListener('ended', () => { if (cam === me) again('it was pulled out'); }); tries = 0; dim = same = 0; sums.why = ''; set('on'); beat(); return true; }
    catch (x) { const name = (x as DOMException)?.name ?? '', refused = name === 'NotAllowedError' || name === 'SecurityError'; sums.why = `${name} ${(x as Error)?.message ?? x}`.trim(); if (refused) { cam?.close(); cam = null; set('none'); } else again(sums.why); return false; }
  })().finally(() => { starting = null; }));
}
function stop() { clearTimeout(loop); cam?.close(); cam = null; watch.all = []; set('off'); }

/** The camera's part that will be the picture right now, eased, so the little picture in his phone doesn't jump. */
let part: (Part & { wide: boolean }) | null = null;
export function aim(ease = 0.12): Part & { wide: boolean } { if (!cam) return { ...ALL, wide: false }; const [u, v] = cam.u(up.turn), to = frame(watch.group(), u / v); part = !part || part.wide !== to.wide || ease >= 1 ? to : { wide: to.wide, x: part.x + (to.x - part.x) * ease, y: part.y + (to.y - part.y) * ease, w: part.w + (to.w - part.w) * ease, h: part.h + (to.h - part.h) * ease }; return part; }
/** What the camera sees of it, in a mirror, onto a canvas: for his phone before the picture is taken. */
export function preview(c: CanvasRenderingContext2D, W: number, H: number): boolean { if (!cam) return false; const p = aim(); paint(c, cam.video, cam.video.videoWidth, cam.video.videoHeight, up.turn, p, W, H, true); return true; }
/** What stands on the glass of his phone right now, on one canvas for whoever draws him: the camera's picture as in a mirror, then the real one. Painted about 14 times a second, only while his phone is out. */
let glass_: HTMLCanvasElement | null = null, painting = false;
function glass(): HTMLCanvasElement { if (!glass_) { glass_ = document.createElement('canvas'); glass_.width = 480; glass_.height = 640; } return glass_; }
function paints() {
  if (painting) return; painting = true; const c = glass(), x = c.getContext('2d')!; let t = 0, shown = '', img: HTMLImageElement | null = null;
  const step = (now: number) => {
    const { is, url } = picture.at; if (is === 'rest' || is === 'asks') { painting = false; x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); return; }
    const size = (wide: boolean) => { const W = wide ? 640 : 480, H = wide ? 480 : 640; if (c.width !== W) { c.width = W; c.height = H; changed(); } };
    if (url && shown !== url) { shown = url; img = new Image(); img.src = url; } if (url && img?.complete && img.naturalWidth) { size(picture.at.wide); x.setTransform(1, 0, 0, 1, 0, 0); x.drawImage(img, 0, 0, c.width, c.height); img = null; } else if (!url && now - t > 70) { t = now; size(aim(0).wide); preview(x, c.width, c.height); }
    requestAnimationFrame(step);
  }; requestAnimationFrame(step);
}
/**
 * His eyes during a talk, through the voice (`him.video` in TALK.md): then faces go to OpenAI. LIVE stays false until Chaim himself said yes to that. Even then: only while somebody is in a talk with him, only
 * the part where they stand, small, twice a second, and the sign on the glass says so. It ends by itself when they walk away.
 */
export const LIVE = false; let live_: { stream: MediaStream; end(): void } | null = null;
function live(on: boolean): MediaStream | null {
  if (!on || !LIVE || state !== 'on' || !watch.here) { live_?.end(); live_ = null; changed(); return null; } if (live_) return live_.stream;
  const c = document.createElement('canvas'); c.width = 480; c.height = 480; const x = c.getContext('2d')!, draw = () => { if (!cam || !watch.here) { live(false); return; } const p = aim(), [u, v] = cam.u(up.turn), side = Math.min(u, v, Math.max(p.w * u, p.h * v)), w = side / u, h = side / v; paint(x, cam.video, cam.video.videoWidth, cam.video.videoHeight, up.turn, { x: Math.max(0, Math.min(1 - w, p.x + (p.w - w) / 2)), y: Math.max(0, Math.min(1 - h, p.y + (p.h - h) / 2)), w, h }, c.width, c.height); };
  draw(); const t = setInterval(draw, 500), stream = c.captureStream(2); live_ = { stream, end: () => { clearInterval(t); stream.getTracks().forEach((k) => k.stop()); } }; changed(); return stream;
}
/** Something of him in the corner of the picture, when he wants to be in it: gives a picture of himself. */
let friend: (() => { image: CanvasImageSource; w: number; h: number } | null) | null = null;
async function snap(): Promise<Shot | null> {
  if (!cam || !find) return null; const p = aim(1), [u, v] = cam.u(up.turn), c = document.createElement('canvas'), W = Math.min(1200, Math.max(480, Math.round(p.w * u))), H = Math.round(W * (p.wide ? 3 / 4 : 4 / 3)); c.width = W; c.height = H; const x = c.getContext('2d')!; paint(x, cam.video, cam.video.videoWidth, cam.video.videoHeight, up.turn, p, W, H); // not as in a mirror any more: letters read right
  // whoever walks by or stands far behind didn't say yes: their faces are made unclear before anybody sees it
  const [w, h] = sizeFor(W, H), s = small(); s.c.width = w; s.c.height = h; const cut = (q: Part) => { s.x.drawImage(c, q.x * W, q.y * H, q.w * W, q.h * H, 0, 0, w, h); const d = s.x.getImageData(0, 0, w, h).data; return { p: d.buffer as ArrayBuffer, w, h, gain: light(d).lift }; }, [one, ...parts] = (await find.find([ALL, ...NEAR].map(cut))).faces.map((l) => l.filter((f) => f.score > 0.45)), seen = gather(one, parts);
  const walks = watch.all.filter((o) => !o.stood && !o.greeted && Math.abs(o.vx) > 2 * o.w).map((o) => ({ x: (o.x - p.x) / p.w, y: (o.y - p.y) / p.h, w: o.w / p.w }));
  for (const f of strangers(seen, walks)) { const fw = f.w * W * 1.7, fh = f.h * H * 2, fx = f.x * W - fw / 2, fy = f.y * H - fh / 2, m = document.createElement('canvas'); m.width = 5; m.height = 6; m.getContext('2d')!.drawImage(c, fx, fy, fw, fh, 0, 0, 5, 6); x.save(); x.beginPath(); x.ellipse(f.x * W, f.y * H, fw / 2, fh / 2, 0, 0, 7); x.clip(); x.imageSmoothingEnabled = true; x.drawImage(m, fx, fy, fw, fh); x.restore(); }
  const him = friend?.(); if (him) { const fh = H * 0.46, fw = (fh * him.w) / him.h; x.drawImage(him.image, W - fw * 0.96, H - fh, fw, fh); }
  const blob = await new Promise<Blob | null>((ok) => c.toBlob(ok, 'image/jpeg', 0.9)); if (!blob) return null; const url = URL.createObjectURL(blob); return { url, wide: p.wide, blob, free: () => { URL.revokeObjectURL(url); c.width = c.height = 1; } };
}
/** What waits on this device for Kleegr. Only our own screens ever ask the server (see wakes): on anybody else's computer nothing is kept, and the question there says so. */
const keeper = new Keep(box()), ours = () => booth() || read(KEY.on) === '1';
const picture = new Picture({ saves: () => ours() && keeper.may, keep: (g, wait) => keeper.put(g, wait), forget: (id) => keeper.forget(id), here: () => state === 'on' && watch.here, ready: () => state === 'on' && !!cam, many: () => watch.group().length > 1, snap, tell, changed: () => { document.documentElement.classList.toggle('kl-picture', picture.at.is !== 'rest'); if (picture.at.is === 'phone') paints(); changed(); } });

export const see = {
  on(f: (e: SeeEvent) => void): () => void { ears.add(f); return () => { ears.delete(f); }; }, draws(f: () => void): () => void { draws.add(f); return () => { draws.delete(f); }; },
  get camera(): Seeing { return state; }, /** Somebody stands in front, as far as he knows. */ get here(): boolean { return state === 'on' && watch.here; }, get many(): boolean { return watch.group().length > 1; },
  eyes: (): Eyes | null => (state === 'on' ? watch.eyes() : null), busy(on: boolean) { busy = on; watch.busy(on); },
  start, stop, picture,
  /** "Take a picture of me": when the camera was never opened, it's asked for now. */
  async wanted(): Promise<boolean> { if (state !== 'on' && !(await start())) return false; return picture.yes(true); },
  /** His phone's glass: a canvas, 480 x 640 (lying 640 x 480), for whoever draws the phone in his hand. */ glass, /** He holds the phone himself: then only the finished picture stands big beside him, not a second phone. */ inHand(on: boolean) { document.documentElement.classList.toggle('kl-inhand', on); },
  friend(f: typeof friend) { friend = f; },
  /** For the live picture during a talk: gives the stream for the voice's line, or null while it isn't allowed. */ live, get seesTalk(): boolean { return !!live_; },
  /** For our own people: remember on this device that the camera is wanted, turn it by hand, take another one. */
  /** What waits here for Kleegr, and when the last one went. */ keeper, keeps(on: boolean) { keep(KEY.on, on ? '1' : null); if (on) { void start(); keeper.starts(); } else { stop(); keeper.ends(); } }, turns(t: Turn | null) { keep(KEY.turn, t === null ? null : String(t)); up = new Upright(t === null ? null : String(t)); }, async takes(id: string | null) { keep(KEY.id, id); if (cam) { stop(); await start(); } },
  /** How it's doing, for the checks and the morning page. */ get now() { return { camera: state, keeps: picture.saves, waiting: keeper.waiting, sent: keeper.last, server: keeper.said, turn: up.turn, sure: up.sure, far: +watch.k.toFixed(3), ...sums, ms: Math.round(sums.ms), size: cam ? `${cam.video.videoWidth} x ${cam.video.videoHeight}` : '', people: watch.all.map((p) => ({ x: +p.x.toFixed(2), m: +p.m.toFixed(1), stands: !!p.stood, looks: +p.front.toFixed(1), sure: +p.score.toFixed(2) })), here: watch.here }; }, log, watch,
};
export type See = typeof see;
/** On the screen at the show (or a device where our people switched it on) the camera opens by itself; when the browser still has to ask, with the first press. */
export function wakes(): () => void {
  const touch = () => { watch.touched(performance.now()); if (watch.k !== Number(read(KEY.k))) keep(KEY.k, String(watch.k)); if (picture.at.is === 'shows' || picture.at.is === 'who') picture.stays(); }; addEventListener('pointerdown', touch, true);
  let off = () => undefined as void; const first = () => { off(); void start(); };
  if (ours()) keeper.starts(); const next = useStore.subscribe((x, y) => { if (x.visitor !== y.visitor) picture.left(true); }); // the next visitor: nothing of the one before stands there
  if (ours()) void (async () => { const p = await navigator.permissions?.query({ name: 'camera' as PermissionName }).catch(() => null); if (!p || p.state === 'prompt') { addEventListener('pointerup', first, true); off = () => removeEventListener('pointerup', first, true); } else if (p.state === 'granted') void start(); else set('none'); })();
  return () => { removeEventListener('pointerdown', touch, true); off(); next(); keeper.ends(); };
}
if (typeof window !== 'undefined') Object.assign(window, { klSee: see });
