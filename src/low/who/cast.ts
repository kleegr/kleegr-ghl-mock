/**
 * WHAT HE'S MADE OF: film clips of him, one after the other without a jump, his mouth drawn over them live (mouth.ts), and a list of movements he can be asked for at any moment, also while he talks.
 * Two places: FAR, nobody is there, he stands there whole and looks for people. NEAR, somebody talks to him, he has come up to the glass.
 * The trick is his HEAD: every picture says where his head is in it (`man`), and the page keeps the head in one place and one size while the old picture goes and the new one comes. So clips of any shape
 * fit, and when he comes near both pictures grow together, like one man who walks up to the glass.
 *
 *   import { cast } from '@/low/who/cast';
 *   cast.set({ stands: [take], looks: [take, take], waves: [take], moves: { wave: take, 'point up': take, phone: take, laugh: take } });   // whatever is missing the page does by itself
 *   cast.does('wave');        // the movement, now: 0 = there's none by that name, else how many milliseconds it takes. cast.can = the names. For the one who thinks: the command body.move
 *   cast.live({ stream, key: '#00ff00', man });   // a live picture instead of clips (second choice, only if a live engine is bought). cast.live(null): over, the clips go on
 *
 * stands: he stands there, listens, breathes; that's what plays while he talks. looks, waves: nobody there, by turns, never the same one twice. comes, goes: he walks up to the glass and back; `man` is he at
 * the beginning, `ends` at the end. near: like stands, but filmed from close by. Every clip begins and ends in the same pose (picture 17: hands together, mouth shut).
 * How to make a clip: any film of him in front of a calm background, mouth shut, then demo-system/character/clip.py: it takes the background out, writes an mp4 with him at the left and his outline at the
 * right (`matte: 'right'`), and says `man` and `ends`. His face for the mouth: ONE's track.py and prep.py, on the same film. A slow Android plays that mp4 on its own chip.
 */
import { type Cut, cutOut, wideOf } from './cut';
import whole from './keeper/whole.webp';
import { type Face, Lips, Mouth, type Says } from './mouth';
import { body } from './moves';
import type { Room } from './body';

/** Where he is in a picture, 0 to 1 of its height and width: the top of his hat, the end of his beard, the middle of his face. `foot`: the soles, when he's there whole. `cut`: down to here he may be seen when he's near. */
export interface Pose { top: number; chin: number; x: number; foot?: number; cut?: number }
export interface Take extends Cut {
  src?: string; stream?: MediaStream; still?: string; man: Pose; ends?: Pose; loop?: boolean; /** How long it is, in milliseconds. */ long?: number; /** When it fits, for the one who thinks. */ when?: string; /** He steps back for it, so one sees all of him. */ whole?: boolean; /** A joke or a show piece: not again for a good while. */ rare?: boolean; /** Only the page starts it: the real picture. */ own?: boolean; /** Pointing: to which side, 0 the left edge of the glass, 1 the right one. */ side?: number; /** The second in which the picture is really taken. */ flash?: number;
  /** His mouth for this clip: where his face is in it, his painted mouths, how many points of the clip one of the film's is (clip.py: `--high`), and from which second of the film the clip was taken. */ mouth?: { face: Face | string; pics: string; k?: number; from?: number };
}
export interface Clips { looks?: Take[]; waves?: Take[]; comes?: Take[]; goes?: Take[]; near?: Take[]; stands?: Take[]; /** He talks with his hands. */ talks?: Take[]; /** He listens: curious, a hand on his chin, nods. */ listens?: Take[]; /** He points at the one who stands there. */ you?: Take[]; /** He points up at Kleegr. */ up?: Take[]; /** What he can be asked for, by name. */ moves?: Record<string, Take> }
/** Until the first clips are there: his picture, standing (demo-system/character/five/pictures/16, cut out). */
const STILL: Take = { still: whole, man: { top: 0.0051, chin: 0.178, x: 0.4618, foot: 0.9962, cut: 0.5 } };

interface Head { x: number; y: number; h: number }
type Kind = keyof Clips | 'live'; type Lists = Exclude<keyof Clips, 'moves'>;
interface Layer { take: Take; kind: Kind; el: HTMLDivElement; v?: HTMLVideoElement; w: number; h: number; ready: boolean; shown: boolean; stop: () => void; mouth?: Mouth; lips?: HTMLCanvasElement; t: number; lit?: boolean }
const CALM = new Set<string>(['stands', 'near', 'looks', 'listens', 'talks']);
const now = () => performance.now(), pick = <T,>(l: T[], not?: T): T | undefined => { const r = l.length > 1 ? l.filter((x) => x !== not) : l; return r[Math.floor(Math.random() * r.length)]; };
const between = (a: Pose, b: Pose, t: number): Pose => ({ top: a.top + (b.top - a.top) * t, chin: a.chin + (b.chin - a.chin) * t, x: a.x + (b.x - a.x) * t });

class Cast {
  private clips: Clips = {}; private lives: Take | null = null; private box: HTMLElement | null = null; private room: Room | null = null; private near = false; private on: Layer | null = null; private next: Layer | null = null; private old: Layer[] = [];
  private head: Head | null = null; private from: Head | null = null; private to: Head | null = null; private t0 = 0; private ms = 1; private raf = 0; private last: Record<string, Take | undefined> = {}; private waved = false;
  /** For the tests and for us: what plays, and where. */ get at() { return { kind: this.on?.kind ?? '', near: this.near, head: this.head, waits: this.next?.kind ?? '' }; }

  private sets = new Set<() => void>(); /** Whenever a clip more is there. */ onSet(f: () => void): () => void { this.sets.add(f); f(); return () => { this.sets.delete(f); }; }
  has(k: Lists): boolean { return !!this.clips[k]?.length; }
  set(c: Clips): void { this.clips = c; for (const f of this.sets) f(); if (this.box && (!this.on || this.on.take === STILL)) this.goes_(); }
  live(t: Take | null): void { const was = this.lives; this.lives = t; if (!this.box || was === t) return; if (t) { if (this.near && this.on?.kind !== 'comes') this.brings(t, 'live'); } else if (this.on?.kind === 'live' || this.next?.kind === 'live') this.goes_(); }
  /** The movements he has. */ get can(): string[] { return Object.entries(this.clips.moves ?? {}).filter(([, t]) => !t.own).map(([k]) => k); }
  /** Each with when it fits. */ get says(): string[] { return Object.entries(this.clips.moves ?? {}).filter(([, t]) => !t.own).map(([k, t]) => (t.when ? `${k} (${t.when})` : k)); }
  /** Whoever wants to know when his phone flashes (the camera). */ flashes = new Set<() => void>();
  private lights(l: Layer): void { if (l.lit || this.on !== l || l.take.flash === undefined || l.t < l.take.flash) return; l.lit = true; const w = document.createElement('div'); w.style.cssText = 'position:absolute;inset:0;z-index:9;pointer-events:none;background:#fff;opacity:0;transition:opacity 60ms linear'; this.box?.append(w); requestAnimationFrame(() => { w.style.opacity = '0.94'; }); setTimeout(() => { w.style.transition = 'opacity 420ms ease-out'; w.style.opacity = '0'; }, 130); setTimeout(() => w.remove(), 700); for (const f of this.flashes) f(); }
  /** The one that's meant: by its name, or by one word of it. */
  named(name: string): Take | undefined { const m = this.clips.moves ?? {}, w = name.toLowerCase().trim(), k = Object.keys(m).find((x) => x.toLowerCase() === w) ?? Object.keys(m).find((x) => x.toLowerCase().split(/\W+/).some((y) => y.length > 2 && w.includes(y))); return k ? m[k] : undefined; }
  /** What the talk is at: he listens, he talks, or nothing. It chooses the calm clips. */ private mood: 'stands' | 'listens' | 'talks' = 'stands';
  feels(m: 'stands' | 'listens' | 'talks'): void {
    if (m === this.mood) return; this.mood = m; const l = this.on; if (!this.box || !this.near || !l || !CALM.has(l.kind)) return; const v = l.v, rest = v && v.duration ? v.duration - v.currentTime : 9; if (this.next && !this.next.shown) { this.next.stop(); this.next = null; } // the one that waited was for the old mood
    if (rest > 1.6 && this.calm(false) !== l.kind) this.goes_();
  }
  /** Which calm clips fit now, the nearest thing to it when they aren't made yet. */
  private calm(counts = true): Lists {
    const c = this.clips, m = this.mood, again = (k: Lists) => counts && this.on?.kind === k && !!c.stands?.length && (c[k]!.length < 2 || Math.random() < 0.35); // one alone isn't played twice in a row, and between two gestures he also just stands there
    if (m === 'talks' && c.talks?.length && !again('talks')) return 'talks'; if (m === 'listens' && c.listens?.length && !again('listens') && (!counts || this.on?.kind === 'stands' || Math.random() < 0.7)) return 'listens';
    return c.near?.length ? 'near' : c.stands?.length ? 'stands' : 'looks'; }
  private pointed = 0;
  /** He points: at the one who stands there ('you'), or up at Kleegr ('up'). `side`: where, 0 the left edge of the glass, 1 the right. Not a second time while the arm is still there. */
  points(at: 'you' | 'up', side = 0.5): number {
    const l = this.clips[at] ?? []; if (!l.length || !this.box || this.on?.kind === 'live') return 0; const far = (t: Take) => Math.abs((t.side ?? 0.5) - side), best = Math.min(...l.map(far)), fit = l.filter((t) => far(t) < best + 0.05), was = this.on;
    if (was?.kind === at && !was.v?.ended && (fit.includes(was.take) || now() - this.pointed < 1800)) return 1; this.pointed = now(); const t = (this.last[at] = pick(fit, this.last[at])!); this.brings(t, at); return t.long ?? 3000;
  }
  private showed = -1e9; /** The rare ones he may do now. */ get may(): boolean { return now() - this.showed > 75000; }
  /** One movement, now, whatever plays. How long it takes in milliseconds, 0 when he has none by that name. */
  does(name: string): number {
    const t = this.named(name); if (!t || !this.box || this.on?.kind === 'live') return 0;
    if (this.on?.take === t && !this.on.v?.ended) return Math.max(1, ((this.on.v?.duration ?? 0) - (this.on.v?.currentTime ?? 0)) * 1000); if (t.rare) this.showed = now(); this.brings(t, 'moves'); return t.long ?? 2500;
  }
  /** What sounds out of him right now, for his mouth: `him.sound` (Low.tsx gives it). */ sound: () => AnalyserNode | null = () => null; private lips = new Lips(); private heard = new Float32Array(1024); private said: Says = { open: 0, wide: 0, round: 0, on: false }; private beat = 0; private at_ = 0;
  /** His mouth follows the sound, 50 times a second and more, also between two pictures of the clip. */
  private talks = (): void => { this.beat = requestAnimationFrame(this.talks); const dt = Math.min(0.1, Math.max(0.001, (now() - this.at_) / 1000)); this.at_ = now(); const a = this.sound(); if (a) { a.getFloatTimeDomainData(this.heard); this.said = this.lips.hear(this.heard, a.context.sampleRate, dt); } else this.said = { ...this.said, on: false }; for (const l of [this.on, ...this.old]) if (l?.mouth) this.paints(l, dt); };
  private paints(l: Layer, dt: number): void { const c = l.lips!, g = c.getContext('2d'), m = l.take.mouth!; if (!g || !l.w) return; if (c.width !== l.w) { c.width = l.w; c.height = l.h; } else { g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, c.width, c.height * 0.5); } l.mouth!.draw(g, l.t + (m.from ?? 0), this.said, dt, m.k ?? 1); }
  private faces = new Map<string, Promise<Mouth | null>>();
  private face(m: NonNullable<Take['mouth']>): Promise<Mouth | null> { const k = m.pics; let p = this.faces.get(k); if (!p) { p = (async () => { try { const f = typeof m.face === 'string' ? ((await (await fetch(m.face)).json()) as Face) : m.face, i = document.createElement('img'); await new Promise((ok, no) => { i.onload = ok; i.onerror = no; i.src = m.pics; }); return new Mouth(f, i); } catch { return null; } })(); this.faces.set(k, p); } return p; }
  /** The page: his box, and every time something about the room changes. */
  mount(el: HTMLElement): () => void { this.box = el; this.at_ = now(); this.beat = requestAnimationFrame(this.talks); this.goes_(); return () => { cancelAnimationFrame(this.beat); cancelAnimationFrame(this.raf); this.raf = 0; for (const l of [this.on, this.next, ...this.old]) l?.stop(); this.on = this.next = null; this.old = []; this.box = null; this.head = null; }; }
  fits(r: Room): void {
    const was = this.room, came = r.near !== this.near; this.room = r; this.near = r.near; if (!this.box) return; if (came) { this.goes_(); return; }
    if (was && (was.h !== r.h || was.floor.tall !== r.floor.tall) && this.on) this.moves(this.headOf(this.on), 1);
  }

  // ── which one is next ──
  private goes_(): void {
    const c = this.clips, one = (k: Lists): Take | undefined => (this.last[k] = pick(c[k] ?? [], this.last[k])); if (this.near && this.on?.kind === 'comes' && !this.on.v?.ended) return; // he's on his way
    if (this.near) {
      if (!this.wasNear && c.comes?.length && this.on) { this.brings(one('comes')!, 'comes'); return; }
      if (this.lives) { this.brings(this.lives, 'live'); return; } const k = this.calm(); if (c[k]?.length && k !== 'looks') { this.wasNear = true; this.brings(one(k)!, k); return; }
      if (!this.on || this.on.v) { this.wasNear = true; const t = one('looks') ?? STILL; if (this.on?.take !== t) { this.brings(t, 'looks'); return; } } this.next?.stop(); this.next = null; this.wasNear = true; const v = this.on.v; if (v?.ended) { v.currentTime = 0; void v.play().catch(() => undefined); } this.moves(this.headOf(this.on), 620); return;
    }
    if (this.wasNear && c.goes?.length) { this.wasNear = false; this.brings(one('goes')!, 'goes'); return; } this.wasNear = false;
    const w = !this.waved && !!c.waves?.length; this.waved = w; const t = (w ? one('waves') : one('looks')) ?? one('waves') ?? one('stands') ?? STILL; if (this.on?.take === t && t.still) { this.moves(this.headOf(this.on), 620); return; } this.brings(t, w ? 'waves' : 'looks');
  }
  private wasNear = false;

  // ── a picture comes, the old one goes ──
  private brings(take: Take, kind: Layer['kind'], waits = false): void {
    if (!this.box) return; this.next?.stop(); const el = document.createElement('div'); el.style.cssText = 'position:absolute;left:0;top:0;transform-origin:0 0;opacity:0;will-change:transform,opacity'; const l: Layer = { take, kind, el, w: 0, h: 0, ready: false, shown: false, t: 0, stop: () => { el.remove(); } }; this.next = l; const q = take.part ?? { x: 0, y: 0, w: 1, h: 1 };
    if (take.mouth) { const c = document.createElement('canvas'); l.lips = c; c.style.cssText = 'position:absolute;left:0;top:0;max-width:none'; void this.face(take.mouth).then((m) => { if (m) l.mouth = m; }); }
    const first = () => { if (l.ready) return; if (l.lips) el.append(l.lips); l.ready = true; if (this.next === l && !waits) this.shows(l); };
    if (take.still) { const i = document.createElement('img'); i.alt = ''; i.draggable = false; i.onload = () => { l.w = i.naturalWidth; l.h = i.naturalHeight; i.style.cssText = `display:block;max-width:none;width:${l.w}px;height:${l.h}px`; first(); }; i.src = take.still; el.append(i); this.box.append(el); return; }
    const v = document.createElement('video'); l.v = v; v.muted = true; v.playsInline = true; v.preload = 'auto'; v.disablePictureInPicture = true; v.loop = !!take.loop && kind !== 'comes' && kind !== 'goes'; if (take.stream) v.srcObject = take.stream; else if (take.src) v.src = take.src;
    let c: HTMLCanvasElement | null = null, off: () => void = () => undefined; const size = () => { if (!v.videoWidth) return; l.w = Math.round(v.videoWidth * wideOf(take) * q.w); l.h = Math.round(v.videoHeight * q.h); const css = `display:block;max-width:none;width:${l.w}px;height:${l.h}px`; if (c) c.style.cssText = css; else v.style.cssText = css; };
    v.addEventListener('loadedmetadata', size); v.addEventListener('resize', () => { size(); if (this.on === l) this.moves(this.headOf(l), 1); });
    if (take.key || take.matte) { c = document.createElement('canvas'); el.append(c); v.style.cssText = 'position:absolute;width:1px;height:1px;opacity:0'; el.append(v); off = cutOut(v, c, take, () => { size(); first(); }, (t) => { l.t = t; this.lights(l); }); } else { el.append(v); v.addEventListener('playing', () => { size(); first(); }); }
    // the next one gets ready while this one still plays
    v.addEventListener('timeupdate', () => { if (!c) l.t = v.currentTime; if (this.on === l && !v.loop && v.duration - v.currentTime < 1 && !this.next && !take.stream) this.readies(l); }); v.addEventListener('ended', () => { if (this.on === l) this.over(l); }); v.addEventListener('error', () => { if (this.next === l) { this.next = null; l.stop(); this.fails(kind, take); } });
    l.stop = () => { off(); v.pause(); v.srcObject = null; v.removeAttribute('src'); el.remove(); }; this.box.append(el); if (!waits) void v.play().catch(() => undefined);
  }
  /** One can't be played: it's left out, and he never stands there as an empty place. */
  private fails(k: Kind, t: Take): void { const c = this.clips; if (k === 'live') this.lives = null; else if (k === 'moves') this.clips = { ...c, moves: Object.fromEntries(Object.entries(c.moves ?? {}).filter(([, x]) => x !== t)) }; else this.clips = { ...c, [k]: (c[k] ?? []).filter((x) => x !== t) }; if (this.on?.v?.ended || !this.on) this.goes_(); else if (k !== 'moves') this.goes_(); }
  private planned: { near: boolean } | null = null;
  private readies(l: Layer): void { this.planned = { near: this.near }; const c = this.clips, one = (k: Lists) => (this.last[k] = pick(c[k] ?? [], this.last[k])); if (l.kind === 'comes' || l.kind === 'goes') return; if (this.near) { const k = this.calm(), t = one(k); if (t && !t.still) this.brings(t, k, true); return; } const w = !this.waved && !!c.waves?.length, t = (w ? one('waves') : one('looks')) ?? one('waves'); if (!t || t.still) return; this.waved = w; this.brings(t, w ? 'waves' : 'looks', true); }
  private over(l: Layer): void { const n = this.next; if (n && this.planned?.near === this.near && n.v && !n.shown && !n.take.stream) { this.next = n; const go = () => { if (this.next === n) this.shows(n); }; n.ready = false; void n.v.play().then(() => setTimeout(go, n.take.key || n.take.matte ? 60 : 20)).catch(() => go()); return; } if (l.kind === 'comes') this.wasNear = true; this.goes_(); }
  private shows(l: Layer): void {
    if (!l.w || !l.h) { setTimeout(() => { if (this.next === l) this.shows(l); }, 40); return; } const was = this.on; this.on = l; this.next = null; l.ready = l.shown = true; const to = this.headOf(l), was_ = this.head, near = l.kind === 'near' || l.kind === 'live'; if (near) this.wasNear = true; if (!was_) this.head = to;
    const walks = !!l.take.ends && Math.abs(Math.log(this.headOf(l, 1).h / to.h)) > 0.12; this.moves(walks ? this.headOf(l, 1) : to, walks && l.v ? Math.max(200, l.v.duration * 1000 - 120) : !was_ ? 1 : Math.abs(Math.log(to.h / was_.h)) > 0.12 ? 620 : 260); this.draws();
    l.el.style.transition = 'opacity .18s linear'; l.el.style.zIndex = '2'; requestAnimationFrame(() => { l.el.style.opacity = '1'; }); if (was) { this.old.push(was); was.el.style.zIndex = '1'; setTimeout(() => { was.el.style.transition = 'opacity .16s linear'; was.el.style.opacity = '0'; }, 170); setTimeout(() => { was.stop(); this.old = this.old.filter((x) => x !== was); }, 380); }
  }

  // ── his head stays where it is, or goes there ──
  /** Where his head belongs with this picture. `t`: 0 the beginning of a clip, 1 its end. */
  private headOf(l: Layer, t = 0): Head {
    const r = this.room!, m = t && l.take.ends ? l.take.ends : l.take.man, near = l.kind === 'live' || l.kind === 'near' || (l.kind === 'comes' && t === 1) || (l.kind === 'goes' && t === 0) || (this.near && l.kind !== 'comes' && l.kind !== 'goes' && !l.take.whole), part = (m.chin - m.top) * l.h;
    if (near) { const cut = m.cut ?? (m.foot ? m.top + (m.foot - m.top) * 0.5 : 1), s = (r.h - r.close.top) / ((cut - m.top) * l.h); return { x: r.close.x, y: r.close.top, h: part * s }; }
    const s = r.floor.tall / (((m.foot ?? 1) - m.top) * l.h); return { x: r.floor.x, y: r.floor.y - r.floor.tall, h: part * s };
  }
  private moves(to: Head, ms: number): void { this.from = this.head ?? to; this.to = to; this.t0 = now(); this.ms = Math.max(1, ms); if (!this.raf) this.raf = requestAnimationFrame(this.step); }
  private step = (): void => { this.raf = 0; const p = Math.min(1, (now() - this.t0) / this.ms), long = this.ms > 700, e = long ? p : p < 0.5 ? 4 * p ** 3 : 1 - (-2 * p + 2) ** 3 / 2, a = this.from!, b = this.to!; this.head = { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e, h: a.h * (b.h / a.h) ** e }; this.draws(); if (p < 1 && this.box) this.raf = requestAnimationFrame(this.step); };
  private draws(): void { const g = this.head; if (!g) return; for (const l of [this.on, ...this.old]) if (l?.w) { const v = l.v, m = l.take.ends && v?.duration ? between(l.take.man, l.take.ends, Math.min(1, v.currentTime / v.duration)) : l.take.man, s = g.h / ((m.chin - m.top) * l.h); l.el.style.transform = `translate(${(g.x - m.x * l.w * s).toFixed(1)}px,${(g.y - m.top * l.h * s).toFixed(1)}px) scale(${s.toFixed(5)})`; } }
}
export const cast = new Cast();
body.can = () => cast.can; body.says = () => cast.says; body.does = (n) => cast.does(n); body.rare = (n) => !!cast.named(n)?.rare; body.own = (n) => !!cast.named(n)?.own; body.may = () => cast.may;
if (typeof window !== 'undefined') Object.assign(window, { klCast: cast });
