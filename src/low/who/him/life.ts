/**
 * What he does, and when. The figure can move (figure.d.ts), here he lives: he hears the voice (TALK.md), sees through the camera (SEE.md), points where a show is (SHOWS.md),
 * and is somebody when nobody is there. Every one of the three may be missing, come later or go away: then he waves, looks around, points and is quiet.
 *   the voice   window.klHim: `at.is`, `at.line`, `on(f)`, `press()`, and for his mouth `sound()`: the analyser that hears everything he says out loud. Until it's there: today's line (klTalk)
 *   the camera  window.klSee: `on(f)`, `eyes()`
 *   the stick   stage.body: over when the tip is on the button
 * Somebody talks into it: his mouth is shut and the stick is down in the same picture.
 */
import { stage, useStage, type Point } from '@/shows/stage';
import { real } from '@/frame/eyes';
import { nowIndustry } from '@/store/industry';
import { useStore } from '@/store/useStore';
import { begin } from '../../shared';
import type { Room } from '../body';
import type { Figure } from './figure';

export type Is = 'rest' | 'greets' | 'opens' | 'listens' | 'hears' | 'thinks' | 'talks' | 'mute';
interface Voice { at?: { is: Is; line?: string }; mouth?: () => number; sound?: () => AnalyserNode | null; press?: () => void }
interface Seen { is: 'passing' | 'came' | 'stays' | 'left' | 'asks' | 'phone' | 'snap' | 'shows' | 'putaway'; many?: boolean }
interface See { on: (f: (e: Seen) => void) => () => void; eyes?: () => { x: number; y: number; near?: number } | null }
interface Line { meter?: AnalyserNode | null; level?: () => number }
type There = { klHim?: Voice; klSee?: See; klTalk?: { get(): { state: string; line: string; call?: string }; line?: Line } };
const there = globalThis as There;
const OLD: Record<string, Is> = { rest: 'rest', listening: 'listens', hearing: 'hears', thinking: 'thinks', talking: 'talks' };
/** Trades that wear a helmet at work. */
const HELMET = /^(?:construction|electricians|solo-contractor)$/;
/** Words of his that his hands say too. */
const HANDS: [RegExp, string][] = [[/\b(?:here|look|see|screen|up there|kleegr|there it is|this is)\b/i, 'up'], [/\b(?:i|me|i'll|i'm|my)\b/i, 'me'], [/\b(?:one|first|only|every|never|always|24|twenty|minute|seconds?)\b/i, 'count'], [/\b(?:you|your|yours|team|everybody|all)\b/i, 'both'], [/\?\s*$/, 'both'], [/\b(?:exactly|small|just|simple|price|dollars?)\b/i, 'fine']];

export class Life {
  private is: Is = 'rest'; private room: Room | null = null; private buf = new Float32Array(1024); private line = ''; private next = 6; private quiet = 0; private t = 0; private offs: (() => void)[] = []; private see: See | undefined; private finger = { x: 0, y: 0, t: -99 }; private point: Point | null = null; private spot = { x: 0, y: 0 }; private joked = false; private greeted = -99; private seen = -99; private loudly = false; private box: DOMRect | null = null; private boxed = 0;
  constructor(readonly fig: Figure, private host: HTMLElement, private still: boolean) {
    const a = fig.actor; a.do('talk', { stay: 1 }); a.do('listen', { stay: 1 }); a.listening = 0; this.dress();
    this.offs.push(stage.body({ reach: (p) => this.reach(p), press: () => { fig.live = true; fig.tap(); }, rest: () => this.down() }));
    this.offs.push(useStage.subscribe((s, w) => { if (s.on && !w.on) this.shows(); if (!s.on && w.on && !s.point) this.down(); }));
    this.offs.push(useStore.subscribe((s, w) => { if (s.plan !== w.plan) this.dress(); }));
    const f = (e: PointerEvent) => { const b = document.body, p = e.target instanceof Node && b.contains(e.target), q = real.rect(b), z = p ? q.width / (b.offsetWidth || q.width) : 1; /* inside of Kleegr a finger is told in Kleegr's own points (frame/eyes.ts) */ this.finger = { ...this.glass(e.clientX * z + (p ? q.left : 0), e.clientY * z + (p ? q.top : 0)), t: this.t }; this.fig.live = true; }; addEventListener('pointerdown', f, true); this.offs.push(() => removeEventListener('pointerdown', f, true));
  }
  /** His room, new or changed. The first time he walks in from the left. */
  fits(r: Room): void { const was = this.room; this.room = r; this.box = null; this.fig.fit(r); if (was) { if (!this.fig.walks && !this.point) this.fig.x = r.home; return; } if (this.still) this.fig.x = r.home; else { this.fig.x = r.wide ? r.home + 420 : -240; this.fig.walk(r.home); setTimeout(() => { if (!this.busy) this.fig.actor.do('wave'); }, 1500); } }
  start(): void { this.fig.start((dt) => this.each(dt)); }
  end(): void { this.offs.forEach((f) => f()); this.fig.end(); }
  /** Somebody pressed him. */
  pressed(): void { const a = this.fig.actor; if (this.is === 'rest' || this.is === 'mute') a.do('wave', { n: 2 }); else a.do('nod', { over: 1 }); const h = there.klHim; if (h?.press) h.press(); else begin(); }
  private get busy() { return !!this.point || this.is !== 'rest' || this.fig.actor.acts.some((x) => !x.arg.stay); }

  /* ── places ── */
  /** A place of the glass (real points) in the units of his box. The box is zoomed, and older browsers tell its place in its own points and newer ones in the glass's: both are right here. */
  private glass(x: number, y: number) { const r = this.room; if (!r) return { x: 0, y: 0 }; if (!this.box || this.t - this.boxed > 1) { this.box = real.rect(this.host); this.boxed = this.t; } const b = this.box, own = Math.abs(b.width - r.w) < Math.abs(b.width - r.w * r.k) && Math.abs(r.k - 1) > 0.01, m = own ? r.k : 1; return { x: (x - b.left * m) / r.k, y: (y - b.top * m) / r.k }; }
  /** Where the tip belongs: the lower edge of a button, so that one can still read it. Something big: a little inside. */
  private at = (): { x: number; y: number } | null => { const s = stage.spot(this.point?.e); if (s && s.w > 0) { const p = this.glass(s.x + s.w * (s.w > 420 ? 0.5 : 0.62), s.y + (s.h > 130 ? Math.min(s.h * 0.5, 120) : s.h * 0.86)); this.spot = { x: Math.min(this.room!.w - 14, Math.max(14, p.x)), y: p.y }; } return this.spot; };

  /* ── the stick ── */
  /** A show begins: the little white one comes out of his pocket, once in a while with its joke. */
  private shows() { const a = this.fig.actor; this.fig.live = true; if (this.is === 'rest') a.stop(); if (!this.joked && !this.still) { this.joked = true; a.do('stick', { joke: true }); } }
  private async reach(p: Point): Promise<void> {
    const f = this.fig, a = f.actor, had = !!this.point && a.is('point'); this.point = p; f.live = true; f.aim(this.at); const r = this.room; if (!r) return;
    if (!r.wide && !this.still) { const to = Math.min(r.asks.x - 90, Math.max(r.home * 0.62, r.home + (this.spot.x - 540) * 0.42)); if (Math.abs(to - f.x) > 60) f.walk(to); }
    if (!had) { a.stop('stick'); a.do('point', {}); }
    const end = performance.now() + 950; for (;;) { await new Promise((g) => setTimeout(g, 30)); if (this.point !== p || f.off < 16 || performance.now() > end) return; }
  }
  /** Down with it: it's over, or somebody talked. */
  private down() { const a = this.fig.actor; if (!this.point && !a.is('stick') && !a.is('point')) return; this.point = null; const out = a.is('point'); a.stop('point'); a.stop('stick'); this.fig.aim(null); if (out) a.do('away'); if (this.room && !this.still) this.fig.walk(this.room.home); }

  /* ── the voice ── */
  private now(): { is: Is; line: string } { const h = there.klHim; if (h?.at) return { is: h.at.is, line: h.at.line ?? '' }; const v = there.klTalk?.get(); return v ? { is: v.call ? 'rest' : OLD[v.state] ?? 'rest', line: v.line } : { is: 'rest', line: '' }; }
  private turns(is: Is) {
    const was = this.is, a = this.fig.actor; this.is = is; this.quiet = 0; a.listening = is === 'hears' ? 2 : is === 'listens' || is === 'opens' ? 1 : 0;
    if (is === 'hears') { this.fig.shut(); this.loudly = false; if (!this.point) a.stop(); return; }
    a.stop('think'); if (is === 'greets') { this.greeted = this.t; a.do('wave'); } else if (is === 'opens' && was === 'rest' && this.t - this.greeted > 4) a.do('wave', { n: 2 }); else if (is === 'thinks' && !this.point) a.do('think'); else if (is === 'mute') a.do('shrug'); else if (is === 'rest' && was !== 'greets' && was !== 'mute' && this.t - this.seen > 3) a.do('nod');
    if (is === 'rest') this.next = this.t + 7;
  }
  /** New words of his: what his hands do with them. */
  private words(l: string) { let i = 0; while (i < l.length && l[i] === this.line[i]) i++; const fresh = l.slice(Math.max(0, i - 1)); this.line = l; if (fresh.trim().length < 2) return; const g = HANDS.find(([r]) => r.test(fresh)), t = this.fig.actor.acts.find((x) => x.name === 'talk'); if (g && t && Math.random() < 0.6) t.arg.hint = g[1]; if (/\b(?:ha ?ha|great|beautiful|wow|perfect|mazal|nice)\b/i.test(fresh) && !this.point && Math.random() < 0.5) this.fig.actor.do('yes'); }
  private listens(dt: number) {
    const h = there.klHim, m = h ? h.sound?.() : there.klTalk?.line?.meter; let on = false;
    if (m) { if (this.buf.length !== Math.min(2048, m.fftSize)) this.buf = new Float32Array(Math.min(2048, m.fftSize)); m.getFloatTimeDomainData(this.buf); if (this.is !== 'hears') { this.fig.hears(this.buf, m.context.sampleRate, dt); on = true; } }
    else { const v = h ? h.mouth?.() ?? 0 : there.klTalk?.line?.level?.() ?? 0; if (v > 0.01 || this.loudly) { this.fig.loud(v, dt); on = true; } }
    if (!on && this.loudly) this.fig.shut(); this.loudly = on && !!this.fig.actor.speaking;
  }

  /* ── the camera ── */
  private sees() { const s = there.klSee; if (!s?.on || this.see === s) return; this.see = s; this.offs.push(s.on((e) => this.saw(e))); }
  private saw(e: Seen) {
    const a = this.fig.actor, ph = a.acts.find((x) => x.name === 'phone'), out = (more: object) => (ph ? Object.assign(ph.arg, more) : a.do('phone', { i: 1, led: 1, ...more })); this.seen = this.t; this.fig.live = true;
    if (e.is === 'passing') { if (!this.busy) a.do('wave', { n: 2 }); } else if (e.is === 'came') { if (this.t - this.greeted > 5 && !this.point) a.do('wave'); }
    else if (e.is === 'stays') { if (!this.busy) a.do('peek', { side: (this.see?.eyes?.()?.x ?? 0) < 0 ? -1 : 1 }); } else if (e.is === 'left') { if (!this.point) a.do('wave', { n: 2 }); }
    else if (e.is === 'asks') out({}); else if (e.is === 'phone') out({ shoot: 1 }); else if (e.is === 'snap') out({ shoot: 1, snap: a.time }); else if (e.is === 'shows') out({ shoot: 1, snap: a.time - 9, show: a.time }); else if (e.is === 'putaway') { a.stop('phone'); if (this.is === 'rest') a.do('thumb'); }
  }

  /** In front of every picture. */
  private each(dt: number) {
    this.t += dt; const f = this.fig, a = f.actor, n = this.now(); if (n.is !== this.is) this.turns(n.is); if (n.line !== this.line) this.words(n.line); this.sees(); this.listens(dt);
    // his eyes: whoever stands there, then the finger that was just on the glass, else out into the hall and a little up
    const r = this.room, e = this.see?.eyes?.(), by = this.t - this.finger.t; let x = 0, y = 0.25; if (e && r) { x = clamp(((e.x + 1) * 540 - f.x) / 620); y = clamp(0.2 - e.y * 0.5); } else if (by < 2.2 && r) { x = clamp((this.finger.x - f.x) / 520); y = clamp((r.floor - r.tall * 0.8 - this.finger.y) / 700); } const s = 1 - Math.exp(-dt * 5); a.seen.x += (x - a.seen.x) * s; a.seen.y += (y - a.seen.y) * s;
    const some = this.busy; if (some) { this.quiet = 0; if (this.is === 'rest' && !this.point) this.next = Math.max(this.next, this.t + 3); } else this.quiet += dt;
    // nobody wants anything: now and then he does something small, more often waves, so that one sees from far that he's alive
    if (!some && this.t > this.next && !this.still) { this.next = this.t + 6 + Math.random() * 9; const p = Math.random(); if (p < 0.34) a.do('wave', { n: 2 }); else if (p < 0.5) a.do('peek', { side: Math.random() < 0.5 ? -1 : 1 }); else if (p < 0.64) a.do('specs'); else if (p < 0.8) a.do('up'); else a.do('fold', { len: 5 }); }
    f.live = some || f.walks || this.quiet < 0.9;
  }
  /** The trade that stands above: a builder has his helmet on. */
  private dress() { this.fig.actor.dressed = HELMET.test(nowIndustry()?.key ?? '') ? 1 : 0; }
}
const clamp = (x: number) => Math.min(1, Math.max(-1, x));