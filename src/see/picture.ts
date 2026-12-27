/**
 * The real picture, step by step: he asks, somebody says yes, he takes out his phone, three, two, one, the camera really takes it, they see it, it's gone. No yes, no picture. A no is easy and
 * ends it at any moment, and for this visit he doesn't ask again. The picture lives in this page's memory only: it's gone after a while, or as soon as they walk away.
 */
import type { Part } from './camera';
import type { One } from './watch';
import type { Face } from './engine/net';

export type Moment = 'rest' | 'asks' | 'phone' | 'count' | 'snap' | 'shows';
export interface At { is: Moment; /** 3, 2, 1 */ n: number; /** What he says to it. */ say: string; /** The picture, while it's shown. */ url: string; wide: boolean; until: number }
export interface Told { is: 'asks' | 'phone' | 'count' | 'snap' | 'shows' | 'putaway'; say: string; n?: number; url?: string; why?: 'no' | 'time' | 'left' | 'done' | 'camera' }
export interface Shot { url: string; wide: boolean; free(): void }
interface Kit { /** The camera sees something. */ ready(): boolean; many(): boolean; snap(): Promise<Shot | null>; tell(e: Told): void; changed(): void; now?(): number }
/** His words, short. Whoever gives him his voice may change them (`picture.words`). */
export const WORDS = {
  asks: 'Should I take a picture of you?', asksMany: 'Should I take a picture of all of you?', phone: 'Okay! Look up here.', again: 'One more. Look up here.', shows: 'Look at that! Take out your phone and snap it.', no: 'No problem.', bye: '', blind: 'I can\u2019t see right now, so no picture.', failed: 'That one didn\u2019t work. Want to try again?',
};
const ASKS = 15e3, PHONE = 1700, BEAT = 950, SHOWS = 45e3;
export class Picture {
  at: At = { is: 'rest', n: 0, say: '', url: '', wide: false, until: 0 }; words = { ...WORDS }; /** Somebody of these said no: he doesn't ask them again. */ refused = false; /** How many were taken with these. */ took = 0;
  private t: ReturnType<typeof setTimeout> | undefined; private shot: Shot | null = null; private turn = 0;
  constructor(private kit: Kit) {}
  private now() { return this.kit.now?.() ?? Date.now(); }
  private go(is: Moment, say: string, then?: () => void, ms = 0, more: Partial<At> = {}) { clearTimeout(this.t); this.at = { ...this.at, is, say, n: 0, until: ms ? this.now() + ms : 0, ...more }; this.kit.changed(); if (then) this.t = setTimeout(then, ms); }
  private drop() { this.shot?.free(); this.shot = null; this.at = { ...this.at, url: '' }; }
  /** He asks. False: he can't see, somebody said no before, or it's going on already. */
  ask(): boolean { if (this.at.is !== 'rest' || this.refused || !this.kit.ready()) return false; const say = this.kit.many() ? this.words.asksMany : this.words.asks; this.go('asks', say, () => this.end('time'), ASKS); this.kit.tell({ is: 'asks', say }); return true; }
  /** A clear yes to his question, or somebody asked for a picture by themselves. */
  yes(asked = false): boolean { if (this.at.is !== 'asks' && !(asked && (this.at.is === 'rest' || this.at.is === 'shows'))) return false; if (!this.kit.ready()) { this.end('camera'); return false; } this.refused = false; this.out(this.took ? this.words.again : this.words.phone); return true; }
  /** No, stop, not me: from any of them, at any moment before it's taken. */
  no(): void { if (this.at.is === 'rest') return; if (this.at.is !== 'shows') this.refused = true; this.end('no'); }
  again(): boolean { return this.at.is === 'shows' ? this.yes(true) : false; }
  away(): void { if (this.at.is !== 'rest') this.end('done'); }
  /** They walked off: nobody else gets to see it, and the next ones may be asked again. */
  left(): void { this.refused = false; this.took = 0; if (this.at.is !== 'rest') this.end('left'); }
  /** The camera went dark or was pulled out. */
  blind(): void { if (this.at.is === 'asks' || this.at.is === 'phone' || this.at.is === 'count') this.end('camera'); }
  /** A finger while it's shown: they're still looking. */
  stays(): void { if (this.at.is === 'shows') { clearTimeout(this.t); this.at = { ...this.at, until: this.now() + SHOWS }; this.t = setTimeout(() => this.end('time'), SHOWS); } }
  private out(say: string) { this.drop(); this.turn++; this.go('phone', say, () => this.count(3), PHONE); this.kit.tell({ is: 'phone', say }); }
  private count(n: number) { if (!n) { void this.take(); return; } this.go('count', String(n), () => this.count(n - 1), BEAT, { n }); this.kit.tell({ is: 'count', n, say: ['', 'One', 'Two', 'Three'][n] }); }
  private async take() {
    const me = this.turn; this.go('snap', ''); this.kit.tell({ is: 'snap', say: '' }); const s = await this.kit.snap().catch(() => null);
    if (me !== this.turn || this.at.is !== 'snap') { s?.free(); return; } // somebody said no in this very moment
    if (!s) { this.go('asks', this.words.failed, () => this.end('time'), ASKS); this.kit.tell({ is: 'asks', say: this.words.failed }); return; }
    this.shot = s; this.took++; this.go('shows', this.words.shows, () => this.end('time'), SHOWS, { url: s.url, wide: s.wide }); this.kit.tell({ is: 'shows', say: this.words.shows, url: s.url });
  }
  private end(why: NonNullable<Told['why']>) { this.turn++; this.drop(); this.go('rest', ''); this.kit.tell({ is: 'putaway', why, say: why === 'no' ? this.words.no : why === 'camera' ? this.words.blind : this.words.bye }); }
}

/** Which part of the camera's picture becomes the picture: everybody who stands there, with room for a hat above and their shoulders. ratio = width : height of the whole upright picture. */
export function frame(group: Pick<One, 'x' | 'y' | 'w' | 'h'>[], ratio: number): Part & { wide: boolean } {
  const l = group.length ? group : [{ x: 0.5, y: 0.42, w: 0.12, h: 0.12 * ratio }], hs = Math.max(...l.map((p) => p.h)), x0 = Math.min(...l.map((p) => p.x - p.w * 1.35)), x1 = Math.max(...l.map((p) => p.x + p.w * 1.35)), y0 = Math.min(...l.map((p) => p.y - p.h * 1.9)), y1 = Math.max(...l.map((p) => p.y + p.h * 2.3)), wide = (x1 - x0) * ratio > (y1 - y0) * 0.95;
  // three to four standing, or four to three lying. All of it in units of the height, then into the picture, never over its edge
  const as = wide ? 4 / 3 : 3 / 4; let H = Math.max(y1 - y0, ((x1 - x0) * ratio) / as, hs * 3.2), W = H * as; const k = Math.min(1, 1 / H, ratio / W); H *= k; W *= k; const w = W / ratio, cx = (x0 + x1) / 2, cy = Math.max(y0 + H / 2, Math.min((y0 + y1) / 2, 1));
  return { x: Math.min(1 - w, Math.max(0, cx - w / 2)), y: Math.min(1 - H, Math.max(0, cy - H / 2)), w, h: H, wide };
}
/** Faces in the finished picture that didn't ask for it: much smaller (far behind), or walking through. They're made unclear before anybody sees it. `faces` in parts of the picture, `walks` in the same. */
export function strangers(faces: Face[], walks: { x: number; y: number; w: number }[] = []): Face[] { const big = Math.max(0, ...faces.map((f) => f.w)); return faces.filter((f) => f.w < big * 0.55 || walks.some((s) => Math.abs(s.x - f.x) < f.w * 0.7 && Math.abs(s.w / f.w - 1) < 0.5)); }
